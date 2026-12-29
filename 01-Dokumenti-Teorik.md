# BizFlow ERP — Dokumenti teorik

**Roli:** Anëtari 4 — përzgjedhja e sistemeve ERP, kontabiliteti qendror, raportet financiare, dashboard-i, autentikimi dhe rolet, GitHub dhe integrimi i moduleve.

**Projekti:** BizFlow ERP, monolit modular (React + TypeScript, ASP.NET Core, SQL Server).

**Sistemet në short-list:** Odoo (Anëtari 1, furnitorët dhe blerjet), ERPNext (Anëtari 2, klientët dhe shitjet), Microsoft Dynamics 365 Business Central (Anëtari 3, inventari, shpenzimet dhe pagesat).

**Data e skenarit të pikëzuar:** 29 dhjetor 2026. Shifrat e kostos janë intervale tregu, jo oferta. Ky tekst nuk është këshillë tatimore.

## 1. Qëllimi dhe kufiri i dokumentit

Ky dokument mbart vendimin e përzgjedhjes dhe arkitekturën e pjesës që i takon Anëtarit 4. Ai bën tre gjëra:

1. Përkufizon ERP-në, si ka evoluar dhe çfarë i duhet një biznesi të vogël në Shqipëri.
2. Pikëzon Odoo, ERPNext dhe Dynamics 365 Business Central me një matricë të ponderuar, pastaj jep rekomandimin dhe kufijtë e tij.
3. Fikson arkitekturën, sigurinë dhe kufizimet e prototipit BizFlow, në të cilin kontabiliteti qendror është i vetmi shkrues i ditarit.

Short-list-a është e mbyllur nga detyra e grupit. Rekomandimi është renditja e këtyre tre sistemeve për profilin e përshkruar më poshtë. Ai nuk është studim i të gjithë tregut shqiptar të softuerit të faturimit.

## 2. Koncepti i ERP

ERP (Enterprise Resource Planning) është një sistem informacioni që mban në një bazë të vetme të dhënash proceset që ndajnë të njëjtat objekte biznesi: artikullin, furnitorin, klientin, magazinën, faturën dhe llogarinë kontabël. Kur magazina nxjerr mall, kontabiliteti sheh të njëjtën dalje si kosto të mallrave të shitura. Kur shitja lëshon faturë, e njëjta faturë krijon detyrimin e klientit dhe TVSH-në e pagueshme.

Dallimi praktik nga një paketë e veçantë faturimi është se gjendjet kontabël lindin nga dokumenti i biznesit, jo nga një regjistrim i dytë i shtypur me dorë në Excel. Në BizFlow ky parim është i ngurtë: Anëtarët 1, 2 dhe 3 dërgojnë dokumente; Anëtari 4 i kthen në rreshta debiti dhe krediti.

Një ERP i plotë zakonisht mbulon blerjen, shitjen, inventarin, kontabilitetin, TVSH-në, likuiditetin dhe, në nivele më të larta, prodhimin, pagat dhe aktivet afatgjata. Biznesi i vogël rrallë i përdor të gjitha. Vlera fillon te katër ciklet: blerje → detyrim ndaj furnitorit; shitje → detyrim i klientit; inventar → kosto; pagesë/arkëtim → bankë ose arkë.

## 3. Evolucioni

| Faza | Periudha | Çfarë u shtua | Kufiri që mbeti |
| --- | --- | --- | --- |
| Kontroll stoku | vitet 1960 | Sasi në magazinë, pika riporositjeje | Pa lidhje me kërkesën e prodhimit |
| MRP | vitet 1970 | Shpërthimi i materialeve nga porosia dhe lista e materialeve (Orlicky) | Pa kapacitet dhe pa kosto të plotë |
| MRP II | vitet 1980 | Kapaciteti, dyshemeja e prodhimit, kostoja | Financat shpesh në një sistem tjetër |
| ERP | nga fillimi i viteve 1990 | Një bazë: financa, shitje, blerje, stok, burime njerëzore. Termi u përhap nga Gartner rreth vitit 1990 | I shtrenjtë, i gjatë për t'u nisur, i orientuar drejt ndërmarrjes së madhe |
| ERP i zgjeruar | vitet 2000 | Module të specializuara të lidhura me integrim | Shumë pika dështimi në ndërfaqe |
| ERP cloud | vitet 2010 e në vijim | Abonim, përditësim i centralizuar, API | Varësi nga ofruesi dhe nga lokalizimi i shtetit |
| ERP postmodern | vitet 2010–2020 | Bërthamë financiare plus aplikacione të lidhura, jo një suitë e mbyllur | Kërkon kontratë të qartë integrimi |

BizFlow qëndron te hapi i fundit, në formë mësimore. Bërthama është kontabiliteti. Blerjet, shitjet dhe inventari janë module të grupit, të lidhura me REST dhe JSON, brenda një monoliti modular dhe jo si katër produkte të ndara në prodhim.

