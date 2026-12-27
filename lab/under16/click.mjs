import { chromium } from '~/tools/node_modules/playwright/index.mjs';
import { readFileSync } from 'node:fs';
const [,, port, form, game, name] = process.argv, base=`http://127.0.0.1:${port}`, ids=JSON.parse(readFileSync(`~/lab/under16/ids-${port}.json`)), phone=form==='phone';
const b=await chromium.launch({args:['--disable-gpu','--mute-audio']}); const p=await (await b.newContext({viewport:phone?{width:390,height:844}:{width:1728,height:934},hasTouch:phone,isMobile:phone})).newPage();
await p.goto(`${base}/draft/${game}`); await p.evaluate((g)=>{localStorage.setItem('hyperdraft:table:intro',JSON.stringify([g]));localStorage.setItem('hyperdraft:table:lesson',JSON.stringify({[g]:null}));},game);
await p.goto(`${base}/play/${ids[game]}`); await p.waitForSelector('.t-play',{timeout:60000}); await p.waitForTimeout(3000);
const el=p.locator(`[data-thing][aria-label="${name}"]`).last(); const r=await el.boundingBox(); console.log(r);
if (phone) await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2); else await p.mouse.click(r.x+r.width/2,r.y+r.height/2);
await p.waitForTimeout(900); await p.screenshot({path:`~/lab/under16/a1/click-${game}-${form}.jpg`,type:'jpeg',quality:80}); await b.close();
