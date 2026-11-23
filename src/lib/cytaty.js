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
  const dzis = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' });
  const lista = wJezyku(lang);
  const dostepne = lista.filter(c => c.data <= dzis);
  return dostepne.at(-1) ?? lista[0];
}

export function opublikowane(lang) {
  const dzis = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' });
  return wJezyku(lang).filter(c => c.data <= dzis);
}
