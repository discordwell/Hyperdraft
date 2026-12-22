import {open} from '~/tools/browse.mjs'; import {pathToFileURL} from 'node:url';
const {page,close}=await open({size:'phone',delay:0,dir:'.'}); await page.goto(pathToFileURL('index.html').href+'?m=1'); await page.waitForTimeout(200);
for (const s of ['.desk','.rail','.opponent','.market','.player','.hand','.player-info']) { console.log(s, await page.$eval(s,e=>{let r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,cs:getComputedStyle(e).gridRow}})); }
await close();
