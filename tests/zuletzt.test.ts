import { describe, it, expect } from 'vitest';
import { ZULETZT_MAX, zuletztDazu, zuletztLesen, zuletztName, zuletztWeg, type ZuletztEintrag } from '../src/core/zuletzt';

const o = (pfad: string): ZuletztEintrag => ({ art: 'ordner', pfad });
const p = (pfad: string): ZuletztEintrag => ({ art: 'paket', pfad });

describe('Zuletzt geöffnet', () => {
  it('neueste zuerst, höchstens fünf, nichts doppelt', () => {
    let l: ZuletztEintrag[] = [];
    for (let i = 1; i <= 7; i++) l = zuletztDazu(l, o(`T:\\9b\\Team_${i}`));
    expect(l.length).toBe(ZULETZT_MAX); expect(l[0].pfad).toBe('T:\\9b\\Team_7');
    l = zuletztDazu(l, o('t:/9B/team_5/'));
    expect(l.length).toBe(ZULETZT_MAX); expect(l.map(e => zuletztName(e).name)).toEqual(['team_5', 'Team_7', 'Team_6', 'Team_4', 'Team_3']);
  });
  it('Ordner und Paket sind verschiedene Einträge; Entfernen nimmt nur den einen', () => {
    const l = [p('C:\\a\\Kran.pwz'), o('C:\\a\\Kran')];
    expect(zuletztWeg(l, p('c:\\A\\kran.pwz'))).toEqual([o('C:\\a\\Kran')]);
  });
  it('liest nur Brauchbares', () => {
    expect(zuletztLesen(null)).toEqual([]); expect(zuletztLesen('kaputt')).toEqual([]); expect(zuletztLesen('{"a":1}')).toEqual([]);
    const roh = [p('C:\\a.pwz'), p('C:\\a.exe'), { art: 'download', pfad: 'x' }, null, o(''), { ...o('\\\\server\\tausch\\Team'), mehr: 1 }, p('c:\\A.pwz')];
    expect(zuletztLesen(JSON.stringify(roh))).toEqual([p('C:\\a.pwz'), o('\\\\server\\tausch\\Team')]);
  });
  it('Name und Ordner darüber', () => {
    expect(zuletztName(p('T:\\9b\\Kran.pwz'))).toEqual({ name: 'Kran.pwz', ordner: '9b' });
    expect(zuletztName(o('Team_Blau'))).toEqual({ name: 'Team_Blau', ordner: '' });
  });
});
