# BizFlow ERP — Kontrata e integrimit dhe dokumentacioni teknik

**Pronari i kontratës:** Anëtari 4. Modulet e Anëtarëve 1, 2 dhe 3 janë klientë të kësaj kontrate. Ndryshimi i një fushe që thyen postimin bëhet me pull request të përbashkët, jo me ndryshim të heshtur në një degë.

**Versioni i kontratës:** v1, janar 2026. Monedha e vetme: `ALL`. Datat: `yyyy-MM-dd`. JSON: camelCase. Enum-et në JSON janë vargje, si `"PurchaseInvoice"`.

## 1. Struktura e repozitorisë

Një repo, një monolit modular. Emri i propozuar: `bizflow-erp`.

```
bizflow-erp/
  src/
    BizFlow.Api/                      # endpoint-et, JWT, Swagger
    BizFlow.Modules.Accounting/       # Anëtari 4: ditar, raporte, përcaktim llogarish
    BizFlow.Modules.Purchasing/       # Anëtari 1: furnitorë, fatura blerjeje
    BizFlow.Modules.Sales/            # Anëtari 2: klientë, fatura shitjeje
    BizFlow.Modules.Treasury/         # Anëtari 3: inventar (dalje), shpenzime, pagesa
    BizFlow.Shared/                   # ReferenceType, gabimet, DTO të përbashkëta
    BizFlow.Infrastructure/           # EF Core, SQL Server, Identity
  tests/
    BizFlow.Accounting.Tests/         # xUnit, skenari i janarit
    BizFlow.Api.Tests/                # WebApplicationFactory, rolet
  frontend/
    src/                              # React + TypeScript + Tailwind + shadcn/ui
    src/features/accounting/          # Anëtari 4
    src/features/purchasing/          # Anëtari 1
    src/features/sales/               # Anëtari 2
    src/features/treasury/            # Anëtari 3
  docs/                               # kjo paketë
  .github/workflows/ci.yml
  BizFlow.sln
```

Emri `Treasury` për modulin e Anëtarit 3 mbulon inventarin (daljen), shpenzimet dhe pagesat. Nëse grupi preferon `Inventory`, emri ndryshon një herë, në të gjitha projektet, para se të hapen pull request-et e veçorive.

Anëtari 4 zotëron `Accounting`, `Shared` (për enum-et e referencës dhe formatin e gabimit), `Infrastructure` për tabelat e ditarit dhe të identitetit, dhe faqet e frontend-it nën `features/accounting`. Anëtarët e tjerë nuk shtojnë migrime që prekin `JournalEntries`.

## 2. Degët, pull request-et, emërtimi

| Degë | Roli |
| --- | --- |
| `main` | Gjendje e demonstrueshme. E mbrojtur. Pa push të drejtpërdrejtë |
| `develop` | Integrimi i përditshëm. E mbrojtur. PR i detyrueshëm |
| `feature/m1-...` | Anëtari 1 |
| `feature/m2-...` | Anëtari 2 |
| `feature/m3-...` | Anëtari 3 |
| `feature/m4-...` | Anëtari 4 |
| `fix/m4-...` | Ndreqje e një gabimi të hapur |

Shembuj: `feature/m4-journal-posting`, `feature/m1-purchase-invoice`, `feature/m3-supplier-payment`.

Rregullat e PR:

1. Një PR, një qëllim. Përshkrimi thotë çfarë dokumenti posti dhe si provohet.
2. Të paktën një review nga një anëtar tjetër. PR që prek `JournalPostingService` ose DTO-të e përbashkëta kërkon review nga Anëtari 4.
3. CI duhet të jetë e gjelbër: `dotnet test` dhe `npm test` (Vitest).
4. Pa sekrete, pa connection string, pa fjalëkalim prove në kod.
5. Konflikti në migrimet e EF Core zgjidhet duke gjeneruar një migrim të ri mbi `develop`, jo duke redaktuar migrimin e merge-uar të dikujt tjetër.

Commite konvencionale:

```
feat(accounting): post purchase invoice to journal
fix(accounting): reject vat mismatch over one cent
test(accounting): assert january trial balance
docs(accounting): update integration contract v1
```

Emërtimi në kod:

