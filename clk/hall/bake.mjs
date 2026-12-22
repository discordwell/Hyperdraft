import { chromium } from '~/tools/node_modules/playwright/index.mjs'
import { writeFileSync, mkdirSync } from 'node:fs'
mkdirSync('/tmp/clk/hall/out',{recursive:true})
const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log(String(e)));await p.goto('file:///tmp/clk/hall/page.html')
for(const phone of [false,true])for(const s of ['forge','mirth','ethos','bulwark']){const r=await p.evaluate(([a,s])=>bake(a,s,s),[phone,s]);const n=phone?'phone':'desk';console.log(n,s,Math.round(r.ms),r.bn,r.H)
 for(const side of ['left','right'])writeFileSync(`/tmp/clk/hall/out/${n}-${s}-${side}.webp`,Buffer.from(r[side].split(',')[1],'base64'));if(s=='forge')writeFileSync(`/tmp/clk/hall/out/${n}-bench.webp`,Buffer.from(r.bench.split(',')[1],'base64'))}
await b.close()
