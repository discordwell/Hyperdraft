// in a match on a phone: a tap on the wiki's button until it stands there; and a picture of the way back
import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const [port, ...games] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] });
for (const game of games) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 });
  const page = await context.newPage(), cdp = await context.newCDPSession(page);
  const all = await (await fetch(`http://127.0.0.1:${port}/api/table/games`)).json(); const g = all.games.find((x) => x.id === game);
  const made = await (await fetch(`http://127.0.0.1:${port}/api/table`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ game, ...g.first, level: 'regular' }) })).json();
  if (!made.id) { console.log(game, JSON.stringify(made).slice(0, 300)); continue; }
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 60, downloadThroughput: 10 * 125000, uploadThroughput: 125000 * 5 });
  await page.goto(`http://127.0.0.1:${port}/play/${made.id}`); await page.waitForSelector('[data-opens=wiki]', { timeout: 60000 }); await page.waitForTimeout(9000);
  for (const n of ['first', 'again']) {
    await page.evaluate(() => { window.__w = window.__0 = 0; window.__l ??= (new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__l.push([e.startTime, e.duration]))).observe({ type: 'longtask' }), []); addEventListener('pointerdown', () => (window.__0 = performance.now()), { capture: true, once: true });
      window.__m?.disconnect(); window.__m = new MutationObserver(() => { const el = document.querySelector('.t-wiki[data-page=wiki]'); if (el && el.innerText.trim().length > 40 && !window.__w) requestAnimationFrame(() => setTimeout(() => (window.__w ||= performance.now()))); }); window.__m.observe(document, { childList: true, subtree: true }); });
    await page.locator('[data-opens=wiki]').first().dispatchEvent('pointerdown'); await page.locator('[data-opens=wiki]').first().tap({ force: true });
    await page.waitForFunction(() => window.__w, null, { timeout: 30000 }).catch(() => {});
    console.log(game, n, await page.evaluate(() => [Math.round(window.__w - window.__0), window.__l.filter((l) => l[0] > window.__0 - 300).map((l) => `${Math.round(l[0] - window.__0)}+${Math.round(l[1])}`).join(' ')].join('  long: ')));
    await page.waitForTimeout(1200);
    if (n === 'first') { await page.locator('.wk-tab').nth(1).tap().catch((e) => console.log(String(e).slice(0, 200))); await page.waitForTimeout(900); await page.screenshot({ path: `/tmp/prof/over-${game}.png` }); }
    await page.goBack().catch(() => {}); await page.waitForTimeout(800); if (await page.locator('.t-wiki').count()) { await page.keyboard.press('Escape'); await page.waitForTimeout(300); await page.keyboard.press('Escape'); await page.waitForTimeout(800); }
  }
  await context.close();
}
await browser.close();
