// Konfiguracja języków: adresy, formaty, cudzysłowy, formularze i segmenty Kit, godzina maila.
// Zwykły JS bez importów – używany przez stronę (Astro), astro.config.mjs i skrypty maila.
//
// publiczny: true – język jest na stronie głównej (main). Na gałęziach testowych Cloudflare (CF_PAGES_BRANCH ≠ main)
// i z WSZYSTKIE_JEZYKI=1 budują się wszystkie języki, które mają choć jedną myśl.
// Kit: forma = ID formularza zapisu, segment = ID segmentu (mail idzie tylko do segmentu). null = jeszcze brak.
// mail: { strefa, godzina } – lokalna 5:00 (PL, EN, IT, FR, DE: Warszawa; ES, PT: Buenos Aires / São Paulo = 08:00 UTC).

export const KOLEJNOSC = ['pl', 'en', 'it', 'es', 'pt', 'fr', 'de'];

const W = { strefa: 'Europe/Warsaw', godzina: 5 };
const BA = { strefa: 'America/Argentina/Buenos_Aires', godzina: 5 };

export const JEZYKI = {
  pl: {
    nazwaJezyka: 'Polski', loc: 'pl-PL', og: 'pl_PL', q: ['„', '”'], publiczny: true,
    s: { mysl: 'mysl', archiwum: 'archiwum', tematy: 'tematy', okazje: 'okazje', szukaj: 'szukaj', o: 'o-projekcie', zrodla: 'zrodla', prywatnosc: 'prywatnosc', zapisano: 'zapisano' },
    forma: '10229174', segment: '610725', mail: W,
  },
  en: {
    nazwaJezyka: 'English', loc: 'en-GB', og: 'en_GB', q: ['“', '”'], publiczny: true,
    s: { mysl: 'thought', archiwum: 'archive', tematy: 'topics', okazje: 'occasions', szukaj: 'search', o: 'about', zrodla: 'sources', prywatnosc: 'privacy', zapisano: 'subscribed' },
    forma: '10235923', segment: '610726', mail: W,
  },
  it: {
    nazwaJezyka: 'Italiano', loc: 'it-IT', og: 'it_IT', q: ['«', '»'], publiczny: true,
    s: { mysl: 'pensiero', archiwum: 'archivio', tematy: 'temi', okazje: 'occasioni', szukaj: 'cerca', o: 'il-progetto', zrodla: 'fonti', prywatnosc: 'privacy', zapisano: 'iscrizione-confermata' },
    forma: '10246356', segment: '611516', mail: W,
  },
  es: {
    nazwaJezyka: 'Español', loc: 'es-ES', og: 'es_ES', q: ['«', '»'], publiczny: true,
    s: { mysl: 'pensamiento', archiwum: 'archivo', tematy: 'temas', okazje: 'ocasiones', szukaj: 'buscar', o: 'el-proyecto', zrodla: 'fuentes', prywatnosc: 'privacidad', zapisano: 'suscripcion-confirmada' },
    forma: '10246386', segment: '611518', mail: BA,
  },
  pt: {
    nazwaJezyka: 'Português', loc: 'pt-BR', og: 'pt_BR', q: ['“', '”'], publiczny: true,
    s: { mysl: 'pensamento', archiwum: 'arquivo', tematy: 'temas', okazje: 'ocasioes', szukaj: 'buscar', o: 'o-projeto', zrodla: 'fontes', prywatnosc: 'privacidade', zapisano: 'inscricao-confirmada' },
    forma: '10246392', segment: '611519', mail: BA,
  },
  fr: {
    nazwaJezyka: 'Français', loc: 'fr-FR', og: 'fr_FR', q: ['« ', ' »'], publiczny: true,
    s: { mysl: 'pensee', archiwum: 'archives', tematy: 'themes', okazje: 'occasions', szukaj: 'recherche', o: 'a-propos', zrodla: 'sources', prywatnosc: 'confidentialite', zapisano: 'inscription-confirmee' },
    forma: '10246397', segment: '611520', mail: W,
  },
  de: {
    nazwaJezyka: 'Deutsch', loc: 'de-DE', og: 'de_DE', q: ['„', '“'], publiczny: true,
    s: { mysl: 'gedanke', archiwum: 'archiv', tematy: 'themen', okazje: 'anlaesse', szukaj: 'suche', o: 'ueber-das-projekt', zrodla: 'quellen', prywatnosc: 'datenschutz', zapisano: 'angemeldet' },
    forma: '10246403', segment: '611522', mail: W,
  },
};

const env = typeof process !== 'undefined' ? process.env : {};
// Gałąź testowa Cloudflare albo ręczny podgląd: wszystkie języki.
export const PODGLAD_JEZYKOW = env.WSZYSTKIE_JEZYKI === '1' || (!!env.CF_PAGES_BRANCH && env.CF_PAGES_BRANCH !== 'main');

// Języki widoczne w tej wersji strony (przed sprawdzeniem, czy mają myśli).
export const wlaczone = () => KOLEJNOSC.filter(l => JEZYKI[l].publiczny || PODGLAD_JEZYKOW);

// Ścieżki. strona: '' (główna) | klucz z s. Dla myśli i tematów – dodatkowy element (ID, slug).
export function sciezka(lang, strona = '', dalej) {
  if (!strona) return `/${lang}/`;
  return `/${lang}/${JEZYKI[lang].s[strona]}/${dalej ? dalej + '/' : ''}`;
}

export const cytuj = (lang, tekst) => JEZYKI[lang].q[0] + tekst + JEZYKI[lang].q[1];
