# Rrjedha ERP

Versioni fillestar lidh React me ASP.NET Core dhe kontrollon një regjistrim kontabël në kujtesë. Përdorni vetëm të dhëna prove. Formulari nuk ruan të dhëna. Rifreskimi i faqes e zbraz.

Migrimi i parë i SQL Server është përgatitur për shqyrtim. Nisja e aplikacionit nuk krijon databazë dhe nuk zbaton migrime. Shih [kontrollin pa databazë](#kontrolli-pa-databazë).

## Nisja në këtë kompjuter

Hap PowerShell brenda dosjes `projekti` dhe ekzekuto komandën e vetme më poshtë.

```powershell
.\Start-BizFlow.cmd
```

Kur terminali shfaq `Now listening on`, hape [Rrjedha](http://127.0.0.1:5180). Mbaje terminalin hapur. Shtyp Ctrl+C për ta ndalur. Nëse porta 5180 është në përdorim, kontrollo nëse e ke hapur tashmë Rrjedha. Skedari i nisjes, projektet .NET dhe konfigurimi i migrimeve mbajnë emrin teknik BizFlow për pajtueshmëri.

Për instalim të ri në Windows nevojiten .NET 10 SDK, Node.js 22.16 ose një version i përshtatshëm më i ri, npm dhe Git. Skripti zgjedh SDK-në te `.local/dotnet` kur ekziston, përndryshe përdor instalimin e kompjuterit. Në nisjen e parë duhen interneti për NuGet dhe npm. Nëse ndryshon skedari i varësive, ekzekuto `npm.cmd ci` brenda `frontend` para rinisjes.

## Hyrja në Rrjedha

1. Hape [faqen e hyrjes](http://127.0.0.1:5180) dhe shkruaj `kontabilist@rrjedha.local`.
2. Kopjo fjalëkalimin e provës nga [skedari lokal](./.local/Rrjedha-password.txt). API-ja e krijon në nisjen e parë në mjedisin Development. Nëse ke vendosur `BIZFLOW_SEED_PASSWORD`, përdor vlerën e saj në vend të skedarit.
3. Shtyp **Hyr në sistem**. Tani mund të hapësh **Ditari kontabël** dhe **Plani i llogarive**. Për t'u kthyer te hyrja, shtyp **Dil**.

Fjalëkalimi i provës është tekst i lexueshëm në dosjen lokale të përjashtuar nga Git. Mos e shpërnda dhe mos e ripërdor për llogari reale. Butoni **Ndihmë** në faqen e hyrjes tregon ku ta gjesh. Ky version përdor një llogari lokale me rolin Kontabilist. Lidhja me përdoruesit e SQL Server dhe administrimi i roleve mbeten për fazën e integrimit.

`POST /api/auth/login` verifikon fjalëkalimin me PasswordHasher të ASP.NET Core Identity. JWT ruhet në një cookie HttpOnly me SameSite Strict. `GET /api/auth/session` kontrollon sesionin pas rifreskimit. Sesioni zgjat deri në 60 minuta dhe përfundon me `POST /api/auth/logout` ose kur riniset API-ja. Pa sesion, kërkesat për llogaritë dhe kontrollin e ditarit kthejnë HTTP 401.

## Prova e parë

1. Pas hyrjes, hap **Ditari kontabël**. Lista e llogarive plotësohet nga API-ja.
2. Zgjidh **1010 · Arka** në rreshtin e parë dhe vendos 10,00 te Debi. Në të dytin zgjidh **1020 · Banka** dhe vendos 10,00 te Kredi.
3. Shtyp **Kontrollo barazimin**. Diferenca duhet të jetë 0,00 dhe API-ja duhet të konfirmojë barazimin.
4. Ndrysho kredinë në 9,99 dhe provo sërish. Diferenca duhet të jetë 0,01. Shërbimi e refuzon regjistrimin.

Kjo provë tregon barazimin matematikor. Kontrolli i datës, periudhës së hapur, dokumentit burimor dhe ruajtja në SQL Server i përkasin fazave të ardhshme.

## Si kalon një kërkesë

React merr 11 kodet mësimore nga dokumenti 03 përmes `GET /api/preview/accounts`. Shumat mblidhen në qindarka në ndërfaqe. Kur shtyp butonin, React dërgon listën e rreshtave si JSON te `POST /api/preview/journal`. Çdo rresht përmban `accountCode`, `debit` dhe `credit`. Shumat dërgohen si tekst dhjetor për të ruajtur saktësinë.

C# i lexon si `decimal` dhe kryen kontroll të pavarur. Kërkohen 2 deri në 200 rreshta, llogari të njohura, vetëm një shumë pozitive për rresht dhe barazim i saktë. Kufiri prej 200 rreshtash është zgjedhje për provën lokale. Suksesi kthen 200. Gabimet e rregullave kthejnë 422 me `code`, `message` dhe `traceId`. JSON i palexueshëm mund të japë 400.

[Swagger](http://127.0.0.1:5180/swagger/index.html) tregon API-në e implementuar. [Kontrolli i API-së](http://127.0.0.1:5180/api/health) verifikon vetëm procesin. Faqja, Swagger dhe rrugët e provës janë aktive vetëm në mjedisin Development.

## Harta e skedarëve të rinj

| Skedari ose grupi | Roli |
| --- | --- |
| `BizFlow.sln` | Bashkon shtatë projektet e aplikacionit dhe dy projektet e testeve. |
| `Directory.Build.props` dhe `global.json` | Vendosin objektivin net10.0, kontrollet për vlera null dhe zgjedhjen e SDK-së 10. |
| `.gitignore` | Përjashton paketat, rezultatet e kompilimit dhe konfigurimet private të përcaktuara aty. |
| `.github/workflows/ci.yml` | Planifikon ekzekutimin e testeve dhe kompilimit në GitHub pas publikimit të projektit. |
| `Start-BizFlow.cmd` | Kompilon React dhe nis serverin lokal që shërben edhe faqen. |
| `src/BizFlow.Api/BizFlow.Api.csproj` | Lidh API-në me projektet e moduleve dhe paketat Swagger dhe JWT. |
| `src/BizFlow.Api/Program.cs` | Konfiguron rrugët HTTP, autorizimin e ditarit dhe të planit, Swagger dhe skedarët e frontend-it. |
| `src/BizFlow.Api/PreviewAuthentication.cs` | Menaxhon llogarinë lokale, verifikimin e fjalëkalimit, kufizimin e përpjekjeve, JWT dhe përfundimin e sesionit. |
| `tests/BizFlow.Api.Tests/PreviewTests.cs` | Provon hyrjen, refuzimin e kërkesave anonime, daljen dhe pavlefshmërinë e sesionit të vjetër. |
| `frontend/src/components/Brand.tsx` | Shfaq logon dhe emrin Rrjedha ERP në të dyja pamjet. |
| `frontend/src/features/auth/Landing.tsx` | Faqja e hyrjes, formulari, ndihma dhe sfondi me valë. |
| `src/BizFlow.Api/Properties/launchSettings.json` | Cakton profilin Local dhe adresën 127.0.0.1 në portën 5180. |
| `src/BizFlow.Shared/BizFlow.Shared.csproj` dhe `ApiError.cs` | Përkufizojnë projektin e kontratave dhe përgjigjen e gabimit. |
| `src/BizFlow.Infrastructure/BizFlow.Infrastructure.csproj` | Përgatit paketat e EF Core për SQL Server dhe Identity. Nuk krijon tabela. |
| `src/BizFlow.Modules.Accounting/BizFlow.Modules.Accounting.csproj` dhe `JournalValidator.cs` | Projekti i Anëtares 4. Kontrollon rreshtat, saktësinë e shumave dhe barazimin. |
| `src/BizFlow.Modules.Purchasing/BizFlow.Modules.Purchasing.csproj` | Projekti bosh i Anëtarit 1 për blerjet dhe furnitorët. |
| `src/BizFlow.Modules.Sales/BizFlow.Modules.Sales.csproj` | Projekti bosh i Anëtarit 2 për shitjet dhe klientët. |
| `src/BizFlow.Modules.Treasury/BizFlow.Modules.Treasury.csproj` | Projekti bosh i Anëtarit 3 për inventarin, shpenzimet dhe pagesat. |
| `tests/BizFlow.Accounting.Tests/` | Skedari .csproj lidh xUnit me kontabilitetin. `JournalValidatorTests.cs` provon rregullat. |
| `tests/BizFlow.Api.Tests/` | Skedari .csproj lidh xUnit me serverin e testit. `PreviewTests.cs` kontrollon përgjigjet HTTP dhe izolimin e rrugëve të zhvillimit. |
| `frontend/package.json` dhe `package-lock.json` | Përcaktojnë komandat, varësitë dhe versionet e zgjidhura për instalim të përsëritshëm. |
| `frontend/tsconfig.json` dhe `vite.config.ts` | Aktivizojnë TypeScript strikt, React, Tailwind dhe përcjelljen e kërkesave te API-ja gjatë zhvillimit. |
| `frontend/components.json` | Konfigurimi i shadcn/ui. |
| `frontend/index.html` dhe `src/main.tsx` brenda frontend-it | Faqja bazë, navigimi, formulari dhe kërkesat HTTP. |
| `frontend/src/index.css` | Ngjyrat, tipografia dhe paraqitja për kompjuter e telefon. |
| `frontend/src/components/ui/button.tsx` dhe `frontend/src/lib/utils.ts` | Butoni i përshtatur nga regjistri shadcn/ui dhe bashkimi i klasave Tailwind. |
| `frontend/src/features/accounting/amounts.ts` dhe `amounts.test.ts` | Leximi i shumave, llogaritja e diferencës dhe testet Vitest. |
| `README.md` | Ky udhëzues. |

## Testet lokale në PowerShell

Nga dosja kryesore, në këtë kompjuter përdor SDK-në lokale. Në një kompjuter me SDK të instaluar globalisht përdor `dotnet test BizFlow.sln` në vend të komandave për SDK-në lokale.

```powershell
$env:DOTNET_ROOT = "$PWD\.local\dotnet"
$env:DOTNET_CLI_HOME = "$PWD\.local\cli"
$env:NUGET_PACKAGES = "$PWD\.local\nuget"
.\.local\dotnet\dotnet.exe test BizFlow.sln
Set-Location frontend
npm.cmd test
npm.cmd run build
Set-Location ..
```

Për ndryshime të drejtpërdrejta në React, mbaje API-në aktive dhe ekzekuto `npm.cmd run dev` brenda `frontend` në një terminal tjetër. Hape [faqen e zhvillimit](http://127.0.0.1:5173).

## Kontrolli pa databazë

Nga dosja `projekti`, në PowerShell, ekzekuto komandën më poshtë.

```powershell
.\Check-Migration.cmd
```

Komanda kompilon projektet, ekzekuton testet xUnit, krahason modelin me migrimin dhe shkruan skriptin SQL te `.local\BizFlow-initial.sql`. Në një instalim të ri paketat shkarkohen nga NuGet. Nëse ndryshojnë varësitë pas instalimit, rifresko paketat me `dotnet restore BizFlow.sln` duke përdorur SDK-në e projektit. Skripti nuk dërgon komanda në SQL Server.

Kur përfundon me sukses duhet të shohësh `No changes have been made to the model since the last migration.` dhe mesazhin `OK`. Nëse EF raporton ndryshime, kontrollo dallimet mes modelit dhe skedarit të fundit të migrimit përpara se të ndash ndryshimet me grupin. Nëse VSTest njofton për `VSTEST_ARTIFACTS_DIRECTORY`, rezultatet e përkohshme ruhen në dosjen e përkohshme të përdoruesit. Kontrollo numrat e testeve të kaluara dhe të dështuara.

### Çfarë përmban migrimi

Një migrim përshkruan ndryshimin e skemës në C#. Metoda `Up` përmban hapat e ndërtimit dhe `Down` përmban hapat e kthimit prapa. Asnjëra nuk ekzekutohet në databazë gjatë këtij kontrolli. Skripti i prodhuar kontrollon historikun e migrimeve para çdo ndryshimi. Mos e ekzekuto ende në server.

| Tabelat e parashikuara | Funksioni |
| --- | --- |
| `AccountCategories` dhe `Accounts` | Pesë kategoritë dhe 11 kodet e dokumentit 03. Kategoria ruan llojin e llogarisë. Këto janë të vetmet të dhëna fillestare. |
| `AccountingPeriods` | Një rresht për muaj kalendarik. Mbyllja kërkon përdorues dhe momentin e mbylljes. Kolona `Version` shërben për të dalluar ndryshimet e njëkohshme. |
| `JournalEntries` | Data, numri unik, periudha, krijuesi dhe çifti unik i referencës së dokumentit. Një regjistrim i kundërt lidhet me origjinalin përmes `ReversesEntryId`. |
| `JournalEntryLines` | Çdo rresht lidhet me një regjistrim dhe një llogari. Shumat janë `decimal(18,2)`. Vetëm njëra anë mund të jetë pozitive dhe tjetra duhet të jetë zero. |
| `PaymentAllocations` | Lidh regjistrimin e pagesës ose arkëtimit me regjistrimin e faturës nëpërmjet referencave të tyre. |
| Shtatë tabela `AspNet*` | Përdoruesit, rolet dhe lidhjet standarde të Identity. Llogaria e provës funksionon pa këto tabela. |

EF Core përdor edhe `__EFMigrationsHistory` për versionet e aplikuara. Nuk ka tabela për furnitorë, klientë, produkte, fatura apo pagesa operative. Nuk ka përdorues dhe as transaksione të sajuara.

### Skedarët e fazës së databazës

| Vendndodhja | Çfarë bën |
| --- | --- |
| `dotnet-tools.json` | Fikson mjetin lokal dotnet-ef në të njëjtin version si EF Core. |
| `Check-Migration.cmd` | Përsërit verifikimin dhe gjeneron SQL për lexim. |
| `src/BizFlow.Modules.Accounting/ChartOfAccounts.cs` | Përkufizon kategoritë dhe llogaritë me identifikues të qëndrueshëm. Formulari dhe migrimi përdorin të njëjtin katalog fillestar. |
| `src/BizFlow.Modules.Accounting/AccountingPeriod.cs` | Modelon periudhën dhe të dhënat e mbylljes. |
| `src/BizFlow.Modules.Accounting/JournalEntry.cs` | Përmban regjistrimin dhe rreshtat e tij. |
| `src/BizFlow.Modules.Accounting/JournalValidator.cs` | Ndan kontrollin e anëve Debi dhe Kredi mes API-së dhe kontekstit të EF Core. |
| `src/BizFlow.Modules.Accounting/PaymentAllocation.cs` | Përmban shumën e alokuar dhe referencat e dy dokumenteve. |
| `src/BizFlow.Infrastructure/BizFlow.Infrastructure.csproj` | Lidh infrastrukturën me modelet e kontabilitetit. |
| `src/BizFlow.Infrastructure/ApplicationUser.cs` | Përcakton përdoruesin Identity me identifikues Guid. |
| `src/BizFlow.Infrastructure/BizFlowDbContext.cs` | Bashkon Identity dhe kontabilitetin. Para ruajtjes kontrollon çdo regjistrim veçmas dhe pengon ndryshimin ose fshirjen e regjistrimeve ekzistuese. |
| `src/BizFlow.Infrastructure/AccountingModel.cs` | Konfiguron lidhjet, indekset, kufizimet dhe të dhënat fillestare në SQL Server. |
| `src/BizFlow.Infrastructure/Migrations/20261229214509_InitialAccountingAndIdentity.cs` | Hapat e migrimit të parë të gjeneruar nga EF Core. |
| `src/BizFlow.Infrastructure/Migrations/20261229214509_InitialAccountingAndIdentity.Designer.cs` | Përshkrimi i modelit në versionin e këtij migrimi. |
| `src/BizFlow.Infrastructure/Migrations/BizFlowDbContextModelSnapshot.cs` | Gjendja e fundit e modelit për krahasimin me ndryshimet e ardhshme. |
| `src/BizFlow.Api/BizFlow.Api.csproj` dhe `Program.cs` | Shtojnë paketën Design, regjistrojnë kontekstin SQL Server dhe lexojnë konfigurimin `ConnectionStrings__BizFlow` kur caktohet jashtë kodit. |
| `tests/BizFlow.Api.Tests/AccountingSchemaTests.cs` | Kontrollon modelin, SQL-në dhe rregullat e ruajtjes. Ndërpret shkrimin para çdo komande SQL. |

### Vendime për t'u konfirmuar përpara zbatimit

Propozimi e nxjerr statusin e korrigjimit nga lidhja me regjistrimin e kundërt. Kështu origjinali mbetet i paprekur dhe raportet e ardhshme mund t'i trajtojnë të dyja lëvizjet sipas datës. Kontrata 04 parashikon një kolonë të ruajtur `Status`. Këtë ndryshim duhet ta harmonizojmë me grupin. Alokimet mbulojnë faturat e blerjes dhe të shitjes sipas kontratës. Shlyerja e shpenzimeve me afat mbetet për t'u përcaktuar.

Kufizimi SQL kontrollon një rresht. Barazimin midis rreshtave e kontrollon EF Core gjatë `SaveChanges` dhe `SaveChangesAsync`. Shkrimet e drejtpërdrejta me SQL i anashkalojnë këto kontrolle të aplikacionit. Shërbimi i ardhshëm i postimit duhet të verifikojë llogaritë aktive, përputhjen e datës me periudhën e hapur, shumën e alokimeve dhe lejet e përdoruesit brenda transaksionit. Testet me një instancë reale SQL Server mbeten për pas koordinimit.

## Para zbatimit në SQL Server

Grupi duhet të përcaktojë instancën dhe emrin e databazës së përbashkët SQL Server, përgjegjësinë për migrimet dhe pronësinë e alokimeve të pagesave. Përpara integrimit të inventarit duhen sqaruar kostoja për njësi te ISS-4001 dhe dokumenti që regjistron hyrjen e mallit. Dokumenti 04 përshkruan kontratën e synuar. Për përparimin aktual përdor këtë udhëzues dhe Swagger.
