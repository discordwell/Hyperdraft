// how long the shown hand is there to be read, by the page itself, and one picture in the middle
import { open, wait, B, D } from './lib.mjs'
const [size = 'desk', seed = '46', pace = 'normal'] = process.argv.slice(2), p = await open(size, { pace })
await p.page.goto(`${B}/draft/pokemon`); await p.page.waitForSelector('.t-seat-deck', { timeout: 60000 }); await wait(800)
const { id } = await p.api('/api/table', { game: 'pokemon', level: 'regular', seed: Number(seed), deck: 'Chien-Pao', foe_deck: 'Festival' })
await p.page.goto(`${B}/play/${id}`)
const seen = await p.page.evaluate(() => new Promise((done) => { const out = {}, t0 = performance.now(); let quiet = 0; const look = () => { const t = performance.now(); let any = false; for (const e of document.querySelectorAll('.pk-shown[data-kind=mulligan]')) { const o = +getComputedStyle(e).opacity; if (o > .95) { any = true; const k = e.dataset.seat; (out[k] ??= { from: Math.round(t - t0) }).to = Math.round(t - t0) } } if (Object.keys(out).length && !any && !quiet) quiet = t; if (t - t0 < 9000) requestAnimationFrame(look); else done({ out, asked: !!document.querySelector('.pk-asked') }) }; look() }))
console.log(size, seed, pace, JSON.stringify(seen), p.wrong); await p.close()
