#!/bin/bash
# theirs.sh <name> <w> <h> <scene> [ms] [every]: films their turn in a scene and lays the pictures in which a line is drawn on one sheet
echo "await fresh($2,$3)" | ~/lab/hs-eighth/do.sh - > /dev/null
cat > /tmp/hs8-t.js <<J
await start(B,'hearthstone','regular',$((9000+$4))); await wait(6500);
const e=await box('.t-controls .t-end'); const n='$1'; await tap(e.x,e.y);
const out=[]; const t0=Date.now(); let i=0; const W0=$2>700
while(Date.now()-t0<${5:-9000}){ const has=await page.evaluate(()=>{const l=[...document.querySelectorAll('.t-line:not([data-quiet])')].filter(x=>x.style.visibility!=='hidden'&&x.querySelector('g path')?.getAttribute('d')); const a=document.querySelector('.t-announce-card'); return (l.length?'L':'')+(a?'A:'+a.dataset.card:'')});
 if(has.includes('L')&&has.includes('A')){ await page.screenshot({path:D0+'/b/'+n+'-'+String(i).padStart(2,'0')+'.jpg',type:'jpeg',quality:80}); out.push(Date.now()-t0+' '+has); i++; await wait(${6:-200}) } else await wait(30) }
return out.join('\n')+problems().join('|')
J
sed -i "s#D0#'~/lab/hs-eighth'#" /tmp/hs8-t.js
rm -f ~/lab/hs-eighth/b/$1-*.jpg
~/lab/hs-eighth/do.sh /tmp/hs8-t.js
