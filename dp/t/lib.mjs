import { open } from '~/tools/browse.mjs'
export const wait = (ms) => new Promise((r) => setTimeout(r, ms))
/** Opens a page on a match that was played on by the machine for `turns` of my turns. want(moves, page) picks a move. */
export async function match({ size = 'desk', port = 8221, seed = 7, deck, foe, turns = 3, level = 'regular', delay = 60, intro = false, stopAt }) {
  const o = await open({ size, delay })
  const { page } = o
  await page.goto(`http://127.0.0.1:${port}/draft/depths`)
  const id = await page.evaluate(async ({ m, intro }) => {
    if (!intro) localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['depths']))
    return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id
  }, { m: { game: 'depths', level, seed, ...(deck ? { deck } : {}), ...(foe ? { foe_deck: foe } : {}) }, intro })
  const now = () => page.evaluate(async (i) => { const a = await (await fetch(`/api/table/${i}?since=999999`)).json(); const b = await (await fetch(`/api/table/${i}?since=${a.last - 1}`)).json(); b.board = b.steps.at(-1)?.board; return b }, id)
  const play = async (m) => { const s = await now(); return page.evaluate(async ([i, move, at]) => (await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at }) })).status, [id, m.id, s.last]) }
  let ended = 0
  for (let i = 0; i < 200 && ended < turns; i++) {
    let s = await now()
    for (let k = 0; k < 200 && s.turn !== 'you' && !s.over; k++) { await wait(80); s = await now() }
    if (s.over) break
    const can = s.moves.filter((m) => !m.why_not)
    if (stopAt?.(s, can, ended)) break
    const rank = (m) => ({ launch: 0, look: 1, play: 2, guard: 3, let: 8, end: 9 })[m.kind] ?? 20
    const m = can.sort((a, b) => rank(a) - rank(b) || ((i * 7 + a.id.length * 13) % 5) - ((i * 7 + b.id.length * 13) % 5))[0]
    if (m.kind === 'end') ended++
    await play(m)
  }
  let s = await now()
  for (let k = 0; k < 200 && s.turn !== 'you' && !s.over; k++) { await wait(80); s = await now() }
  await page.goto(`http://127.0.0.1:${port}/play/${id}`); await page.waitForSelector('.t-play'); await wait(3500)
  const box = async (thing) => page.evaluate((t) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === t); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height } }, thing)
  const drag = async (a, b, { up = true, ms = 500 } = {}) => { await page.mouse.move(a.x, a.y); await page.mouse.down(); for (let i = 1; i <= 14; i++) { await page.mouse.move(a.x + (b.x - a.x) * i / 14, a.y + (b.y - a.y) * i / 14); await wait(16) } await wait(ms); if (up) await page.mouse.up() }
  return { ...o, id, now, play, box, drag }
}
