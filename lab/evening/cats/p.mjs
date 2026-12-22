import { open } from './lib.mjs'
const { page, shot, problems, close } = await open({ size:'phone', delay:60 });
await page.goto('http://127.0.0.1:8141/draft/cats'); await page.waitForTimeout(2500); await shot('p-door');
await page.locator('.t-seat-deck:has-text("Shadow Cats")').first().tap(); await page.waitForTimeout(300);
await page.locator('.t-seat-deck:has-text("Couch Empire")').last().tap(); await page.waitForTimeout(300);
await page.locator('button.t-button:has-text("Hard")').tap(); await page.waitForTimeout(300); await shot('p-door2');
await page.locator('.t-start').tap(); await page.waitForTimeout(6000); await shot('p-0'); console.log(page.url());
const c=page.locator('.t-close'); if(await c.count()) await c.first().tap(); await page.waitForTimeout(3500); await shot('p-1');
console.log((await page.evaluate(()=>document.body.innerText)).replace(/\n+/g,' / ')); console.log(await problems()); await close();