| Vendi | Rregulli | Shembull |
| --- | --- | --- |
| C# klasë, metodë | PascalCase | `JournalPostingService` |
| C# fushë private | `_camelCase` | `_db` |
| JSON | camelCase | `referenceId` |
| URL | kebab i shumësit, nën `/api` | `/api/journal-entries` |
| Tabelë SQL | PascalCase, shumës | `JournalEntries` |
| Kolonë SQL | PascalCase | `ReferenceType` |
| Test xUnit | `Metoda_Skenari_Rezultati` | `Post_DuplicateReference_ReturnsExisting` |
| Test Vitest | fjali e shkurtër | `shfaq rezultatin 63000 kur API kthen skenarin` |

## 3. Skema e kontabilitetit

Identifikuesit e brendshëm janë `uniqueidentifier`. Shumat janë `decimal(18,2)`. Çmimet dhe kostot nuk ruhen si `float`.

### Accounts

| Kolona | Tipi | Rregulli |
| --- | --- | --- |
| Id | uniqueidentifier | PK |
| Code | nvarchar(10) | unik. Vlerat e versionit 1: 1010, 1020, 1100, 1200, 1300, 2010, 2100, 3000, 4000, 5000, 5100 |
| Name | nvarchar(120) | si në planin e dokumentit kontabël |
| Type | nvarchar(20) | `Asset`, `Liability`, `Equity`, `Revenue`, `Expense` |
| NormalBalance | nvarchar(6) | `Debit` ose `Credit` |
| IsActive | bit | llogaria joaktive nuk pranon rreshta të rinj |
| SourceModule | nvarchar(40) | etiketë: `Accounting`, `Purchasing`, `Sales`, `Treasury` |

### JournalEntries

| Kolona | Tipi | Rregulli |
| --- | --- | --- |
| Id | uniqueidentifier | PK |
| EntryNumber | nvarchar(20) | unik, `JE-2026-00001` |
| EntryDate | date | data e dokumentit, jo data e serverit |
| Description | nvarchar(250) | |
| SourceModule | nvarchar(40) | `Accounting`, `Purchasing`, `Sales`, `Treasury` |
| ReferenceType | nvarchar(40) | enum i seksionit 4 |
| ReferenceId | nvarchar(60) | identifikuesi i modulit burimor |
| Status | nvarchar(20) | `Posted` ose `Reversed` |
| ReversesEntryId | uniqueidentifier | null, ose FK te regjistrimi që ky po përmbys |
| CreatedBy | uniqueidentifier | përdoruesi Identity |
| CreatedAt | datetime2 | UTC |
| PostedAt | datetime2 | UTC, i barabartë me CreatedAt në v1 sepse drafti nuk ruhet |

Kufizim unik: (`ReferenceType`, `ReferenceId`).

### JournalEntryLines

| Kolona | Tipi | Rregulli |
| --- | --- | --- |
| Id | uniqueidentifier | PK |
| JournalEntryId | uniqueidentifier | FK, fshirje kaskadë vetëm nëse hyrja nuk ka arritur të postohet; rreshtat e postuar jetojnë sa hyrja |
| AccountId | uniqueidentifier | FK te Accounts |
| Debit | decimal(18,2) | ≥ 0 |
| Credit | decimal(18,2) | ≥ 0 |
| LineDescription | nvarchar(250) | |
| ExternalPartyId | nvarchar(60) | null, ose `SUP-...` / `CUS-...` |
| ExternalDocumentId | nvarchar(60) | fatura ku alokohet pagesa, nëse ka |

Kufizime:

- `CHECK (Debit >= 0 AND Credit >= 0)`
- `CHECK ((Debit > 0 AND Credit = 0) OR (Credit > 0 AND Debit = 0))`
- Në transaksionin e postimit, `SUM(Debit) = SUM(Credit)` për atë `JournalEntryId`. Kjo kontrollohet në shërbim dhe me një test që lexon tabelën pas çdo postimi. Një check constraint i agreguar nuk shkruhet në SQL Server pa trigger; trigger-i nuk shtohet në v1, testi po.

### Alokimet

Tabela `PaymentAllocations` ruan lidhjen që nënlibri të barazojë llogarinë kontrolluese.

| Kolona | Tipi | Rregulli |
| --- | --- | --- |
| Id | uniqueidentifier | PK |
| PaymentReferenceType | nvarchar(40) | `SupplierPayment` ose `CustomerReceipt` |
| PaymentReferenceId | nvarchar(60) | |
| InvoiceReferenceType | nvarchar(40) | `PurchaseInvoice` ose `SalesInvoice` |
| InvoiceReferenceId | nvarchar(60) | duhet të ekzistojë i postuar |
| Amount | decimal(18,2) | > 0 |

