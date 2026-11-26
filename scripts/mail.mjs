// Buduje HTML codziennego maila z myślą dnia.
// Użycie: node scripts/mail.mjs 2026-11-26 pl > mail.html
// Wynik (temat, zajawka, html) ten sam skrypt odda później do Kit API.
import fs from 'fs';
import { JEZYKI, sciezka, cytuj } from '../src/lib/jezyki.js';

const SITE = 'https://karolwojtyla.pl';
const KAWA = 'https://buycoffee.to/karolwojtyla';
const PAYPAL = 'https://paypal.me/karolwojtylapl';

const KEYS = ['id','data','jezyk','cytat','kontekst','komentarz','dokument','nr','dataDokumentu','link','tematy','status','uwagi'];
export function parseCSV(text) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i+1] === '"') { f += '"'; i++; } else q = false; } else f += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { row.push(f); f = ''; }
    else if (ch === '\n') { row.push(f); rows.push(row); row = []; f = ''; }
    else if (ch !== '\r') f += ch;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows.slice(1).filter(r => r.length > 3).map(r => Object.fromEntries(KEYS.map((k, i) => [k, r[i] ?? ''])));
}

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const nb = '\u00a0';
// Napisy maila. Adresy, cudzysłowy i formaty dat: src/lib/jezyki.js. kawa/paypal: pierwszy i drugi link darowizny.
const L = {
  pl: {
    marka: 'Myśl dnia – Karol Wojtyła', temat: (d, t) => `Myśl na ${d.replace(/a$/, 'ę')}: ${t}`, refleksja: 'Do przemyślenia', kontekst: 'Kontekst',
    nr: 'nr', podziel: 'Podziel się z kimś, komu to doda otuchy:', strona: 'Przeczytaj na stronie',
    dokument: 'Cały dokument na vatican.va', autor: 'św. Jan Paweł II',
    stopka1: 'Myśl dnia – Karol Wojtyła to codzienna, krótka myśl Jana Pawła II z komentarzem.',
    kawa: 'Postaw kawę i wesprzyj projekt', paypal: 'lub przez PayPal', kawaPierwsza: true, prawa: 'Teksty Jana Pawła II © Libreria Editrice Vaticana. Cytaty z oficjalnych tłumaczeń na vatican.va.',
    rezygnacja: 'Rezygnacja z maili',
  },
  en: {
    marka: 'Thought of the Day – Karol Wojtyła', temat: (d, t) => `Thought for ${d}: ${t}`, refleksja: 'To reflect on', kontekst: 'Context',
    nr: 'no.', podziel: 'Share it with someone who could use some hope:', strona: 'Read on the website',
    dokument: 'Full document on vatican.va', autor: 'St John Paul II',
    stopka1: 'Thought of the Day – Karol Wojtyła: a short daily thought from John Paul II, with a reflection.',
    kawa: 'Support the project via PayPal', paypal: 'or buy us a coffee', prawa: 'Texts of St John Paul II © Libreria Editrice Vaticana. Quotations from the official translations on vatican.va.',
    rezygnacja: 'Unsubscribe',
  },
  it: {
    marka: 'Pensiero del giorno – Karol Wojtyła', temat: (d, t) => `Pensiero per ${d}: ${t}`, refleksja: 'Per riflettere', kontekst: 'Contesto',
    nr: 'n.', podziel: 'Condividilo con qualcuno a cui darà coraggio:', strona: 'Leggi sul sito',
    dokument: 'Documento completo su vatican.va', autor: 'San Giovanni Paolo II',
    stopka1: 'Pensiero del giorno – Karol Wojtyła: ogni giorno un breve pensiero di Giovanni Paolo II con una riflessione.',
    kawa: 'Sostieni il progetto con PayPal', paypal: 'oppure offrici un caffè', prawa: 'Testi di Giovanni Paolo II © Libreria Editrice Vaticana. Citazioni dalle versioni ufficiali su vatican.va.',
    rezygnacja: 'Annulla l’iscrizione',
  },
  es: {
    marka: 'Pensamiento del día – Karol Wojtyła', temat: (d, t) => `Pensamiento para el ${d}: ${t}`, refleksja: 'Para reflexionar', kontekst: 'Contexto',
    nr: 'n.', podziel: 'Compártelo con alguien a quien le dé ánimo:', strona: 'Leer en la web',
    dokument: 'Documento completo en vatican.va', autor: 'San Juan Pablo II',
    stopka1: 'Pensamiento del día – Karol Wojtyła: cada día un breve pensamiento de Juan Pablo II con una reflexión.',
    kawa: 'Apoya el proyecto con PayPal', paypal: 'o invítanos a un café', prawa: 'Textos de Juan Pablo II © Libreria Editrice Vaticana. Citas de las traducciones oficiales en vatican.va.',
    rezygnacja: 'Darse de baja',
  },
  pt: {
    marka: 'Pensamento do dia – Karol Wojtyła', temat: (d, t) => `Pensamento para ${d}: ${t}`, refleksja: 'Para refletir', kontekst: 'Contexto',
    nr: 'n.', podziel: 'Compartilhe com alguém a quem isso dará ânimo:', strona: 'Ler no site',
    dokument: 'Documento completo no vatican.va', autor: 'São João Paulo II',
    stopka1: 'Pensamento do dia – Karol Wojtyła: todos os dias um breve pensamento de João Paulo II com uma reflexão.',
    kawa: 'Apoie o projeto via PayPal', paypal: 'ou pague-nos um café', prawa: 'Textos de João Paulo II © Libreria Editrice Vaticana. Citações das traduções oficiais no vatican.va.',
    rezygnacja: 'Cancelar inscrição',
  },
  fr: {
    marka: 'Pensée du jour – Karol Wojtyła', temat: (d, t) => `Pensée pour ${d}${nb}: ${t}`, refleksja: 'Pour réfléchir', kontekst: 'Contexte',
    nr: 'n°', podziel: `Partagez-la avec quelqu’un à qui elle redonnera courage${nb}:`, strona: 'Lire sur le site',
    dokument: 'Document intégral sur vatican.va', autor: 'Saint Jean-Paul II',
    stopka1: `Pensée du jour – Karol Wojtyła${nb}: chaque jour, une courte pensée de Jean-Paul II avec une réflexion.`,
    kawa: 'Soutenir le projet via PayPal', paypal: 'ou offrez-nous un café', prawa: 'Textes de Jean-Paul II © Libreria Editrice Vaticana. Citations tirées des traductions officielles sur vatican.va.',
    rezygnacja: 'Se désinscrire',
  },
  de: {
    marka: 'Gedanke des Tages – Karol Wojtyła', temat: (d, t) => `Gedanke zum ${d}: ${t}`, refleksja: 'Zum Nachdenken', kontekst: 'Kontext',
    nr: 'Nr.', podziel: 'Teilen Sie ihn mit jemandem, dem er Mut machen kann:', strona: 'Auf der Website lesen',
    dokument: 'Ganzes Dokument auf vatican.va', autor: 'Hl. Johannes Paul II.',
    stopka1: 'Gedanke des Tages – Karol Wojtyła: jeden Tag ein kurzer Gedanke von Johannes Paul II. mit einem Impuls.',
    kawa: 'Projekt per PayPal unterstützen', paypal: 'oder spendieren Sie uns einen Kaffee', prawa: 'Texte von Johannes Paul II. © Libreria Editrice Vaticana. Zitate aus den offiziellen Übersetzungen auf vatican.va.',
    rezygnacja: 'Abmelden',
  },
};

