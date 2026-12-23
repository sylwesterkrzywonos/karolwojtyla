// Języki w przygotowaniu. Tego pliku nic nie importuje – patrz README.md.
const KAWA = 'https://buycoffee.to/karolwojtyla';
const PAYPAL = 'https://paypal.me/karolwojtylapl';
const W = { strefa: 'Europe/Warsaw', godzina: 5 };
const duza = s => s[0].toUpperCase() + s.slice(1);

// → src/lib/jezyki.js
export const JEZYKI = {
  hu: {
    nazwaJezyka: 'Magyar', loc: 'hu-HU', og: 'hu_HU', q: ['„', '”'], publiczny: false,
    s: { mysl: 'gondolat', archiwum: 'archivum', tematy: 'temak', szukaj: 'kereses', o: 'a-projektrol', zrodla: 'forrasok', prywatnosc: 'adatvedelem', zapisano: 'feliratkozva' },
    forma: null, segment: null, mail: W,
  },
  zh: {
    nazwaJezyka: '简体中文', loc: 'zh-CN', og: 'zh_CN', q: ['“', '”'], publiczny: false,
    s: { mysl: 'thought', archiwum: 'archive', tematy: 'topics', szukaj: 'search', o: 'about', zrodla: 'sources', prywatnosc: 'privacy', zapisano: 'subscribed' },
    forma: null, segment: null, mail: { strefa: 'Asia/Shanghai', godzina: 5 },
  },
  nl: {
    nazwaJezyka: 'Nederlands', loc: 'nl-NL', og: 'nl_NL', q: ['“', '”'], publiczny: false,
    s: { mysl: 'gedachte', archiwum: 'archief', tematy: 'themas', szukaj: 'zoeken', o: 'over-het-project', zrodla: 'bronnen', prywatnosc: 'privacy', zapisano: 'ingeschreven' },
    forma: null, segment: null, mail: W,
  },
};

const osoba = (name, wiki) => ({ '@type': 'Person', name, alternateName: 'Karol Wojtyła', sameAs: ['https://www.wikidata.org/wiki/Q989', wiki].filter(Boolean) });
// → src/lib/seo.js (linki do Wikipedii dopisać po sprawdzeniu)
export const JP2 = { hu: osoba('Szent II. János Pál pápa'), zh: osoba('圣若望保禄二世'), nl: osoba('Heilige Johannes Paulus II') };

