// win.mjs <port> <tables> : plays by itself until a match is won, and keeps a copy of it as it stood at the beginning of the turn that won it
import { writeFileSync, readFileSync, copyFileSync, existsSync } from 'fs'
const [, , port, T, from = '1', to = '40'] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const J = async (u, b) => (await fetch(u, b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : undefined)).json()
const copy = (id) => { const c = [...Array(16)].map(() => Math.floor(Math.random() * 16).toString(16)).join(''); writeFileSync(`${T}/${c}.json`, readFileSync(`${T}/${id}.json`, 'utf8').replaceAll(id, c)); if (existsSync(`${T}/${id}.steps`)) copyFileSync(`${T}/${id}.steps`, `${T}/${c}.steps`); return c }
const one = async (seed, deck, foe) => {
  const id = (await J(`${base}/api/table`, { game: 'finance', level: 'regular', seed, deck, foe_deck: foe })).id; let kept = null, day = '', sent = new Set(), borrowed = 0, used = new Set()
  for (let i = 0; i < 700; i++) {
    const p = await J(`${base}/api/table/${id}?since=0`); if (p.over) return { won: p.over.won, kept, seed, deck, foe, turn: p.steps.at(-1).board.turn }
    const ms = (p.moves ?? []).filter((m) => !m.why_not); if (p.turn !== 'you' || !ms.length) { await wait(60); continue }
    if (!p.steps.length) { await wait(60); continue }
    const b = p.steps.at(-1).board, rate = b.tape?.[0]?.rate ?? 1
    if (b.phase === 'main' && b.turn !== day) { day = b.turn; sent = new Set(); used = new Set(); borrowed = 0; await wait(150); if (b.foe.capital < 22) kept = copy(id) }
    const rank = (m) => m.kind === 'keep' ? 0 : /^(back|unblock|repay|swap|undo|concede)$/.test(m.kind) ? 99 : m.kind === 'play' ? 1 - (/their/.test(m.label) ? .5 : 0) : m.kind === 'borrow' ? (borrowed > 2 || rate > 1 ? 98 : 2) : m.kind === 'use' ? (used.has(m.source) ? 97 : 3) : m.kind === 'send' ? (sent.has(m.source) ? 96 : 4) : m.kind === 'fight' ? 5 : m.kind === 'block' ? (b.you.capital < 12 && !sent.has(m.source) ? 1 : 95) : 9
    const m = [...ms].sort((x, y) => rank(x) - rank(y))[0]; if (/send|block/.test(m.kind)) sent.add(m.source); if (m.kind === 'use') used.add(m.source); if (m.kind === 'borrow') borrowed++
    await J(`${base}/api/table/${id}/move`, { move: m.id, at: p.last })
  }
}
const D = ['Bull Run', 'Quick Money', 'Vulture Fund', 'Bear Raid', 'Old Money', 'The Deep End']; let k = 0
await Promise.all([0, 1, 2].map(async (w) => { for (let s = +from + w; s < +to; s += 3) { const r = await one(s, D[s % 3], D[3 + (s % 3)]); console.log(JSON.stringify(r)); if (r?.won && r.kept) process.exit() } }))
