import { open } from '~/tools/browse.mjs';
const { page, shot, problems, close } = await open({ size: 'phone' });
await page.goto('http://127.0.0.1:8141/draft/kindling'); await page.waitForTimeout(3000); await shot('ph-door');
await page.locator('.t-seat-deck').filter({hasText:"The Fen King"}).first().tap(); await page.waitForTimeout(500);
await page.locator('.t-seat-deck').filter({hasText:"The Red Tent"}).last().tap(); await page.waitForTimeout(500);
await page.getByText('Hard',{exact:true}).tap(); await page.waitForTimeout(500); await shot('ph-door2');
await page.locator('.t-start').tap(); await page.waitForTimeout(5000); console.log(page.url()); await shot('ph-start');
console.log(await problems()); await close();
