import csv from '../data/cytaty.csv?raw';
import { myslNaDzien } from './powtorka.js';
import { wlaczone, sciezka } from './jezyki.js';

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

let CACHE;
export function wszystkie() {
  if (CACHE) return CACHE;
  const [, ...rows] = parseCSV(csv);
  return CACHE = rows
    .map(r => Object.fromEntries(KEYS.map((k, i) => [k, (r[i] ?? '').trim()])))
    .filter(c => ['zatwierdzony', 'opublikowany'].includes(c.status));
}

export function wJezyku(lang) {
  return wszystkie().filter(c => c.jezyk === lang.toUpperCase()).sort((a, b) => a.data.localeCompare(b.data));
}

export function opublikowane(lang) {
  const dzis = dzisiaj();
  return wJezyku(lang).filter(c => c.data <= dzis);
}

// Języki tej wersji strony: włączone (src/lib/jezyki.js) i z co najmniej jedną opublikowaną myślą.
export const jezykiStrony = () => wlaczone().filter(l => opublikowane(l).length > 0);

// Myśl dnia: ta z dzisiejszą datą (czas Warszawy); gdy jej brak – powtórka z archiwum. Strona budowana codziennie.
export function myslDnia(lang) {
  const lista = wJezyku(lang);
  return myslNaDzien(lista, dzisiaj()) ?? lista[0];
}

export const sciezkaMysli = c => sciezka(c.jezyk.toLowerCase(), 'mysl', c.id);

// Odpowiedniki myśli w innych językach: ta sama data publikacji (ID są niezależne w każdym języku).
// Wynik: { pl: '/pl/mysl/001/', en: '/en/thought/001/', … } – razem z samą myślą.
export function odpowiedniki(c) {
  const wynik = {};
  for (const l of jezykiStrony()) {
    const para = l === c.jezyk.toLowerCase() ? c : opublikowane(l).find(x => x.data === c.data);
    if (para) wynik[l] = sciezkaMysli(para);
  }
  return wynik;
}
