import '@fontsource/ibm-plex-sans/latin-400.css';
import '@fontsource/ibm-plex-sans/latin-500.css';
import '@fontsource/ibm-plex-sans/latin-600.css';
import '@fontsource/ibm-plex-sans/latin-700.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import './styles.css';
import { appStarten } from './app';

appStarten().catch((err: unknown) => {
  const p = document.createElement('p');
  p.className = 'startfehler';
  p.textContent = 'ProjektWerk konnte nicht starten: ' + String(err instanceof Error ? err.message : err);
  document.body.replaceChildren(p);
});
