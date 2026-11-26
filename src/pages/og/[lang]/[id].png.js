// Obrazek 1200×630 do udostępniania każdej myśli (Facebook, WhatsApp, X). Generowany przy budowie strony.
import fs from 'node:fs';
import path from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { opublikowane, jezykiStrony } from '../../../lib/cytaty.js';
import { cytuj } from '../../../lib/jezyki.js';
import { T } from '../../../lib/teksty.js';
import { skroc } from '../../../lib/seo.js';

const f = p => fs.readFileSync(path.join(process.cwd(), 'node_modules', p));
let FONTY;
function fonty() {
  return FONTY ??= [
    { name: 'Fraunces', data: f('@fontsource/fraunces/files/fraunces-latin-600-normal.woff'), weight: 600 },
    { name: 'FrauncesExt', data: f('@fontsource/fraunces/files/fraunces-latin-ext-600-normal.woff'), weight: 600 },
    { name: 'Manrope', data: f('@fontsource/manrope/files/manrope-latin-400-normal.woff'), weight: 400 },
    { name: 'ManropeExt', data: f('@fontsource/manrope/files/manrope-latin-ext-400-normal.woff'), weight: 400 },
    { name: 'Manrope', data: f('@fontsource/manrope/files/manrope-latin-700-normal.woff'), weight: 700 },
    { name: 'ManropeExt', data: f('@fontsource/manrope/files/manrope-latin-ext-700-normal.woff'), weight: 700 },
  ];
}

export function getStaticPaths() {
  return jezykiStrony().flatMap(lang => opublikowane(lang).map(c => ({ params: { lang, id: c.id }, props: { c, lang } })));
}

const h = (type, style, children) => ({ type, props: { style, children } });

export async function GET({ props: { c, lang } }) {
  const t = T[lang];
  const cytat = skroc(c.cytat, 260);
  const n = cytat.length;
  const rozmiar = n <= 80 ? 66 : n <= 140 ? 56 : n <= 200 ? 46 : 40;
  const tekst = cytuj(lang, cytat);
  const tree = h('div', { width: 1200, height: 630, display: 'flex', background: '#ffd23f', color: '#14213d', fontFamily: 'Manrope, ManropeExt' }, [h('div', { width: 1040, height: 510, margin: '60px 80px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }, [
    h('div', { display: 'flex', alignItems: 'center', fontSize: 28, fontWeight: 700 }, [
      h('div', { width: 22, height: 22, borderRadius: 11, background: '#14213d', marginRight: 16 }, []),
      t.nazwa,
    ]),
    h('div', { display: 'flex', width: 1040, fontFamily: 'Fraunces, FrauncesExt', fontWeight: 600, fontSize: rozmiar, lineHeight: 1.18 }, tekst),
    h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', fontSize: 26 }, [
      h('div', { display: 'flex', flexDirection: 'column', maxWidth: 760 }, [
        h('div', { fontWeight: 700 }, t.jp2),
        h('div', { display: 'flex' }, skroc(c.dokument, 60)),
      ]),
      h('div', { fontWeight: 700 }, 'karolwojtyla.pl'),
    ]),
  ])]);
  const svg = await satori(tree, { width: 1200, height: 630, fonts: fonty() });
  const png = new Resvg(svg).render().asPng();
  return new Response(png, { headers: { 'Content-Type': 'image/png' } });
}
