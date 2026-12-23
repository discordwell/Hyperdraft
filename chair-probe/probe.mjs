import { open } from '~/tools/browse.mjs'
import { listenIn } from '~/tools/film.mjs'
const game = process.argv[2] ?? 'kindling', port = process.argv[3] ?? 8477, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, close, problems } = await open({ size: 'desk', delay: 30 })
await listenIn(page)
await page.addInitScript(() => {
  window.__p = { long: [], events: [] }
  const t = () => Math.round(performance.now())
  new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__p.long.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ entryTypes: ['longtask'] })
  for (const k of ['pointerdown', 'click']) window.addEventListener(k, () => window.__p.events.push([t(), k]), true)
  const AC = window.AudioContext; window.AudioContext = class extends AC { constructor(o) { super(o); window.__p.events.push([t(), 'context']); this.addEventListener('statechange', () => window.__p.events.push([t(), this.state])) } }
  const OC = OfflineAudioContext; let c0 = 0; window.OfflineAudioContext = class extends OC { constructor(...a) { const q = performance.now(); super(...a); c0 = q } }; window.OfflineAudioContext.prototype.constructor = window.OfflineAudioContext; const r = OfflineAudioContext.prototype.startRendering; OfflineAudioContext.prototype.startRendering = function () { const a = t(), set = Math.round(performance.now() - c0), s = this.length / this.sampleRate; return r.call(this).then((b) => { window.__p.events.push([a, `drawn ${s.toFixed(2)}s set ${set} in ${t() - a}`]); return b }) }
})
const show = async (say) => { const [p, f] = await page.evaluate(() => [{ long: window.__p.long.splice(0), events: window.__p.events.splice(0) }, window.__film.log.splice(0).map((s) => [Math.round(s.ms - performance.timeOrigin), `HEARD ${s.name} ${s.gain}`])]); const drawn = p.events.filter((e) => String(e[1]).startsWith('drawn')); console.log(`== ${say}`); [...p.events.filter((e) => !String(e[1]).startsWith('drawn')), ...f].sort((a, b) => a[0] - b[0]).forEach((e) => console.log(e.join(' '))); if (drawn.length) console.log(`${drawn.length} drawn from ${drawn[0][0]} to ${drawn.at(-1)[0]}; set-up over 15 ms: ${drawn.filter((d) => +/set (\d+)/.exec(d[1])[1] > 15).map((d) => d.join(' ')).join('; ')}; rooms: ${drawn.filter((d) => +/drawn (\S+)s/.exec(d[1])[1] > 5).map((d) => d.join(' ')).join('; ')}`); console.log('long tasks', JSON.stringify(p.long)) }
await page.goto(`http://127.0.0.1:${port}/`); await wait(3000); await show('the shelf')
await page.locator(`a[href*="/draft/${game}"]:not([href*="guest"])`).first().click(); await wait(3500); await show('press on the shelf')
await page.locator('.t-start').click(); await wait(4000); await show('press start')
for (let i = 0; i < 3; i++) if (await page.locator('.t-intro .t-button').count()) { await page.locator('.t-intro .t-button').last().click(); await wait(1500) }
await wait(1500); await show('the match')
console.log(await problems()); await close()
