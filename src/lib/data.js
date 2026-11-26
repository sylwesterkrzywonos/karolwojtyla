import { JEZYKI } from './jezyki.js';
const loc = lang => (JEZYKI[lang] || JEZYKI.en).loc;
export function dataSlownie(iso, lang) {
  if (!iso) return '';
  const d = new Date(iso + 'T12:00:00Z');
  return d.toLocaleDateString(loc(lang), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}
export function dataKrotko(iso, lang) {
  if (!iso) return '';
  const d = new Date(iso + 'T12:00:00Z');
  return d.toLocaleDateString(loc(lang), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}
