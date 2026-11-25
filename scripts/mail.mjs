// Buduje HTML codziennego maila z myślą dnia.
// Użycie: node scripts/mail.mjs 2027-01-01 pl > mail.html
// Wynik (temat, zajawka, html) ten sam skrypt odda później do Kit API.
import fs from 'fs';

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

const L = {
  pl: {
    marka: 'Myśl dnia – Karol Wojtyła', dzien: 'Myśl na', refleksja: 'Do przemyślenia', kontekst: 'Kontekst',
    nr: 'nr', powtorka: 'Z archiwum – pierwsza publikacja:', podziel: 'Podziel się z kimś, komu to doda otuchy:', strona: 'Przeczytaj na stronie',
    dokument: 'Cały dokument na vatican.va', autor: 'św. Jan Paweł II',
    stopka1: 'Myśl dnia – Karol Wojtyła to codzienna, krótka myśl Jana Pawła II z komentarzem.',
    kawa: 'Postaw kawę i wesprzyj projekt', paypal: 'lub przez PayPal', prawa: 'Teksty Jana Pawła II © Libreria Editrice Vaticana. Cytaty z oficjalnych tłumaczeń na vatican.va.',
    rezygnacja: 'Rezygnacja z maili', sciezka: id => `/pl/mysl/${id}/`, loc: 'pl-PL',
    q: c => `„${c}”`,
  },
  en: {
    marka: 'Thought of the Day – Karol Wojtyła', dzien: 'Thought for', refleksja: 'To reflect on', kontekst: 'Context',
    nr: 'no.', powtorka: 'From the archive – first published:', podziel: 'Share it with someone who could use some hope:', strona: 'Read on the website',
    dokument: 'Full document on vatican.va', autor: 'St John Paul II',
    stopka1: 'Thought of the Day – Karol Wojtyła: a short daily thought from John Paul II, with a reflection.',
    kawa: 'Support the project via PayPal', paypal: 'or buy us a coffee', prawa: 'Texts of St John Paul II © Libreria Editrice Vaticana. Quotations from the official translations on vatican.va.',
    rezygnacja: 'Unsubscribe', sciezka: id => `/en/thought/${id}/`, loc: 'en-GB',
    q: c => `“${c}”`,
  },
};

export function mail(c, lang, { stopkaKit = false } = {}) {
  const t = L[lang];
  const d = new Date(c.data + 'T12:00:00Z');
  const dzienTyg = d.toLocaleDateString(t.loc, { weekday: 'long', timeZone: 'UTC' });
  // „Myśl na środę / sobotę / niedzielę” – biernik w temacie PL.
  const dzienTem = lang === 'pl' ? dzienTyg.replace(/a$/, 'ę') : dzienTyg;
  const dataTxt = d.toLocaleDateString(t.loc, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const dataDok = c.dataDokumentu ? new Date(c.dataDokumentu + 'T12:00:00Z').toLocaleDateString(t.loc, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '';
  const temat = (c.tematy.split(',')[0] || '').trim();
  const Temat = temat.charAt(0).toUpperCase() + temat.slice(1);
  const url = SITE + t.sciezka(c.id);
  const utm = u => `${u}?utm_source=mail&utm_medium=email`;
  const tekstUdost = `${t.q(c.cytat)} – ${t.autor}`;
  const e = encodeURIComponent;
  const zrodlo = `<em>${esc(c.dokument)}</em>${c.nr ? `, ${t.nr} ${esc(c.nr)}` : ''}${dataDok ? `, ${dataDok}` : ''}`;
  const subject = `${t.dzien} ${dzienTem}: ${Temat}`;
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
  <div style="font-size:14px;margin-top:16px;">${t.autor}, ${zrodlo}</div>${c.powtorka ? `
  <div style="font-size:12px;margin-top:8px;">${t.powtorka} ${new Date(c.powtorka + 'T12:00:00Z').toLocaleDateString(t.loc, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}</div>` : ''}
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
  ${lang === 'pl'
    ? `<a href="${KAWA}" style="color:#1f5bd8;font-weight:bold;">${t.kawa}</a> <a href="${PAYPAL}" style="color:#1f5bd8;">${t.paypal}</a><br>`
    : `<a href="${PAYPAL}" style="color:#1f5bd8;font-weight:bold;">${t.kawa}</a> <a href="${KAWA}" style="color:#1f5bd8;">${t.paypal}</a><br>`}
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
