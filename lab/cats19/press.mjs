import { createRequire } from 'module'
const { chromium } = createRequire('~/tools/')('playwright'), BASE = process.env.BASE ?? 'http://127.0.0.1:8797', [lat, mbit] = (process.argv[2] ?? '400,1').split(',').map(Number)
const b = await chromium.launch({ args: ['--mute-audio', '--disable-gpu'] }), c = await b.newContext({ viewport: { width: 1728, height: 934 } }), p = await c.newPage(), l = await c.newCDPSession(p)
await p.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', '["cats"]'))
if (!process.env.COLD) { await p.goto(BASE + '/draft/cats'); await p.waitForSelector('.t-start'); await p.waitForTimeout(3000) }
if (process.env.SHELF) { await p.goto(BASE + '/draft'); await p.waitForSelector('.shelf-box'); await p.waitForTimeout(3000) }
await l.send('Network.enable'); await l.send('Network.emulateNetworkConditions', { offline: false, latency: lat, downloadThroughput: mbit * 125000, uploadThroughput: mbit * 125000 })
await p.goto(BASE + '/draft'); await p.waitForSelector('.shelf-box'); await p.waitForTimeout(+(process.argv[3] ?? 4000))
const t = await p.evaluate(() => { window.__t = performance.now(); new MutationObserver(() => { if (document.querySelector('.t-door') && !window.__door) window.__door = performance.now() }).observe(document, { subtree: true, childList: true }); return window.__t })
await p.locator('a[href$="/draft/cats"], .shelf-box:has-text("Cats")').first().click(); await p.waitForSelector('.t-start', { timeout: 60000 }); await p.waitForTimeout(500)
console.log('door in the page after', await p.evaluate(() => Math.round(window.__door - window.__t)))
console.log((await p.evaluate((t) => performance.getEntriesByType('resource').filter((r) => r.responseEnd > t - 1500).map((r) => `${Math.round(r.startTime - t)} to ${Math.round(r.responseEnd - t)} ${Math.round(r.encodedBodySize / 1024)}k ${r.transferSize ? '' : 'cache '}${r.name.replace(/^https?:\/\/[^/]+/, '').slice(0, 70)}`), t)).join('\n')); await b.close()
