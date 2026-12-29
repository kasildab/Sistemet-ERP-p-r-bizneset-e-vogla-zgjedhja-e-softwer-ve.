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
dotnet --version || exit /b 1
pushd frontend
if not exist "node_modules\.bin\vite.cmd" (
  call npm.cmd ci || exit /b 1
)
call npm.cmd run build || exit /b 1
popd
echo Hap http://127.0.0.1:5180 pasi API-ja te jete gati. Per ndalim shtyp Ctrl+C.
dotnet run --project src\BizFlow.Api --launch-profile Local
