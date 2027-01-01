#!/bin/bash
# Mac kurulumu: eksik olanı resmî kaynağından kurar, kurulu olana dokunmaz.
cd "$(dirname "$0")" || exit 1
bitir() { echo; read -r -p "  Kapatmak için Enter'a bas. "; exit "$1"; }
yolla() { for b in /opt/homebrew/bin/brew /usr/local/bin/brew; do [ -x "$b" ] && eval "$("$b" shellenv)"; done; }
var() { command -v "$1" >/dev/null 2>&1; }
uygulama() { [ -d "/Applications/$1.app" ] || [ -d "$HOME/Applications/$1.app" ]; }

echo
echo "  Zırvanya Kurgu Video kurulumu"
echo "  Eksik olan ücretsiz programlar resmî kaynağından kurulur."
echo "  Mac şifreni sorarsa yaz ve Enter'a bas. Yazarken görünmez, bu normal."
echo
yolla
if ! var brew; then
  echo "  Homebrew kuruluyor (programları kuran araç)..."
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
  yolla
fi
var brew || { echo "  Homebrew kurulamadı. İnternetini kontrol et, bu dosyaya yeniden çift tıkla."; bitir 1; }
for p in node ffmpeg uv; do var "$p" || { echo "  $p kuruluyor..."; brew install "$p"; }; done
uygulama OpenCode || { echo "  OpenCode kuruluyor..."; brew install --cask opencode-desktop; }
uygulama "Google Chrome" || uygulama "Microsoft Edge" || { echo "  Chrome kuruluyor..."; brew install --cask google-chrome; }
echo
echo "  Stüdyonun paketleri indiriliyor..."
npm ci --no-audit --no-fund
echo
if node studyo.mjs kontrol; then
  echo
  echo "  Kurulum bitti, OpenCode açılıyor. Şimdi:"
  echo "    1. OpenCode'da proje olarak bu klasörü seç:"
  echo "       $PWD"
  echo "    2. \"video yapalım\" yaz."
  open -a OpenCode
  bitir 0
fi
echo
echo "  Eksik kalan var. Bu dosyaya bir kez daha çift tıkla."
bitir 1
