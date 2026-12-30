mod freigaben;
mod laufwerk;

/// Erste ProjektWerk-Datei unter den Argumenten eines Programmstarts: Einstieg in einen Projektordner (`projekt.pw`),
/// gepacktes Projekt (`.pwz`) oder Projektvorlage (`.pwvorlage`). Groß- und Kleinschreibung egal.
fn projektdatei<I: IntoIterator<Item = String>>(args: I) -> Option<String> {
    args.into_iter().find(|a| {
        let klein = a.to_lowercase();
        klein.ends_with(".pw") || klein.ends_with(".pwz") || klein.ends_with(".pwvorlage")
    })
}

/// Datei, mit der ProjektWerk gestartet wurde (Doppelklick im Explorer). Windows übergibt sie als Argument;
/// die Oberfläche fragt sie beim Start ab.
#[tauri::command]
fn startdatei() -> Option<String> {
    projektdatei(std::env::args().skip(1))
}

/// Windows-Anmeldename (unter Linux und macOS der Benutzername). Steht später in Tagebuch, Verlauf und Abgabe,
/// wie der Anmeldename in den Abgaben von MaßWerk. Leer, wenn er sich nicht ermitteln lässt.
#[tauri::command]
fn anmeldename() -> String {
    std::env::var("USERNAME").or_else(|_| std::env::var("USER")).unwrap_or_default()
}

/// Einstellungsdatei der Schul-IT (Konzept 6.3): `projektwerk-einstellungen.json` neben ProjektWerk.exe, danach in
/// `C:\Users\Public\ProjektWerk\`. Steht darin ein Tauschordner, darf ProjektWerk ihn lesen und schreiben
/// (Klassenübersicht, Vorlagen, Rückmeldungen). Nur dieser Ordner aus der Datei wird freigegeben, nie ein Pfad aus
/// der Oberfläche. Ergebnis: Text der Datei, None, wenn es keine gibt.
#[tauri::command]
fn schuleinstellungen(app: tauri::AppHandle) -> Option<String> {
    use tauri::Manager;
    use tauri_plugin_fs::FsExt;
    let mut orte = Vec::new();
    if let Ok(exe) = std::env::current_exe() {
        if let Some(d) = exe.parent() { orte.push(d.join("projektwerk-einstellungen.json")); }
    }
    if let Ok(r) = app.path().resource_dir() { orte.push(r.join("projektwerk-einstellungen.json")); }
    if let Ok(p) = app.path().public_dir() { orte.push(p.join("ProjektWerk").join("projektwerk-einstellungen.json")); }
    if let Ok(p) = std::env::var("PUBLIC") { orte.push(std::path::PathBuf::from(p).join("ProjektWerk").join("projektwerk-einstellungen.json")); }
    for ort in orte {
        let Ok(text) = std::fs::read_to_string(&ort) else { continue };
        if let Some(ordner) = tauschordner(&text) {
            let _ = app.fs_scope().allow_directory(&ordner, true);
        }
        return Some(text);
    }
    None
}

/// Tauschordner aus dem Text der Einstellungsdatei (leer oder fehlend: None)
fn tauschordner(text: &str) -> Option<String> {
    let v: serde_json::Value = serde_json::from_str(text.trim_start_matches('\u{feff}')).ok()?;
    let t = v.get("tauschordner")?.as_str()?.trim();
    if t.is_empty() { None } else { Some(t.to_string()) }
}

/* ───────── Gemerkte Ordner (statt persisted-scope) ───────── */

const FREIGABEN_DATEI: &str = "gemerkte-ordner.json";

fn freigaben_pfad(app: &tauri::AppHandle) -> Option<std::path::PathBuf> {
    use tauri::Manager;
    app.path().app_data_dir().ok().map(|d| d.join(FREIGABEN_DATEI))
}
fn freigaben_lesen(app: &tauri::AppHandle) -> Vec<String> {
    let Some(p) = freigaben_pfad(app) else { return Vec::new() };
    let Ok(t) = std::fs::read_to_string(p) else { return Vec::new() };
    serde_json::from_str::<serde_json::Value>(&t).ok()
        .and_then(|v| v.get("ordner").and_then(|o| o.as_array()).cloned())
        .map(|a| a.iter().filter_map(|x| x.as_str().map(str::to_string)).take(freigaben::MAX).collect())
        .unwrap_or_default()
}
fn freigaben_schreiben(app: &tauri::AppHandle, liste: &[String]) -> Result<(), String> {
    let p = freigaben_pfad(app).ok_or("Kein Ordner für Programmdaten.")?;
    if let Some(d) = p.parent() { std::fs::create_dir_all(d).map_err(|e| e.to_string())?; }
    let tmp = p.with_extension("json.tmp");
    std::fs::write(&tmp, serde_json::json!({ "ordner": liste }).to_string()).map_err(|e| e.to_string())?;
    std::fs::rename(&tmp, &p).map_err(|e| e.to_string())
}
/// Benutzer- und Systemordner, die nie gemerkt werden
fn grenzen(app: &tauri::AppHandle) -> (Option<String>, Vec<String>) {
    use tauri::Manager;
    let home = app.path().home_dir().ok().map(|p| p.to_string_lossy().into_owned());
    let mut system: Vec<String> = ["SystemRoot", "windir", "ProgramFiles", "ProgramFiles(x86)", "ProgramData", "APPDATA", "LOCALAPPDATA"]
        .iter().filter_map(|k| std::env::var(k).ok()).filter(|v| !v.trim().is_empty()).collect();
    for p in [app.path().app_data_dir(), app.path().app_local_data_dir(), app.path().temp_dir()].into_iter().flatten() {
        system.push(p.to_string_lossy().into_owned());
    }
    (home, system)
}