Shuma e alokimeve të një pagese = shuma e pagesës. Shuma e alokimeve të një fature ≤ brutoja e faturës.

## 4. ReferenceType

| Vlera | Dërguesi | Efekti |
| --- | --- | --- |
| `OpeningBalance` | Anëtari 4 | Debi 1020 ose 1010, kredi 3000 |
| `PurchaseInvoice` | Anëtari 1 | Debi 1200 + 1300, kredi 2010 |
| `SalesInvoice` | Anëtari 2 | Debi 1100, kredi 4000 + 2100 |
| `InventoryIssue` | Anëtari 3 | Debi 5000, kredi 1200 |
| `SupplierPayment` | Anëtari 3 | Debi 2010, kredi 1010 ose 1020 |
| `CustomerReceipt` | Anëtari 3 | Debi 1010 ose 1020, kredi 1100 |
| `OperatingExpense` | Anëtari 3 | Debi 5100 + 1300, kredi bankë/arkë ose 2010 |
| `CashTransfer` | Anëtari 3 | 1010 kundrejt 1020 |
| `VatSettlement` | Anëtari 4 | Debi 2100, kredi 1300 |
| `ManualJournal` | Anëtari 4, rol Kontabilist | rreshta të dhënë nga kontabilisti, prapë të balancuar, pa kod llogarie jashtë planit |
| `Reversal` | Anëtari 4 | pasqyrë e një regjistrimi të postuar |

## 5. Formatet e dokumenteve

Të përbashkëta për çdo kërkesë: `referenceId` (unik brenda llojit), `documentDate`, `description`. TVSH-ja llogaritet nga pranuesi. Dërguesi e dërgon që të kapet mospërputhja, jo që të merret si e vërtetë verbërisht.

### PurchaseInvoice — Anëtari 1

```
{
  "referenceId": "PI-1001",
  "documentDate": "2026-01-15",
  "description": "Faturë blerjeje mallrash",
  "supplierId": "SUP-001",
  "supplierNipt": "L00000001A",
  "supplierName": "Furnitor Shembull sh.p.k.",
  "currency": "ALL",
  "lines": [
    {
      "lineType": "Goods",
      "itemId": "ART-001",
      "description": "Mall",
      "quantity": 100.00,
      "unitNetPrice": 1000.00,
      "netAmount": 100000.00,
      "vatRate": 0.20,
      "vatAmount": 20000.00
    }
  ]
}
```

`lineType` i lejuar në v1: vetëm `Goods`. Vlera `Expense` kthen `422 LINE_TYPE_NOT_ACCEPTED`.

> **[VARËSI: Anëtari 1]** `supplierId`, `supplierNipt`, `supplierName`, `itemId`, sasitë dhe çmimet neto. Anëtari 4 nuk mban regjistrin e furnitorëve.

### SalesInvoice — Anëtari 2

```
{
  "referenceId": "SI-3001",
  "documentDate": "2026-01-22",
  "description": "Faturë shitjeje",
  "customerId": "CUS-001",
  "customerNipt": "L00000002B",
  "customerName": "Klient Shembull sh.p.k.",
  "currency": "ALL",
  "lines": [
    {
      "itemId": "ART-001",
      "description": "Mall",
      "quantity": 60.00,
      "unitNetPrice": 3000.00,
      "netAmount": 180000.00,
      "vatRate": 0.20,
      "vatAmount": 36000.00
    }
  ]
}
```

> **[VARËSI: Anëtari 2]** `customerId`, NIPT, emri, çmimi i shitjes. KMSH nuk dërgohet në këtë dokument.

### InventoryIssue — Anëtari 3

```
{
  "referenceId": "ISS-4001",
  "documentDate": "2026-01-22",
  "description": "Dalje për SI-3001",
  "salesInvoiceId": "SI-3001",
  "itemId": "ART-001",
  "quantity": 60.00,
  "unitCost": 1500.00,
  "amount": 90000.00,
  "currency": "ALL"
}
```

`amount` duhet të jetë i barabartë me rrumbullakosjen e `quantity * unitCost`. `salesInvoiceId` duhet të jetë faturë shitjeje e postuar. Nëse mungon, kostoja do të hynte pa shitje; v1 e kërkon lidhjen.

> **[VARËSI: Anëtari 3]** metoda e kostos dhe vlera `unitCost`. Anëtari 4 kontrollon vetëm që `amount` të mos e kalojë gjendjen e 1200.

### SupplierPayment dhe CustomerReceipt — Anëtari 3

