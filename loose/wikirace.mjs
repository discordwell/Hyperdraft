import { chromium } from 'PLAYWRIGHT';
const [port, game, ...waits] = process.argv.slice(2), B = `http://127.0.0.1:${port}`; const b = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] });
const one = async (ms) => { const c = await b.newContext({ viewport: { width: 1728, height: 934 } }), p = await c.newPage(); const open = new Map(), bad = [];
  const line = await c.newCDPSession(p); await line.send('Network.enable'); await line.send('Network.emulateNetworkConditions', { offline: false, latency: 60, downloadThroughput: -1, uploadThroughput: -1 });
  p.on('pageerror', (e) => bad.push(String(e).slice(0, 200))); p.on('console', (m) => m.type() === 'error' && bad.push(m.text().slice(0, 200)));
  p.on('request', (r) => open.set(r, Date.now())); p.on('requestfinished', (r) => open.delete(r)); p.on('requestfailed', (r) => open.delete(r));
  await p.goto(`${B}/draft/${game}`); await p.waitForSelector('.t-start, .t-door-ready', { timeout: 60000 }); await p.waitForTimeout(700); await p.reload(); await p.waitForSelector('.t-start, .t-door-ready', { timeout: 60000 }); await p.waitForTimeout(+ms);
  const t = Date.now(); await p.goto(`${B}/draft/${game}/wiki`); const loaded = Date.now() - t; let n = 0; while (Date.now() - t < 30000 && n < 300) { await p.waitForTimeout(100); n = await p.evaluate(() => document.body.innerText.length); }
  console.log(game, 'left after', ms, 'loaded', loaded, 'letters', n, 'after', Date.now() - t, 'ms', bad.join(' | ').slice(0, 300), n < 300 || Date.now() - t > 3000 ? 'STILL OPEN: ' + [...open].map(([r, at]) => `${Date.now() - at}ms ${r.url().slice(21)}`).slice(0, 12).join(' ') : ''); await c.close(); };
for (let i = 0; i < waits.length; i += 2) await Promise.all(waits.slice(i, i + 2).map(one)); await b.close();