/// Ordner merken, damit er nach einem Neustart freigegeben bleibt. Nur Ordner, die schon freigegeben sind (in dieser
/// Sitzung im Dialog gewählt): Die Oberfläche kann so keinen beliebigen Pfad freischalten. Fehler: Grund für Menschen.
#[tauri::command]
fn ordner_merken(app: tauri::AppHandle, pfad: String) -> Result<(), String> {
    use tauri_plugin_fs::FsExt;
    let (home, system) = grenzen(&app);
    if let Some(grund) = freigaben::zu_breit(&pfad, home.as_deref(), &system) { return Err(grund.to_string()); }
    if !app.fs_scope().is_allowed(&pfad) { return Err("Der Ordner wurde nicht im Dialog gewählt.".to_string()); }
    freigaben_schreiben(&app, &freigaben::dazu(&freigaben_lesen(&app), &pfad))
}

/// Gemerkte Ordner, der zuletzt gemerkte zuerst
#[tauri::command]
fn gemerkte_ordner(app: tauri::AppHandle) -> Vec<String> { freigaben_lesen(&app) }

/// Ordner vergessen (ohne Pfad: alle). Freigegeben bleiben sie bis zum Ende dieser Sitzung.
#[tauri::command]
fn ordner_vergessen(app: tauri::AppHandle, pfad: Option<String>) -> Result<(), String> {
    freigaben_schreiben(&app, &freigaben::weg(&freigaben_lesen(&app), pfad.as_deref()))
}

/// Beim Start: gemerkte Ordner wieder freigeben (was inzwischen als zu breit gilt, fällt heraus) und die Datei des
/// früheren Plugins persisted-scope löschen, damit alte, unbegrenzte Freigaben nicht liegen bleiben.
fn freigaben_herstellen(app: &tauri::AppHandle) {
    use tauri::Manager;
    use tauri_plugin_fs::FsExt;
    if let Ok(d) = app.path().app_data_dir() {
        for alt in [".persisted-scope", ".persisted-scope-asset"] { let _ = std::fs::remove_file(d.join(alt)); }
    }
    let (home, system) = grenzen(app);
    let liste: Vec<String> = freigaben_lesen(app).into_iter().filter(|o| freigaben::zu_breit(o, home.as_deref(), &system).is_none()).collect();
    for o in &liste { let _ = app.fs_scope().allow_directory(o, true); }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default();
    // Nur ein Programmfenster: Ein zweiter Start (Doppelklick auf eine Datei bei laufendem ProjektWerk) beendet sich
    // sofort; das laufende Fenster kommt nach vorn und bekommt die Datei als Ereignis „datei-oeffnen“.
    // Muss das erste Plugin sein.
    #[cfg(desktop)]
    let builder = builder.plugin(tauri_plugin_single_instance::init(|app, args, _cwd| {
        use tauri::{Emitter, Manager};
        if let Some(fenster) = app.get_webview_window("main") {
            let _ = fenster.unminimize();
            let _ = fenster.show();
            let _ = fenster.set_focus();
        }
        if let Some(pfad) = projektdatei(args.into_iter().skip(1)) {
            let _ = app.emit_to("main", "datei-oeffnen", pfad);
        }
    }));
    builder
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        // Dateien aus MaßWerk, RoboWerk, SimWerk und SteckWerk im Projektordner mit ihrem Programm öffnen (Scope in capabilities)
        .plugin(tauri_plugin_opener::init())
        // Gemerkte Ordner (Ordner der Klasse, Tauschordner) nach einem Neustart wieder freigeben
        .setup(|app| { freigaben_herstellen(app.handle()); Ok(()) })
        .invoke_handler(tauri::generate_handler![startdatei, anmeldename, schuleinstellungen, ordner_merken, gemerkte_ordner, ordner_vergessen, laufwerk::ordner_stand, laufwerk::projekt_suchen, laufwerk::ersetzen_durch])
        .run(tauri::generate_context!())
        .expect("ProjektWerk konnte nicht gestartet werden");
}

#[cfg(test)]
mod tests {
    use super::{projektdatei, tauschordner};

    #[test]
    fn liest_tauschordner() {
        assert_eq!(tauschordner(r#"{"tauschordner": "\\\\server\\tausch\\9b"}"#), Some("\\\\server\\tausch\\9b".to_string()));
        assert_eq!(tauschordner("\u{feff}{\"tauschordner\": \" \"}"), None);
        assert_eq!(tauschordner("kaputt"), None);
    }

    #[test]
    fn findet_projekt_paket_und_vorlage() {
        let a = |v: &[&str]| projektdatei(v.iter().map(|s| s.to_string()));
        assert_eq!(a(&["--flag", "C:\\Tausch\\Team-Blau\\PROJEKT.PW"]), Some("C:\\Tausch\\Team-Blau\\PROJEKT.PW".to_string()));
        assert_eq!(a(&["Solarboot.pwz"]), Some("Solarboot.pwz".to_string()));
        assert_eq!(a(&["Windkraft.pwvorlage"]), Some("Windkraft.pwvorlage".to_string()));
        assert_eq!(a(&["notiz.txt", "x.pwpaket"]), None);
    }
}