// → src/lib/teksty.js
export const T = {
  hu: {
    nazwa: 'A nap gondolata – Karol Wojtyła', opis: 'Minden nap egy rövid gondolat Szent II. János Pál pápától, háttérrel, elmélkedéssel és a vatican.va forrásával.',
    tytulGlowny: 'A nap gondolata – Karol Wojtyła | Szent II. János Pál idézetek minden napra',
    h1: 'Szent II. János Pál pápa gondolata a mai napra', jp2: 'Szent II. János Pál',
    tematy: 'Témák', tematyOpis: 'Szent II. János Pál gondolatai témák szerint: remény, szeretet, béke, család és más témák.',
    tematyBrak: 'Az első témák akkor jelennek meg, amikor több gondolatot közzéteszünk.', tematyMysli: 'E gondolat témái',
    tematTytul: n => `${duza(n)} – Szent II. János Pál idézetei`, tematWstep: (n, k) => `Szent II. János Pál ${k} gondolata a következő témáról: ${n}. Mindegyik háttérrel, rövid elmélkedéssel és a vatican.va forrásával.`,
    archiwum: 'Archívum', szukaj: 'Keresés', oProjekcie: 'A projektről',
    zrodla: 'Források és szerzői jog', prywatnosc: 'Adatvédelem', jezyk: 'Nyelv',
    kontekst: 'Háttér', komentarz: 'Elmélkedéshez', nr: 'pont:',
    czytaj: 'A teljes dokumentum a vatican.va oldalon',
    prawa: 'Szent II. János Pál szövegei © Libreria Editrice Vaticana. Az idézetek a vatican.va hivatalos fordításaiból származnak.',
    zapis: {
      h: 'A nap gondolata a postaládájában', p: 'Minden reggel egy rövid gondolat háttérrel és forrással. Reklám nélkül.',
      label: 'E-mail-cím', ph: 'Az Ön e-mail-címe', btn: 'Feliratkozás', wait: 'Feliratkozás folyamatban…',
      info: 'A feliratkozást e-mailben kell megerősíteni. Egy kattintással leiratkozhat.',
      ok: 'Köszönjük! Nézze meg a postaládáját, és kattintson a megerősítő linkre.', err: 'A feliratkozás nem sikerült. Ellenőrizze a címet, és próbálja újra.',
    },
    ud: { tytul: 'Ossza meg ezt a gondolatot', udostepnij: 'Megosztás', kopiuj: 'Link másolása', skopiowano: 'Másolva!', temat: 'A nap gondolata' },
    wesprzyj: {
      h: 'A projekt támogatása', p: 'Az oldal és az e-mail ingyenes és reklámmentes. Ha fontosak Önnek a napi gondolatok, segíthet fedezni a költségeket és a ráfordított időt.',
      a: ['Támogatás PayPalon', PAYPAL], b: ['Hívjon meg minket egy kávéra', KAWA],
    },
    stopka: [['Támogatás PayPalon', PAYPAL], ['Hívjon meg minket egy kávéra', KAWA]],
    zapisano: {
      tytul: 'Feliratkozás megerősítve', p1: 'Köszönjük! Holnap reggeltől minden nap kap egy gondolatot Szent II. János Páltól.',
      p2: 'Ha az e-mail nem érkezik meg, nézze meg a Promóciók vagy a Spam mappát, és helyezze át a Beérkezett üzenetek közé.', wroc: 'Vissza a mai gondolathoz',
    },
  },
  zh: {
    nazwa: '每日一思 – Karol Wojtyła', opis: '每天一则圣若望保禄二世的简短语录，附背景、默想和 vatican.va 出处。',
    tytulGlowny: '每日一思 – Karol Wojtyła | 圣若望保禄二世每日语录',
    h1: '圣若望保禄二世每日一思', jp2: '圣若望保禄二世',
    tematy: '主题', tematyOpis: '按主题分类的圣若望保禄二世语录：希望、爱、和平、家庭等。',
    tematyBrak: '发布更多语录后，这里会出现第一批主题。', tematyMysli: '本则语录的主题',
    tematTytul: n => `${n} – 圣若望保禄二世语录`, tematWstep: (n, k) => `圣若望保禄二世关于“${n}”的 ${k} 则语录。每则均附背景、简短默想和 vatican.va 出处。`,
    archiwum: '往期', szukaj: '搜索', oProjekcie: '关于本项目',
    zrodla: '来源与版权', prywatnosc: '隐私', jezyk: '语言',
    kontekst: '背景', komentarz: '默想', nr: '编号',
    czytaj: '在 vatican.va 阅读全文',
    prawa: '圣若望保禄二世文本 © Libreria Editrice Vaticana。语录引自 vatican.va 的官方译文。',
    zapis: {
      h: '每日一思，送到您的邮箱', p: '每天早晨一则简短语录，附背景和出处。无广告。',
      label: '电子邮箱', ph: '您的电子邮箱', btn: '订阅', wait: '正在订阅…',
      info: '您需要通过邮件确认订阅。可一键退订。',
      ok: '谢谢！请查看邮箱并点击确认链接。', err: '订阅未成功。请检查邮箱地址后重试。',
    },
    ud: { tytul: '分享这则语录', udostepnij: '分享', kopiuj: '复制链接', skopiowano: '已复制！', temat: '每日一思' },
    wesprzyj: {
      h: '支持本项目', p: '网站和邮件免费且无广告。如果每日一思对您有意义，您可以帮助我们分担费用和投入的时间。',
      a: ['通过 PayPal 支持', PAYPAL], b: ['请我们喝杯咖啡', KAWA],
    },
    stopka: [['通过 PayPal 支持', PAYPAL], ['请我们喝杯咖啡', KAWA]],
    zapisano: {
      tytul: '订阅已确认', p1: '谢谢！从明天早晨起，您每天会收到一则圣若望保禄二世的语录。',
      p2: '如果没有收到邮件，请查看“推广”或“垃圾邮件”文件夹，并将邮件移到收件箱。', wroc: '返回今日语录',
    },
  },
  nl: {
    nazwa: 'Gedachte van de dag – Karol Wojtyła', opis: 'Elke dag een korte gedachte van de heilige Johannes Paulus II, met context, een overweging en de bron op vatican.va.',
    tytulGlowny: 'Gedachte van de dag – Karol Wojtyła | Citaten van de heilige Johannes Paulus II voor elke dag',
    h1: 'gedachte van de dag van de heilige Johannes Paulus II', jp2: 'H. Johannes Paulus II',
    tematy: 'Thema’s', tematyOpis: 'Gedachten van de heilige Johannes Paulus II per thema: hoop, liefde, vrede, gezin en meer.',
    tematyBrak: 'De eerste thema’s verschijnen zodra er meer gedachten zijn gepubliceerd.', tematyMysli: 'Thema’s van deze gedachte',
    tematTytul: n => `${duza(n)} – citaten van de heilige Johannes Paulus II`, tematWstep: (n, k) => `${k} gedachten van de heilige Johannes Paulus II over het thema ${n}. Elk met context, een korte overweging en de bron op vatican.va.`,
    archiwum: 'Archief', szukaj: 'Zoeken', oProjekcie: 'Over het project',
    zrodla: 'Bronnen en auteursrecht', prywatnosc: 'Privacy', jezyk: 'Taal',
    kontekst: 'Context', komentarz: 'Ter overweging', nr: 'nr.',
    czytaj: 'Lees het volledige document op vatican.va',
    prawa: 'Teksten van de heilige Johannes Paulus II © Libreria Editrice Vaticana. Citaten uit de officiële vertalingen op vatican.va.',
    zapis: {
      h: 'De gedachte van de dag in je mailbox', p: 'Elke ochtend een korte gedachte met context en bron. Zonder reclame.',
      label: 'E-mailadres', ph: 'Je e-mailadres', btn: 'Inschrijven', wait: 'Bezig met inschrijven…',
      info: 'Je bevestigt je inschrijving via e-mail. Uitschrijven kan met één klik.',
      ok: 'Bedankt! Kijk in je mailbox en klik op de bevestigingslink.', err: 'Inschrijven is niet gelukt. Controleer het adres en probeer het opnieuw.',
    },
    ud: { tytul: 'Deel deze gedachte', udostepnij: 'Delen', kopiuj: 'Link kopiëren', skopiowano: 'Gekopieerd!', temat: 'Gedachte van de dag' },
    wesprzyj: {
      h: 'Steun het project', p: 'De website en de e-mail zijn gratis en zonder reclame. Als de dagelijkse gedachten belangrijk voor je zijn, kun je helpen de kosten en de tijd te dekken.',
      a: ['Steun via PayPal', PAYPAL], b: ['Trakteer ons op een kop koffie', KAWA],
    },
    stopka: [['Steun via PayPal', PAYPAL], ['Trakteer ons op een kop koffie', KAWA]],
    zapisano: {
      tytul: 'Inschrijving bevestigd', p1: 'Bedankt! Vanaf morgenochtend ontvang je elke dag een gedachte van de heilige Johannes Paulus II.',
      p2: 'Komt de e-mail niet aan, kijk dan in de map Reclame of Spam en verplaats hem naar je inbox.', wroc: 'Terug naar de gedachte van vandaag',
    },
  },
};