export function mail(c, lang, { stopkaKit = false } = {}) {
  const t = { ...L[lang], loc: JEZYKI[lang].loc, q: s => cytuj(lang, s), sciezka: id => sciezka(lang, 'mysl', id) };
  const d = new Date(c.data + 'T12:00:00Z');
  const dzienTyg = d.toLocaleDateString(t.loc, { weekday: 'long', timeZone: 'UTC' });
  const dataTxt = d.toLocaleDateString(t.loc, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const dataDok = c.dataDokumentu ? new Date(c.dataDokumentu + 'T12:00:00Z').toLocaleDateString(t.loc, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '';
  const temat = (c.tematy.split(',')[0] || '').trim();
  const Temat = temat.charAt(0).toUpperCase() + temat.slice(1);
  const url = SITE + t.sciezka(c.id);
  const utm = u => `${u}?utm_source=mail&utm_medium=email`;
  const tekstUdost = `${t.q(c.cytat)} – ${t.autor}`;
  const e = encodeURIComponent;
  const zrodlo = `<em>${esc(c.dokument)}</em>${c.nr ? `, ${t.nr} ${esc(c.nr)}` : ''}${dataDok ? `, ${dataDok}` : ''}`;
  const subject = t.temat(dzienTyg, Temat); // PL: „Myśl na środę” – biernik
  const preheader = c.komentarz.split(/(?<=[.!?])\s/)[0];

  const pill = (href, label) => `<a href="${href}" style="display:inline-block;margin:0 6px 8px 0;padding:8px 14px;border:1px solid #d5dbe6;border-radius:999px;color:#14213d;text-decoration:none;font-size:14px;">${label}</a>`;

  const html = `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#f4f6fa;">
<div style="display:none;max-height:0;overflow:hidden;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6fa;">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;font-family:Helvetica,Arial,sans-serif;color:#14213d;">

<tr><td style="background:#ffd23f;padding:22px 28px 8px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
    <td style="font-size:14px;font-weight:bold;">${t.marka}</td>
    <td align="right" style="font-size:13px;">${dataTxt}</td>
  </tr></table>
</td></tr>

<tr><td style="background:#ffd23f;padding:18px 28px 30px;">
  <div style="font-size:15px;margin-bottom:14px;">${esc(Temat)}</div>
  <div style="font-family:Georgia,'Times New Roman',serif;font-size:27px;line-height:1.3;font-weight:bold;">${esc(t.q(c.cytat))}</div>
  <div style="font-size:14px;margin-top:16px;">${t.autor}, ${zrodlo}</div>
</td></tr>

<tr><td style="padding:26px 28px 6px;">
  <div style="font-size:13px;font-weight:bold;color:#1f5bd8;margin-bottom:6px;">${t.refleksja}</div>
  <div style="font-size:18px;line-height:1.5;">${esc(c.komentarz)}</div>
</td></tr>

<tr><td style="padding:18px 28px 4px;">
  <div style="font-size:13px;font-weight:bold;color:#5b6478;margin-bottom:6px;">${t.kontekst}</div>
  <div style="font-size:15px;line-height:1.5;color:#5b6478;">${esc(c.kontekst)}</div>
</td></tr>

<tr><td style="padding:24px 28px 8px;">
  <div style="font-size:14px;margin-bottom:10px;">${t.podziel}</div>
  ${pill(`https://wa.me/?text=${e(tekstUdost + ' ' + url)}`, 'WhatsApp')}${pill(`https://www.facebook.com/sharer/sharer.php?u=${e(url)}`, 'Facebook')}${pill(`https://x.com/intent/post?text=${e(tekstUdost)}&url=${e(url)}`, 'X')}${pill(`mailto:?subject=${e(t.marka)}&body=${e(tekstUdost + '\n\n' + url)}`, 'E-mail')}
</td></tr>

<tr><td style="padding:12px 28px 30px;">
  <a href="${utm(url)}" style="display:inline-block;background:#14213d;color:#ffffff;text-decoration:none;font-weight:bold;font-size:15px;padding:13px 22px;border-radius:999px;">${t.strona}</a>
  <div style="margin-top:16px;"><a href="${esc(c.link)}" style="color:#1f5bd8;font-size:14px;">${t.dokument}</a></div>
</td></tr>

<tr><td style="border-top:1px solid #e6e9f0;padding:20px 28px 26px;font-size:12px;line-height:1.6;color:#5b6478;">
  ${t.stopka1}<br>
  <a href="${t.kawaPierwsza ? KAWA : PAYPAL}" style="color:#1f5bd8;font-weight:bold;">${t.kawa}</a> <a href="${t.kawaPierwsza ? PAYPAL : KAWA}" style="color:#1f5bd8;">${t.paypal}</a><br>
  ${t.prawa}${stopkaKit ? '' : '<br>'}
  ${stopkaKit ? '' : `<a href="{{ unsubscribe_url }}" style="color:#5b6478;">${t.rezygnacja}</a><br>
  {{ address }}`}
</td></tr>

</table>
</td></tr></table>
</body></html>`;
  return { subject, preheader, html };
}

if (process.argv[1] && process.argv[1].endsWith('mail.mjs')) {
  const [data, lang = 'pl'] = process.argv.slice(2);
  const wszystkie = parseCSV(fs.readFileSync(new URL('../src/data/cytaty.csv', import.meta.url), 'utf8'));
  const c = wszystkie.filter(x => x.jezyk === lang.toUpperCase() && x.data <= data).sort((a, b) => b.data.localeCompare(a.data))[0];
  if (!c) { console.error('Brak myśli dla', data, lang); process.exit(1); }
  const m = mail(c, lang);
  if (process.argv.includes('--json')) console.log(JSON.stringify(m)); else console.log(m.html);
}
