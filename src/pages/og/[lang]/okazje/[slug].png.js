// Obrazek do udostępniania strony „Na okazje”: tytuł strony zamiast cytatu.
import { jezykiStrony } from '../../../../lib/cytaty.js';
import { okazje } from '../../../../lib/okazje.js';
import { T } from '../../../../lib/teksty.js';
import { obrazOg } from '../../../../lib/og.js';

export const getStaticPaths = () => jezykiStrony().flatMap(lang =>
  okazje(lang).map(o => ({ params: { lang, slug: o.slug }, props: { o, lang } })));

export const GET = ({ props: { o, lang } }) => obrazOg({ nazwa: T[lang].nazwa, tekst: o.h1, podpis: T[lang].jp2, dopisek: 'vatican.va' });
