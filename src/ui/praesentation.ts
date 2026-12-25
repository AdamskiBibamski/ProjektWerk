/**
 * Präsentationsansicht (BP 2.3 (11)): Folien aus dem Projekt im Vollbild für den Beamer, dazu Vorbereiten
 * (Folien an und aus, Notizen) und Drucken als Handzettel mit Notizen. Die Folien sind immer hell und groß:
 * Beamer im Klassenzimmer zeigen dunkle Flächen schlecht.
 */
import { alleFolien, folieAn, redezeit, type Block, type Folie, type PraesentationEinstellungen } from '../core/praesentation';
import type { Projekt } from '../core/modell';
import { esc } from '../core/text';
import { isTauri } from '../platform';
import { bildUrl } from './bilder';
import { dialog } from './dialog';
import { symbolHtml } from './symbole';
import { streuSvg } from './forschung';
import { zahlText } from '../core/forschung';
import { diagrammBild } from './messreihe';

/** Folienfläche in CSS-Pixeln (16:9); skaliert auf den Bildschirm */
const B = 1280, H = 720;

const absatz = (t: string) => esc(t).replace(/\n/g, '<br>');

function blockHtml(b: Block): string {
  switch (b.art) {
    case 'titel': return `<div class="pf-titelblatt${b.foto && bildUrl(b.foto) ? ' mit-foto' : ''}">
        <div class="pf-titeltext"><h1>${esc(b.name)}</h1>${b.unter ? `<p class="pf-unter">${esc(b.unter)}</p>` : ''}
          ${b.team.length ? `<p class="pf-team">${b.team.map(esc).join(' · ')}</p>` : ''}${b.zeile ? `<p class="pf-zeile">${esc(b.zeile)}</p>` : ''}</div>
        ${b.foto && bildUrl(b.foto) ? `<img src="${bildUrl(b.foto)}" alt="">` : ''}</div>`;
    case 'text': return `<p class="pf-text${b.gross ? ' gross' : ''}">${absatz(b.text)}</p>`;
    case 'punkte': return `<ul class="pf-punkte">${b.punkte.map(p => `<li>${esc(p)}</li>`).join('')}</ul>`;
    case 'felder': return `<dl class="pf-felder">${b.felder.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${absatz(v)}</dd></div>`).join('')}</dl>`;
    case 'tabelle': return `<table class="pf-tabelle"><thead><tr>${b.kopf.map((k, i) => `<th${b.mitte?.includes(i) ? ' class="m"' : ''}>${esc(k)}</th>`).join('')}</tr></thead>
        <tbody>${b.zeilen.map(z => `<tr${z.ton ? ` class="ton-${z.ton}"` : ''}>${z.zellen.map((c, i) => `<td${b.mitte?.includes(i) ? ' class="m"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>
        ${b.rest ? `<p class="pf-rest">${esc(b.rest)}</p>` : ''}`;
    case 'balken': return `<div class="pf-balken${b.zeilen.some(z => z.hervor) ? '' : ' einfarbig'}">${b.zeilen.map(z => `<div class="pf-bzeile${z.hervor ? ' hervor' : ''}"><span class="pf-bname">${esc(z.name)}${z.hervor ? ' <b>gewählt</b>' : ''}</span>
        <span class="pf-bspur"><span style="width:${Math.max(0, Math.min(100, z.wert / z.max * 100)).toFixed(1)}%"></span></span><span class="pf-bwert">${esc(z.text)}</span></div>`).join('')}</div>`;
    case 'fotos': return `<div class="pf-fotos n${b.fotos.length}">${b.fotos.map(f => `<figure>${bildUrl(f.name) ? `<img src="${bildUrl(f.name)}" alt="${esc(f.unterschrift)}">` : '<div class="pf-fehlt">Foto fehlt</div>'}<figcaption>${esc(f.unterschrift)}</figcaption></figure>`).join('')}</div>`;
    case 'streu': return `<div class="pf-streu-raster"><div class="pf-diagramm pf-streu">${streuSvg(b.kw, b)}</div>
      <table class="pf-tabelle pf-kennwerte"><thead><tr><th>${esc(b.x || 'Stufe')}</th><th>Mittelwert</th><th>von … bis</th></tr></thead>
      <tbody>${b.kw.map(w => `<tr><td>${zahlText(w.stufe)}</td><td><b>${zahlText(w.mittel)}</b></td><td>${zahlText(w.min)} … ${zahlText(w.max)}</td></tr>`).join('')}</tbody></table></div>`;
    case 'versuch': return `<div class="pf-versuch${b.messreihe ? ' mit-diagramm' : ''}"><dl class="pf-felder">${b.felder.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${absatz(v)}</dd></div>`).join('')}</dl>${b.messreihe ? `<div class="pf-diagramm">${diagrammBild(b.messreihe, b.groesse)}</div>` : ''}</div>`;
    case 'kennzahlen': return `<div class="pf-zahlen">${b.werte.map(w => `<div class="${w.ton ? `ton-${w.ton}` : ''}"><b>${esc(w.zahl)}</b><span>${esc(w.text)}</span></div>`).join('')}</div>`;
    case 'ende': return `<div class="pf-ende"><h1>${esc(b.text)}</h1><p>${esc(b.unter)}</p></div>`;
  }
}

/** Eine Folie als HTML (feste Größe 1280 × 720) */
export function folieHtml(f: Folie, nr: number, von: number, projekt: string): string {
  const voll = f.bloecke.some(b => b.art === 'titel' || b.art === 'ende');
  return `<section class="pf${voll ? ' pf-voll' : ''}" data-folie="${esc(f.id)}" aria-label="Folie ${nr} von ${von}: ${esc(f.titel)}">
    ${voll ? '' : `<header><span class="pf-kapitel">${esc(f.kapitel)}</span><h2>${esc(f.titel)}</h2></header>`}
    <div class="pf-inhalt">${f.bloecke.length ? f.bloecke.map(blockHtml).join('') : '<p class="pf-text pf-leer">Diese Folie hat noch keinen Inhalt aus dem Projekt.</p>'}</div>
    ${voll ? '' : `<footer><span>${esc(projekt)}</span><span>${nr} / ${von}</span></footer>`}
  </section>`;
}

/* ───────── Vorbereiten ───────── */

export interface VorbereitenAktionen {
  schalten(id: string, an: boolean): void;
  notiz(id: string, text: string): void;
}

/** Folien an- und ausschalten, Notizen schreiben; Ergebnis: 'starten', 'drucken' oder '' */
export async function praesentationVorbereiten(p: Projekt, a: VorbereitenAktionen): Promise<{ was: 'starten' | 'drucken' | ''; ab: string }> {
  const folien = alleFolien(p); const e = p.doku.praesentation;
  let ab = '';
  const zeile = (f: Folie) => `<li class="pv-folie${folieAn(f, e) ? '' : ' aus'}" data-id="${esc(f.id)}">
      <label class="check"><input type="checkbox" data-pv-an="${esc(f.id)}"${folieAn(f, e) ? ' checked' : ''}><span><b>${esc(f.titel)}</b><small>${esc(f.kapitel)}${f.leer ? ' · noch ohne Inhalt aus dem Projekt' : ''}</small></span></label>
      <button type="button" class="knopf klein still" data-pv-ab="${esc(f.id)}" title="Präsentation mit dieser Folie beginnen">${symbolHtml('vorfuehren', 13)}Ab hier</button>
      <textarea data-pv-notiz="${esc(f.id)}" rows="2" maxlength="2000" placeholder="Notiz: Was sagst du zu dieser Folie? Wer spricht?" aria-label="Notiz zu ${esc(f.titel)}">${esc(e.notizen[f.id] ?? '')}</textarea>
    </li>`;
  const anzahl = () => folien.filter(f => folieAn(f, p.doku.praesentation)).length;
  const info = () => { const n = anzahl(); return `${n} ${n === 1 ? 'Folie' : 'Folien'} · etwa ${redezeit(folien.filter(f => folieAn(f, p.doku.praesentation)))} Minuten`; };
  const w = dialog({
    titel: 'Präsentation vorbereiten', abbruch: 'zu', breite: 760, klasse: 'pv',
    inhalt: `<p class="erklaerung">Die Folien entstehen aus eurem Projekt. Schaltet aus, was ihr nicht zeigen wollt, und schreibt euch Notizen dazu. Notizen seht nur ihr: in der Präsentation mit <kbd>N</kbd> und auf dem Handzettel.</p>
      <p class="pv-info" id="pvInfo">${info()}</p>
      <ol class="pv-liste">${folien.map(zeile).join('')}</ol>`,
    knoepfe: [{ wert: 'zu', text: 'Schließen' }, { wert: 'drucken', text: 'Handzettel drucken …' }, { wert: 'starten', text: 'Präsentation starten', art: 'primaer' }],
  });
  const d = document.querySelector<HTMLDialogElement>('dialog.pv')!;
  d.addEventListener('change', ev => {
    const t = ev.target as HTMLInputElement;
    if (t.dataset.pvAn) { a.schalten(t.dataset.pvAn, t.checked); t.closest('li')!.classList.toggle('aus', !t.checked); d.querySelector('#pvInfo')!.textContent = info(); }
  });
  d.addEventListener('focusout', ev => {
    const t = ev.target as HTMLTextAreaElement;
    if (t.dataset.pvNotiz !== undefined && (e.notizen[t.dataset.pvNotiz] ?? '') !== t.value.trim()) a.notiz(t.dataset.pvNotiz, t.value);
  });
  d.addEventListener('click', ev => {
    const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('[data-pv-ab]');
    if (b) { ab = b.dataset.pvAb!; d.querySelector<HTMLButtonElement>('footer [data-wert="starten"]')!.click(); }
  });
  const was = await w;
  // offene Notiz sichern (Schließen ohne Fokuswechsel)
  d.querySelectorAll<HTMLTextAreaElement>('[data-pv-notiz]').forEach(t => { if ((p.doku.praesentation.notizen[t.dataset.pvNotiz!] ?? '') !== t.value.trim()) a.notiz(t.dataset.pvNotiz!, t.value); });
  return { was: was === 'starten' || was === 'drucken' ? was : '', ab };
}

/* ───────── Vortrag ───────── */

async function vollbild(an: boolean): Promise<void> {
  try {
    if (isTauri()) { const { getCurrentWindow } = await import('@tauri-apps/api/window'); await getCurrentWindow().setFullscreen(an); return; }
    if (an && !document.fullscreenElement) await document.documentElement.requestFullscreen();
    if (!an && document.fullscreenElement) await document.exitFullscreen();
  } catch { /* Vollbild nicht erlaubt: dann eben im Fenster */ }
}
async function istVollbild(): Promise<boolean> {
  try { if (isTauri()) { const { getCurrentWindow } = await import('@tauri-apps/api/window'); return await getCurrentWindow().isFullscreen(); } } catch { /* */ }
  return !!document.fullscreenElement;
}

/**
 * Präsentation im Vollbild. Tasten: → Leertaste Bild↓ weiter, ← Bild↑ zurück, Pos1/Ende, N Notizen, F Vollbild,
 * B schwarz, Esc beenden. Klick rechts weiter, links zurück. Ergebnis, wenn sie endet.
 */
export function praesentieren(folien: readonly Folie[], notizen: Record<string, string>, projekt: string, ab = 0): Promise<void> {
  return new Promise(res => {
    let i = Math.max(0, Math.min(folien.length - 1, ab)); let notizAn = false; let schwarz = false;
    const start = Date.now();
    const d = document.createElement('dialog');
    d.className = 'praes'; d.setAttribute('aria-label', 'Präsentation');
    d.innerHTML = `<div class="pr-buehne"><div class="pr-folie" id="prFolie"></div></div>
      <div class="pr-schwarz" hidden></div>
      <aside class="pr-notiz" hidden aria-live="polite"></aside>
      <div class="pr-leiste" role="toolbar" aria-label="Präsentation steuern">
        <button type="button" data-pr="zurueck" title="Zurück (←)" aria-label="Zurück">${symbolHtml('folieZurueck', 20)}</button>
        <span class="pr-nr" aria-live="polite"></span>
        <button type="button" data-pr="weiter" title="Weiter (→, Leertaste)" aria-label="Weiter">${symbolHtml('folieWeiter', 20)}</button>
        <span class="pr-zeit mono" title="Seit Beginn der Präsentation">0:00</span>
        <span class="pr-luecke"></span>
        <button type="button" data-pr="notiz" title="Notizen zeigen (N). Achtung: Am Beamer sehen alle die Notizen." aria-label="Notizen">${symbolHtml('notizen', 17)}</button>
        <button type="button" data-pr="vollbild" title="Vollbild an und aus (F)" aria-label="Vollbild">${symbolHtml('vollbild', 17)}</button>
        <button type="button" data-pr="ende" title="Beenden (Esc)" aria-label="Beenden">${symbolHtml('schliessen', 17)}</button>
      </div>`;
    document.body.appendChild(d);
    const folie = d.querySelector<HTMLElement>('#prFolie')!; const nr = d.querySelector<HTMLElement>('.pr-nr')!;
    const notiz = d.querySelector<HTMLElement>('.pr-notiz')!; const leiste = d.querySelector<HTMLElement>('.pr-leiste')!;
    const anpassen = () => {
      const s = Math.min(window.innerWidth / B, window.innerHeight / H);
      folie.style.transform = `scale(${s})`;
    };
    const zeigen = () => {
      const f = folien[i];
      folie.innerHTML = folieHtml(f, i + 1, folien.length, projekt);
      nr.textContent = `${i + 1} / ${folien.length}`;
      const n = notizen[f.id] ?? '';
      notiz.innerHTML = n ? `<b>Notiz</b>${absatz(n)}` : '<span class="leer">Keine Notiz zu dieser Folie.</span>';
      notiz.hidden = !notizAn;
      (d.querySelector('[data-pr="zurueck"]') as HTMLButtonElement).disabled = i === 0;
      (d.querySelector('[data-pr="weiter"]') as HTMLButtonElement).disabled = i === folien.length - 1;
    };
    const gehe = (n: number) => { const j = Math.max(0, Math.min(folien.length - 1, n)); if (j !== i) { i = j; zeigen(); } };
    let ruhe = 0;
    const regen = () => { leiste.classList.add('sichtbar'); d.classList.remove('ruhig'); clearTimeout(ruhe); ruhe = window.setTimeout(() => { leiste.classList.remove('sichtbar'); d.classList.add('ruhig'); }, 2500); };
    const uhr = window.setInterval(() => { const s = Math.floor((Date.now() - start) / 1000); d.querySelector('.pr-zeit')!.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 1000);
    const ende = () => {
      clearInterval(uhr); clearTimeout(ruhe);
      window.removeEventListener('resize', anpassen); window.removeEventListener('keydown', tasten, true);
      d.close(); d.remove(); void vollbild(false); res();
    };
    const tasten = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.altKey || e.metaKey) { e.preventDefault(); e.stopPropagation(); return; }
      const t = e.key;
      const weiter = ['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(t), zurueck = ['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(t);
      if ((e.target as HTMLElement).closest('.pr-leiste button') && (t === ' ' || t === 'Enter')) return;
      let ok = true;
      if (weiter) { if (schwarz) schwarzSetzen(false); else gehe(i + 1); }
      else if (zurueck) { if (schwarz) schwarzSetzen(false); else gehe(i - 1); }
      else if (t === 'Home') gehe(0);
      else if (t === 'End') gehe(folien.length - 1);
      else if (t === 'n' || t === 'N') { notizAn = !notizAn; notiz.hidden = !notizAn; }
      else if (t === 'f' || t === 'F') void istVollbild().then(v => vollbild(!v));
      else if (t === 'b' || t === 'B' || t === '.') schwarzSetzen(!schwarz);
      else if (t === 'Escape') ende();
      else ok = false;
      if (ok) { e.preventDefault(); e.stopPropagation(); }
    };
    const schwarzSetzen = (an: boolean) => { schwarz = an; d.querySelector<HTMLElement>('.pr-schwarz')!.hidden = !an; };
    d.addEventListener('cancel', e => { e.preventDefault(); ende(); });
    d.addEventListener('mousemove', regen);
    d.addEventListener('click', e => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-pr]');
      if (b) {
        const w = b.dataset.pr;
        if (w === 'zurueck') gehe(i - 1); else if (w === 'weiter') gehe(i + 1);
        else if (w === 'notiz') { notizAn = !notizAn; notiz.hidden = !notizAn; }
        else if (w === 'vollbild') void istVollbild().then(v => vollbild(!v));
        else if (w === 'ende') ende();
        return;
      }
      if ((e.target as HTMLElement).closest('.pr-notiz')) return;
      if (schwarz) { schwarzSetzen(false); return; }
      gehe(e.clientX < window.innerWidth / 3 ? i - 1 : i + 1);
    });
    window.addEventListener('resize', anpassen);
    window.addEventListener('keydown', tasten, true);
    d.showModal();
    anpassen(); zeigen(); regen();
    d.tabIndex = -1; d.focus();
    void vollbild(true).then(() => setTimeout(anpassen, 150));
  });
}

/* ───────── Handzettel ───────── */

/** Alle Folien zum Drucken (Druckdialog: auch „Als PDF speichern“); mit Notizen darunter */
export function handzettelDrucken(folien: readonly Folie[], notizen: Record<string, string>, projekt: string): void {
  document.querySelectorAll('.pr-druck').forEach(x => x.remove());
  const h = document.createElement('div');
  h.className = 'pr-druck';
  h.innerHTML = folien.map((f, i) => `<div class="pr-druckseite"><div class="pr-druckfolie">${folieHtml(f, i + 1, folien.length, projekt)}</div>
    ${notizen[f.id] ? `<div class="pr-drucknotiz"><b>Notiz</b><p>${absatz(notizen[f.id])}</p></div>` : ''}</div>`).join('');
  document.body.appendChild(h); document.body.classList.add('druckt-folien');
  const weg = () => { h.remove(); document.body.classList.remove('druckt-folien'); window.removeEventListener('afterprint', weg); };
  window.addEventListener('afterprint', weg);
  // Bilder laden lassen, dann drucken
  void Promise.all([...h.querySelectorAll('img')].map(img => img.complete ? null : new Promise(r => { img.onload = img.onerror = r; }))).then(() => {
    window.print();
  });
}
