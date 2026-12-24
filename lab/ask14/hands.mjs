// table.mjs <port> <out> games…   the table of each game two turns into a match on Regular, as it stands
import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const [,, port, out, ...games] = process.argv, b = await chromium.launch({ args: ['--disable-gpu'] });
for (const g of games) {
  const p = await (await b.newContext({ viewport: { width: 1728, height: 934 } })).newPage();
  await p.goto(`http://127.0.0.1:${port}/draft/${g}`); await p.waitForSelector('.t-ways .t-button', { timeout: 60000 });
  await p.click('.t-ways .t-button:has-text("Regular")'); await p.waitForURL('**/play/**', { timeout: 40000 }).catch(() => {}); await p.waitForTimeout(8000); for (let i=0;i<2;i++){ const k=p.locator('button:visible').filter({hasText:/^(Keep|Ready|Begin|Start|Done|Keep all|Go on|Keep these)/i}).first(); if(await k.count()){await k.click().catch(()=>{}); await p.waitForTimeout(6000);} }
  await p.screenshot({ path: `${out}/h-${g}.jpg`, type: 'jpeg', quality: 82 }); console.log(g, p.url()); await p.context().close();
}
await b.close();
