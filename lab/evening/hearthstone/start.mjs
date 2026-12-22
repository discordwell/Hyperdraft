import { open } from '~/tools/browse.mjs'
const [size,mine,level,foe]=process.argv.slice(2);
const { page, shot, problems, close } = await open({ size })
await page.goto('http://127.0.0.1:8141/draft/hearthstone'); await page.waitForTimeout(3000);
if(mine) await page.locator('.t-seat-deck',{hasText:mine}).first().click();
if(foe) await page.locator('.t-seat-deck',{hasText:foe}).last().click();
await page.locator('button.t-button',{hasText:level}).first().click(); await page.waitForTimeout(500); await shot('door-chosen-'+size);
await page.locator('.t-start').click(); 
for(let i=0;i<4;i++){await page.waitForTimeout(1500); await shot('start-'+size+'-'+i);}
console.log(page.url());
console.log(await page.evaluate(()=>document.body.innerText.slice(0,3000)));
console.log(await page.evaluate(()=>[...document.querySelectorAll('button,a,[role=button]')].map(b=>{const r=b.getBoundingClientRect();return [b.className,(b.getAttribute('aria-label')||b.textContent).trim().slice(0,60),Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)].join('|')}).join('\n')));
console.log(await problems()); await close();
