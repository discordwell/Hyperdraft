// pages.mjs <port> <game> <desk|phone> <out>: shelf, door, table, by the screencast, animations at RATE of their speed
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
import { mkdirSync, writeFileSync, rmSync } from 'node:fs'
const [port, game, size, out] = process.argv.slice(2), dir = `/tmp/hand/pages/${out}`; mkdirSync(dir, { recursive: true })
const RATE = Number(process.env.RATE ?? 0.35)
const b = await chromium.launch({ args: ['--mute-audio'] }), phone = size === 'phone'
const c = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1728, height: 934 }, hasTouch: phone, isMobile: phone, deviceScaleFactor: 1 }), p = await c.newPage()
const wrong = []; p.on('pageerror', (e) => wrong.push(String(e).slice(0, 300)))
await p.addInitScript((g) => localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])), game)
await p.addInitScript(() => { const d = HTMLImageElement.prototype.decode; HTMLImageElement.prototype.decode = function () { const t = performance.now(), u = (this.currentSrc || this.src).split('/').pop().slice(-40), c = this.complete; return d.call(this).then((x) => { const m = performance.now() - t; if (m > 60) console.log('TURN', 0, Date.now(), 'decode', Math.round(m), c, this.isConnected, this.naturalWidth, u); return x }, (e) => { console.log('TURN', 0, Date.now(), 'decode FAILED', Math.round(performance.now() - t), u, this.isConnected); throw e }) } })
await p.addInitScript(() => { const was = document.startViewTransition?.bind(document); if (!was) return; const log = (...a) => console.log('TURN', Math.round(performance.now()), Date.now(), ...a); document.startViewTransition = (f) => { log('start'); const t = was(async () => { log('callback', location.pathname); try { await f() } finally { log('callback done', location.pathname) } }); t.ready.then(() => log('ready'), (e) => log('ready failed', String(e))); t.finished.then(() => log('finished')); const skip = t.skipTransition.bind(t); t.skipTransition = () => { log('skip'); skip() }; return t } })
p.on('console', (m) => { if (m.text().startsWith('TURN')) { const w = m.text().split(' '); said2.push(`${Number(w[2]) - t0} ${w.slice(3).join(' ')}`) } }); const said2 = []
const cdp = await c.newCDPSession(p); await cdp.send('Animation.enable'); await cdp.send('Animation.setPlaybackRate', { playbackRate: RATE })
await p.addInitScript(() => { try { window.__at = JSON.parse(sessionStorage.at ?? 'null') } catch {} ; addEventListener('pointerdown', (e) => { window.__at = [e.clientX, e.clientY]; sessionStorage.at = JSON.stringify(window.__at) }, true) })
let n = 0, t0 = Date.now(); const said = []; let what = 'start'
cdp.on('Page.screencastFrame', ({ data, sessionId, metadata }) => { void cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {}); writeFileSync(`${dir}/${String(n).padStart(3, '0')}.jpg`, Buffer.from(data, 'base64')); said.push(`${Math.round(metadata.timestamp * 1000 - t0)} ${what}`); n++ })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70, everyNthFrame: 1, maxWidth: phone ? 390 : 1152, maxHeight: phone ? 844 : 623 })
if (process.env.FROM !== 'door') { what = 'opens the shelf'; await p.goto(`http://127.0.0.1:${port}/draft`); await wait(2500); if (process.env.SHELF) { what = 'again'; await p.reload(); await wait(2000); await cdp.send('Page.stopScreencast'); writeFileSync(`${dir}/said.json`, JSON.stringify({ DT: 0, said, wrong })); console.log(out, n); process.exit() }
  what = 'presses the box'; await p.locator(`.shelf-picture[href="/draft/${game}"]`).click(); await wait(3000) }
else { what = 'opens the door'; await p.goto(`http://127.0.0.1:${port}/draft/${game}`); await wait(3500) }
what = 'presses Play'; const ready = p.locator('.t-door-ready > .t-button'); await p.locator('.t-start, .t-door .t-main').first().click(); await wait(4500); const box = p.locator('.t-play'); if (process.env.NUDGE) { const at = await p.evaluate(() => window.__at); what = 'moves the mouse'; if (at) { await p.mouse.move(at[0] - 14, at[1] - 6, { steps: 3 }); await wait(1300) } }
what = 'reloads'; if (process.env.BACK) { await p.reload(); await wait(3500); what = 'goes back'; await p.goBack(); await wait(1500); what = 'goes back to the shelf'; await p.goBack(); await wait(1500) }
await cdp.send('Page.stopScreencast'); writeFileSync(`${dir}/said.json`, JSON.stringify({ DT: 0, said, wrong })); console.log(said2.join('\n')); console.log(out, 'pictures', n, 'wrong', wrong.join(' | ')); await b.close()
