// first.mjs [WxH[p]] [latency,mbit] [slow]: the door from nothing on a slow line: a picture every 200 ms, and when the room and the cats were there
import { createRequire } from 'module'
const { chromium } = createRequire('~/tools/')('playwright')
const m = /^(\d+)x(\d+)(p?)$/.exec(process.argv[2] ?? '1728x934'), [lat, mbit] = (process.argv[3] ?? '400,1').split(',').map(Number)
const b = await chromium.launch({ args: ['--mute-audio', '--disable-gpu'] }), c = await b.newContext({ viewport: { width: +m[1], height: +m[2] }, hasTouch: !!m[3], isMobile: !!m[3] }), p = await c.newPage(), l = await c.newCDPSession(p)
await l.send('Network.enable'); await l.send('Network.emulateNetworkConditions', { offline: false, latency: lat, downloadThroughput: mbit * 125000, uploadThroughput: mbit * 125000 })
if (process.argv[4]) await l.send('Emulation.setCPUThrottlingRate', { rate: +process.argv[4] })
await l.send('Page.enable'); let t0 = 0, n = 0; const seen = []
l.on('Page.screencastFrame', async (f) => { l.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); if (!t0) return; const t = Math.round(f.metadata.timestamp * 1000 - t0); const { writeFile } = await import('fs/promises'); const name = `shots/first-${process.argv[2] ?? 'desk'}/${String(t).padStart(6, '0')}.jpg`; seen.push(t); await writeFile(name, Buffer.from(f.data, 'base64')) })
const { rm, mkdir } = await import('fs/promises'); const dir = `~/lab/cats19/shots/first-${process.argv[2] ?? 'desk'}`; await rm(dir, { recursive: true, force: true }); await mkdir(dir, { recursive: true })
await p.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', '["cats"]'))
await l.send('Page.startScreencast', { format: 'jpeg', quality: 60, maxWidth: 576, maxHeight: 576 })
t0 = Date.now(); await p.goto((process.env.BASE ?? 'http://127.0.0.1:8797') + (process.env.AT ?? '/draft/cats'), { waitUntil: 'commit' })
await p.waitForSelector('.t-start', { timeout: 60000 }); console.log('buttons', Date.now() - t0); await p.waitForTimeout(+(process.env.STAY ?? 4000))
console.log(seen.length, 'pictures', seen.slice(0, 40).join(' ')); await b.close()