```
{
  "referenceId": "PAY-2001",
  "documentDate": "2026-01-20",
  "description": "Pagesë e pjesshme PI-1001",
  "cashAccount": "1020",
  "amount": 70000.00,
  "currency": "ALL",
  "partyId": "SUP-001",
  "allocations": [
    { "invoiceReferenceId": "PI-1001", "amount": 70000.00 }
  ]
}
```

Arkëtimi ka të njëjtën formë, me `referenceId` `REC-5001`, `partyId` të klientit dhe `invoiceReferenceId` të faturës së shitjes. `cashAccount` është `1010` ose `1020`.

### OperatingExpense — Anëtari 3

```
{
  "referenceId": "EXP-7001",
  "documentDate": "2026-01-28",
  "description": "Qira janar",
  "category": "Qira",
  "netAmount": 25000.00,
  "vatRate": 0.20,
  "vatAmount": 5000.00,
  "settlement": "Bank",
  "cashAccount": "1020",
  "supplierId": "SUP-002",
  "vatExemptionNote": null,
  "currency": "ALL"
}
```

`settlement`: `Cash`, `Bank` ose `OnCredit`. Për `OnCredit`, `cashAccount` mungon dhe krediti shkon te 2010; `supplierId` bëhet i detyrueshëm dhe duhet të ekzistojë te Anëtari 1.

> **[VENDIM I ANËTARIT 4 — konfirmim nga Anëtari 1 dhe 3]** Shpenzimi me afat krijon detyrim te 2010 edhe pse faturën e shpenzimit nuk e dërgon Anëtari 1. Regjistri i furnitorit mbetet i Anëtarit 1; Anëtari 3 dërgon vetëm `supplierId`.

Për `EXP-7002`, `vatRate` është 0, `vatAmount` është 0, `settlement` është `Cash`, `cashAccount` është `1010`, dhe `vatExemptionNote` është tekst i shkurtër i Anëtarit 3.

### CashTransfer — Anëtari 3

```
{
  "referenceId": "CT-6001",
  "documentDate": "2026-01-26",
  "description": "Mbushje arke",
  "direction": "BankToCash",
  "amount": 10000.00,
  "currency": "ALL"
}
```

`direction`: `BankToCash` ose `CashToBank`.

### Përgjigjja e suksesshme

`201 Created` kur regjistrimi është i ri. `200 OK` kur i njëjti `referenceId` është dërguar përsëri (idempotencë). Trupi:

```
{
  "entryNumber": "JE-2026-00002",
  "referenceType": "PurchaseInvoice",
  "referenceId": "PI-1001",
  "status": "Posted",
  "totalDebit": 120000.00,
  "totalCredit": 120000.00,
  "alreadyExisted": false
}
```

### Gabimet

Trupi i gabimit është i njëjtë për të tre klientët:

```
{
  "code": "VAT_MISMATCH",
  "message": "TVSH e pritur 36000.00 për neto 180000.00 me normë 0.20.",
  "traceId": "00-trace-id"
}
```

| HTTP | code | Kur |
| --- | --- | --- |
| 400 | `VALIDATION` | fushë e detyrueshme bosh, datë e paligjshme |
| 401 | `UNAUTHENTICATED` | pa JWT |
| 403 | `FORBIDDEN` | roli nuk e dërgon këtë `ReferenceType` |
| 409 | `PERIOD_CLOSED` | data bie në periudhë të mbyllur |
| 422 | `VAT_MISMATCH` | TVSH-ja nuk përputhet me neton dhe normën |
| 422 | `UNBALANCED_ENTRY` | ditar manual ku debi ≠ kredi |
| 422 | `CURRENCY_NOT_SUPPORTED` | çdo gjë përveç `ALL` |
| 422 | `LINE_TYPE_NOT_ACCEPTED` | blerje me `Expense` |
| 422 | `UNKNOWN_ALLOCATION` | fatura e alokimit nuk është e postuar |
| 422 | `ALLOCATION_MISMATCH` | shuma e alokimeve ≠ shuma e pagesës |
| 422 | `ALLOCATION_EXCEEDS_OPEN` | alokimi e kalon të hapurën e faturës |
| 422 | `INSUFFICIENT_INVENTORY` | dalja e kalon gjendjen e 1200 |
| 422 | `AMOUNT_MISMATCH` | `quantity * unitCost` ≠ `amount` |
| 422 | `UNKNOWN_PARTY` | `supplierId` te shpenzimi me afat nuk ekziston te moduli i blerjeve |

