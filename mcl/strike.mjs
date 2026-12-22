// node strike.mjs <port> <times> <at once>   drags yourself onto their forest base (scene 9025) as play.mjs does, at several points of it, and says what came of it
import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const [port, times, wide] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const b = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] })
const one = async (i) => {
  const c = await b.newContext({ viewport: { width: 1728, height: 934 } }), p = await c.newPage(); p.on('pageerror', (e) => console.log('page error', String(e).slice(0, 200)))
  await p.goto(`${base}/draft/minecraft`)
  const id = await p.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['minecraft'])); localStorage.setItem('hyperdraft:table:pace', '"fast"'); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'minecraft', level: 'regular', seed: 9025, deck: 'raider', foe_deck: 'miner' })
  await p.goto(`${base}/play/${id}`); await p.waitForSelector('.mc[data-ready]', { timeout: 90000 }).catch(() => console.log(i, 'not ready')); await wait(1500)
  const page = () => p.evaluate(async (i) => { const q = await (await fetch(`/api/table/${i}?since=999999`)).json(); return { last: q.last, moves: q.moves.filter((m) => m.kind === 'hit').map((m) => [m.label, m.source, m.placement, m.why_not]) } }, id)
  const s = await page(); if (!i) console.log(JSON.stringify(s.moves))
  const [fx, fy, l, t, w, h] = await p.evaluate(() => { const e = [...document.querySelectorAll('.t-board [data-thing]')].find((x) => /^p[12]$/.test(x.dataset.thing) && x.getBoundingClientRect().left < 865), r = e.getBoundingClientRect(), q = document.querySelector('[data-place="base0"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, q.left, q.top, q.width, q.height] })
  const [u, v] = [[0.5, 0.5], [0.5, 0.5], [0.3, 0.5], [0.75, 0.6], [0.48, 0.3], [0.9, 0.5]][i % 6], x = l + w * u, y = t + h * v
  await p.mouse.move(fx, fy); await p.mouse.down(); for (let k = 1; k <= 8; k++) { await p.mouse.move(fx + (x - fx) * k / 8, fy + (y - fy) * k / 8); await wait(14) }
  await wait(380); const says = await p.evaluate(() => [...document.querySelectorAll('.t-note, .mc-says')].map((e) => e.innerText).join(' | ')), top = await p.evaluate(([x, y]) => document.elementsFromPoint(x, y).slice(0, 3).map((e) => e.dataset?.place ?? e.dataset?.thing ?? e.className).join(' < '), [x, y])
  await p.mouse.up(); let n = 0; for (; n < 60 && (await page()).last === s.last; n++) await wait(100)
  console.log(i, `${u},${v}`, n < 60 ? `struck after ${n / 10}s` : 'NOT STRUCK', '|', says, '|', top); if (n === 60 || !i) await p.screenshot({ path: `/tmp/mcl/strike-${i}.png` }); await c.close()
}
const q = [...Array(Number(times)).keys()]; await Promise.all([...Array(Number(wide))].map(async () => { while (q.length) await one(q.shift()) })); await b.close()
