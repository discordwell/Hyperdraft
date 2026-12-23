// prep.mjs <port> <tables dir> <name: block|mine> <seed> : a Finance match brought by itself to a moment that waits for a person; its id is kept for blame.mjs
import { writeFileSync } from 'fs'
const [, , port, T, what, seed = '11', least = '2'] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const J = async (u, b) => (await fetch(u, b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : undefined)).json()
const id = (await J(`${base}/api/table`, { game: 'finance', level: 'regular', seed: Number(seed), deck: 'Quick Money', foe_deck: 'The Deep End' })).id
for (let i = 0; i < 900; i++) {
  const p = await J(`${base}/api/table/${id}?since=0`); if (p.over) { console.log('over'); break }
  const ms = (p.moves ?? []).filter((m) => !m.why_not); if (p.turn !== 'you' || !ms.length) { await wait(100); continue }
  const b = p.steps[p.steps.length - 1].board, kinds = ms.map((m) => m.kind)
  if (what === 'block' && b.phase === 'block' && b.you.floor.length >= +least && b.foe.floor.length >= +least) { console.log('there', id, b.turn, b.you.floor.length, b.foe.floor.length, kinds.join(' ').slice(0, 200)); break }
  if (what === 'mine' && b.phase === 'main' && b.turn >= 4 && b.you.floor.length >= +least && b.foe.floor.length >= +least && !kinds.includes('play')) { console.log('there', id, b.turn, b.you.floor.length, b.foe.floor.length); break }
  const rank = (m) => ({ keep: 1, play: 2, pick: 2, answer: 2, stand: 4, end: 6 }[m.kind] ?? (/concede|undo|swap|borrow|repay|send|back|block|unblock/.test(m.kind) ? 9 : 5))
  const m = [...ms].sort((x, y) => rank(x) - rank(y))[0]
  await J(`${base}/api/table/${id}/move`, { move: m.id, at: p.last })
}
await wait(600); writeFileSync(`${T}/kept-finance-7-4.txt`, id)