`409` për referencë të dyfishtë nuk përdoret: dyfishet kthejnë `200` me `alreadyExisted: true`. Kjo e bën të sigurt riprovën e klientit pas një timeout-i.

## 6. Rolet dhe lejet

Identity ruan përdoruesin. JWT mban rolin. Një përdorues, një rol në v1, që tabela të mbetet e lexueshme.

| Rol | Çfarë lejohet |
| --- | --- |
| `Administrator` | përdoruesit dhe rolet, të gjitha lejet e Kontabilistit |
| `Kontabilist` | plani i llogarive (aktiv/joaktiv), ditar manual, postim i gjendjes hapëse, mbyllje TVSH-je, mbyllje periudhe, reversal, të gjitha raportet |
| `Blerje` | `POST` i `PurchaseInvoice` dhe lexim i dokumenteve të veta. Pa ditar manual, pa raporte të plota financiare |
| `Shitje` | `POST` i `SalesInvoice` dhe lexim i dokumenteve të veta |
| `InventarPagesa` | `InventoryIssue`, `SupplierPayment`, `CustomerReceipt`, `OperatingExpense`, `CashTransfer`, lexim i dokumenteve të veta |
| `Lexues` | dashboard, bilanc verifikues, bilanc, pasqyrë, libër TVSH-je, ditar dhe libër i madh. Pa `POST` |

Lexuesi ekziston që pedagogu ose pronari i demonstrimit të hapë raportet pa pasur të drejtë postimi. Anëtari 1 përdor rolin `Blerje`, Anëtari 2 `Shitje`, Anëtari 3 `InventarPagesa`.

Endpoint-et e integrimit kontrollojnë rolin përpara se të lexojnë trupin. Një token `Shitje` që dërgon `PurchaseInvoice` merr `403`, edhe nëse JSON-i është i vlefshëm.

## 7. Endpoint-et REST

Bazë: `/api`. Autorizim: `Authorization: Bearer <jwt>`. Përgjigjet e listave janë të faqosura me `page` dhe `pageSize` (default 50, maksimum 200).

| Metoda | Shtegu | Rol | Qëllimi |
| --- | --- | --- | --- |
| POST | `/api/auth/login` | anonim | kthen access token 60 minuta |
| POST | `/api/auth/users` | Administrator | krijon përdorues dhe rol |
| GET | `/api/accounts` | Kontabilist, Lexues, Administrator | plani i llogarive |
| PATCH | `/api/accounts/{code}/active` | Kontabilist, Administrator | aktivizon ose çaktivizon |
| GET | `/api/journal-entries` | Kontabilist, Lexues, Administrator | ditari, filtra `from`, `to`, `referenceId` |
| GET | `/api/journal-entries/{entryNumber}` | po | kryefjala dhe rreshtat, me totalin e debive dhe të kredive |
| POST | `/api/journal-entries/manual` | Kontabilist, Administrator | `ManualJournal` |
| POST | `/api/journal-entries/{entryNumber}/reverse` | Kontabilist, Administrator | krijon `Reversal` |
| POST | `/api/journal-entries/opening-balances` | Kontabilist, Administrator | `OpeningBalance` |
| POST | `/api/journal-entries/vat-settlements` | Kontabilist, Administrator | `VatSettlement` |
| POST | `/api/periods/{year}/{month}/close` | Kontabilist, Administrator | mbyll periudhën |
| GET | `/api/ledger` | Kontabilist, Lexues, Administrator | libri i madh. Query: `accountCode`, `from`, `to` |
| GET | `/api/reports/trial-balance` | po | query `asOf` |
| GET | `/api/reports/balance-sheet` | po | query `asOf` |
| GET | `/api/reports/income-statement` | po | query `from`, `to` |
| GET | `/api/reports/vat` | po | query `from`, `to` |
| GET | `/api/reports/open-items` | po | query `side=customers\|suppliers` |
| GET | `/api/dashboard` | po | query `from`, `to`. Të njëjtat shifra me raportet |
| POST | `/api/integrations/purchase-invoices` | Blerje, Administrator | Anëtari 1 |
| POST | `/api/integrations/sales-invoices` | Shitje, Administrator | Anëtari 2 |
| POST | `/api/integrations/inventory-issues` | InventarPagesa, Administrator | Anëtari 3 |
| POST | `/api/integrations/supplier-payments` | InventarPagesa, Administrator | Anëtari 3 |
| POST | `/api/integrations/customer-receipts` | InventarPagesa, Administrator | Anëtari 3 |
| POST | `/api/integrations/operating-expenses` | InventarPagesa, Administrator | Anëtari 3 |
| POST | `/api/integrations/cash-transfers` | InventarPagesa, Administrator | Anëtari 3 |

