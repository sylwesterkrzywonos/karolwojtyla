// Strony „Na okazje” (ślub, chrzest, pogrzeb, święta…). Teksty: src/okazje/<język>.js.
//
// Pola wpisu:
//   k      – wspólny klucz okazji we wszystkich językach (łączy wersje językowe w hreflang)
//   slug   – adres w danym języku; po publikacji nie zmieniać
//   temat  – slugi tematów, które ta strona zastępuje (żeby nie było dwóch podobnych stron, np. Wielkanoc)
//   c      – [ID cytatu z src/data/cytaty.csv, nasz komentarz]; treść cytatu zawsze idzie z CSV
//   rada   – [nagłówek, akapit]; faq – [[pytanie, odpowiedź], …]
//
// Cytat bez zatwierdzonego wiersza w CSV po prostu się nie pokazuje. Cytat z przyszłą datą publikacji jest widoczny
// od razu, ale link do strony myśli dostaje dopiero po jej publikacji.
import pl from '../okazje/pl.js';
import en from '../okazje/en.js';
import it from '../okazje/it.js';
import es from '../okazje/es.js';
import pt from '../okazje/pt.js';
import fr from '../okazje/fr.js';
import de from '../okazje/de.js';
import { wJezyku, opublikowane, jezykiStrony } from './cytaty.js';
import { sciezka } from './jezyki.js';

// Francuskie twarde spacje przed ? ! : ; » i po «.
const francuski = x => typeof x === 'string' ? x.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')
  : Array.isArray(x) ? x.map(francuski)
  : Object.fromEntries(Object.entries(x).map(([k, v]) => [k, francuski(v)]));

const DANE = { pl, en, it, es, pt, fr: francuski(fr), de };
const CACHE = {};

export function okazje(lang) {
  if (CACHE[lang]) return CACHE[lang];
  const wgId = new Map(wJezyku(lang).map(c => [c.id, c]));
  const naStronie = new Set(opublikowane(lang).map(c => c.id));
  return CACHE[lang] = (DANE[lang] || []).map(o => ({
    ...o,
    cytaty: o.c.filter(([id]) => wgId.has(id)).map(([id, uwaga]) => ({ c: wgId.get(id), uwaga, maStrone: naStronie.has(id) })),
  }));
}

export const sciezkaOkazji = (lang, o) => sciezka(lang, 'okazje', o.slug);
export const okazjeMysli = (c, lang) => okazje(lang).filter(o => o.cytaty.some(x => x.c.id === c.id));
export const zastapioneTematy = lang => new Set((DANE[lang] || []).flatMap(o => o.temat || []));

// Ta sama okazja w innych językach: { pl: '/pl/okazje/slub/', en: '/en/occasions/wedding/', … }
export function odpowiednikiOkazji(k) {
  return Object.fromEntries(jezykiStrony().flatMap(l => {
    const o = okazje(l).find(x => x.k === k);
    return o ? [[l, sciezkaOkazji(l, o)]] : [];
  }));
}