## 4. Arkitektura tipike e një ERP

Shtresat që përsëriten te Odoo, ERPNext dhe Business Central janë këto:

- **Të dhënat themelore.** Subjektet që dokumentet i referojnë: partneri, artikulli, magazina, TVSH-ja, llogaria.
- **Dokumentet e biznesit.** Porosia, fletë-hyrja, fatura, pagesa. Çdo dokument ka gjendje (draft, i konfirmuar, i anuluar).
- **Motori kontabël.** Rregulla që e kthejnë dokumentin në ditar. Përdoruesi i shitjeve nuk zgjedh llogarinë 4000; sistemi e cakton.
- **Nënlibri dhe libri i madh.** Nënlibri mban faturën e hapur të klientit. Libri i madh mban gjendjen e llogarisë 1100. Totali i nënlibrit duhet të barazojë llogarinë kontrolluese.
- **Raportimi.** Bilanci verifikues, bilanci, pasqyra e të ardhurave dhe shpenzimeve, libra TVSH-je.
- **Integrimi.** API, ngjarje, importe. Këtu dështojnë projektet kur secili modul poston vetë në ditar.

Kontrolli që BizFlow mbron është i fundit: një dokument burimor, një postim, një çelës idempotence (`ReferenceType` + `ReferenceId`).

## 5. Rëndësia për biznesin e vogël

Profili për të cilin bëhet përzgjedhja:

- Shoqëri tregtare ose shërbimi, e regjistruar në TVSH, me një njësi biznesi dhe një magazinë.
- Rreth 5 përdorues të emëruar: pronari, kontabilisti (shpesh i jashtëm), shitja, blerja, magazina.
- Xhiro e mjaftueshme që faturat të kalojnë në sistemin e fiskalizimit dhe që stoku të mos mbahet në fletore.
- Pa departament IT. Implementimin e bën një partner ose një kontabilist i mësuar me produktin.

Çfarë fiton ky profil nga një ERP i përmasës së duhur:

- Fatura, stoku dhe detyrimi i klientit lindin nga i njëjti dokument, prandaj TVSH-ja e shitjes dhe e blerjes ka gjurmë.
- Furnitori dhe klienti kanë kartelë: sa u detyrohemi, sa na detyrohen, cilat fatura janë të hapura.
- Pronari sheh likuiditetin (arkë + bankë), rezultatin e periudhës dhe TVSH-në neto pa pritur mbylljen tremujore.
- Kontabilisti ndalon regjistrimin e dyfishtë të së njëjtës faturë.

Çfarë e dëmton këtë profil:

- Licencë dhe ditë partneri të projektuara për kompani me dhjetëra përdorues.
- Produkt pa rrugë të njohur drejt fiskalizimit shqiptar. Pa faturë të fiskalizuar, sistemi nuk mund të jetë kanali ligjor i shitjes.
- Projekt implementimi më i gjatë se disa muaj, pa pronar të brendshëm.

Softuerët lokalë të kontabilitetit që e kanë fiskalizimin të ngulitur mbeten alternativa reale për një zyrë që vetëm faturon dhe mban TVSH. Ata janë jashtë short-listës së detyrës. Në krahasimin e detyruar të tre produkteve ndërkombëtare, fiskalizimi trajtohet si zbrazëti e përbashkët që e mbyll partneri, jo si veçori e gatshme e edition-it global.

## 6. Metodologjia e përzgjedhjes

Përdoret modeli i pikëzimit të ponderuar, jo AHP. Hapat janë të mbyllur dhe të ripërsëritshëm në Excel-in shoqërues.

