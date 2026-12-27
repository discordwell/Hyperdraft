import { createRequire } from 'module'
const { chromium } = createRequire('~/tools/')('playwright')
const [lat, mbit] = (process.argv[2] ?? '400,1').split(',').map(Number)
const b = await chromium.launch({ args: ['--mute-audio', '--disable-gpu'] }), c = await b.newContext({ viewport: { width: 1728, height: 934 } }), p = await c.newPage(), l = await c.newCDPSession(p)
await l.send('Network.enable'); await l.send('Network.emulateNetworkConditions', { offline: false, latency: lat, downloadThroughput: mbit * 125000, uploadThroughput: mbit * 125000 })
await p.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', '["cats"]'))
await p.goto((process.env.BASE ?? 'http://127.0.0.1:8797') + (process.env.AT ?? '/draft/cats'), { waitUntil: 'commit' }); await p.waitForSelector('.t-start', { timeout: 60000 }); await p.waitForTimeout(1500)
console.log((await p.evaluate(() => performance.getEntriesByType('resource').map((r) => `${Math.round(r.startTime)}-${Math.round(r.responseEnd)} ${Math.round(r.encodedBodySize / 1024)}k ${r.name.replace(/^https?:\/\/[^/]+/, '').slice(0, 90)}`))).join('\n')); await b.close()
