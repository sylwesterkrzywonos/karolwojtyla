import fs from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { parseCSV } from './scripts/mail.mjs';

// Dane do mapy witryny: data publikacji każdej myśli (lastmod) i czy są już strony tematów.
const dzis = process.env.PODGLAD_DATA || new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' });
const cytaty = parseCSV(fs.readFileSync('./src/data/cytaty.csv', 'utf8'))
  .filter(c => ['zatwierdzony', 'opublikowany'].includes(c.status.trim()) && c.data <= dzis);
const dataMysli = new Map(cytaty.map(c => [`${c.jezyk === 'PL' ? '/pl/mysl/' : '/en/thought/'}${c.id.trim()}/`, c.data]));
const saTematy = lang => {
  const licz = {};
  for (const c of cytaty.filter(c => c.jezyk === lang)) for (const t of c.tematy.split(/[,;]/).map(s => s.trim().toLowerCase()).filter(Boolean)) licz[t] = (licz[t] || 0) + 1;
  return Object.values(licz).some(n => n >= 3);
};
const BEZ = ['/pl/szukaj/', '/en/search/', '/pl/zapisano/', '/en/subscribed/'];
if (!saTematy('PL')) BEZ.push('/pl/tematy/');
if (!saTematy('EN')) BEZ.push('/en/topics/');

export default defineConfig({
  site: 'https://karolwojtyla.pl',
  trailingSlash: 'always',
  integrations: [sitemap({
    i18n: { defaultLocale: 'pl', locales: { pl: 'pl', en: 'en' } },
    filter: url => { const p = new URL(url).pathname; return p !== '/' && !BEZ.includes(p); },
    serialize: item => {
      const p = new URL(item.url).pathname;
      if (dataMysli.has(p)) item.lastmod = dataMysli.get(p);
      else if (p === '/pl/' || p === '/en/') { item.lastmod = dzis; item.changefreq = 'daily'; }
      return item;
    },
  })],
});
