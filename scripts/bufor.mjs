// Sprawdza, na ile dni do przodu są nowe myśli (języki publiczne z src/lib/jezyki.js).
// Uruchamiane codziennie po rebuildzie (.github/workflows/codzienna-mysl.yml).
// Ostrzeżenie = nieudany przebieg w GitHub Actions → GitHub wysyła mail do właściciela repo.
// < 30 dni: ostrzeżenie w poniedziałki; < 7 dni: codziennie; po końcu zapasu: w poniedziałki. Strona i mail działają dalej (powtórki).
import fs from 'fs';
import { parseCSV } from './mail.mjs';
import { dni } from '../src/lib/powtorka.js';
import { KOLEJNOSC, JEZYKI } from '../src/lib/jezyki.js';

const dzis = process.env.DZIS || new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' });
const poniedzialek = new Date(dzis + 'T12:00:00Z').getUTCDay() === 1;
const wszystkie = parseCSV(fs.readFileSync(new URL('../src/data/cytaty.csv', import.meta.url), 'utf8'))
  .filter(c => ['zatwierdzony', 'opublikowany'].includes(c.status));

let alarm = false;
for (const lang of KOLEJNOSC.filter(l => JEZYKI[l].publiczny).map(l => l.toUpperCase())) {
  // Liczy ciągły zapas od dziś: pierwsza data bez nowej myśli kończy zapas (luki w kalendarzu też się liczą).
  const daty = new Set(wszystkie.filter(c => c.jezyk === lang).map(c => c.data));
  let d = dzis;
  while (daty.has(d)) d = new Date(Date.parse(d + 'T12:00:00Z') + 86400000).toISOString().slice(0, 10);
  const ostatnia = d === dzis ? '' : new Date(Date.parse(d + 'T12:00:00Z') - 86400000).toISOString().slice(0, 10);
  const zostalo = ostatnia ? dni(dzis, ostatnia) : -1;
  console.log(`${lang}: nowe myśli bez przerwy do ${ostatnia || 'brak'}, zostało ${zostalo} dni.`);
  if ((zostalo >= 0 && zostalo < 7) || (zostalo < 30 && poniedzialek)) {
    alarm = true;
    console.log(`::error::Myśli ${lang} zostało na ${Math.max(zostalo, 0)} dni (do ${ostatnia}). Potem strona i mail pokazują powtórki z archiwum. Dopisz kolejne myśli do src/data/cytaty.csv.`);
  }
}
process.exit(alarm ? 1 : 0);
