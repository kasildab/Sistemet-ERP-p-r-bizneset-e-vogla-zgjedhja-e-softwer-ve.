# Development only, dedicated SQL Server LocalDB database on Windows.
param([switch]$Setup)
$ErrorActionPreference = "Stop"
Push-Location $PSScriptRoot
$previous = @{}
foreach ($key in @('ASPNETCORE_ENVIRONMENT','DOTNET_ENVIRONMENT','ConnectionStrings__BizFlow','Jwt__Key','Local__Username','Local__Password')) {
    $previous[$key] = [Environment]::GetEnvironmentVariable($key,'Process')
}
function Confirm-BizFlowCommand {
    if ($LASTEXITCODE -ne 0) { throw "Komanda deshtoi me kodin $LASTEXITCODE." }
}
try {
    $env:DOTNET_ENVIRONMENT = "Development"
    $env:ASPNETCORE_ENVIRONMENT = "Development"
    $env:ConnectionStrings__BizFlow = 'Server=(localdb)\MSSQLLocalDB;Database=BizFlow_Anetari1_Dev;Integrated Security=True;Encrypt=True;TrustServerCertificate=True'
    $bytes = New-Object byte[] 48
    $generator = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try { $generator.GetBytes($bytes) } finally { $generator.Dispose() }
    $env:Jwt__Key = [Convert]::ToBase64String($bytes)
    $api = 'backend/BizFlow.Api'
    if ($Setup) {
        Write-Host 'Pergatitja e bazes lokale BizFlow_Anetari1_Dev dhe e llogarise per prove.'
        npm.cmd ci
        Confirm-BizFlowCommand
        npm.cmd run build
        Confirm-BizFlowCommand
        dotnet tool restore
        Confirm-BizFlowCommand
        dotnet ef database update --project $api
        Confirm-BizFlowCommand
        $env:Local__Username = Read-Host 'Emri i perdoruesit te ri lokal'
        if ([string]::IsNullOrWhiteSpace($env:Local__Username)) { throw "Mungon emri." }
        $secret = Read-Host 'Fjalekalim i ri lokal (12+ karaktere, shkronja te medha e te vogla, numer, simbol)' -AsSecureString
        try {
            $env:Local__Password = [System.Net.NetworkCredential]::new("",$secret).Password
            dotnet run --no-launch-profile --project $api -- --create-local-user
            Confirm-BizFlowCommand
        } finally {
            $env:Local__Password = $null
            $env:Local__Username = $null
            $secret.Dispose()
        }
    }
    if (!(Test-Path 'dist/index.html')) { throw 'Per nisjen e pare perdor parametrin -Setup.' }
    Write-Host 'Hap https://localhost:7184 pasi serveri te niset.'
    dotnet run --project $api --no-launch-profile -- --urls https://localhost:7184
    Confirm-BizFlowCommand
} finally {
    foreach ($key in $previous.Keys) { [Environment]::SetEnvironmentVariable($key,$previous[$key],'Process') }
    Pop-Location
}
