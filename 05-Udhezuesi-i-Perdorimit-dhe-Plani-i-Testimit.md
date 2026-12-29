# BizFlow ERP — Udhëzuesi i përdorimit dhe plani i testimit

**Lexuesi:** anëtarët e grupit dhe kushdo që demonstron prototipin.

**Rasti që duhet të dilë në ekran:** janari 2026 i dokumentit kontabël. Nëse shifra në ekran nuk është ajo e këtij udhëzuesi, ndaloni dhe krahasoni `referenceId`, mos “rregulloni” raportin.

**Llogaritë dhe hyrja:** përdoruesit e seed-it krijohen me rolet `Kontabilist`, `Blerje`, `Shitje`, `InventarPagesa`, `Lexues`. Fjalëkalimi vjen nga `BIZFLOW_SEED_PASSWORD` në makinën ku xhiron API-ja. Adresat e propozuara: `kontabilist@bizflow.local`, `blerje@bizflow.local`, `shitje@bizflow.local`, `inventar@bizflow.local`, `lexues@bizflow.local`.

## 1. Hyrja

1. Hapni frontend-in e grupit dhe shkoni te `/login`.
2. Hyni si `kontabilist@bizflow.local`.
3. Pas suksesit hapet `/dashboard`. Token-i skadon pas 60 minutash; atëherë forma e login-it kthehet vetë kur API përgjigjet `401`.
4. Nëse hyni si `blerje@bizflow.local`, menuja e ditarit manual mungon. Kjo provohet me qëllim te TC-14.

## 2. Çfarë shihni para se të postohet ndonjë dokument

Dashboard-i i zbrazët tregon zero, jo vija boshe. Plani i llogarive te `/accounts` tregon 11 kodesh aktive, nga 1010 te 5100. Ditari te `/journal` është bosh. Nëse plani është bosh, migrimi dhe seed-i i llogarive nuk janë xhiruar: ndaloni demonstrimin dhe ngrini API-në me migrimet. Kjo është punë e Anëtarit 4, jo e moduleve të tjera.

## 3. Gjendja hapëse

Roli: Kontabilist. Ekrani: `/journal/opening` ose Swagger `POST /api/journal-entries/opening-balances`.

1. Data: 2026-01-02.
2. Llogaria e parasë: 1020.
3. Shuma: 1000000.
4. `referenceId`: `OB-2026`.
5. Ruani. Numri i regjistrimit duhet të jetë `JE-2026-00001`.
6. Hapni regjistrimin. Debi 1 000 000,00 te 1020, kredi 1 000 000,00 te 3000. Shiriti i kontrollit shkruan “Debi = Kredi”.

Riprovoni të njëjtin `OB-2026`. Ekrani njofton që regjistrimi ekzistonte. Gjendja e 1020 mbetet 1 000 000,00, nuk bëhet 2 000 000,00.

## 4. Fatura e blerjes — Anëtari 1

Roli: `Blerje`, ose Swagger me token të atij roli. `POST /api/integrations/purchase-invoices` me trupin `PI-1001` të dokumentit teknik (neto 100 000,00, TVSH 20 000,00).

Pas suksesit, Kontabilisti hap `/journal` dhe gjen `JE-2026-00002`:

- 1200 debi 100 000,00
- 1300 debi 20 000,00
- 2010 kredi 120 000,00

Nëse Anëtari 1 ende s’ka ekran, Kontabilisti nuk e zëvendëson këtë me ditar manual gjatë testit të integrimit. Ditari manual nuk mban `ReferenceType = PurchaseInvoice` dhe prish testin e idempotencës. Përdorni Swagger me token `Blerje`.

> **[Bllokim i pritshëm]** Pa këtë hap, pagesa `PAY-2001` e Anëtarit 3 kthen `UNKNOWN_ALLOCATION`.

## 5. Fatura e shitjes — Anëtari 2

Roli: `Shitje`. Trupi `SI-3001`, neto 180 000,00, TVSH 36 000,00, bruto 216 000,00, data 2026-01-22.

