# Nga dokumenti bazë te regjistrimi kontabël

Propozim për grupin. Termat ndjekin I. Dh. Bogdani dhe V. Kapllani, *Kontabiliteti për studentët e informatikës*, leksioni 7, f. 15–18, leksioni 2, f. 13–14, leksioni 3, f. 9–10 dhe leksioni 4, f. 2.

| Termi në ndërfaqe | Emri në kod | Kush e regjistron dhe çfarë ndryshon |
|---|---|---|
| Furnitor i miratuar | Supplier | Anëtari 1 ruan të dhënat e identifikimit dhe miratimin. |
| Kërkesa e blerjes | PurchaseRequest | Anëtari 1 dokumenton nevojën dhe lexon gjendjen e inventarit. |
| Urdhri i blerjes | PurchaseOrder | Anëtari 1 ruan autorizimin, artikujt, sasitë dhe çmimet. Ngjarje biznesi. |
| Fletëhyrja | GoodsReceipt | Anëtari 3 konfirmon marrjen në dorëzim dhe rrit inventarin për sasinë reale. Anëtari 1 lexon referencën. Ngjarje ekonomike. |
| Fatura e blerjes | SupplierInvoice | Anëtari 1 ruan numrin, datën, afatin, rreshtat, TVSH-në dhe detyrimin. |
| Raporti i diferencave | MatchReport | Anëtari 1 shfaq rreshtat me mospërputhje. Pagesa mbetet e bllokuar deri në korrigjim të dokumentuar dhe rikontroll. |
| Urdhërkalimi | PaymentOrder | Anëtari 3 ndan urdhrin nga pagesa e konfirmuar. Vetëm shlyerja e konfirmuar ul detyrimin. |
| Ditari i specializuar i blerjeve | PurchasesJournal | Anëtari 1 paraqet blerjet me kredi sipas faturës. Anëtari 4 kryen regjistrimin kontabël. |
| Libri ndihmës i furnitorëve | SupplierLedger | Anëtari 1 paraqet lëvizjet analitike. Anëtari 4 mban llogarinë sintetike Furnitorë në librin e madh. |

## Çfarë duhet rënë dakord para migrimit të parë

1. **Me anëtarin 3** bien dakord për identifikuesin e artikullit, njësinë matëse dhe saktësinë e sasisë. Fletëhyrja referon rreshtin e urdhrit. Identifikuesi i lëvizjes është unik. Inventari nuk rritet sërish kur vjen fatura.
2. **Me anëtarin 3** bien dakord për pagesat. Për çdo faturë lexohen identifikuesi i pagesës, shuma e alokuar, data dhe konfirmimi. Teprica = vlera e faturës − shuma e pagesave të konfirmuara. Në konfirmim shërbimi kontrollon përsëri diferencat dhe tepricën brenda transaksionit.
3. **Me anëtarin 4** përcaktohen identifikuesit e llogarive, trajtimi i TVSH-së, data e njohjes, rrumbullakimi dhe trajtimi i diferencave ose i mallrave të marra pa faturë. Regjistrimi referon dokumentin dhe ngjarjen. Kombinimi duhet të jetë unik. Kontrolli Debi = Kredi është i detyrueshëm për çdo veprim.
4. **Me grupin** verifikohen rrugët e React, biblioteka e komponentëve, autorizimet, backend-i, çelësat SQL Server, migrimet, monedha dhe formati i datave. Çdo anëtar punon me të dhëna prove.

## Kufijtë e provës së parë

Shembulli supozon një biznes, një monedhë, një artikull për urdhër dhe një dorëzim të plotë të pritshëm. Kontrolli kërkon të njëjtin furnitor, referencë urdhri dhe artikull, të njëjtën sasi në të tria dokumentet dhe të njëjtin çmim neto në urdhër e faturë. Fletëhyrja nuk kërkon çmim. Kur ka diferencë, prova paraqet shumën e faturës për sqarim dhe nuk propozon regjistrim të pasaktë të Mallrave. Klasifikimi i diferencës kërkon marrëveshje me anëtarin 4.

Shembulli i pagesës së menjëhershme kalon nëpër llogarinë Furnitorë me dy veprime në të njëjtën ditë për të ruajtur gjurmën analitike. Alternativa direkte e përshkruar në dokument nuk regjistrohet njëkohësisht. Paraqitja është simulim. Kontrollet përfundimtare zbatohen përsëri në server.

Për dorëzime të ndara në fazën 4, sasia e faturueshme do të jetë sasia e pranuar kumulative minus sasinë e faturuar më parë për rreshtin. Kërkohet provë e veçantë për faturën e pjesshme të autorizuar. Mbrojtja nga faturat e dubluara do të përdorë një çelës unik sipas njësisë, furnitorit, serisë, numrit dhe periudhës së dokumentit, sipas marrëveshjes së grupit.
