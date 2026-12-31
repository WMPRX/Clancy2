#!/bin/bash
# bash yap.sh [yükseklik=1080] [alt kare=16]: 3B kareleri çizer, yazıları ekler -> kapak-1..5.jpg
cd "$(dirname "$0")"; K=../../../.claude/skills/toon-3d-hikaye-video; H=${1:-1080}; N=${2:-16}; mkdir -p build; node $K/scripts/timeline.mjs . >/dev/null
node - "$PWD" "$H" "$N" <<'J'
const [P,h,n]=process.argv.slice(2),fs=require('fs');(async()=>{const {open,playwright}=await import(P+'/../../../.claude/skills/toon-3d-hikaye-video/scripts/lib.mjs');let j=[1,2,3,4,5];
await Promise.all([0,1,2,3].map(async()=>{let c;const q=await open(P,{h,nmin:n,nmax:n},(i,b)=>fs.writeFileSync(`${P}/build/${c}.jpg`,b));while(c=j.shift())await q.p.evaluate(f=>grab(f),(c-1)*120+60);await q.close()}));
const b=await playwright().chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:h/720});for(const k of [1,2,3,4,5]){await p.goto('about:blank');await p.goto(`file://${P}/yazi.html#${k}`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(150);await p.screenshot({path:`${P}/kapak-${k}.jpg`,quality:93,type:'jpeg'})}await b.close();process.exit()})()
J
