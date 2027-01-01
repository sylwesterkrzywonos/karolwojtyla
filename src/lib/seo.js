// Wspólne funkcje SEO: ścieżki, skracanie tekstów, tematy, dane strukturalne (schema.org).
import { opublikowane, sciezkaMysli } from './cytaty.js';
import { JEZYKI, sciezka } from './jezyki.js';
import { zastapioneTematy, sciezkaOkazji } from './okazje.js';
export { sciezkaMysli };

export const SITE = 'https://karolwojtyla.pl';
export const MIN_TEMAT = 3; // strona tematu powstaje dopiero od 3 opublikowanych myśli

export const sciezkaTematow = lang => sciezka(lang, 'tematy');
export const sciezkaOg = c => `/og/${c.jezyk.toLowerCase()}/${c.id}.png`;

// Skraca tekst do n znaków na granicy słowa.
export function skroc(s, n) {
  s = String(s || '').replace(/\s+/g, ' ').trim();
  if (s.length <= n) return s;
  const cut = s.slice(0, n - 1);
  return cut.slice(0, cut.lastIndexOf(' ') > n * 0.6 ? cut.lastIndexOf(' ') : cut.length).replace(/[\s,;:.–-]+$/, '') + '…';
}

const ZNAKI = { ą: 'a', ć: 'c', ę: 'e', ł: 'l', ń: 'n', ó: 'o', ś: 's', ź: 'z', ż: 'z', ß: 'ss', œ: 'oe', æ: 'ae' };
export function slug(s) {
  return s.toLowerCase().replace(/[ąćęłńóśźżßœæ]/g, z => ZNAKI[z]).normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export const tematyMysli = c => c.tematy.split(/[,;]/).map(t => t.trim()).filter(Boolean);

// Tematy z co najmniej MIN_TEMAT opublikowanymi myślami, od najliczniejszych.
export function tematy(lang) {
  const mapa = new Map();
  for (const c of opublikowane(lang)) {
    for (const t of tematyMysli(c)) {
      const s = slug(t);
      if (!mapa.has(s)) mapa.set(s, { slug: s, nazwa: t, cytaty: [] });
      mapa.get(s).cytaty.push(c);
    }
  }
  // Temat, który ma własną stronę „Na okazje” (np. Wielkanoc), nie dostaje drugiej, podobnej strony.
  const zastapione = zastapioneTematy(lang);
  return [...mapa.values()].filter(t => t.cytaty.length >= MIN_TEMAT && !zastapione.has(t.slug))
    .sort((a, b) => b.cytaty.length - a.cytaty.length || a.nazwa.localeCompare(b.nazwa, lang));
}

const JP2 = {
  pl: { '@type': 'Person', name: 'św. Jan Paweł II', alternateName: 'Karol Wojtyła', sameAs: ['https://www.wikidata.org/wiki/Q989', 'https://pl.wikipedia.org/wiki/Jan_Pawe%C5%82_II'] },
  en: { '@type': 'Person', name: 'Pope St John Paul II', alternateName: 'Karol Wojtyła', sameAs: ['https://www.wikidata.org/wiki/Q989', 'https://en.wikipedia.org/wiki/Pope_John_Paul_II'] },
  it: { '@type': 'Person', name: 'San Giovanni Paolo II', alternateName: 'Karol Wojtyła', sameAs: ['https://www.wikidata.org/wiki/Q989', 'https://it.wikipedia.org/wiki/Papa_Giovanni_Paolo_II'] },
  es: { '@type': 'Person', name: 'San Juan Pablo II', alternateName: 'Karol Wojtyła', sameAs: ['https://www.wikidata.org/wiki/Q989', 'https://es.wikipedia.org/wiki/Juan_Pablo_II'] },
  pt: { '@type': 'Person', name: 'São João Paulo II', alternateName: 'Karol Wojtyła', sameAs: ['https://www.wikidata.org/wiki/Q989', 'https://pt.wikipedia.org/wiki/Papa_Jo%C3%A3o_Paulo_II'] },
  fr: { '@type': 'Person', name: 'Saint Jean-Paul II', alternateName: 'Karol Wojtyła', sameAs: ['https://www.wikidata.org/wiki/Q989', 'https://fr.wikipedia.org/wiki/Jean-Paul_II'] },
  de: { '@type': 'Person', name: 'Heiliger Johannes Paul II.', alternateName: 'Karol Wojtyła', sameAs: ['https://www.wikidata.org/wiki/Q989', 'https://de.wikipedia.org/wiki/Johannes_Paul_II.'] },
};
const LOC = Object.fromEntries(Object.entries(JEZYKI).map(([l, j]) => [l, j.loc]));
const abs = p => new URL(p, SITE).href;

export function ldWitryna(lang, nazwa, opis) {
  return {
    '@type': 'WebSite', '@id': abs(`/${lang}/#witryna`), url: abs(`/${lang}/`), name: nazwa, description: opis,
    inLanguage: LOC[lang], about: JP2[lang],
  };
}

function okruszki(id, elementy) {
  return {
    '@type': 'BreadcrumbList', '@id': id,
    itemListElement: elementy.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(p) })),
  };
}

