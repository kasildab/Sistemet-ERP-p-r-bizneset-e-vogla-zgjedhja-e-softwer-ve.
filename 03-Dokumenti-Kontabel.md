# BizFlow ERP — Dokumenti kontabël

**Roli:** Anëtari 4, kontabiliteti qendror.

**Baza e matjes:** të drejtat dhe detyrimet njihen kur lind dokumenti (fatura), jo kur lëvizin paratë. Monedha: Lekë (ALL). Shumat: dy shifra dhjetore, rrumbullakosje gjysma nga zero (`MidpointRounding.AwayFromZero`).

**Plani:** 11 llogari të caktuara në detyrën e grupit. Ky është plan mësimor i BizFlow. Raportimi ligjor kërkon hartëzim te Plani Kontabël i Përgjithshëm; hartëzimi nuk inventarizohet këtu, sepse kodet zyrtare nuk zëvendësohen me kode projektit.

## 1. Plani i llogarive

Natyra tregon anën ku gjendja normale është pozitive. Rritja regjistrohet në anën e natyrës; ulja në anën e kundërt.

| Kodi | Emri | Lloji | Natyra | Moduli që e ushqen | Çfarë mat |
| --- | --- | --- | --- | --- | --- |
| 1010 | Arka | Aktiv | Debitore | Pagesat (Anëtari 3); gjendja hapëse mund të vijë nga Anëtari 4 | Para të gatshme në dorë |
| 1020 | Banka | Aktiv | Debitore | Pagesat dhe arkëtimet (Anëtari 3); gjendja hapëse nga Anëtari 4 | Para në llogarinë bankare të subjektit |
| 1100 | Klientët | Aktiv | Debitore | Fatura e shitjes (Anëtari 2); arkëtimi (Anëtari 3) | Të drejta ndaj klientëve, bruto me TVSH |
| 1200 | Inventari | Aktiv | Debitore | Hyrja: fatura e blerjes së mallit (Anëtari 1). Dalja: çregjistrimi i kostos (Anëtari 3) | Vlera e mallit në magazinë |
| 1300 | TVSH e zbritshme | Aktiv | Debitore | Fatura e blerjes (Anëtari 1) dhe shpenzimi me TVSH (Anëtari 3) | TVSH e paguar në blerje, e zbritshme |
| 2010 | Furnitorët | Detyrim | Kreditore | Fatura e blerjes (Anëtari 1); pagesa (Anëtari 3); shpenzim me afat (Anëtari 3) | Detyrime ndaj furnitorëve, bruto me TVSH |
| 2100 | TVSH e pagueshme | Detyrim | Kreditore | Fatura e shitjes (Anëtari 2); mbyllja e TVSH-së (Anëtari 4) | TVSH e mbledhur në shitje |
| 3000 | Kapitali | Kapital | Kreditore | Vetëm gjendje hapëse ose ditar manual i kontabilistit (Anëtari 4) | Kontributi i pronarit. Fitimi i vitit nuk kalon këtu derisa kontabilisti ta mbyllë |
| 4000 | Shitjet | Të ardhura | Kreditore | Fatura e shitjes (Anëtari 2) | Shitje neto, pa TVSH |
| 5000 | KMSH | Shpenzim | Debitore | Dalja e inventarit (Anëtari 3) | Kostoja e mallrave të shitura |
| 5100 | Shpenzime operative | Shpenzim | Debitore | Shpenzimi operativ (Anëtari 3) | Qira, shërbime, të vogla operative. Pa TVSH |

Llogaritë 4000, 5000 dhe 5100 janë të periudhës. Ato nuk futen në aktivin e bilancit. Rezultati i periudhës = 4000 − 5000 − 5100, dhe në bilanc qëndron te kapitali si fitim i pashpërndarë i periudhës, derisa të postohet një mbyllje manuale që e kalon te 3000. Versioni 1 nuk e automatizon mbylljen e vitit.

TVSH-ja nuk është e ardhur dhe nuk është shpenzim. Ajo kalon vetëm nëpër 1300 dhe 2100.

## 2. Rregullat e regjistrimit

