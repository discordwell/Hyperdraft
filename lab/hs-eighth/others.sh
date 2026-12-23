#!/bin/bash
# others.sh <game> <w> <h> <seed> [ms]: ends one's turn again and again, and takes a picture of each card held up with a line from it
echo "await fresh($2,$3)" | ./do.sh - > /dev/null; rm -f b/x-$1-*.jpg
cat > /tmp/hs8-x.js <<J
await start(B,'$1','regular',$4); await wait(3500); const seen=new Set(); let i=0; const t0=Date.now();
while(Date.now()-t0<${5:-120000}&&i<4){ const has=await page.evaluate(()=>{const l=[...document.querySelectorAll('.t-line[data-under]')].filter(x=>x.style.visibility!=='hidden'&&x.getClientRects().length&&x.querySelector('g path')?.getAttribute('d')); const a=document.querySelector('.t-announce-card'); return l.length&&a?a.dataset.card:null});
 if(has&&!seen.has(has)){ seen.add(has); await wait(250); await page.screenshot({path:'~/lab/hs-eighth/b/x-$1-'+i+'.jpg',type:'jpeg',quality:80}); i++ }
 await page.evaluate(()=>{const c=document.querySelector('.t-choice .t-choice-one'); if(c&&!c.ariaDisabled) c.click(); const e=document.querySelector('.t-controls .t-end'); if(e&&!e.hasAttribute('data-next')&&!e.ariaDisabled) e.click()}); await wait(60) }
return i+' '+[...seen]+' '+problems().slice(0,3).join('|')
J
./do.sh /tmp/hs8-x.js; echo