export function ldMysl(c, lang, tytul, T) {
  const url = abs(sciezkaMysli(c));
  const arch = sciezka(lang, 'archiwum');
  return [
    {
      '@type': 'WebPage', '@id': url, url, name: tytul, inLanguage: LOC[lang], datePublished: c.data,
      isPartOf: { '@id': abs(`/${lang}/#witryna`) }, primaryImageOfPage: abs(sciezkaOg(c)),
      breadcrumb: { '@id': url + '#okruszki' }, mainEntity: { '@id': url + '#cytat' },
    },
    {
      '@type': 'Quotation', '@id': url + '#cytat', text: c.cytat, inLanguage: LOC[lang], creator: JP2[lang],
      keywords: tematyMysli(c).join(', ') || undefined,
      isBasedOn: { '@type': 'CreativeWork', name: c.dokument, url: c.link || undefined, datePublished: c.dataDokumentu || undefined, author: JP2[lang] },
    },
    okruszki(url + '#okruszki', [[T.nazwa, `/${lang}/`], [T.archiwum, arch], [skroc(c.cytat, 60), sciezkaMysli(c)]]),
  ];
}

export function ldTemat(lang, temat, tytul, T) {
  const p = sciezkaTematow(lang) + temat.slug + '/';
  const url = abs(p);
  return [
    {
      '@type': 'CollectionPage', '@id': url, url, name: tytul, inLanguage: LOC[lang],
      isPartOf: { '@id': abs(`/${lang}/#witryna`) }, about: JP2[lang], breadcrumb: { '@id': url + '#okruszki' },
      mainEntity: {
        '@type': 'ItemList', numberOfItems: temat.cytaty.length,
        itemListElement: temat.cytaty.map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(sciezkaMysli(c)) })),
      },
    },
    okruszki(url + '#okruszki', [[T.nazwa, `/${lang}/`], [T.tematy, sciezkaTematow(lang)], [temat.nazwa, p]]),
  ];
}

export function ldOkazja(lang, o, T) {
  const p = sciezkaOkazji(lang, o);
  const url = abs(p);
  return [
    {
      '@type': 'CollectionPage', '@id': url, url, name: o.h1, description: o.opis, inLanguage: LOC[lang],
      isPartOf: { '@id': abs(`/${lang}/#witryna`) }, about: JP2[lang], breadcrumb: { '@id': url + '#okruszki' },
      mainEntity: {
        '@type': 'ItemList', numberOfItems: o.cytaty.length,
        itemListElement: o.cytaty.map(({ c }, i) => ({
          '@type': 'ListItem', position: i + 1,
          item: {
            '@type': 'Quotation', text: c.cytat, inLanguage: LOC[lang], creator: JP2[lang],
            isBasedOn: { '@type': 'CreativeWork', name: c.dokument, url: c.link || undefined, datePublished: c.dataDokumentu || undefined },
          },
        })),
      },
    },
    {
      '@type': 'FAQPage', '@id': url + '#pytania', inLanguage: LOC[lang],
      mainEntity: o.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
    okruszki(url + '#okruszki', [[T.nazwa, `/${lang}/`], [T.okazje.nazwa, sciezka(lang, 'okazje')], [o.nazwa, p]]),
  ];
}