Regjistrimi:

- 1100 debi 216 000,00
- 4000 kredi 180 000,00
- 2100 kredi 36 000,00

Provë e shpejtë e refuzimit, në një `referenceId` tjetër që pastaj nuk hyn në skenar: dërgoni TVSH 30 000,00. Përgjigjja është `422` me `VAT_MISMATCH`. Ditari nuk fiton rresht të ri.

## 6. Dalja, pagesat dhe shpenzimet — Anëtari 3

Roli: `InventarPagesa`. Renditja është e detyrueshme.

1. `PAY-2001`, 2026-01-20, 70 000,00 nga 1020, alokim te `PI-1001`.
2. `ISS-4001`, 2026-01-22, shumë 90 000,00, e lidhur me `SI-3001`.
3. `REC-5001`, 2026-01-25, 150 000,00 në 1020, alokim te `SI-3001`.
4. `CT-6001`, 2026-01-26, `BankToCash`, 10 000,00.
5. `EXP-7001`, 2026-01-28, neto 25 000,00, TVSH 5 000,00, `Bank`, llogaria 1020.
6. `EXP-7002`, 2026-01-29, neto 2 000,00, TVSH 0, `Cash`, llogaria 1010, me `vatExemptionNote`.

Pas çdo hapi hapni regjistrimin dhe lexoni shiritin “Debi = Kredi” para se të kaloni te tjetri. Nëse një hap dështon, hapi pasardhës që varet prej tij nuk provohet me shifra të tjera “për të parë diçka në ekran”.

## 7. Ditari

1. Hyni si Lexues ose Kontabilist.
2. Hapni `/journal`.
3. Filtroni nga 2026-01-01 deri më 2026-01-31.
4. Duhet të shfaqen nëntë regjistrime, nga `JE-2026-00001` te `JE-2026-00009`.
5. Kërkoni `PI-1001`. Mbetet vetëm `JE-2026-00002`.
6. Hapni çdo regjistrim dhe kontrolloni që totali i debive të jetë i shkruar pranë totalit të kredive.

## 8. Libri i madh

1. Hapni `/ledger`.
2. Zgjidhni 1020 dhe të njëjtin interval.
3. Pesë lëvizjet dhe gjendja e bartur duhet të përputhen me tabelën e dokumentit kontabël: 1 000 000,00 → 930 000,00 → 1 080 000,00 → 1 070 000,00 → 1 040 000,00.
4. Zgjidhni 1200. Hyrje 100 000,00, dalje 90 000,00, gjendje 10 000,00.
5. Zgjidhni 4000. Një kredi 180 000,00. Asnjë debi.

Nëse 1020 përfundon 1 080 000,00, mungon qiraja ose transferimi. Krahasoni `referenceId`, mos shtoni një rresht manual për të “mbushur” diferencën gjatë testit.

## 9. Bilanci verifikues

Hapni `/reports/trial-balance` me datë 2026-01-31.

- Totali i debive: 1 266 000,00
- Totali i kredive: 1 266 000,00
- 1010 = 8 000,00 debi
- 1100 = 66 000,00 debi
- 2010 = 50 000,00 kredi
- 5100 = 27 000,00 debi

Eksporti në Excel, nëse butoni është i pranishëm, duhet të ruajë të njëjtat numra, jo shifra të rrumbullakosura në mijëshe.

## 10. Bilanci dhe pasqyra

`/reports/income-statement` për 1–31 janar 2026:

- Shitje 180 000,00
- KMSH 90 000,00
- Fitim bruto 90 000,00
- Shpenzime operative 27 000,00
- Rezultat 63 000,00

`/reports/balance-sheet` më 2026-01-31:

- Aktive 1 149 000,00
- Detyrime 86 000,00
- Kapital plus rezultat 1 063 000,00

Lexoni ekuacionin në fund të faqes. Ai duhet të jetë i shkruar me të tre shifrat, jo vetëm me fjalën “balancuar”.

