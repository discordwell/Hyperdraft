import { open } from '~/tools/browse.mjs';
const { page, shot, close } = await open({ size: 'desk', delay: 60 });
const gap = Number(process.argv[2]);
await page.goto('http://127.0.0.1:8141/draft/finance'); await page.waitForTimeout(2000);
await page.locator('button.t-seat-deck', {hasText: 'Vulture Fund'}).nth(0).click();
await page.locator('button.t-start').click(); await page.waitForTimeout(3500);
const x = page.locator('button.t-close'); if (await x.count()) await x.first().click(); await page.waitForTimeout(600);
await page.mouse.click(864,844); await page.waitForTimeout(3500);
const day = () => page.evaluate(()=>document.body.innerText.match(/Day \d+/)?.[0]);
for (let t=0;t<5;t++) {
  const lit = await page.evaluate(()=>{const cash=Number(document.querySelector('.fi-cash')?.innerText.match(/\d+/)?.[0]); return [...document.querySelectorAll('.t-hand-card')].map(b=>{const r=b.getBoundingClientRect(); return {n:b.getAttribute('aria-label')||b.textContent, x:r.x+r.width/2,y:r.y+r.height*0.45}}).filter(c=>/Cockroach|Lemmings|Vulture|Night Owl|Hyena|Magpie|Estate/.test(c.n))});
  const before = await page.locator('.fi-trader,.fi-kept').count(); let played=null;
  for (const c of lit) { await page.mouse.move(c.x,c.y); await page.mouse.down(); await page.mouse.move(900,650,{steps:5}); await page.mouse.move(1000,600,{steps:4}); await page.waitForTimeout(150); await page.mouse.up(); await page.waitForTimeout(gap);
    const lab = await page.evaluate(()=>document.querySelector('.t-end')?.innerText); if (/Put back/.test(lab)) { await page.keyboard.press('Escape'); await page.waitForTimeout(300); continue; }
    const d0 = await day(); await page.mouse.click(1633,870); await page.waitForTimeout(250); const l2 = await page.evaluate(()=>document.querySelector('.t-end')?.innerText); await page.waitForTimeout(1500); await shot('end-'+gap+'-'+t);
    played=c.n; console.log(gap,'played',c.n,'button read',JSON.stringify(lab),'->',JSON.stringify(l2),d0,'->',await day(),'top:',await page.evaluate(()=>document.querySelector('.t-strip')?.innerText.replace(/\n/g,' | '))); break; }
  await page.waitForTimeout(6000);
  const l = await page.evaluate(()=>document.querySelector('.t-end')?.innerText); console.log('  later:', await day(), JSON.stringify(l));
  await page.mouse.click(1633,890); await page.waitForTimeout(7000);
}
console.log(page.url()); await close();