1. Çdo regjistrim ka të paktën dy rreshta. Shuma e debive është e barabartë me shumën e kredive. Ndryshimi i lejuar: 0,00 Lekë.
2. Në një rresht, ose debi është pozitiv dhe krediti 0, ose krediti është pozitiv dhe debi është 0. Nuk lejohet rresht me të dyja anët të mbushura dhe nuk lejohet rresht zero.
3. Regjistrohen vetëm dokumente në status `Posted`. Drafti nuk hyn në raporte.
4. I njëjti (`ReferenceType`, `ReferenceId`) nuk krijon regjistrim të dytë.
5. Norma e TVSH-së vjen në dokument (0, 0,06 ose 0,20 në prototip). TVSH = rrumbullakosje(neto × normë, 2). Bruto = neto + TVSH. Nëse shuma e dërguar ndryshon nga kjo llogaritje me më shumë se 0,01, dokumenti refuzohet.
6. Llogaria e parasë zgjidhet nga fusha `cashAccount`: `1010` ose `1020`. Çdo kod tjetër refuzohet.
7. Dalja e inventarit refuzohet nëse vlera e saj e kalon gjendjen debitore të 1200. Ky kontroll është monetar, jo sasior.
8. Pagesa dhe arkëtimi alokohen te fatura. Shuma e alokimeve është e barabartë me shumën e pagesës. Alokimi nuk e kalon gjendjen e hapur të asaj fature.
9. Regjistrimi i postuar nuk fshihet dhe nuk ndryshon. Korrigjimi është regjistrim i kundërt, me referencë te origjinali.
10. Data e dokumentit në një periudhë të mbyllur refuzohet. Mbylljen e periudhës e bën roli Kontabilist.

### Përcaktimi i llogarive

Moduli burimor nuk dërgon kod llogarie, përveç zgjedhjes arkë/bankë.

| Dokumenti | Kush e dërgon | Debi | Kredi |
| --- | --- | --- | --- |
| `OpeningBalance` | Anëtari 4 | 1020 (ose 1010) | 3000 |
| `PurchaseInvoice`, rresht mall | Anëtari 1 | 1200 për neton, 1300 për TVSH-në | 2010 për bruton |
| `SalesInvoice` | Anëtari 2 | 1100 për bruton | 4000 për neton, 2100 për TVSH-në |
| `InventoryIssue` | Anëtari 3 | 5000 | 1200 |
| `SupplierPayment` | Anëtari 3 | 2010 | 1010 ose 1020 |
| `CustomerReceipt` | Anëtari 3 | 1010 ose 1020 | 1100 |
| `OperatingExpense`, pagesë e menjëhershme | Anëtari 3 | 5100 për neton, 1300 për TVSH-në | 1010 ose 1020 për bruton |
| `OperatingExpense`, me afat | Anëtari 3 | 5100, 1300 | 2010 |
| `CashTransfer` bankë → arkë | Anëtari 3 | 1010 | 1020 |
| `CashTransfer` arkë → bankë | Anëtari 3 | 1020 | 1010 |
| `VatSettlement` | Anëtari 4 | 2100 për shumën e zbritur | 1300 për të njëjtën shumë |
| Pagesa e TVSH-së neto | Anëtari 4, ditar manual | 2100 | 1020 |

> **[VENDIM I ANËTARIT 4]** Fatura e blerjes në versionin 1 pranon vetëm rreshta mallrash. Shpenzimi operativ vjen vetëm si `OperatingExpense` nga Anëtari 3. Kështu 5100 nuk rritet dy herë për të njëjtin faturë.

## 3. Rasti i plotë — janar 2026

Të gjitha shumat janë në Lekë. TVSH 20% ku është shënuar. Ky rast është edhe bazamenti i testeve të automatizuara: fitimi 63 000,00 dhe aktivet 1 149 000,00 janë vlera të pritshme, jo ilustrime të rrumbullakosura.

Palët janë identifikues që duhet t'i dërgojnë anëtarët. Emrat këtu janë të rastit të provës.

- Furnitori `SUP-001`, NIPT `L00000001A` — **[Anëtari 1]**
- Klienti `CUS-001`, NIPT `L00000002B` — **[Anëtari 2]**
- Artikulli `ART-001`, kosto njësi që Anëtari 3 e jep gati — **[Anëtari 3]**

### JE-2026-00001 — 2 janar 2026 — kapital fillestar

`ReferenceType = OpeningBalance`, `ReferenceId = OB-2026`, modul burimor: Kontabiliteti.

| Llogaria | Debi | Kredi |
| --- | --- | --- |
| 1020 Banka | 1 000 000,00 | 0,00 |
| 3000 Kapitali | 0,00 | 1 000 000,00 |
| **Total** | **1 000 000,00** | **1 000 000,00** |

