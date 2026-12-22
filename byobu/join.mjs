import { chromium } from '~/tools/node_modules/playwright/index.mjs'
import { readFileSync } from 'node:fs'
const d='$LEAD/looks/pokemon/opus/shots/';const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:850}})
await p.setContent('<body style="margin:0;display:flex;gap:13px;background:#555">'+[1,2,3,4].map(i=>`<img src="data:image/png;base64,${readFileSync(d+'phone-'+i+'.png').toString('base64')}">`).join(''));await p.waitForTimeout(300);await p.screenshot({path:'/tmp/byobu/phones.png'});await b.close()
