// how soon each voice is there on a page six times slower and never idle
import { open } from '~/tools/browse.mjs'
import { listenIn } from '~/tools/film.mjs'
const [game, port, by] = process.argv.slice(2), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, close, problems } = await open({ size: 'desk', delay: 0 })
await listenIn(page)
await page.addInitScript(() => { window.__d = []; const r = OfflineAudioContext.prototype.startRendering; OfflineAudioContext.prototype.startRendering = function () { const n = this.length / this.sampleRate; return r.call(this).then((b) => { window.__d.push([Math.round(performance.now()), n]); return b }) }; window.__press = 0; window.addEventListener('pointerdown', () => { window.__press ||= performance.now() }, true) })
const c = await page.context().newCDPSession(page); await c.send('Emulation.setCPUThrottlingRate', { rate: +by })
await page.goto(`http://127.0.0.1:${port}/`); await wait(4000)
await page.locator(`a[href*="/draft/${game}"]:not([href*="guest"])`).first().click(); await page.locator('.t-start').waitFor({ timeout: 60000 }); await wait(1500)
await page.locator('.t-start').click(); await wait(20000)
const got = await page.evaluate(() => ({ d: window.__d.map(([t, n]) => [Math.round(t - window.__press), n]), h: window.__film.log.map((s) => `${s.name}@${Math.round(s.ms - performance.timeOrigin - window.__press)}`) }))
for (const n of [1, 10, 25, 50, 75, 100, 125, 150, 200]) if (got.d[n - 1]) console.log(`${n} drawn after ${got.d[n - 1][0]} ms`)
console.log('all', got.d.length, 'last', got.d.at(-1)); console.log(got.h.join(' ')); await close()
