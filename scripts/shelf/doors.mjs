// The door of every card game as somebody finds it who has finished six matches there: is everything one presses whole on the page,
// and does the page stand without scrolling. (24 December 2026: from the second match on Yu-Gi-Oh!'s record pushed Regular, Hard and
// Tutorial off a page of 934 px.) No page test can see this: their pages have no layout.
//
//   SERVER=http://127.0.0.1:8131 node scripts/shelf/doors.mjs [width x height,...] [id,...] [folder for pictures]
//
// SERVER is a server of this repository with the client built. Needs `playwright` where node finds it, as shoot.mjs does. Exit 1: a door is cut.
import { createRequire } from 'node:module';
import { join } from 'node:path';

const { chromium } = createRequire(join(process.cwd(), 'x.js'))('playwright');
const [sizes = '1728x934,390x844', only, folder] = process.argv.slice(2);
const SERVER = process.env.SERVER ?? 'http://127.0.0.1:8131';
const games = only ? only.split(',') : ['cats', 'hearthstone', 'pokemon', 'mtg', 'yugioh', 'depths', 'scp', 'clankers', 'finance', 'minecraft', 'kindling', 'draft'];
const last = [1, 1, 0, 1, 1, 1].map((won, i) => ({ id: `m${i}`, at: 1.76e12 + i, won, lost: 1 - won }));
const record = Object.fromEntries(games.map((g) => [g, { matches: { hard: { played: 6, won: 5, lost: 1, streak: 3, best: 3, last } } }]));

const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] });
let cut = 0;
await Promise.all(sizes.split(',').map(async (size) => {
  const [width, height] = size.split('x').map(Number), touch = width < 900;
  const page = await (await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch })).newPage();
  await page.addInitScript((kept) => { for (const key in kept) localStorage.setItem(key, kept[key]); }, {
    'hyperdraft:table:intro': JSON.stringify(games), 'hyperdraft:table:record': JSON.stringify(record),
  });
  for (const game of games) {
    await page.goto(`${SERVER}/draft/${game}`);
    await page.waitForSelector('.t-ways', { timeout: 40000 });
    await page.waitForTimeout(3000);
    if (folder) await page.screenshot({ path: `${folder}/${game}-${size}.jpg`, type: 'jpeg', quality: 80 });
    const { off, scrolls } = await page.evaluate(() => {
      const table = document.querySelector('.t-table') ?? document.documentElement;
      const below = [...document.querySelectorAll('.t-door-foot button, .t-door-ready button')].filter((b) => b.getBoundingClientRect().bottom > innerHeight + 1);
      return { off: below.map((b) => b.textContent.trim()), scrolls: table.scrollHeight - table.clientHeight };
    });
    if (off.length) cut += 1;
    console.log(`${size} ${game}: ${off.length ? `cut by the lower edge: ${off.join(', ')}` : 'whole'}${scrolls > 1 ? `, scrolls ${scrolls} px` : ''}`);
  }
}));
await browser.close();
process.exit(cut ? 1 : 0);
