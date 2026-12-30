//! Zugriffe auf den Projektordner, die im Hintergrund laufen müssen. Die Befehle `stat`, `exists`, `rename` des
//! Dateiplugins laufen auf dem Hauptthread; auf einem Netzlaufwerk dauert jeder Aufruf spürbar, und solange stockt
//! die Eingabe im Fenster. Diese Befehle sind `async` und arbeiten in einem eigenen Thread.
//!
//! Sie dürfen nur, was die Rechte in `capabilities/default.json` ohnehin erlauben: Stempel (Zeit, Größe) der Dateien in
//! den Unterordnern, die ProjektWerk verwaltet, und das Umbenennen einer temporären Datei auf ihren Zielnamen.

use std::collections::HashMap;
use std::path::{Component, Path, PathBuf};

/// Unterordner eines Projektordners (wie `UNTERORDNER`, `VERLAUF` und `ANHAENGE` in der Oberfläche)
pub const UNTERORDNER: &[&str] = &[
    "anforderungen", "loesung", "backlog", "karten", "sprints", "tagebuch", "tests", "pruefen", "doku", "reflexion",
    "rueckmeldung", "forschung", "verlauf", "anhaenge", "projektwerk-laufwerktest",
];
/// Dateien, die ProjektWerk außerhalb dieser Unterordner schreibt (Endung oder ganzer Name)
const ENDUNGEN: &[&str] = &[".pwz", ".pdf", ".pwvorlage", ".csv"];
const NAMEN: &[&str] = &["projekt.pw", "projektwerk-lehrkraft.json"];
const EINSTIEG: &str = "projekt.pw";

fn ohne_rueckwaerts(p: &Path) -> bool { !p.components().any(|c| matches!(c, Component::ParentDir)) }

/// Darf ProjektWerk diese Datei schreiben? (gleiche Regeln wie der Scope in den Rechten, ohne $TEMP)
pub fn zielname_ok(ziel: &Path) -> bool {
    if !ohne_rueckwaerts(ziel) { return false; }
    let Some(name) = ziel.file_name().and_then(|n| n.to_str()) else { return false };
    let klein = name.to_lowercase();
    if NAMEN.contains(&klein.as_str()) || ENDUNGEN.iter().any(|e| klein.ends_with(e) && klein.len() > e.len()) { return true; }
    let eltern = ziel.parent().and_then(|p| p.file_name()).and_then(|n| n.to_str()).unwrap_or("");
    UNTERORDNER.contains(&eltern)
}

/// `von` ist die temporäre Datei zu `nach`: gleicher Ordner, Name `nach.<zufall>.tmp`
pub fn temp_zu(von: &Path, nach: &Path) -> bool {
    let (Some(a), Some(b)) = (von.file_name().and_then(|n| n.to_str()), nach.file_name().and_then(|n| n.to_str())) else { return false };
    if von.parent() != nach.parent() { return false; }
    let Some(rest) = a.strip_prefix(b).and_then(|r| r.strip_prefix('.')).and_then(|r| r.strip_suffix(".tmp")) else { return false };
    !rest.is_empty() && rest.len() <= 12 && rest.chars().all(|c| c.is_ascii_alphanumeric())
}

fn stempel(m: &std::fs::Metadata) -> String {
    let zeit = m.modified().ok().and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok()).map(|d| d.as_millis()).unwrap_or(0);
    format!("{}|{}", zeit, m.len())
}

/// Stempel von `projekt.pw` und allen Dateien der genannten Unterordner, Schlüssel `unterordner/name`
pub fn stand_lesen(ordner: &Path, unter: &[String]) -> Result<HashMap<String, String>, String> {
    if !ohne_rueckwaerts(ordner) { return Err("Ungültiger Ordner.".into()); }
    let mut st = HashMap::new();
    let m = std::fs::metadata(ordner.join(EINSTIEG)).map_err(|e| format!("projekt.pw nicht lesbar: {e}"))?;
    st.insert(EINSTIEG.to_string(), stempel(&m));
    for u in unter {
        if !UNTERORDNER.contains(&u.as_str()) { return Err(format!("Unbekannter Unterordner {u}.")); }
        let Ok(liste) = std::fs::read_dir(ordner.join(u)) else { continue };
        for e in liste.flatten() {
            let Ok(name) = e.file_name().into_string() else { continue };
            let Ok(art) = e.file_type() else { continue };
            if !art.is_file() { continue; }
            // gerade umbenannt: wird neu gelesen, gilt aber nicht als gelöscht
            let s = e.metadata().map(|m| stempel(&m)).unwrap_or_else(|_| "?".into());
            st.insert(format!("{u}/{name}"), s);
        }
    }
    Ok(st)
}

async fn im_hintergrund<T: Send + 'static>(f: impl FnOnce() -> Result<T, String> + Send + 'static) -> Result<T, String> {
    tauri::async_runtime::spawn_blocking(f).await.map_err(|e| e.to_string())?
}