// → scripts/mail.mjs (L)
export const MAIL = {
  hu: {
    marka: T.hu.nazwa, temat: (d, t) => `A nap gondolata (${d}): ${t}`, refleksja: T.hu.komentarz, kontekst: T.hu.kontekst,
    nr: T.hu.nr, podziel: 'Ossza meg valakivel, akinek reményt adhat:', strona: 'Olvassa el a honlapon',
    dokument: T.hu.czytaj, autor: T.hu.jp2,
    stopka1: 'A nap gondolata – Karol Wojtyła: minden nap egy rövid gondolat II. János Páltól, elmélkedéssel.',
    kawa: 'Támogassa a projektet PayPalon', paypal: 'vagy hívjon meg minket egy kávéra', prawa: T.hu.prawa, rezygnacja: 'Leiratkozás',
  },
  zh: {
    marka: T.zh.nazwa, temat: (d, t) => `${d}的一思：${t}`, refleksja: T.zh.komentarz, kontekst: T.zh.kontekst,
    nr: T.zh.nr, podziel: '分享给需要希望的人：', strona: '在网站上阅读',
    dokument: T.zh.czytaj, autor: T.zh.jp2,
    stopka1: '每日一思 – Karol Wojtyła：每天一则若望保禄二世的简短语录，附默想。',
    kawa: '通过 PayPal 支持本项目', paypal: '或请我们喝杯咖啡', prawa: T.zh.prawa, rezygnacja: '退订',
  },
  nl: {
    marka: T.nl.nazwa, temat: (d, t) => `Gedachte voor ${d}: ${t}`, refleksja: T.nl.komentarz, kontekst: T.nl.kontekst,
    nr: T.nl.nr, podziel: 'Deel deze gedachte met iemand die hoop kan gebruiken:', strona: 'Lees op de website',
    dokument: T.nl.czytaj, autor: T.nl.jp2,
    stopka1: 'Gedachte van de dag – Karol Wojtyła: elke dag een korte gedachte van Johannes Paulus II, met een overweging.',
    kawa: 'Steun het project via PayPal', paypal: 'of trakteer ons op een kop koffie', prawa: T.nl.prawa, rezygnacja: 'Uitschrijven',
  },
};
