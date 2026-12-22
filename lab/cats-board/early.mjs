import { open } from '~/tools/browse.mjs';
const { page, shot, close } = await open({ size: process.argv[2], delay: 40 });
await page.goto(`http://127.0.0.1:8201/draft/cats`, { waitUntil: 'commit' });
await page.waitForFunction(() => /Couch Empire/.test(document.body.innerText)); await shot('early-0'); await page.waitForTimeout(500); await shot('early-1');
console.log(await page.evaluate(() => performance.now())); await close();
