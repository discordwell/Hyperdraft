// the critic's match by the API, with the moves play.mjs chooses
import fs from 'node:fs'
const base = 'http://127.0.0.1:8751', wait = (ms) => new Promise((r) => setTimeout(r, ms))
const [, , name = 'crit', seed = '7', level = 'regular', deck, foe] = process.argv
const api = async (path, body) => (await fetch(base + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined)).json()
const { id } = await api('/api/table', { game: 'pokemon', level, seed: +seed, ...(deck && { deck }), ...(foe && { foe_deck: foe }) })
const steps = [], pages = {}, previews = {}
const take = (p) => { for (const s of p.steps) if (s.n >= steps.length) steps.push(s); const { steps: _, ...rest } = p; pages[p.last] = rest; return p }
let p = take(await api(`/api/table/${id}?since=-1`))
for (let n = 0, i = 0; i < 1500 && !p.over; i++) {
  if (p.turn !== 'you') { p = take(await api(`/api/table/${id}?since=${steps.length - 1}&wait=10`)); continue }
  const rank = (m) => (m.kind === 'attack' ? 0 : /^Do not choose/.test(m.label) ? 11 : /^toss|^stop|^hold|^swap|put_back|mulligan/.test(m.kind) ? 10 : /end|pass|done|keep/.test(m.kind) ? 9 : 2) + ((n * 7 + m.id.length * 3) % 5) / 5
  const m = p.moves.filter((m) => !m.why_not).sort((a, b) => rank(a) - rank(b))[0]; if (!m) break; n++
  previews[`${p.last} ${m.id}`] = await api(`/api/table/${id}/preview`, { move: m.id, at: p.last })
  p = take(await api(`/api/table/${id}/move`, { move: m.id, at: p.last }))
}
fs.writeFileSync(`/tmp/pk7/rec/${name}.json`, JSON.stringify({ id, deck, foe, seed, steps, pages, previews }))
console.log(name, steps.length, 'steps', JSON.stringify(p.over))
let t = 0
for (const s of steps) { const b = s.board; if (b.turn !== t) { t = b.turn; console.log(`-- turn ${t} ${b.whose_turn}`) } console.log(s.n, s.by, s.kind, s.label, s.beats.map((x) => `${x.kind}${x.n ?? ''}`).join(',')) }
