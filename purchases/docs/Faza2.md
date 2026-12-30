# Faza 2 · Regjistri i furnitorëve

## Qëllimi kontabël

Leksioni 7, f. 15–17, e vendos evidencën e furnitorëve të miratuar ndër objektivat e procesit të blerjes. Kjo fazë identifikon subjektin dhe autorizon përdorimin e tij në një urdhër të ardhshëm. Krijimi, miratimi dhe çaktivizimi i një furnitori nuk prekin llogarinë Mallra, tepricën e llogarisë Furnitorë apo mjetet monetare. Nuk gjenerohet Debi/Kredi deri te ngjarja ekonomike përkatëse.

## Prova e drejtpërdrejtë

Hap skedarin HTML të Fazës 2 në Chrome ose Edge. Të dhënat janë të sajuara. Kur hapet si skedar lokal, programi përdor localStorage të shfletuesit dhe simulon rolin e përgjegjësit. Nuk kryhet autentikim në këtë mënyrë. Një shfletues që bllokon ruajtjen lokale mund të mos e hapë provën. Të dhënat e provës nuk transferohen në SQL Server.

1. Kliko **Furnitor i ri**. Vendos emrin “Letra e Re”, NIPT “PROVA200”, qytetin “Shkodër” dhe afatin 15 ditë. Fushat e kontaktit janë fakultative.
2. Pas ruajtjes, zgjidh **Në pritje** dhe kërko “shkoder”. Kliko rreshtin e furnitorit. Verifiko të dhënat dhe zgjidh **Mirato furnitorin**.
3. Provo të regjistrosh një furnitor tjetër me të njëjtin NIPT. Regjistri duhet të refuzojë dublimin. Ky është një kontroll i brendshëm formati dhe unikësie. Nuk kontrollohet regjistri tatimor.
4. Ndrysho qytetin. Miratimi mbetet në fuqi. Ndryshimi i emrit ose i NIPT-it e kthen furnitorin në pritje.
5. Çaktivizoje dhe konfirmo veprimin. Hap filtrin **Joaktivë**, zgjidh furnitorin dhe kontrollo versionet e vjetra. Rikthimi kalon përsëri në pritje.

## Aplikacioni lokal me SQL Server

Kërkohen Windows me SQL Server Express LocalDB (instanca MSSQLLocalDB), .NET 10 SDK, certifikata lokale e zhvillimit HTTPS dhe Node.js 22.14+ me npm. Hap PowerShell në dosjen purchases. Në ekzekutimin e parë, komanda më poshtë instalon varësitë, ndërton React, aplikon migrimin në bazën e dedikuar BizFlow_Anetari1_Dev dhe krijon një përdorues lokal me rol përgjegjësi. Zgjidh kredenciale të reja prove. Përdor vetëm këtë bazë të veçuar.

```powershell
.\Start-BizFlow.ps1 -Setup
```

Për hapjet e mëvonshme përdor vetëm ` .\Start-BizFlow.ps1 `. Hap https://localhost:7184 dhe për dokumentacionin https://localhost:7184/swagger. Nëse e ndryshon ndërfaqen, rindërtoje me `npm run build`. Për të ndalur serverin përdor Ctrl+C. Skripti gjeneron çelës të ri JWT në memorie në çdo nisje. Ky konfigurim lokal me certifikatë SQL të besuar vetëm për instancën LocalDB nuk duhet kopjuar në serverin e grupit.

Për një instancë tjetër SQL Server përdor konfigurimin standard të ASP.NET Core. Vendos jashtë Git parametrat ConnectionStrings:BizFlow dhe Jwt:Key, me çelës të rastësishëm prej së paku 32 bajtesh. Përgatit bazën e veçantë me `dotnet tool restore` dhe `dotnet ef database update --project backend/BizFlow.Api`. Komanda e krijimit të përdoruesit është e disponueshme vetëm në Development, me Local:Username dhe Local:Password të vendosur përkohësisht. Për integrim me grupin ripërdor Identity, JWT dhe migrimet e përbashkëta.

## Kufiri i modulit

