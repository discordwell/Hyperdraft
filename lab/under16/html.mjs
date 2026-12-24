import { chromium } from '~/tools/node_modules/playwright/index.mjs';
import { readFileSync } from 'node:fs';
const [,, port, game, name] = process.argv, base=`http://127.0.0.1:${port}`, ids=JSON.parse(readFileSync(`~/lab/under16/ids-${port}.json`));
const b=await chromium.launch({args:['--disable-gpu','--mute-audio']}); const p=await (await b.newContext({viewport:{width:1728,height:934}})).newPage();
await p.goto(`${base}/draft/${game}`); await p.evaluate((g)=>{localStorage.setItem('hyperdraft:table:intro',JSON.stringify([g]));localStorage.setItem('hyperdraft:table:lesson',JSON.stringify({[g]:null}));},game);
await p.goto(`${base}/play/${ids[game]}`); await p.waitForSelector('.t-play',{timeout:60000}); await p.waitForTimeout(3000);
console.log(await p.evaluate((n)=>[...document.querySelectorAll('[data-thing]')].filter(e=>e.getAttribute('aria-label')===n).map(e=>e.outerHTML.replace(/ style="[^"]*"/g,'').replace(/<(path|circle|svg)[^>]*>/g,'').slice(0,1400)).join('\n\n'),name)); await b.close();
