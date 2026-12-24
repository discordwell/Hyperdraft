// first.mjs <port> <desk|phone> <game…>   how long until the wiki's first page stands, each game in a browser that has nothing yet; with a slow line (SLOW=1: 10 Mbit/s, 40 ms)
import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const [,, port, form, ...games] = process.argv, touch = form !== 'desk', b = await chromium.launch({ args: ['--disable-gpu'] });
for (const g of games) {
  const c = await b.newContext({ viewport: touch ? { width: 390, height: 844 } : { width: 1728, height: 934 }, hasTouch: touch, isMobile: touch }), p = await c.newPage();
  if (process.env.SLOW) { const s = await c.newCDPSession(p); await s.send('Network.enable'); await s.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: 1.25e6, uploadThroughput: 1.25e6 }); }
  let bytes = 0; p.on('response', async (r) => { bytes += Number(r.headers()['content-length'] ?? 0); });
  const t = Date.now(); await p.goto(`http://127.0.0.1:${port}/draft/${g}/wiki`, { waitUntil: 'commit' }); await p.waitForSelector('.wk-leaf h1'); const words = Date.now() - t;
  await p.waitForFunction(() => [...document.querySelectorAll('.wk-leaf img')].filter((i) => i.getBoundingClientRect().top < innerHeight).every((i) => i.complete && i.naturalWidth)); console.log(g, form, 'words', words, 'pictures', Date.now() - t, `${Math.round(bytes / 1024)} kB`);
  await c.close();
}
await b.close();
