# Języki w przygotowaniu: węgierski (hu), chiński uproszczony (zh), niderlandzki (nl)
Strona, mail i mapa witryny nie importują niczego z tego folderu. Te języki nie są widoczne ani na main, ani na podglądach.

| Język | Dlaczego | Myśli z oficjalną wersją dokumentu (z 383) |
|---|---|---|
| Węgierski | Najwięcej tekstów JP2 na vatican.va spośród żywych języków, których strona jeszcze nie ma; tekst w HTML | 212 |
| Chiński | Drugi pod względem liczby tekstów i największa grupa możliwych czytelników; teksty tylko w PDF | 153 |
| Niderlandzki | Trzeci pod względem liczby tekstów; tekst w HTML | 51 |

Łacina ma więcej tekstów niż niderlandzki, ale prawie nikt nie czyta w niej na co dzień. Liczba oznacza dostępny dokument. Zdań w tych językach jeszcze nie wybrano ani nie sprawdzono. Lista dokumentów i linków: `zrodla-hu-zh-nl.csv`.

## Co jest gotowe
`jezyki.js`: adresy, formaty, napisy strony, napisy maila, nazwa papieża do danych strukturalnych. Napisy to szkic do sprawdzenia przez osobę, która zna język.

## Co trzeba zrobić przed włączeniem
1. Cytaty, konteksty i komentarze w `src/data/cytaty.csv` (Język = HU, ZH, NL). Gdzie brak wersji oficjalnej: „tłumaczenie własne” dopiero po zgodzie LEV.
2. Przenieść wpisy z `jezyki.js` do `src/lib/jezyki.js` (też KOLEJNOSC), `src/lib/teksty.js`, `src/lib/seo.js` (JP2) i `scripts/mail.mjs`.
3. Strony O projekcie, Źródła i Prywatność w `src/tresci/<język>/`. Bez nich strona pokaże wersję angielską.
4. Formularz i segment w Kit, dopisanie języka w `.github/workflows/mail.yml`.
5. Chiński: czcionka ze znakami chińskimi na stronie i w obrazkach OG; osobna decyzja o 4 dokumentach zapisanych pismem tradycyjnym (`zh_tw`).
