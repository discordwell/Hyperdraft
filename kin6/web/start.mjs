// start.mjs <desk|phone> <tag> [ms]: the door loads, a deck is chosen, Play is pressed and the match begins, as pictures
import { open } from '~/tools/browse.mjs'
import fs from 'node:fs'
const [, , size, tag, ms = '4500'] = process.argv, base = `http://127.0.0.1:${process.env.PORT ?? 8397}`
const { page, problems, close } = await open({ size, delay: 60 }), wait = (n) => new Promise((r) => setTimeout(r, n))
await page.goto(`${base}/draft`, { waitUntil: 'commit' }); await wait(800)
await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['kindling'])); localStorage.setItem('hyperdraft:table:pace', '"normal"') })
const rc = await page.context().newCDPSession(page)
const roll = async (name, act, n) => { const out = []; rc.removeAllListeners('Page.screencastFrame'); rc.on('Page.screencastFrame', (f) => { out.push([f.metadata.timestamp * 1000, f.data]); rc.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}) })
  await rc.send('Page.startScreencast', { format: 'jpeg', quality: 80 }); const t0 = Date.now(); await act(); await wait(Math.max(0, n - (Date.now() - t0))); await rc.send('Page.stopScreencast')
  const dir = `./shots/${tag}-${name}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); for (const [t, d] of out) fs.writeFileSync(`${dir}/${String(Math.max(0, Math.round(t - t0))).padStart(5, '0')}.jpg`, Buffer.from(d, 'base64')) }
const p = size === 'phone' ? 'p' : ''
await roll(p + 'door', () => page.goto(`${base}/draft/kindling`, { waitUntil: 'commit' }), 2600)
await roll(p + 'deck', () => page.locator('.t-seat-deck').nth(2).click(), 1200)
await roll(p + 'start', () => page.locator('.t-start').click(), +ms)
console.log(await problems()); await close()