### JE-2026-00002 — 15 janar 2026 — faturë blerjeje mallrash

**[Hyrje nga Anëtari 1]** `PurchaseInvoice` / `PI-1001`. Neto 100 000,00, TVSH 20% = 20 000,00, bruto 120 000,00. Furnitori `SUP-001`.

| Llogaria | Debi | Kredi |
| --- | --- | --- |
| 1200 Inventari | 100 000,00 | 0,00 |
| 1300 TVSH e zbritshme | 20 000,00 | 0,00 |
| 2010 Furnitorët | 0,00 | 120 000,00 |
| **Total** | **120 000,00** | **120 000,00** |

### JE-2026-00003 — 20 janar 2026 — pagesë e pjesshme e furnitorit

**[Hyrje nga Anëtari 3]** `SupplierPayment` / `PAY-2001`. Shuma 70 000,00 nga banka. Alokim te `PI-1001` për 70 000,00. Mbeten 50 000,00 të hapura te kjo faturë.

| Llogaria | Debi | Kredi |
| --- | --- | --- |
| 2010 Furnitorët | 70 000,00 | 0,00 |
| 1020 Banka | 0,00 | 70 000,00 |
| **Total** | **70 000,00** | **70 000,00** |

### JE-2026-00004 — 22 janar 2026 — faturë shitjeje

**[Hyrje nga Anëtari 2]** `SalesInvoice` / `SI-3001`. Neto 180 000,00, TVSH 20% = 36 000,00, bruto 216 000,00. Klienti `CUS-001`.

| Llogaria | Debi | Kredi |
| --- | --- | --- |
| 1100 Klientët | 216 000,00 | 0,00 |
| 4000 Shitjet | 0,00 | 180 000,00 |
| 2100 TVSH e pagueshme | 0,00 | 36 000,00 |
| **Total** | **216 000,00** | **216 000,00** |

### JE-2026-00005 — 22 janar 2026 — dalje inventari

**[Hyrje nga Anëtari 3]** `InventoryIssue` / `ISS-4001`, e lidhur me `SI-3001`. Sasia dhe kostoja njësi janë të Anëtarit 3; shuma e kostos që ata dërgojnë në këtë rast është 90 000,00. BizFlow nuk e rillogarit koston nga çmimi i shitjes.

| Llogaria | Debi | Kredi |
| --- | --- | --- |
| 5000 KMSH | 90 000,00 | 0,00 |
| 1200 Inventari | 0,00 | 90 000,00 |
| **Total** | **90 000,00** | **90 000,00** |

### JE-2026-00006 — 25 janar 2026 — arkëtim i pjesshëm

**[Hyrje nga Anëtari 3]** `CustomerReceipt` / `REC-5001`. Shuma 150 000,00 në bankë. Alokim te `SI-3001` për 150 000,00. Mbeten 66 000,00 të hapura (216 000,00 − 150 000,00).

| Llogaria | Debi | Kredi |
| --- | --- | --- |
| 1020 Banka | 150 000,00 | 0,00 |
| 1100 Klientët | 0,00 | 150 000,00 |
| **Total** | **150 000,00** | **150 000,00** |

### JE-2026-00007 — 26 janar 2026 — mbushje e arkës

**[Hyrje nga Anëtari 3]** `CashTransfer` / `CT-6001`. Drejtimi bankë → arkë, 10 000,00.

| Llogaria | Debi | Kredi |
| --- | --- | --- |
| 1010 Arka | 10 000,00 | 0,00 |
| 1020 Banka | 0,00 | 10 000,00 |
| **Total** | **10 000,00** | **10 000,00** |

### JE-2026-00008 — 28 janar 2026 — qira e paguar nga banka

**[Hyrje nga Anëtari 3]** `OperatingExpense` / `EXP-7001`. Neto 25 000,00, TVSH 20% = 5 000,00, bruto 30 000,00, shlyerje e menjëhershme nga 1020. Kategoria “qira” është etiketë e Anëtarit 3; në planin mësimor ajo përfundon e gjitha te 5100.

| Llogaria | Debi | Kredi |
| --- | --- | --- |
| 5100 Shpenzime operative | 25 000,00 | 0,00 |
| 1300 TVSH e zbritshme | 5 000,00 | 0,00 |
| 1020 Banka | 0,00 | 30 000,00 |
| **Total** | **30 000,00** | **30 000,00** |

