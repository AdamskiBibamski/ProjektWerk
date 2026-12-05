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
/// wie der Anmeldename in den Abgaben von Maßwerk. Leer, wenn er sich nicht ermitteln lässt.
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
        // Ordner, die im Dialog gewählt wurden (zum Beispiel der Ordner der Klasse), bleiben nach einem Neustart
        // erlaubt. Gemerkt wird nur, was ein Mensch im Dialog gewählt hat; nach dem fs-Plugin registrieren.
        .plugin(tauri_plugin_persisted_scope::init())
        // Dateien aus Maßwerk, RoboWerk und SimWerk im Projektordner mit ihrem Programm öffnen (Scope in capabilities)
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![startdatei, anmeldename, schuleinstellungen])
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
