/**
 * Ausklappmenüs der Kopfzeile (Designsystem 8.4): öffnen per Klick oder Pfeil runter, Pfeiltasten wandern,
 * Esc schließt und gibt den Fokus an den Knopf zurück, Klick daneben schließt.
 */
const offen: { knopf: HTMLElement; menu: HTMLElement }[] = [];

const eintraege = (menu: HTMLElement) =>
  [...menu.querySelectorAll<HTMLButtonElement>('[role^="menuitem"]')].filter(b => !b.disabled && b.offsetParent !== null);

export function alleMenusSchliessen(fokusZurueck = false): boolean {
  if (!offen.length) return false;
  for (const { knopf, menu } of offen.splice(0)) {
    menu.hidden = true; knopf.setAttribute('aria-expanded', 'false');
    if (fokusZurueck) knopf.focus();
  }
  return true;
}

export function menuAnmelden(knopf: HTMLElement, menu: HTMLElement): void {
  const oeffnen = (erstes: boolean) => {
    alleMenusSchliessen();
    menu.hidden = false; knopf.setAttribute('aria-expanded', 'true');
    offen.push({ knopf, menu });
    if (erstes) eintraege(menu)[0]?.focus();
  };
  knopf.addEventListener('click', e => {
    e.stopPropagation();
    if (!menu.hidden) alleMenusSchliessen(); else oeffnen(e.detail === 0);
  });
  knopf.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); oeffnen(true); } });
  menu.addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest('[role^="menuitem"]') as HTMLButtonElement | null;
    // Auswahl im Menü (Farbschema, Größe) lässt es offen, damit man vergleichen kann; Befehle schließen es
    if (b && !b.disabled && b.getAttribute('role') === 'menuitem') alleMenusSchliessen();
    e.stopPropagation();
  });
  menu.addEventListener('keydown', e => {
    const l = eintraege(menu), i = l.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); l[(i + 1) % l.length]?.focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); l[(i - 1 + l.length) % l.length]?.focus(); }
    else if (e.key === 'Home') { e.preventDefault(); l[0]?.focus(); }
    else if (e.key === 'End') { e.preventDefault(); l[l.length - 1]?.focus(); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); alleMenusSchliessen(true); }
    else if (e.key === 'Tab') alleMenusSchliessen();
  });
}

document.addEventListener('click', () => alleMenusSchliessen());