### JE-2026-00009 — 29 janar 2026 — shpenzim i vogël pa TVSH

**[Hyrje nga Anëtari 3]** `OperatingExpense` / `EXP-7002`. Neto 2 000,00, normë TVSH 0, arsyeja e normës zero vjen në fushën `vatExemptionNote` të Anëtarit 3. Pagesë nga arka.

| Llogaria | Debi | Kredi |
| --- | --- | --- |
| 5100 Shpenzime operative | 2 000,00 | 0,00 |
| 1010 Arka | 0,00 | 2 000,00 |
| **Total** | **2 000,00** | **2 000,00** |

Nëntë regjistrime, secili i balancuar. Këtu mbyllet skenari bazë. Mbyllja e TVSH-së është shembull i veçantë më poshtë dhe nuk futet në bilancin e këtij seksioni.

## 4. Ditari

Ditari është lista kronologjike e regjistrimeve të postuara. Çdo rresht i ditarit tregon numrin, datën, përshkrimin, llogarinë, debin, kreditin, modulin burimor dhe çelësin e jashtëm.

Për 15 janar 2026, pamja e ditarit është:

| Nr | Data | Përshkrimi | Llogaria | Debi | Kredi | Referenca |
| --- | --- | --- | --- | --- | --- | --- |
| JE-2026-00002 | 15.01.2026 | Faturë blerjeje PI-1001 | 1200 | 100 000,00 | 0,00 | PurchaseInvoice / PI-1001 |
| JE-2026-00002 | 15.01.2026 | Faturë blerjeje PI-1001 | 1300 | 20 000,00 | 0,00 | PurchaseInvoice / PI-1001 |
| JE-2026-00002 | 15.01.2026 | Faturë blerjeje PI-1001 | 2010 | 0,00 | 120 000,00 | PurchaseInvoice / PI-1001 |

Ditari nuk filtrohet sipas llogarisë. Ai lexohet sipas datës dhe sipas referencës, që të gjendet dokumenti burimor kur një shifër në raport duket e gabuar.

## 5. Libri i madh

Libri i madh është e njëjta informacion i grupuar sipas llogarisë, me gjendje të bartur. Më poshtë, llogaria 1020 Banka në skenarin bazë.

| Data | Nr | Përshkrimi | Debi | Kredi | Gjendja (debi) |
| --- | --- | --- | --- | --- | --- |
| 02.01.2026 | JE-2026-00001 | Kapital fillestar | 1 000 000,00 | 0,00 | 1 000 000,00 |
| 20.01.2026 | JE-2026-00003 | Pagesë SUP-001 | 0,00 | 70 000,00 | 930 000,00 |
| 25.01.2026 | JE-2026-00006 | Arkëtim CUS-001 | 150 000,00 | 0,00 | 1 080 000,00 |
| 26.01.2026 | JE-2026-00007 | Transfer në arkë | 0,00 | 10 000,00 | 1 070 000,00 |
| 28.01.2026 | JE-2026-00008 | Qira | 0,00 | 30 000,00 | 1 040 000,00 |

Gjendja përfundimtare e 1020 është debitore 1 040 000,00. Për një llogari kreditore (2010, 2100, 3000, 4000) gjendja e bartur rritet me kreditin dhe ulet me debin.

## 6. Bilanci verifikues më 31 janar 2026

Gjendjet neto. Aktivet, shpenzimet dhe uljet e detyrimeve që kanë mbetur debitore qëndrojnë në kolonën Debi. Detyrimet, kapitali dhe të ardhurat qëndrojnë në kolonën Kredi.

| Kodi | Llogaria | Debi | Kredi |
| --- | --- | --- | --- |
| 1010 | Arka | 8 000,00 | |
| 1020 | Banka | 1 040 000,00 | |
| 1100 | Klientët | 66 000,00 | |
| 1200 | Inventari | 10 000,00 | |
| 1300 | TVSH e zbritshme | 25 000,00 | |
| 2010 | Furnitorët | | 50 000,00 |
| 2100 | TVSH e pagueshme | | 36 000,00 |
| 3000 | Kapitali | | 1 000 000,00 |
| 4000 | Shitjet | | 180 000,00 |
| 5000 | KMSH | 90 000,00 | |
| 5100 | Shpenzime operative | 27 000,00 | |
| | **Total** | **1 266 000,00** | **1 266 000,00** |