`/reports/vat` për të njëjtën periudhë: e mbledhur 36 000,00, e zbritshme 25 000,00, neto 11 000,00. Në kokë të faqes qëndron fjalia që ky raport nuk është deklaratë tatimore dhe nuk përmban NIVF.

`/reports/open-items`: `PI-1001` e hapur 50 000,00; `SI-3001` e hapur 66 000,00. Shuma e furnitorëve të hapur barazon 2010. Shuma e klientëve të hapur barazon 1100.

## 11. Dashboard-i

Hapni `/dashboard` për janar 2026. Kartat:

| Karta | Vlera |
| --- | --- |
| Likuiditeti | 1 048 000,00 |
| Klientë | 66 000,00 |
| Furnitorë | 50 000,00 |
| Shitje | 180 000,00 |
| KMSH | 90 000,00 |
| Shpenzime | 27 000,00 |
| Rezultati | 63 000,00 |
| TVSH neto | 11 000,00 |
| Inventar | 10 000,00 |

Klikimi i kartës së rezultatit hap pasqyrën e të njëjtit interval. Klikimi i likuiditetit hap librin e 1020 dhe të 1010. Nëse karta tregon 63 000 dhe pasqyra tregon një shifër tjetër, defekti është te dashboard-i: ai duhet të thërrasë të njëjtin shërbim raporti.

Lista “regjistrimet e fundit” tregon `JE-2026-00009` në krye kur renditja është sipas datës së dokumentit.

## 12. Verifikimi fund-në-fund, një kalim i vetëm

Bëjeni një herë para prezantimit, me databazë të re.

| Hapi | Kush | Çfarë dërgon | Çfarë shihni |
| --- | --- | --- | --- |
| 1 | Anëtari 4 | seed i llogarive, `OB-2026` | 1020 = 1 000 000 |
| 2 | Anëtari 1 | `PI-1001` | 2010 = 120 000 kredi |
| 3 | Anëtari 3 | `PAY-2001` | 2010 = 50 000 kredi |
| 4 | Anëtari 2 | `SI-3001` | 4000 = 180 000 kredi |
| 5 | Anëtari 3 | `ISS-4001` | 1200 = 10 000 debi |
| 6 | Anëtari 3 | `REC-5001` | 1100 = 66 000 debi |
| 7 | Anëtari 3 | `CT-6001`, `EXP-7001`, `EXP-7002` | 1010 = 8 000; 5100 = 27 000 |
| 8 | Anëtari 4 | raportet dhe dashboard-i | shifrat e seksionit 11 |
| 9 | Anëtari 4 | riprovon `SI-3001` | `alreadyExisted`, 4000 mbetet 180 000 |

Hapi 9 është pjesa që tregon integrimin, jo vetëm kontabilitetin. Pa të, grupi ka dëshmuar vetëm që ditari mbledh. Me të, ka dëshmuar që përsëritja e Anëtarit 2 nuk e dyfishon shitjen.

TVSH-ja e kompensuar (`VAT-2026-01` dhe pagesa 11 000,00) nuk futet në këtë kalim. Ajo bëhet vetëm nëse prezantimi ka kohë për bilancin e dytë: aktive 1 113 000,00, banka 1 029 000,00, TVSH 0.

## 13. Plani i testimit

Kolona “Varësi” shënon kur testi nuk mund të bëhet sepse mungon moduli i një anëtari. Derisa moduli të mungojë, JSON-i i njëjtë dërgohet nga Swagger dhe testi mbetet i vlefshëm për kontratën.

