import { open } from '~/tools/browse.mjs'
const { page, shot, problems, close } = await open({ size:'desk', delay:60 });
await page.goto('http://127.0.0.1:8141/draft/cats'); await page.waitForTimeout(2500);
await page.click('button.t-button:has-text("Regular")'); await page.waitForTimeout(300);
await page.click('.t-start'); await page.waitForTimeout(2500); await shot('m1-0'); await page.waitForTimeout(3500); await shot('m1-1');
console.log(page.url()); console.log(await page.evaluate(()=>document.body.innerText.slice(0,4000)));
console.log(await page.evaluate(()=>[...document.querySelectorAll('button,a,[role=button],[class*=card]')].map(b=>{const r=b.getBoundingClientRect();return b.tagName+' '+String(b.className.baseVal??b.className)+' ['+[r.x,r.y,r.width,r.height].map(Math.round)+'] '+(b.getAttribute('aria-label')||'')+' | '+b.textContent.slice(0,70)}).join('\n')));
console.log(await problems()); await close();
