//! Gemerkte Ordner: Ordner, die eine Lehrkraft im Dialog gewählt hat (Ordner der Klasse, Tauschordner), bleiben nach
//! einem Neustart freigegeben. Ersetzt das Plugin `persisted-scope`, das jede Freigabe für immer behielt:
//! hier höchstens `MAX` Ordner, keine zu weit gefassten (Laufwerk, Benutzerordner, Systemordner), sichtbar und
//! löschbar in den Einstellungen für die Lehrkraft.
//!
//! Reine Logik ohne Tauri, damit sie ohne Fenster testbar ist (`rustc --test src/freigaben.rs`).

/// Höchstens so viele Ordner werden gemerkt; der älteste fällt heraus
pub const MAX: usize = 10;

/// Pfad zum Vergleichen: Kleinbuchstaben, `\` als Trenner, ohne Trenner am Ende (Windows unterscheidet nicht)
pub fn normal(p: &str) -> String {
    let s = p.trim().replace('/', "\\").to_lowercase();
    let s = s.strip_prefix("\\\\?\\unc\\").map(|r| format!("\\\\{r}")).unwrap_or(s);
    let s = s.strip_prefix("\\\\?\\").map(str::to_string).unwrap_or(s);
    let t = s.trim_end_matches('\\');
    if t.is_empty() { s } else { t.to_string() }
}

/// Teile eines Pfads unterhalb der Wurzel: `c:\a\b` → [c:, a, b], `\\server\share\a` → [server, share, a], `/a` → [a]
fn teile(n: &str) -> Vec<&str> { n.split('\\').filter(|t| !t.is_empty()).collect() }

/// Liegt `p` in `basis` oder ist es `basis` selbst? (beide normalisiert)
fn in_ordner(p: &str, basis: &str) -> bool {
    !basis.is_empty() && (p == basis || p.starts_with(&format!("{basis}\\")))
}

/// Warum der Ordner nicht gemerkt wird; None = in Ordnung.
/// `home`: Benutzerordner; `system`: Windows-, Programm- und App-Datenordner.
pub fn zu_breit(pfad: &str, home: Option<&str>, system: &[String]) -> Option<&'static str> {
    let n = normal(pfad);
    if n.is_empty() { return Some("leer"); }
    let t = teile(&n);
    let unc = n.starts_with("\\\\");
    let laufwerk = t.first().is_some_and(|x| x.len() == 2 && x.ends_with(':'));
    // Wurzel: „C:\“, „\\server\freigabe“, „/“
    let tiefe = if unc { t.len().saturating_sub(2) } else if laufwerk { t.len() - 1 } else { t.len() };
    if tiefe == 0 { return Some("Das ist ein ganzes Laufwerk oder eine ganze Freigabe. Wähle den Ordner der Klasse darin."); }
    if let Some(h) = home.map(normal).filter(|h| !h.is_empty()) {
        if in_ordner(&h, &n) { return Some("Das ist dein Benutzerordner oder ein Ordner darüber. Wähle den Ordner der Klasse darin."); }
        let eltern = n.rfind('\\').map(|i| &n[..i]).unwrap_or("");
        if eltern == h { return Some("Das ist ein Ordner direkt im Benutzerordner (zum Beispiel Dokumente oder Desktop). Wähle einen Unterordner für die Klasse."); }
    }
    if system.iter().map(|s| normal(s)).any(|s| in_ordner(&n, &s) || in_ordner(&s, &n)) {
        return Some("Das ist ein Ordner von Windows oder von Programmen. Projekte gehören in den Tauschordner.");
    }
    None
}

/// `pfad` vorn einfügen (doppelte fallen weg, Vergleich ohne Groß/klein), höchstens `MAX`
pub fn dazu(liste: &[String], pfad: &str) -> Vec<String> {
    let n = normal(pfad);
    let mut r = vec![pfad.trim().to_string()];
    r.extend(liste.iter().filter(|x| normal(x) != n).cloned());
    r.truncate(MAX);
    r
}

/// `pfad` entfernen; None = alle
pub fn weg(liste: &[String], pfad: Option<&str>) -> Vec<String> {
    match pfad {
        None => Vec::new(),
        Some(p) => { let n = normal(p); liste.iter().filter(|x| normal(x) != n).cloned().collect() }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    const HOME: Option<&str> = Some("C:\\Users\\Lena");
    fn sys() -> Vec<String> { vec!["C:\\Windows".into(), "C:\\Program Files".into(), "C:\\Users\\Lena\\AppData".into()] }

    #[test]
    fn laufwerke_und_freigaben_sind_zu_breit() {
        for p in ["C:\\", "c:", "T:\\", "\\\\server\\tausch", "\\\\server\\tausch\\", "/", "\\\\?\\C:\\"] {
            assert!(zu_breit(p, HOME, &sys()).is_some(), "{p}");
        }
    }

    #[test]
    fn benutzer_und_systemordner_sind_zu_breit() {
        for p in ["C:\\Users", "C:\\Users\\Lena", "c:/users/lena/", "C:\\Users\\Lena\\Documents", "C:\\Users\\Lena\\Desktop",
                  "C:\\Windows\\Temp", "C:\\Program Files\\ProjektWerk", "C:\\Users\\Lena\\AppData\\Local\\x"] {
            assert!(zu_breit(p, HOME, &sys()).is_some(), "{p}");
        }
    }

    #[test]
    fn klassenordner_sind_in_ordnung() {
        for p in ["T:\\NIT\\8a", "\\\\server\\tausch\\NIT", "\\\\server\\tausch\\NIT\\8a\\", "C:\\Users\\Lena\\Documents\\NIT",
                  "D:\\Schule", "/home/lena/nit/8a", "\\\\?\\UNC\\server\\tausch\\8a"] {
            assert_eq!(zu_breit(p, HOME, &sys()), None, "{p}");
        }
    }

    #[test]
    fn liste_neueste_vorn_ohne_doppelte_hoechstens_max() {
        let mut l: Vec<String> = Vec::new();
        for i in 0..12 { l = dazu(&l, &format!("T:\\NIT\\{i}")); }
        assert_eq!(l.len(), MAX);
        assert_eq!(l[0], "T:\\NIT\\11");
        let l2 = dazu(&l, "t:/nit/5/");
        assert_eq!(l2.len(), MAX);
        assert_eq!(l2[0], "t:/nit/5/");
        assert_eq!(l2.iter().filter(|x| normal(x) == "t:\\nit\\5").count(), 1);
        assert_eq!(weg(&l2, Some("T:\\NIT\\5")).len(), MAX - 1);
        assert!(weg(&l2, None).is_empty());
    }
}
