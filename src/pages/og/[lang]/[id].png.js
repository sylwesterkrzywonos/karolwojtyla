// Obrazek 1200×630 do udostępniania każdej myśli (Facebook, WhatsApp, X). Generowany przy budowie strony.
import { opublikowane, jezykiStrony } from '../../../lib/cytaty.js';
import { cytuj } from '../../../lib/jezyki.js';
import { T } from '../../../lib/teksty.js';
import { skroc } from '../../../lib/seo.js';
import { obrazOg } from '../../../lib/og.js';

export function getStaticPaths() {
  return jezykiStrony().flatMap(lang => opublikowane(lang).map(c => ({ params: { lang, id: c.id }, props: { c, lang } })));
}

export const GET = ({ props: { c, lang } }) => obrazOg({
  nazwa: T[lang].nazwa, tekst: cytuj(lang, skroc(c.cytat, 260)), podpis: T[lang].jp2, dopisek: skroc(c.dokument, 60),
});
