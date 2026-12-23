// end.mjs, from scene.mjs:  <port> <size> <tag> <kinds: break,way,take,close,heat,run,open...> [name] [count] [pace]   plays through the API until such a move is there, makes it on the page and films it
import { open } from '~/tools/browse.mjs'
import { film, listenIn } from '~/tools/film.mjs'
const [, , port, size, tag, kinds, only = '', count = '1', pace = 'normal', first = '1'] = process.argv
const base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms)), touch = size === 'phone'
const { page, shot, problems, close } = await open({ size })
await listenIn(page)
if (process.env.REDUCE) await page.emulateMedia({ reducedMotion: 'reduce' })
await page.addInitScript(() => { const st = window.setTimeout; window.setTimeout = (f, t, ...a) => st(function run() { if (window.__hold) st(run, 60); else f(...a) }, t) })
await page.goto(`${base}/draft`)
const api = (path, body) => page.evaluate(async ([p, b]) => { const r = await fetch(p, b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : undefined); return r.json() }, [path, body])
await page.evaluate((p) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['scp'])); localStorage.setItem('hyperdraft:table:pace', JSON.stringify(p)) }, pace)

// kinds: the deck; only: the foe's; plays a match to its end, then the same one again up to its last move, and films that
let seed = +first
const make = () => api('/api/table', { game: 'scp', level: process.env.LEVEL || 'regular', seed, deck: kinds, foe_deck: only })
const play = async (id, script) => {
  const made = []
  const get = () => api(`/api/table/${id}?since=999999`)
  for (let n = 0; n < 400; n++) {
    let p = await get(); for (let i = 0; i < 300 && p.turn !== 'you' && !p.moves?.length && !p.over; i++) { await wait(100); p = await get() }
    if (p.over) return { made, over: p.over }
    if (script && n === script.length - 1) return { last: p.moves.find((m) => m.id === script[n]) ?? null, p }
    p = await api(`/api/table/${id}`); if (!p.moves) { await wait(400); n--; continue }; const moves = p.moves.filter((m) => !m.why_not), b = p.steps.at(-1).board
    let id2 = script?.[n] ?? (process.env.BAD ? (moves.find((m) => m.kind === 'end_turn') ?? moves[0]).id : undefined)
    if (!id2) {
      const rank = b.you.side === 'guards' ? { lock: 0, close: 0.5, play: 1.6, door: 0.7, lay: 0.9, heat: 2, gain: 3, draw: 3.2, leave: 4, use: 3, pick: 1, end_turn: 9 } : { break: 0, way: 0, take: 2, open: 1, pick: 1, drop: 1, play: 2, use: 3, run: 1.6, gain: 3.2, draw: 3.4, back: 8, end_turn: 9 }
      const crew = (m) => m.kind === 'play' && b.cards[m.source]?.kind === 'crew' ? -1 : 0
      id2 = [...moves].sort((x, y) => (rank[x.kind] ?? 5) + crew(x) + ((n * 7 + x.id.length * 3) % 5) / 10 - (rank[y.kind] ?? 5) - crew(y) - ((n * 7 + y.id.length * 3) % 5) / 10)[0].id
    }
    made.push(id2); const r = await api(`/api/table/${id}/move`, { move: id2, at: p.last }); if (r.detail) { console.log('refused', n, id2, JSON.stringify(r).slice(0, 200)); return { made } }
  }
  return { made }
}
let one = await play((await make()).id); while (process.env.WON && String(one.over?.won) !== process.env.WON && seed < +first + 12) { seed++; one = await play((await make()).id) }
console.log('seed', seed, 'first', one.made.length, JSON.stringify(one.over))
const id = (await make()).id, two = await play(id, one.made); console.log('second', two.last?.label, two.made?.length, JSON.stringify(two.over ?? null))
if (two.last) {
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.scp-light[data-lit]', { timeout: 25000 }).catch(() => {}); await page.mouse.click(4, 4); await wait(9000)
  const f = await film(page, `shots/${tag}-0`), r = await page.locator(`[data-move="${two.last.id}"]`).first().boundingBox({ timeout: 1500 }).catch(() => null), t = r ? null : await page.locator(`[data-thing="${two.last.source}"]`).first().boundingBox({ timeout: 1500 }).catch(() => null)
  f.mark(two.last.label)
  if (r) { const x = r.x + r.width / 2, y = r.y + r.height / 2; if (touch) { await page.touchscreen.tap(x, y); await wait(400); await page.touchscreen.tap(x, y) } else await page.mouse.click(x, y) } else if (t) { await page.mouse.move(t.x + 30, t.y + 40); await page.mouse.down(); for (let i = 1; i <= 12; i++) { await page.mouse.move(t.x + 30 + (860 - t.x) * i / 12, t.y + 40 + (330 - t.y) * i / 12); await wait(25) } await wait(200); await page.mouse.up() } else console.log('no button')
  if (tag.startsWith('st')) for (const [sel, name, times] of [['.scp-spread[data-burning]', 'a', [80, 200, 380, 560, 760]], ['.scp[data-won]', 'b', [300, 470, 560, 900, 1150, 1400]]]) {
    await page.waitForFunction((q) => document.querySelector(q) && (window.__hold = true), sel, { timeout: 40000, polling: 'raf' }).catch(() => console.log('not there', sel))
    await wait(name === 'b' ? 100 : 0)
    console.log(await page.evaluate((q) => { const e = document.querySelector(q), k = e.firstElementChild, out = [e.outerHTML.slice(0, 300)]; for (const x of [e, k, k?.firstElementChild]) { if (!x) continue; const c = getComputedStyle(x), r = x.getBoundingClientRect(); out.push([x.className, c.width, c.position, c.rotate, c.scale, c.animationName, c.getPropertyValue('--u'), Math.round(r.width)].join(' | ')) } return out.join('\n') }, sel).catch((e) => String(e)))
    for (const at of times) {
      await page.evaluate((t) => { for (const a of document.querySelector('.scp').getAnimations({ subtree: true })) { a.pause(); a.currentTime = t } }, at)
      await wait(120); await shot(`${tag}-0/${name}${String(at).padStart(4, '0')}`)
    }
    await page.evaluate(() => { window.__hold = false; for (const a of document.querySelector('.scp').getAnimations({ subtree: true })) a.play() })
  }
  await page.waitForSelector('.t-over', { timeout: 40000 }).catch(() => console.log('no end')); f.mark('the page of the end'); for (const n of [1, 2, 3, 4]) { await shot(`${tag}-0/0${n}00`); await wait(500) }; await wait(1500)
  console.log(JSON.stringify(await f.end()))
}
console.log([...new Set(await problems())].slice(0, 8).join('\n')); await close()
