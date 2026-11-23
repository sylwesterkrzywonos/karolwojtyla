import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
export default defineConfig({
  site: 'https://karolwojtyla.pl',
  trailingSlash: 'always',
  integrations: [sitemap({
    i18n: { defaultLocale: 'pl', locales: { pl: 'pl-PL', en: 'en-GB' } },
  })],
});
