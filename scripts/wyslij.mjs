// Planuje w Kit jutrzejszy mail z myślą dnia na 5:00 czasu lokalnego języka
// (PL, EN, IT, FR, DE – Warszawa; ES, PT – Buenos Aires / São Paulo; src/lib/jezyki.js).
// Uruchamiane codziennie przez GitHub Actions (.github/workflows/mail.yml).
// Wymaga sekretu KIT_API_KEY. Opcjonalnie: KIT_TEMPLATE_ID (szablon typu „Starting point”),
// MAIL_OD (pierwszy dzień wysyłki), DATA (ręcznie: RRRR-MM-DD), PROBA=1 (tylko podgląd, bez wysyłki).
// LANG_MAIL=pl|en|it|es|pt|fr|de. Mail idzie tylko do segmentu danego języka: KIT_SEGMENT_XX albo segment z src/lib/jezyki.js.
// Język bez segmentu – nic nie wysyłamy (bez segmentu mail poszedłby do wszystkich).
import fs from 'fs';
import { parseCSV, mail } from './mail.mjs';
import { myslNaDzien } from '../src/lib/powtorka.js';
import { JEZYKI } from '../src/lib/jezyki.js';

const API = 'https://api.kit.com/v4';
const KEY = process.env.KIT_API_KEY;
const MAIL_OD = process.env.MAIL_OD || '2026-11-26';
const LANG = (process.env.LANG_MAIL || 'pl').toLowerCase();
if (!JEZYKI[LANG]) { console.error('Nieznany język:', LANG); process.exit(1); }
const { strefa: STREFA, godzina: GODZINA } = JEZYKI[LANG].mail;
const SEGMENT = process.env[`KIT_SEGMENT_${LANG.toUpperCase()}`] || JEZYKI[LANG].segment;

function jutro() {
  const d = new Date(Date.now() + 24 * 3600 * 1000);
  return d.toLocaleDateString('sv-SE', { timeZone: STREFA });
}

// Godzina wysyłki (np. 5:00) w strefie języka dla danej daty jako ISO UTC (uwzględnia czas letni).
function godzinaWysylki(data) {
  for (let off = -14; off <= 14; off++) {
    const utc = new Date(Date.parse(`${data}T${String(GODZINA).padStart(2, '0')}:00:00Z`) - off * 3600000);
    const lok = utc.toLocaleString('sv-SE', { timeZone: STREFA, hour12: false });
    if (lok.startsWith(`${data} ${String(GODZINA).padStart(2, '0')}:00`)) return utc.toISOString();
  }
  throw new Error('Nie umiem policzyć godziny wysyłki dla ' + data);
}

async function kit(path, opts = {}) {
  const r = await fetch(API + path, {
    ...opts,
    headers: { 'X-Kit-Api-Key': KEY, 'Accept': 'application/json', 'Content-Type': 'application/json', ...(opts.headers || {}) },
  });
  const txt = await r.text();
  if (!r.ok) throw new Error(`Kit ${opts.method || 'GET'} ${path}: ${r.status} ${txt}`);
  return txt ? JSON.parse(txt) : {};
}

async function znajdz(opis) {
  let after = null;
  for (let i = 0; i < 20; i++) {
    const q = `/broadcasts?per_page=500${after ? `&after=${after}` : ''}`;
    const res = await kit(q);
    const b = (res.broadcasts || []).find(b => b.description === opis);
    if (b) return b;
    if (!res.pagination?.has_next_page) return null;
    after = res.pagination.end_cursor;
  }
  return null;
}

const data = process.env.DATA || jutro();
if (data < MAIL_OD) { console.log(`Pomijam ${data}: wysyłka startuje ${MAIL_OD}.`); process.exit(0); }

const wszystkie = parseCSV(fs.readFileSync(new URL('../src/data/cytaty.csv', import.meta.url), 'utf8'));
// Myśl na ten dzień; gdy jej brak – powtórka z archiwum (src/lib/powtorka.js).
const c = myslNaDzien(wszystkie.filter(x => x.jezyk === LANG.toUpperCase() && ['zatwierdzony', 'opublikowany'].includes(x.status)), data);
if (!c) { console.log(`Brak myśli ${LANG.toUpperCase()} na ${data} – nic nie wysyłam.`); process.exit(0); }

const szablonId = process.env.KIT_TEMPLATE_ID ? Number(process.env.KIT_TEMPLATE_ID) : null;
// Klasyczny szablon Kit sam dodaje stopkę z rezygnacją i adresem.
const m = mail(c, LANG, { stopkaKit: !szablonId });
const opis = `mysl-dnia-${LANG}-${data}`;
const szablon = szablonId;
// Szablon „Starting point” bierze cały HTML; klasyczny – tylko treść <body>.
const tresc = szablon ? m.html : m.html.replace(/^[\s\S]*<body[^>]*>/, '').replace(/<\/body>[\s\S]*$/, '');
const sendAt = godzinaWysylki(data);

console.log(`${data} | ${m.subject} | wysyłka ${sendAt}`);
if (process.env.PROBA) { fs.writeFileSync('podglad-maila.html', m.html); console.log('PROBA: zapisano podglad-maila.html, nic nie wysłano.'); process.exit(0); }
if (!KEY) { console.error('Brak KIT_API_KEY.'); process.exit(1); }
if (!JEZYKI[LANG].publiczny) { console.log(`${LANG.toUpperCase()} jeszcze niepubliczny (src/lib/jezyki.js) – nie wysyłam.`); process.exit(0); }
if (!SEGMENT) { console.log(`::warning::Brak segmentu Kit dla ${LANG.toUpperCase()} (src/lib/jezyki.js) – bez segmentu mail poszedłby do wszystkich. Nie wysyłam.`); process.exit(0); }
const istniejacy = await znajdz(opis);
if (istniejacy && !process.env.NADPISZ) { console.log('Już zaplanowany – pomijam.'); process.exit(0); }

const body = {
  subject: m.subject,
  preview_text: m.preheader,
  description: opis,
  content: tresc,
  public: false,
  published_at: sendAt,
  send_at: sendAt,
  subscriber_filter: [{ all: [{ type: 'segment', ids: [Number(SEGMENT)] }] }],
};
if (szablon) body.email_template_id = szablon;
const res = istniejacy
  ? await kit(`/broadcasts/${istniejacy.id}`, { method: 'PUT', body: JSON.stringify(body) })
  : await kit('/broadcasts', { method: 'POST', body: JSON.stringify(body) });
console.log(`${istniejacy ? 'Zaktualizowano' : 'Zaplanowano'} broadcast ${res.broadcast?.id} (${res.broadcast?.status}).`);
