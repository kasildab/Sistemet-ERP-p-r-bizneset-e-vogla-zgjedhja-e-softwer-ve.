# BizFlow ERP · Blerjet dhe furnitorët

**Anëtari 1 | Kontabilitet | MSHI 2026–2027**

Pyetja e studimit është si zgjedh një biznes i vogël një ERP që i lejon të dallojë çfarë ka porositur, çfarë ka marrë dhe sa i detyrohet furnitorit.

## Faza 2 | Furnitorët

Hap [udhëzuesin e modulit](docs/Faza2.md) për skenarin praktik, API-në dhe instalimin. Versioni aktual përdor React, TypeScript, Tailwind CSS, shadcn/ui dhe ASP.NET Core Web API me SQL Server, EF Core Migrations, Identity, JWT dhe Swagger. Testimi përdor Vitest dhe xUnit. Skedari i ndërtuar nga Vite mund të hapet drejtpërdrejt për provë me të dhëna lokale.

## Faza 1 | Prova e kontrollit të dokumenteve

- Hap `demo.html` në shfletues. Zgjidh rastin me diferencë dhe krahaso tri dokumentet. Ndrysho sasinë e marrë nga 8 në 10 dhe provo një pagesë të pjesshme. Prova është e izoluar, nuk ruan dokumente dhe nuk dërgon pagesa.
- Për testet përdor Node.js 22+ dhe ekzekuto `node --test tests/*.test.mjs` nga kjo dosje. Për të rigjeneruar demonstrimin nga burimi përdor `node build-demo.mjs`. Nuk ka varësi të jashtme.
- `src/purchase.mjs` përmban rregullat që mund të thirren nga React. Shembulli përdor një artikull, një dorëzim dhe një faturë. Sasitë janë numra të plotë. Shumat janë në të qindta të lekut. TVSH-ja llogaritet mbi vlerën e rreshtit, me rrumbullakim gjysmë lart. Shembujt nuk përcaktojnë trajtimin tatimor të një biznesi real.
- `docs/` përmban draftin e kapitullit individual, terminologjinë dhe marrëveshjet teknike të propozuara. Materialet origjinale të pedagoges nuk përfshihen në Git.

## Plani individual dhe kriteret për mbylljen e çdo faze

| Faza | Rezultati i pritshëm | Kontrolli përpara publikimit |
|---|---|---|
| 1. Analiza dhe prova | Bazat e ERP-së, Odoo, terminologjia, cikli i shpenzimeve, regjistrimet dhe testet e rregullave | 10 të porositura, 8 të marra, 10 të faturuara. Shfaqet diferenca dhe pagesa bllokohet. |
| 2. Furnitorët | Skema SQL Server e modulit, API dhe faqja React. Shtim, kërkim, ndryshim, miratim e çaktivizim | Nuk përsëritet identifikuesi i furnitorit. Furnitori joaktiv ruan historikun dhe nuk përdoret në urdhra të rinj. |
| 3. Kërkesa dhe urdhri i blerjes | Përzgjedhja e artikujve nga katalogu, disa rreshta, sasi, çmim, kushte pagese dhe miratim | Pa furnitor të miratuar nuk lëshohet urdhër. Urdhri nuk shton mallra dhe nuk krijon detyrim. |
| 4. Fletëhyrja dhe fatura | Lidhja e marrjes në dorëzim me urdhrin dhe faturën, TVSH, afat, historik, raport i diferencave | Testohen marrja e pjesshme, ndryshimi i çmimit dhe fatura e dubluar. Përputhja kontrollohet sipas artikullit. |
| 5. Detyrimet dhe shlyerja | Libri ndihmës i furnitorëve, fatura të papaguara, të paguara pjesërisht ose plotësisht, afatet | Teprica e çdo fature rakordohet me pagesat e konfirmuara. Pengohen mbipagesa dhe pagesa me diferenca. |
| 6. Integrimi | Lidhja reale me inventarin e pagesat e anëtarit 3 dhe me ditarin e anëtarit 4 | E njëjta fletëhyrje rrit stokun vetëm një herë. Provohen dështimi dhe riprovimi. Debi = Kredi. Totali analitik rakordohet me llogarinë Furnitorë. |
| 7. Dorëzimi | Prova krahasuese me Odoo, kostot për rastin e grupit, përfundimet, Word, udhëzuesi, PowerPoint dhe demonstrimi individual | Bibliografia verifikohet. Në një kopje të pastër riprodhohen skenari normal dhe ai me diferencë. Hapet kërkesa për bashkim me grupin. |

## Si kalon puna në GitHub

Për çdo fazë kontrollojmë ndryshimet, ekzekutojmë testet, bëjmë një commit të dallueshëm dhe e publikojmë në degën individuale. Verifikojmë commit-in në GitHub. Gabimet e gjetura në një fazë korrigjohen përpara bashkimit. Dega e propozuar është `feature/purchases`. Respektojmë degën dhe organizimin e Kasildës nëse ndryshojnë.

Kjo dosje është e transportueshme. Në integrimin e parë puna vendoset mbi degën bazë të grupit në rrugët përkatëse. Nuk zëvendësohet historia e grupit dhe nuk përdoret force push. Teknologjitë janë përcaktuar. Versionet, emrat e roleve dhe rrugët e API-së duhet të krahasohen me projektin e grupit.
