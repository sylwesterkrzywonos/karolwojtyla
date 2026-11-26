import fs from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { parseCSV } from './scripts/mail.mjs';
import { KOLEJNOSC, wlaczone, sciezka } from './src/lib/jezyki.js';

// Dane do mapy witryny: data publikacji każdej myśli (lastmod) i czy są już strony tematów.
const dzis = process.env.PODGLAD_DATA || new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' });
const cytaty = parseCSV(fs.readFileSync('./src/data/cytaty.csv', 'utf8'))
  .filter(c => ['zatwierdzony', 'opublikowany'].includes(c.status.trim()) && c.data <= dzis);
const jezyki = wlaczone().filter(l => cytaty.some(c => c.jezyk === l.toUpperCase()));
const dataMysli = new Map(cytaty.filter(c => jezyki.includes(c.jezyk.toLowerCase()))
  .map(c => [sciezka(c.jezyk.toLowerCase(), 'mysl', c.id.trim()), c.data]));
const saTematy = lang => {
  const licz = {};
  for (const c of cytaty.filter(c => c.jezyk === lang)) for (const t of c.tematy.split(/[,;]/).map(s => s.trim().toLowerCase()).filter(Boolean)) licz[t] = (licz[t] || 0) + 1;
  return Object.values(licz).some(n => n >= 3);
};
const BEZ = jezyki.flatMap(l => [sciezka(l, 'szukaj'), sciezka(l, 'zapisano'), ...(saTematy(l.toUpperCase()) ? [] : [sciezka(l, 'tematy')])]);
const glowne = jezyki.map(l => sciezka(l));

export default defineConfig({
  site: 'https://karolwojtyla.pl',
  trailingSlash: 'always',
  integrations: [sitemap({
    i18n: { defaultLocale: 'pl', locales: Object.fromEntries(KOLEJNOSC.map(l => [l, l])) },
    filter: url => { const p = new URL(url).pathname; return p !== '/' && !BEZ.includes(p); },
    serialize: item => {
      const p = new URL(item.url).pathname;
      if (dataMysli.has(p)) item.lastmod = dataMysli.get(p);
      else if (glowne.includes(p)) { item.lastmod = dzis; item.changefreq = 'daily'; }
      return item;
    },
  })],
});
