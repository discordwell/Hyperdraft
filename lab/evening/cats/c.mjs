import { open, dump, text } from './lib.mjs'
const { page, shot, problems, close } = await open({ size:'desk', delay:60 });
await page.goto('http://127.0.0.1:8141/play/fe78b5e507ef4e52'); await page.waitForTimeout(3000);
for (let i=0;i<6;i++){ const b=page.locator('button.t-main:has-text("Next"), button.t-main:has-text("Done"), button.t-main:has-text("Play")').first(); if(!await b.count()) break; console.log(i, (await text(page)).split('\n').slice(-8).join(' / ')); await shot('teach'+i); await b.click(); await page.waitForTimeout(500);}
await shot('m1-2'); console.log(await text(page)); console.log(await dump(page)); console.log(await problems()); await close();
