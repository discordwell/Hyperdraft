// node phone.mjs <port> <rate> <mbps> <latency> <game>...  : times (ms) from the address to the wiki standing there
import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const [port, rate, mbps, latency, ...games] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] });
for (const game of games) {
  const rows = [];
  for (let i = 0; i < 3; i++) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 });
    const page = await context.newPage(), cdp = await context.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: +rate });
    await cdp.send('Network.enable');
    if (+mbps) await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: +latency, downloadThroughput: +mbps * 125000, uploadThroughput: 125000 * 5 });
    await page.addInitScript(() => {
      window.__t = {};
      const see = () => { const el = document.querySelector('[data-page=wiki]'); if (el && el.innerText.trim().length > 40 && !window.__t.wiki) { window.__t.wiki = performance.now(); requestAnimationFrame(() => setTimeout(() => (window.__t.painted = performance.now()))); } };
      new MutationObserver(see).observe(document, { childList: true, subtree: true });
      window.__long = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__long.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ type: 'longtask', buffered: true });
    });
    const one = async () => {
      await page.waitForFunction(() => window.__t.painted, null, { timeout: 60000 });
      await page.waitForTimeout(1500);
      return page.evaluate(() => {
        const e = performance.getEntriesByType('resource'), w = e.find((r) => r.name.includes('entries.json'));
        return { painted: Math.round(window.__t.painted), file: w && [Math.round(w.startTime), Math.round(w.responseEnd), w.transferSize], fetched: Math.round(e.reduce((a, r) => a + r.transferSize, 0) / 1000), long: window.__long.map((l) => l.join('+')).join(' ') };
      });
    };
    await page.goto(`http://127.0.0.1:${port}/draft/${game}/wiki`); const first = await one();
    await page.reload(); const second = await one();
    rows.push([first, second]);
    if (i === 0) await page.screenshot({ path: `/tmp/prof/wiki-${game}.png` });
    await context.close();
  }
  for (const [k, name] of [[0, 'first'], [1, 'again']]) for (const r of rows) console.log(game, name, JSON.stringify(r[k]));
}
await browser.close();
