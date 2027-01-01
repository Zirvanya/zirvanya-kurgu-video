@echo off
chcp 65001 >nul
title Zırvanya Kurgu Video kurulumu
cd /d "%~dp0"
echo.
echo   Zırvanya Kurgu Video kurulumu
echo   Eksik olan ücretsiz programlar resmî kaynağından kurulur.
echo   Windows izin sorarsa Evet de, lisans sorarsa oku ve Y yaz.
echo.
if not exist "package.json" (
  echo   Bu dosya zip içinden açılmış. Önce zip dosyasına sağ tıkla, "Tümünü ayıkla" de.
  echo   Sonra çıkan klasördeki kur dosyasına çift tıkla.
  pause
  exit /b 1
)
where winget >nul 2>nul
if errorlevel 1 (
  echo   Windows'un "Uygulama Yükleyicisi" eksik. Microsoft Store'da bu adla arayıp kur, sonra yeniden dene.
  pause
  exit /b 1
)
where node >nul 2>nul || (echo   Node.js kuruluyor... & winget install -e --id OpenJS.NodeJS.LTS --source winget)
where ffmpeg >nul 2>nul || (echo   ffmpeg kuruluyor... & winget install -e --id Gyan.FFmpeg --source winget)
where uv >nul 2>nul || (echo   uv kuruluyor... & winget install -e --id astral-sh.uv --source winget)
winget list -e --id Anomaly.OpenCode.Desktop --source winget >nul 2>nul || (echo   OpenCode kuruluyor... & winget install -e --id Anomaly.OpenCode.Desktop --source winget)
for /f "usebackq delims=" %%p in (`powershell -NoProfile -Command "[Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')"`) do set "PATH=%%p"
echo.
echo   Stüdyonun paketleri indiriliyor...
call npm ci --no-audit --no-fund
echo.
call node studyo.mjs kontrol
if errorlevel 1 (
  echo.
  echo   Eksik kalan var. Bu pencereyi kapat, kur dosyasına bir kez daha çift tıkla.
) else (
  echo.
  echo   Kurulum bitti, OpenCode açılıyor. Şimdi:
  echo     1. OpenCode'da proje olarak bu klasörü seç:
  for %%d in (.) do echo        %%~fd
  echo     2. "video yapalım" yaz.
  if exist "%APPDATA%\Microsoft\Windows\Start Menu\Programs\OpenCode.lnk" start "" "%APPDATA%\Microsoft\Windows\Start Menu\Programs\OpenCode.lnk"
)
echo.
pause
