// one browser that waits for a request file and closes itself after some quiet minutes, so a slot is not kept for nothing
import { open } from '~/tools/browse.mjs'
import { pathToFileURL } from 'node:url'
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
const D='/tmp/ck/s', pages={}; let idle=0
const file=pathToFileURL('$LEAD/looks/clankers/opus/index.html').href
while(idle<330){ await new Promise(r=>setTimeout(r,1000)); idle++
  if(!existsSync(D+'/ask'))continue; idle=0; const list=readFileSync(D+'/ask','utf8').trim().split('\n').map(l=>l.split(' ')); rmSync(D+'/ask'); const out=[]
  for(const [size,m,script] of list){ const p=pages[size]??=await open({size,delay:0,dir:D}); try{ await p.page.goto(file+`?m=${m}`); await p.page.waitForTimeout(900)
      if(script){ const f=(await import(script+'?'+Date.now())).default; await f(p.page,n=>p.page.screenshot({path:`${D}/${n}.png`})) } else await p.page.screenshot({path:`${D}/${size}-${m}.png`})
      const w=await p.problems(); if(w.length)out.push(`${size} ${m} ${JSON.stringify(w.slice(0,5))}`)}catch(e){out.push(String(e).slice(0,400))} }
  writeFileSync(D+'/answer',out.join('\n')+'\ndone\n') }
for(const p of Object.values(pages))await p.close()
