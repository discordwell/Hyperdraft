// from the game's door: a tap on "Wiki" until the wiki stands and nothing covers it
import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const [port, ...games] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] });
for (const game of games) for (let i = 0; i < 3; i++) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 });
  const page = await context.newPage(), cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 60, downloadThroughput: 10 * 125000, uploadThroughput: 125000 * 5 });
  await page.goto(`http://127.0.0.1:${port}/draft/${game}`); await page.waitForSelector('a[href$="/wiki"]', { timeout: 60000 }); await page.waitForTimeout(3500);
  await page.evaluate(() => { window.__l = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__l.push([e.startTime, e.duration]))).observe({ type: 'longtask' });
    addEventListener('pointerdown', () => (window.__0 = performance.now()), { capture: true, once: true });
    const old = document.startViewTransition?.bind(document); if (old) document.startViewTransition = (f) => { const t = old(f); t.ready.then(() => (window.__r = performance.now())); t.finished.then(() => (window.__f = performance.now())); return t; };
    new MutationObserver(() => { const el = document.querySelector('[data-page=wiki]'); if (el && el.innerText.trim().length > 40 && !window.__w) window.__w = performance.now(); }).observe(document, { childList: true, subtree: true }); });
  await page.locator('a[href$="/wiki"]').first().tap();
  await page.waitForFunction(() => window.__w, null, { timeout: 60000 }); await page.waitForTimeout(3500);
  console.log(game, JSON.stringify(await page.evaluate(() => { const z = window.__0, r = (n) => n && Math.round(n - z); const w = performance.getEntriesByType('resource').filter((x) => x.name.includes('entries.json')).pop(); return { there: r(window.__w), fades: r(window.__r), done: r(window.__f), file: [r(w.startTime), r(w.responseEnd)], long: window.__l.filter((l) => l[0] > z - 5).map((l) => `${r(l[0])}+${Math.round(l[1])}`).join(' ') }; })));
  await context.close();
}
await browser.close();
