// Wybór myśli na dany dzień – wspólny dla strony (cytaty.js) i maila (scripts/wyslij.mjs).
// Gdy na datę nie ma myśli, bierzemy powtórkę z archiwum: kolejno od pierwszej, w kółko, bez żadnego dopisku.
// Dzięki temu strona i mail działają cały rok, nawet gdy skończą się nowe myśli.
const DZIEN = 86400000;
export const dni = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / DZIEN);

// lista: myśli jednego języka (zatwierdzone/opublikowane), data: RRRR-MM-DD
export function myslNaDzien(lista, data) {
  const posortowane = [...lista].sort((a, b) => a.data.localeCompare(b.data));
  const dokladna = posortowane.find(c => c.data === data);
  if (dokladna) return dokladna;
  const wczesniejsze = posortowane.filter(c => c.data < data);
  if (!wczesniejsze.length) return null;
  const c = wczesniejsze[dni(wczesniejsze[0].data, data) % wczesniejsze.length];
  return { ...c, data, powtorka: c.data };
}

// Ostatnia data z nową (niepowtórkową) myślą.
export function ostatniaData(lista) {
  return lista.reduce((m, c) => (c.data > m ? c.data : m), '');
}
