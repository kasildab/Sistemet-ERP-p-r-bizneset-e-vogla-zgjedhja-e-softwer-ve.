# BizFlow ERP — Skica e prezantimit (10 slajde)

**Kush e mban:** Anëtari 4. Koha e synuar: 8–10 minuta. Shifrat e slajdeve 4, 5 dhe 8 janë të skenarit të fiksuar; nëse grupi ndryshon pikët në Excel, slajdet 4 dhe 5 përditësohen para se të flitet.

Slajdet e ndërtuara janë te `06-Prezantimi-BizFlow-Anetari4.pptx`. Ky skedar mbetet skica e folur.

## Slajdi 1 — Roli dhe kufiri

**Titulli:** BizFlow ERP — kontabiliteti që mban modulet së bashku

**Pikat:**

- Anëtari 4: përzgjedhja, ditari, raportet, dashboard-i, rolet, GitHub
- Anëtari 1 blen, Anëtari 2 shet, Anëtari 3 lëviz stokun dhe paratë
- Vetëm kontabiliteti shkruan në ditar

**Vizualisht:** katër kuti. Tre të vogla (Blerje, Shitje, Inventar dhe pagesa) me shigjeta drejt kutisë “Ditar + raporte”. Nën kuti, një rresht: `ReferenceType` + `ReferenceId`.

## Slajdi 2 — Çfarë është ERP për këtë biznes

**Titulli:** Një dokument, një gjendje kontabël

**Pikat:**

- MRP → MRP II → ERP → cloud → bërthamë plus module
- Biznesi i vogël në Shqipëri: 5 përdorues, TVSH, fiskalizim, pa ekip IT
- Vlera: fatura, stoku, klienti dhe TVSH-ja nuk shtypen dy herë

**Vizualisht:** vijë kohore me pesë pika. Poshtë vijës, një faturë shitjeje që ndahet në tre shuma: 216 000 klient, 180 000 shitje, 36 000 TVSH.

## Slajdi 3 — Si u pikëzuan

**Titulli:** Tetë kritere, pesha 100%

**Pikat:**

- Short-listë e mbyllur: Odoo, ERPNext, Business Central
- Pesha më e lartë: TVSH dhe fiskalizimi, 20%
- Kostoja e fiskalizimit nuk futet edhe te TCO
- Shkalla 1–5, me rubrikë të shkruar

**Vizualisht:** shtylla horizontale e peshave, fiskalizimi më i gjati. Formulë në fund: rezultat = Σ (pikë × peshë).

## Slajdi 4 — Rezultati i matricës

**Titulli:** Odoo 3,75 · Business Central 3,55 · ERPNext 3,50

**Pikat:**

- Të tre konfigurojnë TVSH-në; asnjëri nuk fiskalizon në edition-in global
- BC merr +1 te fiskalizimi për kanalin e partnerit, dhe −3 te kostoja
- Hendeku BC–ERPNext është 0,05 dhe kthehet nëse pesha e kostos rritet

**Vizualisht:** tre kolona 3,75 / 3,55 / 3,50. Një rresht i veçuar me pikët e fiskalizimit: 2 / 2 / 3. Shënim i vogël: “llogaritja është në Excel, jo e ngulitur në figurë”.

## Slajdi 5 — TCO dhe rekomandimi

**Titulli:** Odoo, me kusht që partneri të fiskalizojë një faturë prove

**Pikat:**

- 5 përdorues, 36 muaj, pa shtesën e fiskalizimit: ERPNext 13 400 EUR, Odoo 15 300 EUR, BC 39 600 EUR
- Shtesa e fiskalizimit qëndron veç, 3 000–15 000 EUR sipas produktit
- BC vetëm nëse buxheti dhe stack-u Microsoft janë tashmë aty
- ERPNext nëse ekipi e mban vetë Frappe-n

**Vizualisht:** kolonat e TCO. Nën rekomandim, një kuti e vetme me kushtin: NSLF, NIVF, QR, NIPT në faturë prove.

## Slajdi 6 — Kontrata e integrimit

**Titulli:** Modulet dërgojnë dokumente, jo kode llogarie

**Pikat:**

- Monolit modular, REST, SQL Server, JWT
- Çifti referencë është unik: ripostimi nuk e dyfishon faturën
- Hyrja e stokut në v1 lind nga fatura e blerjes

**Vizualisht:** sekuencë e shkurtër. `PI-1001` hyn, shërbimi kontrollon TVSH-në dhe rolin, dalin tre rreshta të ditarit. Damkë në kënd: “vendim i hapur me Anëtarin 1 dhe 3 nëse shtohet fletë-hyrje”.

## Slajdi 7 — Plani dhe rregulli

**Titulli:** 11 llogari mësimore, debi = kredi në çdo regjistrim

**Pikat:**

- 1010–1300 aktiv, 2010–2100 detyrim, 3000 kapital, 4000 shitje, 5000 KMSH, 5100 operative
- Kodet nuk janë Plani Kontabël i Përgjithshëm
- TVSH-ja nuk kalon në pasqyrën e të ardhurave

**Vizualisht:** një llogari T për JE-2026-00004. Ana e majtë 1100 me 216 000. Ana e djathtë 4000 me 180 000 dhe 2100 me 36 000.

## Slajdi 8 — Rasti i janarit

**Titulli:** Fitimi 63 000 Lekë, aktivet 1 149 000 Lekë

**Pikat:**

- Shitje 180 000, KMSH 90 000, shpenzime 27 000
- Klientë të hapur 66 000, furnitorë të hapur 50 000
- TVSH neto 11 000, ende e pakompensuar
- 1 149 000 = 86 000 + 1 063 000

**Vizualisht:** tre karta të mëdha (rezultati, likuiditeti 1 048 000, TVSH 11 000) dhe poshtë ekuacioni i bilancit. KMSH shënohet “shifër e Anëtarit 3”.

## Slajdi 9 — Rolet, raportet, testet

**Titulli:** Kush shet, nuk e korrigjon kapitalin

**Pikat:**

- Gjashtë role: Administrator, Kontabilist, Blerje, Shitje, InventarPagesa, Lexues
- Raportet: ditar, libër i madh, bilanc verifikues, bilanc, pasqyrë, TVSH, të hapura
- xUnit mban 1 266 000 = 1 266 000; Vitest mban kartat e dashboard-it

**Vizualisht:** tabelë e vogël rol × dokument, me shenjë vetëm në qelizën e lejuar. Ikona e kyçit te `ManualJournal`.

## Slajdi 10 — Ku ndalemi

**Titulli:** Prototip kontabël, jo sistem fiskalizimi

**Pikat:**

- Nuk prodhon NIVF dhe nuk zëvendëson planin kombëtar të llogarive
- Një monedhë, një magazinë, kosto e dhënë nga Anëtari 3
- Para prezantimit: kalimi fund-në-fund i nëntë regjistrimeve plus ripostimi i `SI-3001`
- Pa `PI-1001`, pagesa e furnitorit duhet të dështojë — dhe kjo është e saktë

**Vizualisht:** listë kontrolli me tre rreshta të varur: Anëtari 1 fatura e blerjes, Anëtari 2 fatura e shitjes, Anëtari 3 kostoja dhe pagesat. Fundi i slajdit: rekomandimi i blerjes (Odoo me kusht) i ndarë nga prototipi (BizFlow).