Kontrolli: 8 000 + 1 040 000 + 66 000 + 10 000 + 25 000 + 90 000 + 27 000 = 1 266 000. Kreditë: 50 000 + 36 000 + 1 000 000 + 180 000 = 1 266 000.

Si u morën gjendjet që nuk u treguan rresht pas rreshti:

- 1010: 10 000 − 2 000 = 8 000
- 1100: 216 000 − 150 000 = 66 000
- 1200: 100 000 − 90 000 = 10 000
- 1300: 20 000 + 5 000 = 25 000
- 2010: 120 000 − 70 000 = 50 000
- 5100: 25 000 + 2 000 = 27 000

Nëse totali i debive ndryshon nga totali i kredive, raporti nuk shfaqet si “i mbyllur”. Shfaqet diferenca. Në një sistem që poston vetëm regjistrime të balancuara, diferenca tregon bug, jo një gabim të përdoruesit në një rresht.

## 7. Pasqyra e të ardhurave dhe shpenzimeve

Periudha 1–31 janar 2026, vetëm regjistrime të postuara me datë në interval.

| Zëri | Shuma |
| --- | --- |
| Shitje (4000) | 180 000,00 |
| KMSH (5000) | 90 000,00 |
| **Fitimi bruto** | **90 000,00** |
| Shpenzime operative (5100) | 27 000,00 |
| **Rezultati i periudhës** | **63 000,00** |

Marzhi bruto = (180 000 − 90 000) / 180 000 = 50%. Kjo përqindje varet nga kostoja që dërgon Anëtari 3. Nëse ata dërgojnë 90 000 për një shitje neto 180 000, marzhi është 50%. BizFlow nuk e gjykon nëse kostoja është e drejtë; e poston dhe e tregon.

TVSH-ja 36 000 e shitjes dhe 25 000 e blerjes nuk shfaqet në këtë pasqyrë.

## 8. Bilanci më 31 janar 2026

Rezultati 63 000,00 qëndron te kapitali sepse mbyllja e vitit nuk është postuar.

| Aktivet | Shuma | Detyrimet dhe kapitali | Shuma |
| --- | --- | --- | --- |
| 1010 Arka | 8 000,00 | 2010 Furnitorët | 50 000,00 |
| 1020 Banka | 1 040 000,00 | 2100 TVSH e pagueshme | 36 000,00 |
| 1100 Klientët | 66 000,00 | **Detyrime gjithsej** | **86 000,00** |
| 1200 Inventari | 10 000,00 | 3000 Kapitali | 1 000 000,00 |
| 1300 TVSH e zbritshme | 25 000,00 | Rezultati i periudhës | 63 000,00 |
| | | **Kapitali gjithsej** | **1 063 000,00** |
| **Aktivet gjithsej** | **1 149 000,00** | **Detyrime + kapital** | **1 149 000,00** |

Ekuacioni: 1 149 000 = 86 000 + 1 063 000.

Lidhja me bilancin verifikues: aktivet janë gjendjet debitore të llogarive të llojit Aktiv (8 000 + 1 040 000 + 66 000 + 10 000 + 25 000 = 1 149 000). Detyrimet janë gjendjet kreditore të llojit Detyrim (50 000 + 36 000). Kapitali i deklaruar 1 000 000 plus rezultati 63 000 plotëson diferencën. Rezultati është po ai i pasqyrës së të ardhurave. Nëse pasqyra dhe bilanci tregojnë dy fitime të ndryshme, njëri raport po përfshin draft ose po llogarit TVSH-në si të ardhur.

## 9. Raportet e tjera

### Libri i TVSH-së (mësimor)

| Zëri | Llogaria | Shuma |
| --- | --- | --- |
| TVSH e mbledhur në shitje | 2100, xhiro kreditore e periudhës | 36 000,00 |
| TVSH e zbritshme | 1300, xhiro debitore e periudhës | 25 000,00 |
| **TVSH neto për t'u paguar** | | **11 000,00** |

Ky raport nuk është deklarata e TVSH-së dhe nuk është faturë e fiskalizuar. Ai është gjendja e dy llogarive. Mungesa e NSLF/NIVF shënohet në kokën e raportit, që të mos dorëzohet gabimisht.

### Dokumente të hapura

| Dokumenti | Bruto | I shlyer | I hapur | Palë |
| --- | --- | --- | --- | --- |
| PI-1001 | 120 000,00 | 70 000,00 | 50 000,00 | SUP-001 — **[Anëtari 1]** |
| SI-3001 | 216 000,00 | 150 000,00 | 66 000,00 | CUS-001 — **[Anëtari 2]** |