/// Stempel aller Dateien im Projektordner, die ProjektWerk verwaltet (fürs Einlesen)
#[tauri::command]
pub async fn ordner_stand(ordner: String, unter: Vec<String>) -> Result<HashMap<String, String>, String> {
    im_hintergrund(move || stand_lesen(&PathBuf::from(ordner), &unter)).await
}

/// Gibt es das zuletzt geöffnete Projekt noch? „da“, „fehlt“ oder „laufwerk“ (Laufwerk oder Freigabe gerade nicht
/// erreichbar)
pub fn projekt_da(pfad: &Path) -> Result<&'static str, String> {
    let name = pfad.file_name().and_then(|n| n.to_str()).unwrap_or("").to_lowercase();
    if !ohne_rueckwaerts(pfad) || !(name == EINSTIEG || name.ends_with(".pwz")) { return Err("Keine ProjektWerk-Datei.".into()); }
    if pfad.is_file() { return Ok("da"); }
    // oberster Teil des Pfads: „T:\“ oder „\\server\freigabe\“
    Ok(if pfad.ancestors().last().is_some_and(|w| w.exists()) { "fehlt" } else { "laufwerk" })
}

/// Vor dem Öffnen aus „Zuletzt geöffnet“: nur für `projekt.pw` und Pakete, liest nichts
#[tauri::command]
pub async fn projekt_suchen(pfad: String) -> Result<String, String> {
    im_hintergrund(move || projekt_da(Path::new(&pfad)).map(str::to_string)).await
}

/// Temporäre Datei auf ihren Zielnamen umbenennen (ersetzt eine vorhandene Datei)
#[tauri::command]
pub async fn ersetzen_durch(app: tauri::AppHandle, von: String, nach: String) -> Result<(), String> {
    use tauri_plugin_fs::FsExt;
    let (von, nach) = (PathBuf::from(von), PathBuf::from(nach));
    // im Speichern-Dialog gewählte Dateien dürfen auch anders heißen
    let erlaubt = zielname_ok(&nach) || (ohne_rueckwaerts(&nach) && app.fs_scope().is_allowed(&nach));
    if !temp_zu(&von, &nach) || !erlaubt { return Err("Diese Datei darf ProjektWerk nicht schreiben.".into()); }
    im_hintergrund(move || std::fs::rename(&von, &nach).map_err(|e| e.to_string())).await
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn zielnamen() {
        let ok = |s: &str| zielname_ok(Path::new(s));
        assert!(ok("/t/Team/projekt.pw"));
        assert!(ok("/t/Team/karten/K-001.json"));
        assert!(ok("/t/Team/anhaenge/a1b2c3d4-foto.jpg"));
        assert!(ok("/t/Bericht.pdf"));
        assert!(!ok("/t/Team/notiz.txt"));
        assert!(!ok("/t/Team/karten/../../boese.exe"));
        assert!(!ok("/t/.pdf"));
    }

    #[test]
    fn temporaere_dateien() {
        let t = |a: &str, b: &str| temp_zu(Path::new(a), Path::new(b));
        assert!(t("/t/Team/projekt.pw.ab12cd.tmp", "/t/Team/projekt.pw"));
        assert!(!t("/t/Anders/projekt.pw.ab12cd.tmp", "/t/Team/projekt.pw"));
        assert!(!t("/t/Team/projekt.pw.tmp", "/t/Team/projekt.pw"));
        assert!(!t("/t/Team/projekt.pw.a/b.tmp", "/t/Team/projekt.pw"));
    }

    #[test]
    fn zuletzt_geoeffnetes_suchen() {
        let d = std::env::temp_dir().join(format!("pw-zuletzt-{}", std::process::id()));
        std::fs::create_dir_all(&d).unwrap();
        std::fs::write(d.join("projekt.pw"), "{}").unwrap();
        assert_eq!(projekt_da(&d.join("projekt.pw")), Ok("da"));
        assert_eq!(projekt_da(&d.join("weg.pwz")), Ok("fehlt"));
        assert_eq!(projekt_da(&d.join("umbenannt").join("projekt.pw")), Ok("fehlt"));
        assert!(projekt_da(&d.join("notiz.txt")).is_err());
        #[cfg(windows)]
        if !Path::new("Q:\\").exists() { assert_eq!(projekt_da(Path::new("Q:\\8a\\Team\\projekt.pw")), Ok("laufwerk")); }
        std::fs::remove_dir_all(&d).unwrap();
    }

    #[test]
    fn stand_eines_ordners() {
        let d = std::env::temp_dir().join(format!("pw-stand-{}", std::process::id()));
        std::fs::create_dir_all(d.join("karten")).unwrap();
        std::fs::write(d.join("projekt.pw"), "{}").unwrap();
        std::fs::write(d.join("karten").join("K-001.json"), "{}").unwrap();
        let st = stand_lesen(&d, &["karten".into(), "tests".into()]).unwrap();
        assert!(st.contains_key("projekt.pw") && st.contains_key("karten/K-001.json") && st.len() == 2);
        assert!(stand_lesen(&d, &["..".into()]).is_err());
        std::fs::remove_dir_all(&d).unwrap();
        assert!(stand_lesen(&d, &[]).is_err());
    }
}
