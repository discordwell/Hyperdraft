// fit.mjs <desk|phone> <game…>   which cards of a wiki have more words than room (PORT, default 9791)
import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const [,, form, ...games] = process.argv, port = process.env.PORT ?? 9791, touch = form !== 'desk';
const b = await chromium.launch({ args: ['--disable-gpu'] }), p = await b.newPage({ viewport: touch ? { width: 390, height: 844 } : { width: 1728, height: 934 }, hasTouch: touch, isMobile: touch });
for (const game of games) {
  await p.goto('about:blank'); await p.goto(`http://127.0.0.1:${port}/draft/${game}/wiki#/cards`); await p.waitForSelector('.gw-card', { timeout: 60000 });
  console.log(game, form, JSON.stringify(await p.evaluate(async () => {
    const l = document.querySelector('.wk-leaf'), bad = new Map(), n = new Set(); let w = 0, small = 99;
    for (let y = 0; y < l.scrollHeight; y += 600) { l.scrollTop = y; await new Promise((r) => setTimeout(r, 50));
      for (const c of l.querySelectorAll('.gw-card')) { const name = c.querySelector('h5').textContent, h = c.clientHeight, plate = c.querySelector('.gw-plate').offsetHeight, cost = c.querySelector('.gw-cost'); w = c.clientWidth; n.add(name); small = Math.min(small, parseFloat(getComputedStyle(c).fontSize));
        if (plate > h * .85 + 1) bad.set(name, Math.round(plate / h * 100)); else if (cost && cost.getBoundingClientRect().right > c.getBoundingClientRect().right + 1) bad.set(name, 'cost'); } }
    return { cards: n.size, w, small, over: bad.size, bad: [...bad].slice(0, 9), wide: l.scrollWidth - l.clientWidth };
  })));
}
await b.close();
