// node once.mjs GAME SIZE FOLDER   Every game's big button when what it does would lose the match: the server's answer to the press is replaced by that warning.
import { sit, BASE, wait, ask } from '~/lab/shared-look/lib.mjs'
const [, , game, size, dir] = process.argv
const s = await sit(size, dir), { page, shot } = s
const id = await s.match(game)
let p = await ask(`/table/${id}?since=999999`)
for (let i = 0; i < 9 && !p.over; i++) {
  for (let k = 0; k < 12 && p.turn !== 'you' && !p.over; k++) p = await ask(`/table/${id}?since=${p.last}&wait=10`)
  const m = p.moves?.filter((o) => !o.why_not)
  if (p.over || !m?.length || m.some((o) => o.kind === 'end_turn')) break
  await ask(`/table/${id}/move`, { move: (m.find((o) => /^(keep)/.test(o.kind)) ?? m[0]).id, at: p.last })
  p = await ask(`/table/${id}?since=999999`)
}
let warned = 0
await page.route(/\/api\/table\/[^/]+\/move/, async (route) => {
  warned++
  await wait(250)
  const now = await ask(`/table/${id}?since=999999`)
  await route.fulfill({ contentType: 'application/json', body: JSON.stringify({ ...now, steps: [], loses: true }) })
})
await page.goto(`${BASE}/play/${id}`)
await page.waitForSelector('.t-play', { timeout: 40000 })
await wait(4500)
for (let i = 0; i < 40 && /^Next/.test((await s.mid('.t-controls .t-end'))?.text ?? 'Next'); i++) await wait(500)
const at = await s.mid('.t-controls .t-end') ?? await s.mid('.t-controls button[data-move]')
if (at) await s.tap(at)
await wait(900)
await shot(`${game}-${size}-loses-1-once`)
console.log(JSON.stringify({ game, size, pressed: at?.text, warned, ...(await page.evaluate(() => {
  const w = document.querySelector('.t-again-word[data-loses]'), r = w?.getBoundingClientRect()
  return { word: r ? [r.left, r.top, r.right, r.bottom].map(Math.round) : null, on: w?.closest('button')?.textContent, out: r ? r.left < 0 || r.right > innerWidth : null, note: document.querySelector('.t-note')?.textContent ?? null }
})), wrong: (await s.problems()).slice(0, 3) }))
await s.close()
