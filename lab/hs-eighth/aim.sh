#!/bin/bash
# aim.sh <name> <w> <h> <scene> <from css|mine.N|hand.N|power> <to foe.N|mine.N|foe.hero>...: a finger pulls from the first to each and holds; a picture each, and one after letting go
cd ~/lab/hs-eighth; n=$1; w=$2; h=$3; s=$4; from=$5; shift 5
echo "await fresh($w,$h)" | ./do.sh - > /dev/null
cat > /tmp/hs8-a.js <<J
await start(B,'hearthstone','regular',$((9000+s))); await wait(6500);
const b=await page.evaluate(async()=>{const id=location.pathname.split('/').pop(); const p=await (await fetch('/api/table/'+id+'?since=-1')).json(); return p.steps.at(-1).board});
const spot=async(k)=>{const [a,i]=k.split('.'); const id=k==='foe.hero'?b.foe.hero:k==='you.hero'?b.you.hero:a==='power'?b.you.power:a==='mine'?b.you.minions[i]:a==='foe'?b.foe.minions[i]:b.you.hand[i]; return thingAt(id)};
const a=await spot('$from'); await down(a.x,a.y); await wait(60); let at=a, i=0; const D='~/lab/hs-eighth/';
for (const k of '$*'.split(' ')) { const z=await spot(k); const zx=z.l+z.w/2, zy=z.t+z.h/2; await slide(at.x,at.y,zx,zy); at={x:zx,y:zy}; await wait(700);
 await page.evaluate(([x,y])=>{document.querySelector('#fing')?.remove(); const f=document.createElement('i'); f.id='fing'; f.style.cssText='position:fixed;z-index:999;pointer-events:none;left:'+(x-22)+'px;top:'+(y-22)+'px;width:44px;height:44px;border-radius:50%;background:rgb(255 210 180 / .55);outline:1px solid #fff'; document.body.append(f)},[zx,zy]);
 await shot('$n-'+i++); }
await page.evaluate(()=>document.querySelector('#fing')?.remove()); await up();
for (let j=0;j<${GO:-0};j++){ await page.screenshot({path:D+'b/$n-go'+String(j).padStart(2,'0')+'.jpg',type:'jpeg',quality:80}); await wait(40) }
return problems().join('|')
J
./do.sh /tmp/hs8-a.js
