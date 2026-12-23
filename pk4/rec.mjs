// rec.mjs <port> <name> <deck> <foe> [seed] [level]: a whole match by the API, kept so that any stretch of it can be shown again and again (replay.mjs)
import fs from 'node:fs'
const [, , port, name, deck, foe, seed = '7', level = 'hard'] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const api = async (path, body) => (await fetch(base + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined)).json()
const RANK = { evolve: 0, bench: 0.5, pick: 0, part: 0, promote: 0, energy: 1, ability: 3, play: 4, stadium: 4, attack: 9, end: 10, stop: 8, retreat: 50 }
const { id } = await api('/api/table', { game: 'pokemon', level, seed: +seed, deck, foe_deck: foe })
const steps = [], pages = {}, previews = {}
const take = (p) => { for (const s of p.steps) if (s.n >= steps.length) steps.push(s); const { steps: _, ...rest } = p; pages[p.last] = rest; return p }
let p = take(await api(`/api/table/${id}?since=-1`))
for (let i = 0; i < 1500 && !p.over; i++) {
  if (p.turn !== 'you') { p = take(await api(`/api/table/${id}?since=${steps.length - 1}&wait=10`)); continue }
  const can = p.moves.filter((m) => !m.why_not), b = steps.at(-1).board, near = (x) => (x.kind === 'energy' && !x.targets.includes(b.you.active) ? 0.5 : 0)
  const m = can.sort((x, y) => (RANK[x.kind] ?? 5) + near(x) - (RANK[y.kind] ?? 5) - near(y))[0]
  if (!m) break
  previews[`${p.last} ${m.id}`] = await api(`/api/table/${id}/preview`, { move: m.id, at: p.last })
  p = take(await api(`/api/table/${id}/move`, { move: m.id, at: p.last }))
}
fs.writeFileSync(`/tmp/pk4/rec/${name}.json`, JSON.stringify({ id, deck, foe, seed, steps, pages, previews }))
console.log(name, steps.length, 'steps', JSON.stringify(p.over))
let t = 0
for (const s of steps) { const b = s.board; if (b.turn !== t) { t = b.turn; console.log(`-- turn ${t} ${b.whose_turn}`) } if (/evolve|attack|ability|play|stadium|pick|promote|retreat|energy/.test(s.kind)) console.log(s.n, s.by, s.kind, s.label, s.beats.map((x) => `${x.kind}${x.n ?? ''}`).join(',')) }