Swagger përshkruan këto skema. Shembulli i ngarkuar në Swagger është rasti i janarit, që një anëtar të provojë `PI-1001` pa shpikur shifra.

Shembull i hyrjes në sistem:

```
POST /api/auth/login
{ "email": "kontabilist@bizflow.local", "password": "..." }

200
{ "accessToken": "<jwt>", "expiresIn": 3600, "role": "Kontabilist" }
```

Fjalëkalimi i demonstrimit vendoset në seed vetëm për mjedisin e zhvillimit dhe lexohet nga variabli `BIZFLOW_SEED_PASSWORD`. Nuk shkruhet në repo.

## 8. Strategjia e testimit

Dy shtresa, me të njëjtin rast prove.

**xUnit** provon rregullin kontabël, sepse atje dështimi është i heshtur dhe i shtrenjtë:

- Çdo dokument i seksionit 3 të dokumentit kontabël postihet dhe `SUM(Debit) = SUM(Credit)`.
- Bilanci verifikues më 31 janar 2026 është 1 266 000,00 me 1 266 000,00.
- Bilanci: aktivet 1 149 000,00, detyrimet 86 000,00, kapitali përfshirë rezultatin 1 063 000,00.
- Pasqyra: rezultati 63 000,00.
- TVSH neto 11 000,00.
- Ripostimi i `PI-1001` nuk e çon 1200 nga 100 000 në 200 000.
- TVSH 30 000 në shitjen 180 000 refuzohet.
- Dalja 150 000 me gjendje inventari 100 000 refuzohet.
- Token-i `Shitje` merr 403 te `/api/integrations/purchase-invoices`.
- Reversal i `SI-3001` e kthen 4000 në zero për atë faturë dhe lë gjendjen e barabartë.
- Kompensimi i TVSH-së (JE-00010 dhe JE-00011) provohet në një klasë tjetër, që skenari bazë të mbetet te 1 149 000,00.

Testet e raporteve përdorin SQLite në memorie vetëm kur nuk prekin tipare të SQL Server-it. Testi i migrimit dhe i kufizimit unik xhiron kundër SQL Server LocalDB në CI, sepse tipi `decimal` dhe indeksi unik janë pjesë e kontratës.

**Vitest** provon atë që sheh përdoruesi:

- Forma e ditarit tregon totalin e debive dhe të kredive dhe i ngjyros ndryshe kur nuk barazojnë (nuk duhet të ndodhë me të dhëna reale; testi e ushqen me përgjigje të prishur që të dëshmojë sinjalin).
- Dashboard-i, me API të mock-uar me MSW, shfaq 63 000 dhe 1 048 000 likuiditet për skenarin e janarit.
- Rruga `/reports/balance-sheet` pa token ridrejton te `/login`.
- Roli `Blerje` nuk e sheh butonin e ditarit manual.

Çfarë nuk automatizohet në v1: lidhja me tatimet, prova e ngarkesës, testi i penetrimit. Ato janë jashtë kufirit të prototipit, të njëjtin kufi me dokumentin teorik.

## 9. Urdhri i ndërtimit mes anëtarëve

Kontabiliteti mund të postohet me Swagger para se UI i Anëtarit 1 të ekzistojë. Varësia është e të dhënave, jo e ekranit.

1. Anëtari 4 vendos planin, JWT dhe endpoint-et e integrimit me testet e janarit.
2. Anëtari 1 dërgon `PI-1001` nga moduli i tij ose, derisa moduli të jetë gati, me të njëjtin JSON nga Swagger.
3. Anëtari 2 dërgon `SI-3001`.
4. Anëtari 3 dërgon pagesën, daljen, arkëtimin, transferimin dhe shpenzimet, në këtë rend: pagesa pas faturës së blerjes, dalja dhe arkëtimi pas faturës së shitjes.
5. Të katër hapin dashboard-in dhe krahasojnë kartat me seksionin 9 të dokumentit kontabël.

Nëse hapi 2 mungon, hapi 4 ndalon te pagesa e furnitorit me `UNKNOWN_ALLOCATION`. Kjo është sjellje e saktë, jo defekt i Anëtarit 3.
