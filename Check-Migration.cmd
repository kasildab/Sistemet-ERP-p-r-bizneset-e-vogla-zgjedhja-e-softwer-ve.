@echo off
setlocal
cd /d "%~dp0"
if exist ".local\dotnet\dotnet.exe" (
  set "DOTNET_ROOT=%CD%\.local\dotnet"
  set "PATH=%CD%\.local\dotnet;%PATH%"
  set "DOTNET_CLI_HOME=%CD%\.local\cli"
  set "NUGET_PACKAGES=%CD%\.local\nuget"
)
set "DOTNET_GENERATE_ASPNET_CERTIFICATE=false"
set "DOTNET_CLI_TELEMETRY_OPTOUT=1"
set "ConnectionStrings__BizFlow="
if not exist ".local" mkdir ".local"
dotnet ef --version >nul 2>&1 || (dotnet tool restore || exit /b 1)
if not exist "tests\BizFlow.Api.Tests\obj\project.assets.json" (
  dotnet restore BizFlow.sln || exit /b 1
)
dotnet build BizFlow.sln --no-restore -c Release -v quiet || exit /b 1
dotnet test BizFlow.sln --no-build --no-restore -c Release -v quiet || exit /b 1
set "EF_ARGS=--project src\BizFlow.Infrastructure --startup-project src\BizFlow.Api --configuration Release --no-build"
dotnet ef migrations has-pending-model-changes %EF_ARGS% || exit /b 1
dotnet ef migrations script --idempotent %EF_ARGS% --output ".local\BizFlow-initial.sql" || exit /b 1
echo OK - Skripti u gjenerua ne .local\BizFlow-initial.sql. Databaza nuk u ndryshua.
