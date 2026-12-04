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
        .invoke_handler(tauri::generate_handler![startdatei, anmeldename])
        .run(tauri::generate_context!())
        .expect("ProjektWerk konnte nicht gestartet werden");
}

#[cfg(test)]
mod tests {
    use super::projektdatei;

    #[test]
    fn findet_projekt_paket_und_vorlage() {
        let a = |v: &[&str]| projektdatei(v.iter().map(|s| s.to_string()));
        assert_eq!(a(&["--flag", "C:\\Tausch\\Team-Blau\\PROJEKT.PW"]), Some("C:\\Tausch\\Team-Blau\\PROJEKT.PW".to_string()));
        assert_eq!(a(&["Solarboot.pwz"]), Some("Solarboot.pwz".to_string()));
        assert_eq!(a(&["Windkraft.pwvorlage"]), Some("Windkraft.pwvorlage".to_string()));
        assert_eq!(a(&["notiz.txt", "x.pwpaket"]), None);
    }
}
