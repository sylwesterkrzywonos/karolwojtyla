import csv from '../data/cytaty.csv?raw';

function parseCSV(text) {
  const rows = []; let row = []; let f = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { f += '"'; i++; }
      else if (c === '"') q = false;
      else f += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; }
    else if (c !== '\r') f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows.filter(r => r.some(x => x.trim()));
}

const KEYS = ['id','data','jezyk','cytat','kontekst','komentarz','dokument','nr','dataDokumentu','link','tematy','status','uwagi'];

// Podgląd przyszłej daty: PODGLAD_DATA=2027-01-15 npm run build
function dzisiaj() {
  return process.env.PODGLAD_DATA || new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' });
}

export function wszystkie() {
  const [, ...rows] = parseCSV(csv);
  return rows
    .map(r => Object.fromEntries(KEYS.map((k, i) => [k, (r[i] ?? '').trim()])))
    .filter(c => ['zatwierdzony', 'opublikowany'].includes(c.status));
}

export function wJezyku(lang) {
  return wszystkie().filter(c => c.jezyk === lang.toUpperCase()).sort((a, b) => a.data.localeCompare(b.data));
}

// Myśl dnia: najnowsza z datą publikacji <= dziś (czas Warszawy). Strona budowana codziennie.
export function myslDnia(lang) {
  const dzis = dzisiaj();
  const lista = wJezyku(lang);
  const dostepne = lista.filter(c => c.data <= dzis);
  return dostepne.at(-1) ?? lista[0];
}

export function opublikowane(lang) {
  const dzis = dzisiaj();
  return wJezyku(lang).filter(c => c.data <= dzis);
}

// Odpowiednik myśli w drugim języku (ścieżka) albo null.
export function paraMysli(c) {
  const drugi = c.jezyk.toLowerCase() === 'pl' ? 'en' : 'pl';
  const para = opublikowane(drugi).find(x => x.data === c.data);
  return para ? (drugi === 'pl' ? `/pl/mysl/${para.id}/` : `/en/thought/${para.id}/`) : null;
}

// Odpowiednik myśli w drugim języku: ta sama data publikacji (ID są niezależne w PL i EN).
export function wDrugimJezyku(c) {
  const drugi = c.jezyk.toLowerCase() === 'pl' ? 'en' : 'pl';
  const para = opublikowane(drugi).find(x => x.data === c.data);
  if (para) return drugi === 'pl' ? `/pl/mysl/${para.id}/` : `/en/thought/${para.id}/`;
  return drugi === 'pl' ? '/pl/' : '/en/';
}