Totali i hapur i furnitorëve (50 000) barazon gjendjen e 2010. Totali i hapur i klientëve (66 000) barazon gjendjen e 1100. Ky barazim është testi i nënlibrit. Nëse Anëtari 3 dërgon pagesë pa alokim, API-ja e refuzon; prandaj nënlibri nuk mbetet pa lidhje me llogarinë kontrolluese.

### Dashboard-i, të njëjtat shifra

| Treguesi | Vlera më 31.01.2026 | Burimi |
| --- | --- | --- |
| Likuiditeti (1010 + 1020) | 1 048 000,00 | Libri i madh |
| Klientët e hapur | 66 000,00 | 1100 |
| Furnitorët e hapur | 50 000,00 | 2010 |
| Shitjet e periudhës | 180 000,00 | 4000 |
| KMSH | 90 000,00 | 5000 |
| Shpenzime operative | 27 000,00 | 5100 |
| Rezultati | 63 000,00 | Pasqyra |
| TVSH neto | 11 000,00 | 2100 − 1300 |
| Inventari | 10 000,00 | 1200 |

Dashboard-i nuk ka formulë të vetën. Nëse një kartë nuk përputhet me raportin, kartela është gabim.

## 10. Mbyllja e TVSH-së (jashtë skenarit bazë)

Kur kontabilisti vendos ta kompensojë TVSH-në, postohet vetëm pjesa e kompensueshme, 25 000,00. Detyrimi neto 11 000,00 mbetet te 2100 derisa të paguhet.

### JE-2026-00010 — kompensim

`VatSettlement` / `VAT-2026-01`, Anëtari 4.

| Llogaria | Debi | Kredi |
| --- | --- | --- |
| 2100 TVSH e pagueshme | 25 000,00 | 0,00 |
| 1300 TVSH e zbritshme | 0,00 | 25 000,00 |
| **Total** | **25 000,00** | **25 000,00** |

Pas këtij regjistrimi: 1300 = 0, 2100 = 11 000 kredi. Rezultati mbetet 63 000, sepse kompensimi nuk prek të ardhurat.

### JE-2026-00011 — pagesa e TVSH-së neto nga banka

Ditar manual i kontabilistit, `ManualJournal` / `MJ-VAT-PAY-2026-01`.

| Llogaria | Debi | Kredi |
| --- | --- | --- |
| 2100 TVSH e pagueshme | 11 000,00 | 0,00 |
| 1020 Banka | 0,00 | 11 000,00 |
| **Total** | **11 000,00** | **11 000,00** |

Gjendjet që ndryshojnë kundrejt bilancit bazë: Banka 1 029 000,00; TVSH e zbritshme 0; TVSH e pagueshme 0. Aktivet bëhen 1 113 000,00. Detyrimet bien në 50 000,00. Kapitali mbetet 1 063 000,00. 1 113 000 = 50 000 + 1 063 000.

Testet e automatizuara të skenarit bazë nuk i përfshijnë këto dy regjistrime. Ato kanë test të veçantë, që të mos përzihen 1 149 000 me 1 113 000.

## 11. Çfarë ndodh kur hyrja e anëtarit mungon ose është e gabuar

| Situata | Si përgjigjet kontabiliteti |
| --- | --- |
| Anëtari 1 nuk dërgon `PI-1001` | 1200, 1300 dhe 2010 nuk lëvizin. Anëtari 3 nuk ka faturë ku ta alokojë `PAY-2001`; pagesa refuzohet me `UNKNOWN_ALLOCATION` |
| Anëtari 2 dërgon TVSH 30 000 për neto 180 000 me normë 0,20 | Refuzohet `VAT_MISMATCH`. TVSH e pritur: 36 000,00 |
| Anëtari 3 dërgon dalje 150 000 kur 1200 është 100 000 | Refuzohet `INSUFFICIENT_INVENTORY`. 5000 nuk rritet |
| Anëtari 3 dërgon arkëtim 300 000 për faturën 216 000 | Refuzohet `ALLOCATION_EXCEEDS_OPEN` |
| I njëjti `SI-3001` dërgohet përsëri | Kthehet regjistrimi ekzistues, pa rreshta të rinj |
| Kontabilisti do të fshijë JE-2026-00004 | Nuk ka fshirje. Ka reversal që e kthen 1100, 4000 dhe 2100 me shenjë të kundërt |
