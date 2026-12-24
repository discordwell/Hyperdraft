// signs.mjs <port> <out>   every game's chapter "Words and signs", whole, in one picture
import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const [,, port, out, ...games] = process.argv, b = await chromium.launch({ args: ['--disable-gpu'] }), p = await b.newPage({ viewport: { width: 1300, height: 900 } });
for (const g of games.length ? games : ['hearthstone', 'kindling', 'minecraft', 'scp', 'cats', 'finance', 'clankers', 'depths', 'yugioh', 'pokemon', 'mtg', 'draft']) {
  await p.setViewportSize({ width: 1300, height: 900 });
  await p.goto(`http://127.0.0.1:${port}/draft/${g}/wiki#/words`); await p.waitForSelector('.wk-leaf', { timeout: 60000 }); await p.waitForTimeout(900);
  const h = await p.evaluate(() => Math.max(...[...document.querySelectorAll('.wk-leaf, .wk-leaf *')].map((e) => e.scrollHeight)));
  await p.setViewportSize({ width: 1300, height: Math.min(4000, h + 160) }); await p.waitForTimeout(700);
  await p.screenshot({ path: `${out}/${g}.jpg`, type: 'jpeg', quality: 85 }); console.log(g, h);
}
await b.close();