- React dhe TypeScript thërrasin API-në REST me JSON. Vite ndërton një skedar të vetëm. Tailwind CSS dhe komponenti Button i shadcn/ui përdoren bashkë me stilet e modulit. Licenca gjendet në LICENSE-shadcn.md.
- Në arkitekturën Modular Monolith, moduli ndodhet në backend/BizFlow.Api/Modules/Purchases. Program.cs, Auth.cs dhe BizDb.cs mundësojnë provën e pavarur. Kur moduli të kalojë në projektin e grupit, përdoret hosti i përbashkët. Nuk krijohet një hyrje e dytë për përdoruesit.
- Migrimi fillestar përfshin tabelat e Identity dhe skemën purchases. Skripti SqlServer.sql është gjeneruar nga EF Core për inspektim. Në bazën e grupit duhet të përgatitet vetëm migrimi i ndryshimeve të reja mbi modelin ekzistues. Mos apliko migrimin e provës mbi të.
- Purchases.Clerk krijon, lexon dhe ndryshon furnitorët. Purchases.Manager ka edhe të drejtën e miratimit, çaktivizimit dhe rikthimit. Janë role të propozuara për provën. API-ja verifikon autorizimin në server. Tokeni JWT mbahet në memorie për maksimumi 30 minuta. Nuk ka regjistrim publik përdoruesish.
- Një furnitor ka shumë versione në SupplierHistory. Çdo veprim ruan gjendjen, versionin, përdoruesin dhe datën. Nuk ka fshirje fizike nga ndërfaqja. NIPT është unik edhe kur furnitori është joaktiv. Një ndryshim i mbështetur në një version të vjetër kthen HTTP 409.
- Funksioni CanOrder() lejon vetëm gjendjen approved. Në fazën 3 ky kontroll do të përsëritet brenda veprimit të lëshimit të urdhrit. Në këtë fazë nuk ka ende urdhra, fatura ose pagesa reale.

## Kontrata REST

| Metoda | Rruga | Trupi |
|---|---|---|
| POST | /api/auth/login | username dhe password |
| GET | /api/purchases/suppliers | Lista me historik |
| GET | /api/purchases/suppliers/{id} | Një furnitor me historikun e tij |
| POST | /api/purchases/suppliers | name, nipt, city, days, email dhe phone |
| PUT | /api/purchases/suppliers/{id} | version dhe objekti data me fushat e regjistrimit |
| POST | /api/purchases/suppliers/{id}/approve | version |
| POST | /api/purchases/suppliers/{id}/disable | version |
| POST | /api/purchases/suppliers/{id}/restore | version |

NIPT normalizohet në shkronja të mëdha pa hapësira. Afati është 0–365 ditë. Vlera zero do të thotë pagesë e menjëhershme. Numrat, emrat dhe afatet e paraqitura në provë nuk janë të dhëna zyrtare.

## Verifikimi

Nga dosja purchases ekzekuto `npm ci`, `npm run build`, `npm test` dhe `dotnet test backend/BizFlow.Tests`. Testet xUnit ushtrojnë Identity, JWT dhe rrugët e API-së me SQLite të përkohshme në memorie. Një test i veçantë kontrollon modelin dhe SQL-në e prodhuar nga ofruesi SQL Server pa lidhje me një server. Skedari HTML u provua në Chromium me madhësi ekrani 1366 × 900 dhe 375 × 812.

Mbetet për t’u provuar në Windows nisja me LocalDB, migrimi në një instancë reale SQL Server, ruajtja pas rindezjes së API-së dhe përputhshmëria me projektin e Kasildës. Për këtë provë, krijo një furnitor, miratoje, rinis serverin dhe konfirmo që furnitori dhe të dy versionet e tij janë ruajtur.

## Verifikimi në Windows (30 dhjetor 2026)

- U korrigjua konflikti i emrave `Suppliers.tsx` dhe `suppliers.mjs` në sistemin Windows; komponenti tani quhet `SupplierScreen.tsx`.
- 15 teste të Fazës 1, 8 teste Vitest dhe 8 teste xUnit kaluan në Windows. Build-i TypeScript/Vite kaloi. Testet e API-së përdorën SQLite në memorie; nuk është verifikuar një instancë aktive SQL Server.
- Gjatë restaurimit NuGet u raportuan paralajmërime sigurie NU1902/NU1903 për varësi .NET (përfshirë Identity, Cryptography dhe SQLite test-only). Projekti mbetet prototip akademik; varësitë duhen përditësuar dhe ritestuar përpara përdorimit me të dhëna reale.
- [Demonstrimi HTML](../BizFlow_Furnitoret.html) dhe [pamjet](pamje/) janë për përdorim me të dhëna prove.