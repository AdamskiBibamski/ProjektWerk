/**
 * Symbole: Lucide, lokal mitgebündelt (Designsystem 6). Strich 2, runde Enden, Farbe aus `currentColor`.
 * Nur die hier eingetragenen Symbole landen in der App.
 */
import {
  ArrowUpDown, BadgeCheck, BookOpen, CalendarPlus, Camera, Check, ChevronDown, CircleCheck, CircleQuestionMark, ClipboardCheck,
  FileBadge, FileClock, FileText, FolderOpen, Grid3x3, HardDrive, Lightbulb, ListChecks, ListPlus, Lock, Menu,
  MessagesSquare, PanelRightClose, PanelRightOpen, Paperclip, PenLine, Plus, Presentation, RotateCcw, Save, Scale,
  SlidersHorizontal, SquareKanban, Target, User, UserPlus, Workflow, X, Undo2, Redo2, ArrowUp, ArrowDown, Trash, Package, Route, Wand, RotateCw, Ruler, Award, NotebookPen, Hammer, Users, Send, FileDown,
  School, MessageSquareText, FileSpreadsheet, RefreshCw, ArrowLeft, Hand, Compass, ChevronLeft, ChevronRight, StickyNote, Maximize, MonitorPlay, NotebookText, PencilRuler, Calculator, FlaskConical,
  ClipboardList, Flag, Sunrise, Sunset,
  type IconNode,
} from 'lucide';

const REGISTER = {
  beleg: BadgeCheck, auftrag: Target, anforderungen: ListChecks, loesung: Lightbulb, planen: ClipboardList, umsetzung: SquareKanban, sprintende: Flag, pruefen: ClipboardCheck, doku: FileText,
  stundenbeginn: Sunrise, stundenende: Sunset,
  vorlage: FileBadge, hilfe: CircleQuestionMark, pfeilRunter: ChevronDown, menue: Menu, einklappen: PanelRightClose, ausklappen: PanelRightOpen,
  auswahl: SlidersHorizontal, verlauf: FileClock, check: CircleCheck, schliessen: X, ordner: HardDrive, person: User, team: Users,
  personNeu: UserPlus, termin: CalendarPlus, plus: Plus, sortieren: ArrowUpDown, backlog: ListPlus, funktion: Workflow,
  kasten: Grid3x3, bewertung: Scale, standup: MessagesSquare, foto: Camera, anhang: Paperclip, vorfuehren: Presentation,
  rueckblick: RotateCcw, kapitel: BookOpen, reflexion: PenLine, oeffnen: FolderOpen, speichern: Save, schloss: Lock, haken: Check,
  rueck: Undo2, vor: Redo2, hoch: ArrowUp, runter: ArrowDown, loeschen: Trash, paket: Package, variante: Route, uebernehmen: Wand,
  drehen: RotateCw, messen: Ruler, tagebuch: NotebookPen, nachbessern: Hammer, produkt: Award, abgeben: Send, pdf: FileDown,
  klasse: School, rueckmeldung: MessageSquareText, tabelle: FileSpreadsheet, neuLaden: RefreshCw, zurueck: ArrowLeft, hand: Hand, rundgang: Compass,
  folieZurueck: ChevronLeft, folieWeiter: ChevronRight, notizen: StickyNote, vollbild: Maximize, praesentation: MonitorPlay,
  heft: NotebookText, skizze: PencilRuler, rechnung: Calculator, versuch: FlaskConical,
} satisfies Record<string, IconNode>;

export type SymbolName = keyof typeof REGISTER;

const SVG = 'http://www.w3.org/2000/svg';

/** Symbol als SVG-Element in der gewünschten Größe (13/15/17/20 px nach Designsystem) */
export function symbol(name: SymbolName, groesse = 15): SVGSVGElement {
  const s = document.createElementNS(SVG, 'svg');
  for (const [k, v] of Object.entries({ width: groesse, height: groesse, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) s.setAttribute(k, String(v));
  for (const [tag, attrs] of REGISTER[name]) {
    const e = document.createElementNS(SVG, tag);
    for (const [k, v] of Object.entries(attrs)) if (v !== undefined) e.setAttribute(k, String(v));
    s.appendChild(e);
  }
  return s;
}

/** Symbol als HTML-Text, für Vorlagen in innerHTML */
export const symbolHtml = (name: SymbolName, groesse = 15): string => symbol(name, groesse).outerHTML;
