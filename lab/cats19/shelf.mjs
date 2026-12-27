// shelf.mjs [WxH[p]] [lat,mbit] [ms on the shelf]: cold cache, the shelf, then the press on Cats: when each picture came
import { createRequire } from 'module'; import { writeFile, rm, mkdir } from 'fs/promises'
const { chromium } = createRequire('~/tools/')('playwright')
const size = process.argv[2] ?? '1728x934', m = /^(\d+)x(\d+)(p?)$/.exec(size), [lat, mbit] = (process.argv[3] ?? '400,1').split(',').map(Number)
const b = await chromium.launch({ args: ['--mute-audio', '--disable-gpu'] }), c = await b.newContext({ viewport: { width: +m[1], height: +m[2] }, hasTouch: !!m[3], isMobile: !!m[3] }), p = await c.newPage(), l = await c.newCDPSession(p)
await p.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', '["cats"]'))
if (process.env.WARM) { await p.goto((process.env.BASE ?? 'http://127.0.0.1:8797') + '/draft/cats'); await p.waitForSelector('.t-start'); await p.waitForTimeout(3000) }
await l.send('Network.enable'); await l.send('Network.emulateNetworkConditions', { offline: false, latency: lat, downloadThroughput: mbit * 125000, uploadThroughput: mbit * 125000 })
await p.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', '["cats"]'))
const dir = `~/lab/cats19/shots/${process.env.WARM ? 'warm' : 'shelf'}-${size}`; await rm(dir, { recursive: true, force: true }); await mkdir(dir, { recursive: true })
await p.goto((process.env.BASE ?? 'http://127.0.0.1:8797') + '/draft'); await p.waitForSelector('.shelf-box'); await p.waitForTimeout(+(process.argv[4] ?? 4000))
let t0 = 0; const seen = []
l.on('Page.screencastFrame', async (f) => { l.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); if (!t0) return; const t = Math.round(f.metadata.timestamp * 1000 - t0); if (t < 0) return; seen.push(t); await writeFile(`${dir}/${String(t).padStart(6, '0')}.jpg`, Buffer.from(f.data, 'base64')) })
await l.send('Page.enable'); await l.send('Page.startScreencast', { format: 'jpeg', quality: 60, maxWidth: 576, maxHeight: 576 })
const box = p.locator('a[href$="/draft/cats"], .shelf-box:has-text("Cats")').first(); await box.scrollIntoViewIfNeeded(); t0 = Date.now(); await (m[3] ? box.tap() : box.click())
await p.waitForSelector('.cats-lives .cats-cat', { timeout: 15000, state: 'attached' }).catch(() => console.log('no cats')); console.log('first cat in the page', Date.now() - t0); await p.waitForTimeout(3000)
console.log(seen.length, 'pictures', seen.slice(0, 60).join(' ')); await b.close()