1. **Fiksohet profili** i seksionit 5 dhe horizonti 36 muaj.
2. **Short-lista merret si e dhënë:** Odoo, ERPNext, Dynamics 365 Business Central. Nuk shtohet një sistem i katërt brenda kësaj detyre.
3. **Kriteret dhe peshat i cakton Anëtari 4** dhe i dokumenton, që grupi t'i kundërshtojë me shifra, jo me përshtypje. Shuma e peshave është 100%.
4. **Çdo kriter merr pikë 1–5** sipas rubrikës më poshtë. Pika është gjykim i argumentuar, jo matje laboratorike.
5. **Rezultati** = Σ (pikë × peshë). Me peshë të shprehura si thyesa (0,15 jo 15), rezultati del në shkallën 1,00–5,00. Po të njëjtat pikë × pesha në përqindje japin totalin mbi 500.
6. **Ndjeshmëria.** Peshat lëvizen një herë, për të parë nëse renditja qëndron.
7. **Pragu përjashtues.** Pika 1 te një kriter që e bën produktin të papërdorshëm (për shembull pamundësi e plotë për t'u zgjeruar drejt fiskalizimit) e heq produktin nga rekomandimi. Asnjëri nga të tre nuk mori 1.

### Rubrika

| Pika | Kuptimi |
| --- | --- |
| 5 | E plotëson kërkesën e profilit pa punë të posaçme të rëndësishme |
| 4 | E plotëson me konfigurim dhe me praktika të njohura implementimi |
| 3 | E plotëson me paketë partneri ose modul shtetëror që duhet verifikuar në kontratë |
| 2 | Kërkon zhvillim të posaçëm; precedentes lokale janë të pakta ose të pavërtetuara |
| 1 | Nuk ka rrugë të arsyeshme, ose bie ndesh me kërkesën |

### Peshat

| Nr | Kriteri | Pesha | Pse kjo peshë |
| --- | --- | --- | --- |
| 1 | Funksionaliteti i blerjes, shitjes, inventarit dhe kontabilitetit | 15% | Pa këto katër cikle sistemi nuk i shërben profilit |
| 2 | TVSH, plan llogarish i konfigurueshëm dhe fiskalizimi në Shqipëri | 20% | Pesha më e lartë: pa faturë të vlefshme fiskalisht produkti nuk operon si kanal shitjeje |
| 3 | Kostoja totale 36-mujore e licencës, hostingut, implementimit standard, mirëmbajtjes dhe trajnimit | 15% | Buxheti i biznesit të vogël është kufizues. Shtesa e fiskalizimit nuk futet këtu, që të mos numërohet dy herë me kriterin 2 |
| 4 | Nisja për biznes të vogël (pak module, kohë e shkurtër deri te fatura e parë, ngarkesë e durueshme për kontabilistin) | 10% | Dështimi tipik është produkti i rëndë, jo mungesa e një moduli periferik |
| 5 | API, ngjarje dhe përshtatje për integrim modular | 15% | Grupi ndërton module të ndara. E njëjta cilësi i duhet një biznesi që mban një soft të jashtëm fiskalizimi pranë ERP-së |
| 6 | Siguria, rolet dhe gjurma e auditimit | 10% | Ditari nuk mund të ndryshohet pa gjurmë; rolet ndajnë magazinën nga postimi kontabël |
| 7 | Partnerë në tregun shqiptar dhe mbulim i gjuhës shqipe | 10% | Pa partner, fiskalizimi dhe mbështetja mbeten te një ekip i brendshëm që ky profil nuk e ka |
| 8 | Raportet financiare dhe dashboard-i | 5% | Të tre i kanë raportet bazë. Pesha është e ulët sepse formatet ligjore shqiptare prapë kërkojnë përshtatje |

Shuma: 15 + 20 + 15 + 10 + 15 + 10 + 10 + 5 = 100.

## 7. Profilet e tre sistemeve

### Odoo

Odoo (Odoo S.A.) është suite modulare. Edition-i Community është me kod të hapur; edition-i Enterprise shton aplikacione dhe një rrugë zyrtare cloud, me licencë tregtare. Për profilin e pikëzuar merret Community i vetë-hostuar te një partner, sepse ai është skenari me kosto licence zero. Enterprise përmendet si variant, jo si skenari që merr pikët e TCO-së.

Blerja, shitja, inventari dhe kontabiliteti janë aplikacione të ndara mbi të njëjtën bazë. Kontabiliteti Community ekziston dhe mjafton për ditar, plan llogarish, TVSH të konfigurueshme dhe raporte bazë; disa pasqyra dhe lokalizime shtetërore janë më të plota në Enterprise ose te partneri. API-ja e jashtme (XML-RPC dhe JSON-RPC) është e qëndrueshme dhe e përshtatshme për një shërbim që dërgon fatura drejt një moduli fiskalizimi.

Ndërfaqja përkthehet, por nuk merret si e plotë zyrtarisht në shqip. Numri i partnerëve Odoo në Shqipëri nuk inventarizohet në këtë dokument; rajoni ka implementues, dhe kjo mjafton për pikën 3 te kriteri 7, jo për pikën 5.

### ERPNext

ERPNext, i ndërtuar mbi framework-un Frappe, është ERP me kod të hapur. Kontabiliteti, shitja, blerja, stoku dhe prodhimi janë në të njëjtin produkt. Modeli i të dhënave është i qartë (DocType), API-ja REST dhe webhooks mbulojnë integrimin.

Për një ekip që e njeh Frappe-n, kostoja e licencës është zero dhe kontrolli mbi kodin është i plotë. Për profilin shqiptar pa këtë ekip, koha e nisjes varet nga gjetja e implementuesit. Në këtë dokument nuk identifikohet një rrjet partnerësh ERPNext i specializuar për fiskalizimin shqiptar; kjo e mban pikën e kriterit 7 te 2.

Raportet financiare mjaftojnë për bilanc dhe pasqyrë të ardhurash. Formatet e pasqyrave sipas kërkesave shqiptare të raportimit mbeten punë konfigurimi, si te dy të tjerët.

### Dynamics 365 Business Central

Business Central është ERP-ja cloud e Microsoft-it për biznesin e vogël dhe të mesëm, pasardhëse e Dynamics NAV. Licencohet me përdorues të emëruar (Essentials dhe Premium; Team Member është rol i kufizuar dhe nuk zëvendëson përdoruesin e plotë). Skenari i pikëzuar është Essentials SaaS për 5 përdorues.

Kontabiliteti është i pjekur: plane llogarish, dimensione, skedule llogarish, TVSH e konfigurueshme, gjurmë auditimi, identiteti në Microsoft Entra ID. API-ja OData v4 dhe API-të standarde të Business Central mbulojnë integrimin; zgjerimet shkruhen në AL dhe kalojnë në një cikël të kontrolluar publikimi.

Kostoja e licencës dhe ditët e partnerit e nxjerrin jashtë buxhetit të shumë biznesve të vogla. Rrjeti i partnerëve Microsoft është kanali më i strukturuar nga të tre për një lokalizim me kontratë. Lokalizimi nuk merret si i përfshirë në çmimin e licencës globale: fiskalizimi shqiptar verifikohet në ofertën e partnerit.

## 8. Pikët

| Kriteri | Pesha | Odoo | ERPNext | Business Central | Arsyeja e shkurtër |
| --- | --- | --- | --- | --- | --- |
| 1. Funksionaliteti i cikleve | 15% | 4 | 4 | 5 | Të tre i mbyllin ciklet. BC ka thellësi më të madhe financiare (dimensione, skedule, mbyllje). Odoo dhe ERPNext mjaftojnë për profilin, me konfigurim |
| 2. TVSH dhe fiskalizimi shqiptar | 20% | 2 | 2 | 3 | TVSH-ja si llogari dhe normë konfigurohet te të tre. Fiskalizimi (NSLF, NIVF, raportimi te administrata tatimore para dorëzimit të faturës) nuk është pjesë e edition-it global. BC merr +1 sepse kanali i partnerit e ka më të strukturuar lokalizimin shtetëror. Askush nuk merr 4: pakoja duhet parë e testuar, jo supozuar |
| 3. TCO 36 muaj pa shtesën e fiskalizimit | 15% | 4 | 5 | 2 | ERPNext dhe Odoo Community kanë licencë 0. ERPNext del pak më lirë në skenarin e mesëm. BC Essentials e kalon të dyja për shkak të licencës dhe implementimit |
| 4. Nisja për biznes të vogël | 10% | 5 | 4 | 2 | Odoo ndizet modul pas moduli. ERPNext është i njëtrajtshëm, por aftësia Frappe është më e rrallë lokalisht. BC është projekt partneri, më i gjatë për 5 përdorues |
| 5. API dhe integrim | 15% | 5 | 4 | 4 | Odoo ka API të jashtme të drejtpërdrejtë dhe të dokumentuar gjerë. ERPNext ka REST të pastër. BC ka OData/API të forta, me model lejesh dhe AL më të rëndë për një ekip të vogël |
| 6. Siguria dhe auditimi | 10% | 4 | 4 | 5 | Odoo: grupe, rregulla regjistrimi, gjurmë në dokument. ERPNext: role dhe leje në DocType. BC: Entra ID, gjurmë e pjekur, qeverisje e tenant-it. Hendeku nuk është dramatik për 5 përdorues |
| 7. Partnerë lokalë dhe shqipja | 10% | 3 | 2 | 4 | BC ka kanalin Microsoft. Odoo ka implementues rajonalë dhe përkthim të pjesshëm. ERPNext nuk ka, në këtë vlerësim, një kanal të dokumentuar për Shqipërinë |
| 8. Raporte dhe dashboard | 5% | 4 | 3 | 4 | Odoo dhe BC kanë dashboard dhe pasqyra të konfigurueshme më të gatshme. ERPNext i prodhon pasqyrat; shtresa e prezantimit për pronarin është më e hollë |

Pikat e kriterit 2 ndajnë qëllimisht dy shtresa. Shtresa e kontabilitetit të TVSH-së (llogari e zbritshme, llogari e pagueshme, norma 20% dhe 6%, bazë e tatueshme) është e arritshme me konfigurim te të tre dhe do të ishte pikë 4. Shtresa e fiskalizimit e tërheq pikën poshtë, sepse ajo është pengesa ligjore operative në Shqipëri.

## 9. Tregu shqiptar, TVSH dhe fiskalizimi

### Çfarë kërkon operimi, në nivel kërkese

Subjekti i regjistruar në TVSH lëshon faturë që fiskalizohet në kohë reale përmes sistemit të monitorimit të qarkullimit. Fatura merr elementet e saj të sigurisë te lëshuesi (përfshirë NSLF — numrin e sigurisë së lëshuesit të faturës) dhe numrin që kthen platforma qendrore (NIVF — numrin identifikues të faturës). Fatura cash lidhet me njësinë e biznesit dhe me kasën e regjistruar. Çdo produkt që pretendohet “gati për Shqipërinë” duhet të tregojë, në një faturë prove, këto identifikues dhe kodin QR përpara se përdoruesi t'ia japë faturën blerësit.

Norma standarde e TVSH-së është 20%. Norma e reduktuar 6% zbatohet për kategori të përcaktuara në ligjin në fuqi. Eksporti, kur plotësohen kushtet, shkon me normë zero. Pragu i regjistrimit në TVSH dhe lista e plotë e furnizimeve me 6% lexohen në legjislacionin e ditës; nuk fiksohen këtu si parametra të përhershëm të BizFlow. Prototipi supozon një subjekt tashmë të regjistruar dhe një normë të dërguar nga moduli burimor për çdo rresht.

Monedha e operimit të profilit është Leku (ALL). Kursi i ditës për blerje në valutë është kërkesë e fazës së dytë, jo e këtij prototipi.

Identifikimi i palës është NIPT/NUIS. Pa këtë fushë, fatura e blerjes dhe e shitjes nuk mund të përgatitet për fiskalizim edhe kur modulin e fiskalizimit e shtoni më vonë.

### Si qëndrojnë të tre kundrejt kësaj kërkese

| Kërkesa lokale | Odoo | ERPNext | Business Central |
| --- | --- | --- | --- |
| Plan llogarish i konfigurueshëm, TVSH në hyrje dhe në dalje | Po, me konfigurim | Po, me konfigurim | Po, me konfigurim dhe me lokalizim partneri për deklarimet |
| Norma 20% / 6% / 0% në rresht | Po | Po | Po |
| Faturë me NSLF, NIVF dhe QR sipas platformës së tatimeve | Jo në edition-in global. Modul partneri ose shërbim i ndërmjetëm | Jo në edition-in global. Zhvillim i posaçëm, më pak paketa të gatshme | Jo në edition-in global. Zgjidhje partneri, më shpesh e kontraktuar si lokalizim |
| NIPT i detyrueshëm në partner | Konfigurohet si fushë e detyrueshme | Konfigurohet | Konfigurohet në lokalizim |
| Pasqyra financiare sipas SKK/SNK | Përshtatje e raporteve | Përshtatje e raporteve | Përshtatje e skedulave të llogarive |
| Gjuha shqipe në ndërfaqe | E pjesshme, plotësohet | E pjesshme, plotësohet | Sipas paketës së partnerit |
| Mbajtja brenda një ekipi pa partner | E mundur për Community, e rrezikshme për fiskalizimin | E mundur teknikisht, e rrezikshme për fiskalizimin dhe për mbështetjen | Nuk është skenar real për këtë profil |

Përfundimi i kësaj tabele: kriteri që i ndan produktet në Shqipëri nuk është “a di të bëjë debit dhe kredit”. Të tre dinë. Kriteri është kush e ka më të besueshme rrugën me kontratë deri te një faturë e fiskalizuar, dhe sa kushton pjesa tjetër e sistemit derisa ajo rrugë të ekzistojë.

## 10. Analiza TCO

### Supozimet e skenarit të pikëzuar

- Horizonti: 36 muaj. Përdorues të emëruar: 5.
- Odoo: Community, vetë-hostim te partneri, aplikacionet e blerjes, shitjes, inventarit dhe kontabilitetit.
- ERPNext: vetë-hostim, të njëjtat module.
- Business Central: Essentials, SaaS. Çmimi i përdorur për llogaritje: 70 USD për përdorues në muaj. Ky është orientim i listës publike të viteve të fundit, jo ofertë e mbyllur. 5 × 70 × 36 = 12 600 USD. Me kurs mësimor 1 USD = 0,92 EUR del 11 592 EUR, e rrumbullakosur në 11 600 EUR.
- Kursi mësimor për lexim në Lekë: 1 EUR = 100 Lekë. Ky nuk është kursi zyrtar i ditës.
- Implementimi standard përfshin planin e llogarive, përdoruesit, një magazinë, TVSH-në e konfigurueshme dhe trajnimin fillestar të listuar veç.
- Shtesa e fiskalizimit qëndron jashtë totalit të pikëzuar.
- Jashtë llogaritjes: kompjuterët, interneti, paga e kontabilistit, personalizime përtej skenarit.

| Zëri (EUR, vlerë e mesme e skenarit) | Odoo Community | ERPNext | BC Essentials |
| --- | --- | --- | --- |
| Licenca, 36 muaj | 0 | 0 | 11 600 |
| Hosting, 36 muaj | 1 800 | 1 800 | 0 (në abonim) |
| Implementim standard | 8 000 | 7 000 | 20 000 |
| Mirëmbajtje dhe mbështetje, 36 muaj | 4 500 | 3 600 | 6 000 |
| Trajnim fillestar | 1 000 | 1 000 | 2 000 |
| **Totali që hyn në kriterin 3** | **15 300** | **13 400** | **39 600** |
| I njëjti total në Lekë, me kursin mësimor | 1 530 000 | 1 340 000 | 3 960 000 |
| Shtesë fiskalizimi, interval, jashtë pikëve | 3 000 – 8 000 | 5 000 – 12 000 | 4 000 – 15 000 |

Intervalet e plota, po të lëvizin ditët e partnerit: Odoo 12 000–30 000 EUR; ERPNext 14 000–35 000 EUR (implementimi mund të kalojë Odoo-n nëse implementuesi importohet); BC 30 000–80 000 EUR. Pika 5 / 4 / 2 qëndron për sa kohë renditja e totalit të mesëm nuk përmbyset. Ajo përmbyset vetëm nëse BC implementohet te kufiri i poshtëm dhe ERPNext te kufiri i sipërm njëkohësisht, gjë që nuk merret si skenari bazë.

Variant i papikëzuar: Odoo Enterprise cloud. Një abonim orientues 30–45 EUR për përdorues në muaj për 5 përdorues dhe 36 muaj jep afërsisht 5 400–8 100 EUR licencë, me hosting të përfshirë dhe me implementim që mbetet. Totali i mesëm i afrohet Community-t, jo Business Central-it. Zgjedhja Community kundrejt Enterprise vendoset nga nevoja për aplikacionet Enterprise dhe nga dëshira për të mos administruar serverin, jo nga matrica.

Kuptimi i mirëmbajtjes: te vetë-hostimi, zëri paguan kopjet rezervë, përditësimet e versionit dhe një retainer të vogël. Pa këtë zë, TCO e Odoo dhe e ERPNext duket artificialisht e ulët dhe e kalon riskun te viti i dytë.

## 11. Rezultati, renditja dhe ndjeshmëria

Llogaritja e plotë, me formula, është në `02-Matrica-e-Ponderuar-e-Vleresimit.xlsx`. Momenti i fiksuar këtu:

| Sistemi | Σ (pikë × pesha në %) | Shkalla 1–5 | Renditja |
| --- | --- | --- | --- |
| Odoo | 375 | 3,75 | 1 |
| Dynamics 365 Business Central | 355 | 3,55 | 2 |
| ERPNext | 350 | 3,50 | 3 |

Shembull i kontrollit për Odoo: (15×4) + (20×2) + (15×4) + (10×5) + (15×5) + (10×4) + (10×3) + (5×4) = 60 + 40 + 60 + 50 + 75 + 40 + 30 + 20 = 375. Pjesëtuar me 100 = 3,75.

Hendeku midis BC dhe ERPNext është 0,05 pikë. Ai nuk është vendim i qëndrueshëm ndaj peshave.

**Prova e ndjeshmërisë.** Pesha e TCO-së ngrihet nga 15% në 20%, pesha e partnerëve ulet nga 10% në 5%, pikët mbeten. Rezultatet e reja: Odoo 3,80; ERPNext 3,65; BC 3,45. Odoo mbetet i pari. ERPNext kalon Business Central-in. Pra vendi i dytë i BC varet nga vlerësimi që grupi i jep kanalit të partnerit. Vendi i parë i Odoo nuk varet nga kjo lëvizje.

Një provë e dytë, e arsyetuar pa e futur në Excel si skenar zyrtar: nëse kriteri 2 (fiskalizimi) do të ishte prag përjashtues me kërkesën “modul i certifikuar i dorëzuar”, të tre do të dilnin jashtë derisa partneri të sjellë faturën provë. Rekomandimi më poshtë e mban këtë kusht të hapur dhe të shkruar.

## 12. Rekomandimi

**Për profilin e biznesit të vogël të këtij dokumenti, zgjedhja është Odoo, edition-i Community i hostuar dhe i implementuar nga një partner, me Enterprise si alternativë nëse grupi i aplikacioneve ose refuzimi i vetë-hostimit e justifikon abonimin.**

Kushtet pa të cilat rekomandimi bie:

1. Partneri dorëzon një faturë prove të fiskalizuar (NSLF, NIVF, QR, NIPT) në mjedisin e testit të tatimeve, para nënshkrimit të fazës së dytë. Pa këtë, Odoo mbetet kontabilitet dhe operacione, jo sistem faturimi i ligjshëm.
2. Kontrata ndan çmimin e implementimit standard nga çmimi i fiskalizimit, që krahasimi me tabelën e TCO-së të mbetet i lexueshëm.
3. Plani i llogarive i implementimit mapohet te Plani Kontabël i Përgjithshëm. Kodet e BizFlow (1010, 4000, 5000) nuk përdoren si plan ligjor.

**Business Central zgjidhet në vend të Odoo-s** kur plotësohen njëkohësisht: buxheti e duron totalin rreth 40 000 EUR për 36 muaj (ose oferta reale e partnerit në atë rend), shoqëria është tashmë në Microsoft 365 / Entra ID, dhe kërkohet thellësi financiare (dimensione, më shumë entitete, kontroll më i ngushtë auditimi) që Odoo Community nuk e jep pa punë shtesë. Në matricë BC është i dyti pikërisht sepse këto kushte janë më të rralla te profili i seksionit 5.

**ERPNext zgjidhet** kur ekipi teknik i mban vetë platformën Frappe dhe pranon që fiskalizimin do ta zhvillojë ose do ta porosistë si projekt më vete, pa u mbështetur te një kanal partnerësh në Shqipëri. Kostoja e licencës është argumenti i tij. Në matricën bazë ai mbetet i treti për 5 pikë të ponderuara, brenda zhurmës së gjykimit me BC.

Rekomandimi i përzgjedhjes nuk e zëvendëson prototipin. BizFlow mbetet detyra e grupit: kontabilitet qendror që integron modulet e Anëtarëve 1–3. Odoo është përgjigjja “çfarë do të blinte ky biznes”. BizFlow është përgjigjja “çfarë ndërton grupi për të treguar që e ka kuptuar postimin, rolet dhe kontratën”.

## 13. Arkitektura e prototipit BizFlow

### Vendimet

- **Monolit modular.** Një proces ASP.NET Core, një databazë SQL Server, module me kufij të qartë: Kontabiliteti (Anëtari 4), Blerjet (Anëtari 1), Shitjet (Anëtari 2), Inventari–Shpenzimet–Pagesat (Anëtari 3), plus Identiteti i përbashkët.
- **REST dhe JSON.** Pa bus mesazhesh në këtë version. Ngjarja është logjike (dokumenti u pranua dhe u postua); transporti është kërkesë HTTP sinkrone.
- **Një shkrues i ditarit.** Vetëm shërbimi i kontabilitetit fut rreshta në `JournalEntries` dhe `JournalEntryLines`. Modulet e tjera nuk kanë `DbSet` mbi këto tabela.
- **Përcaktimi i llogarisë qëndron te Anëtari 4.** Moduli burimor dërgon llojin e dokumentit, jo kodin e llogarisë. Kështu një bug në UI të shitjeve nuk e çon të ardhurën te llogaria e kapitalit.
- **Idempotenca.** Çifti (`ReferenceType`, `ReferenceId`) është unik. Ripostimi i së njëjtës faturë kthen regjistrimin ekzistues dhe nuk e dyfishon.

### Rrjedha

Anëtari 1, 2 ose 3 dërgon dokumentin te endpoint-i i tij. Kontabiliteti validon rolin, NIPT-in kur kërkohet, normën e TVSH-së, barazimin e shumave dhe referencën. Pastaj shkruan kryefjalën dhe rreshtat në një transaksion. Pas suksesit, dokumenti është `Posted`. Raportet lexojnë vetëm rreshta të postuar.

Hyrja e mallit në inventar, në versionin 1, lind nga fatura e blerjes së Anëtarit 1 (metodë e thjeshtuar, pa fletë-hyrje të veçantë). Dalja lind nga dokumenti i Anëtarit 3. Ky është vendim i Anëtarit 4 për të mos e numëruar stokun dy herë.

> **[VENDIM I ANËTARIT 4 — konfirmim nga Anëtari 1 dhe Anëtari 3]** Nëse Anëtari 3 ndërton fletë-hyrje magazina, Anëtari 1 nuk duhet të rrisë më llogarinë 1200. Derisa grupi të ndryshojë këtë fjali me shkrim, vlen fatura e blerjes.

### Stack-u i fiksuar

| Shtresa | Zgjedhja |
| --- | --- |
| Frontend | React, TypeScript, Tailwind CSS, shadcn/ui, Vitest |
| Backend | ASP.NET Core Web API, EF Core dhe migrime, Swagger, xUnit |
| Databazë | Microsoft SQL Server |
| Siguria | ASP.NET Core Identity dhe JWT, role |
| Kontrata | REST, JSON, çelësi `ReferenceType` + `ReferenceId` |
| Kodi | GitHub, degë `feature/*`, pull request |

## 14. Siguria e prototipit

- Fjalëkalimi ruhet me hash-in standard të ASP.NET Core Identity (PBKDF2), kurrë i lexueshëm.
- Hyrja kthen JWT me `sub`, email, rol dhe skadencë. Koha e access token-it në këtë version: 60 minuta.
- Politikat e autorizimit janë sipas rolit dhe sipas llojit të dokumentit. Kontabilisti poston ditar manual dhe mbyll periudhën. Roli i blerjes dërgon vetëm faturë blerjeje.
- HTTPS është i detyrueshëm jashtë localhost-it.
- EF Core përdor parametra; pyetjet nuk ndërtohen me varg të bashkuar.
- Sekretet (connection string, çelësi i nënshkrimit të JWT) qëndrojnë në user-secrets ose në variabla mjedisi, jo në `appsettings.json` të commit-uar.
- Regjistrimi i postuar nuk fshihet. Korrigjimi bëhet me regjistrim të kundërt.
- CORS lejon vetëm origjinën e frontend-it të grupit.

Gjashtë rolet dhe lejet janë në dokumentin teknik. Këtu mjafton parimi: kush krijon faturën nuk është automatikisht kush e korrigjon kapitalin.

## 15. Kufizimet e prototipit

Këto nuk janë punë të mbetura të paqëna. Janë kufij të vetëdijshëm të versionit që prezantohet:

- Nuk lidhet me platformën e fiskalizimit dhe nuk prodhon NSLF/NIVF. Raporti i TVSH-së është raport mësimor i llogarive 1300 dhe 2100.
- Plani ka 11 llogari të detyrës. Nuk është Plani Kontabël i Përgjithshëm dhe nuk prodhon pasqyra sipas SKK ose SNK.
- Një subjekt, një monedhë (ALL), një magazinë, një normë e dërguar për rresht. Nuk ka kurs, nuk ka shumë-kompani, nuk ka paga, nuk ka amortizim, nuk ka aktive afatgjata.
- Kostoja e daljes së inventarit vjen e llogaritur nga Anëtari 3. BizFlow nuk zbaton FIFO/mesatare të vetën. Kontrolli i sasisë për artikull është i Anëtarit 3; kontrolli monetar i llogarisë 1200 është i Anëtarit 4.
- Nuk ka nënlibër të plotë të palëve përtej alokimit të pagesës te fatura. Nuk ka kamatëvonesë, nuk ka riblerje, nuk ka nota krediti në versionin 1 (korrigjimi është reversal i të gjithë dokumentit).
- Nuk ka autentikim dyfaktorësh, rotacion të dokumentuar të çelësit JWT, apo test penetrimi.
- Dashboard-i lexon totalet e kontabilitetit. Nuk është depo analitike.
- Transporti sinkron do të thotë: nëse kontabiliteti është poshtë, moduli burimor merr gabim dhe e përsërit. Nuk ka radhë të qëndrueshme.

## 16. Çfarë duhet të sjellin Anëtarët 1, 2 dhe 3

Pa këto fusha, Anëtari 4 nuk poston. Emrat e fushave janë në dokumentin teknik; këtu është përgjegjësia.

| Anëtari | Dokumenti që dërgon | Çfarë vendos në ditar | Çfarë nuk bën |
| --- | --- | --- | --- |
| 1 — Odoo, furnitorë dhe blerje | `PurchaseInvoice` | Debi 1200 dhe 1300, kredi 2010 | Nuk dërgon pagesën, nuk dërgon daljen e stokut, nuk zgjedh llogari |
| 2 — ERPNext, klientë dhe shitje | `SalesInvoice` | Debi 1100, kredi 4000 dhe 2100 | Nuk dërgon arkëtimin, nuk llogarit KMSH-në |
| 3 — Business Central, inventar, shpenzime, pagesa | `InventoryIssue`, `SupplierPayment`, `CustomerReceipt`, `OperatingExpense`, `CashTransfer` | KMSH, shlyerje e 2010 dhe 1100, shpenzim 5100, lëvizje arkë/bankë | Nuk dërgon fletë-hyrje në versionin 1, nuk poston ditar manual |

Fushat që mbeten të tyre edhe pasi dokumenti postohet: emri tregtar, çmimi i shitjes për njësi, metoda e kostos, gjendja e sasisë për artikull, statusi i porosisë përpara faturës. Anëtari 4 ruan identifikuesin e jashtëm dhe shumat që kanë prekur librin.

## 17. Supozime të shpallura

- Short-lista dhe ndarja e roleve të anëtarëve vijnë nga detyra, jo nga një tender.
- Pikët 1–5 janë gjykim i Anëtarit 4 me rubrikën e seksionit 6. Excel-i i lejon grupit t'i ndryshojë dhe të shohë renditjen të rilogaritet.
- Çmimet e licencave janë orientuese për 2025–2026 dhe rrumbullakohen. Oferta e partnerit i zëvendëson para çdo vendimi blerjeje.
- Terminologjia e fiskalizimit (NSLF, NIVF, NIPT, njësi biznesi) përdoret për të përshkruar kërkesën e integrimit. Detyrimet e plota lexohen në ligjin për faturën dhe sistemin e monitorimit të qarkullimit dhe në aktet nënligjore në fuqi më 29 dhjetor 2026.
- Skenari numerik i dokumentit kontabël (janar 2026, fitim 63 000 Lekë) është rast prove i prototipit, jo pasqyrë e një shoqërie reale.