| ID | Lloji | Hapat | Pritet | Varësi |
| --- | --- | --- | --- | --- |
| TC-01 | xUnit | Posto nëntë dokumentet e skenarit | Çdo hyrje ka debi = kredi | Asnjë, të dhënat janë në test |
| TC-02 | xUnit | Bilanc verifikues 31.01.2026 | 1 266 000 = 1 266 000 | TC-01 |
| TC-03 | xUnit | Bilanci dhe pasqyra | Aktive 1 149 000; rezultat 63 000; ekuacioni mban | TC-01 |
| TC-04 | xUnit | TVSH dhe të hapurat | Neto 11 000; PI-1001 e hapur 50 000; SI-3001 e hapur 66 000 | TC-01 |
| TC-05 | xUnit | Riposto `PI-1001` | Një hyrje; 1200 = 100 000 | TC-01 |
| TC-06 | xUnit | Shitje me TVSH 30 000 | `VAT_MISMATCH`, asnjë rresht | Asnjë |
| TC-07 | xUnit | Dalje 150 000 mbi gjendje 100 000 | `INSUFFICIENT_INVENTORY` | Blerja e postuar në test |
| TC-08 | xUnit | Pagesë pa faturë | `UNKNOWN_ALLOCATION` | Asnjë |
| TC-09 | xUnit | Alokim 300 000 mbi faturë 216 000 | `ALLOCATION_EXCEEDS_OPEN` | Fatura e shitjes në test |
| TC-10 | xUnit | `currency = EUR` | `CURRENCY_NOT_SUPPORTED` | Asnjë |
| TC-11 | xUnit | Token `Shitje` te fatura e blerjes | 403 `FORBIDDEN` | Asnjë |
| TC-12 | xUnit | Reversal i `SI-3001` | 4000 kthehet për atë shumë; statusi `Reversed`; reversal i dytë refuzohet | TC-01 |
| TC-13 | xUnit | Kompensim TVSH + pagesë 11 000 | 1300 = 0; 2100 = 0; banka ulet 11 000; rezultati mbetet 63 000 | Klasë e veçantë, jo TC-01 |
| TC-14 | Vitest | Login si `Blerje`, hap `/journal/manual` | Ridrejtim ose faqe pa formë; butoni mungon | Frontend i Anëtarit 4 |
| TC-15 | Vitest | MSW kthen skenarin e dashboard-it | Kartat e seksionit 11 | Frontend i Anëtarit 4 |
| TC-16 | Vitest | Ditari me dy totale të ndryshme në përgjigjen e mock-ut | Shiriti tregon pabarazi | Frontend i Anëtarit 4 |
| TC-17 | Manual | Kalimi i seksionit 12 në databazë të re | Nëntë regjistrime dhe të njëjtat shifra | Anëtarët 1, 2, 3 ose Swagger me rolet e tyre |
| TC-18 | Manual | Riprovoni `SI-3001` nga UI i Anëtarit 2 | Pa dyfishim të 4000 | **[Anëtari 2]** ekrani i faturës |
| TC-19 | Manual | `PAY-2001` para `PI-1001` | `UNKNOWN_ALLOCATION` i lexueshëm në UI | **[Anëtari 3]** ekrani i pagesës |
| TC-20 | Manual | Libri i madh 1020 | Pesë gjendjet e seksionit 8 | TC-17 |

TC-01 deri TC-13 janë kriteri i Anëtarit 4 për të thënë që moduli i kontabilitetit është gati. TC-17 është kriteri i grupit për të thënë që integrimi është gati. TC-18 dhe TC-19 mbeten të kuqe derisa të ekzistojë UI i atij anëtari; ato nuk e mbajnë të bllokuar TC-01.

## 14. Çfarë të thoni nëse diçka mungon në prezantim

- Nëse Anëtari 1 nuk është lidhur: tregoni `PI-1001` nga Swagger dhe thoni se ekrani i furnitorit është i Anëtarit 1, ndërsa postimi është i kontratës.
- Nëse kostoja e Anëtarit 3 nuk është 90 000: mos e rifreskoni memorien e prezantimit. Lexoni shumën që erdhi në `ISS-4001` dhe rillogaritni rezultatin si 180 000 − kosto − 27 000. Formula është e qëndrueshme; shifra 63 000 i përket kostos 90 000.
- Nëse dikush kërkon faturë me NIVF: tregoni kufirin e shkruar në kokë të raportit të TVSH-së. Prototipi nuk fiskalizon.
