#!/usr/bin/env bash
# Installs three.js locally and checks the tools. Safe to run again.
set -e; cd "$(dirname "$0")/.."
command -v node >/dev/null || { echo "Node.js 20+ gerekli: https://nodejs.org"; exit 1; }
command -v ffmpeg >/dev/null || { echo "ffmpeg gerekli (mac: brew install ffmpeg · ubuntu: apt install ffmpeg · windows: winget install ffmpeg)"; exit 1; }
[ -d node_modules/three ] || npm install --no-audit --no-fund --silent
node -e "import('./scripts/lib.mjs').then(async m=>{const{chromium}=m.playwright();const b=await chromium.launch();await b.close();console.log('Tarayıcı hazır')})" || { echo "Playwright kuruluyor"; npm install --no-save --no-audit --no-fund --silent playwright && npx playwright install chromium; }
echo "Kurulum tamam. Deneme: node scripts/timeline.mjs examples/sakin-adam && node scripts/still.mjs examples/sakin-adam 2 10 --h 360"
