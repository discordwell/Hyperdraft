// node find.mjs <name,name|all>: finds the situations through the API and keeps the match ids in ids.json
import { readFileSync, writeFileSync } from 'node:fs'
const base = 'http://127.0.0.1:9681', D = '~/lab/ygo8/ids.json'; let ids = {}; try { ids = JSON.parse(readFileSync(D)) } catch {}
const post = async (p, b) => (await fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
const until = async (id, p) => { while (p.turn !== 'you' && !p.over) p = await (await fetch(`${base}/api/table/${id}?since=${p.last - 1}&wait=5`)).json(); return p }
const ORDER = { summon: 0, call: 0, set: 1, play: 2, use: 2, answer: 4, attack: 3, pick: 1, guess: 8, turn: 7, flip: 6, pass: 3.5, end: 6.5 }
const ans = (own) => new Set(own.filter((m) => m.kind === 'answer').map((m) => m.source)).size
const S = {
  steal: { want: (b) => b.asks?.asked === 'you' && b.asks.what === 'steal' },
  q1: { deck: 'warrior', foe: 'dragon', want: (b, own) => b.moment?.asked === 'you' && b.moment.kind === 'attack' && ans(own) === 1 },
  q2: { deck: 'warrior', foe: 'dragon', want: (b, own) => b.moment?.asked === 'you' && ans(own) === 2 },
  q3: { deck: 'burn', foe: 'dragon', want: (b, own) => b.moment?.asked === 'you' && ans(own) === 3 },
  q4: { deck: 'burn', foe: 'goat', want: (b, own) => b.moment?.asked === 'you' && ans(own) >= 4, rank: { set: 0, pass: 1, summon: 2, answer: 6, end: 3, attack: 5 } },
  qt: { deck: 'warrior', foe: 'goat', want: (b, own) => b.moment?.asked === 'you' && own.some((m) => m.kind === 'answer' && m.targets.length) },
  mine: { deck: 'warrior', foe: 'goat', want: (b, own) => b.active === 'you' && b.turn >= 3 && b.you.monsters.filter(Boolean).length >= 2 && b.you.backs.some((x) => x && !b.cards[x].up) && own.some((m) => m.kind === 'end') && b.you.can_lose < b.you.life },
  setfirst: { deck: 'warrior', foe: 'goat', want: (b, own) => b.active === 'you' && !b.you.backs.some(Boolean) && b.you.monsters.some(Boolean) && own.some((m) => m.kind === 'set' && b.cards[m.source].kind === 'trap') },
  danger: { deck: 'warrior', foe: 'dragon', want: (b, own) => b.active === 'you' && b.you.can_lose >= b.you.life && own.some((m) => m.kind === 'end') && b.you.monsters.filter(Boolean).length >= 1 },
  pay: { deck: 'burn', foe: 'goat', want: (b) => b.asks?.asked === 'you' && /^pay/.test(b.asks.what) },
  back: { deck: 'goat', foe: 'warrior', want: (b) => b.asks?.asked === 'you' && b.asks.what === 'take back' },
  destroy: { deck: 'monarch', foe: 'goat', want: (b) => b.asks?.asked === 'you' && b.asks.what === 'destroy' },
  hero: { deck: 'warrior', foe: 'goat', want: (b) => b.asks?.asked === 'you' && b.asks.what === 'hero' },
  many: { deck: 'warrior', foe: 'goat', want: (b, own) => b.asks?.asked === 'you' && own.filter((m) => m.kind === 'pick').length >= 9 && !b.you.hand.includes(own[0].targets[0]) },
  full: { deck: 'goat', foe: 'dragon', want: (b, own) => b.moment?.asked === 'you' && b.foe.monsters.filter(Boolean).length >= 4 },
}
const want = process.argv[2] === 'all' ? Object.keys(S) : process.argv[2].split(',')
for (const n of want) { const { deck = 'warrior', foe = 'goat', want: w, rank = ORDER } = S[n]; let found = null
  for (let s = 1; s < 60 && !found; s++) { let p = await post('/api/table', { game: 'yugioh', level: 'regular', seed: s, deck, foe_deck: foe }); const id = p.id
    for (let k = 0; k < 170; k++) { p = await until(id, p); if (p.over) break; p = await (await fetch(`${base}/api/table/${id}?since=${p.last - 1}`)).json(); const b = p.steps.at(-1)?.board, own = p.moves.filter((m) => !m.why_not)
      if (w(b, own)) { found = id; ids[n] = id; console.log(n, id, 'seed', s, 'move', k, JSON.stringify(b.asks ?? b.moment ?? '').slice(0, 160), own.length); break }
      const m = [...own].sort((x, y) => (rank[x.kind] ?? 5) - (rank[y.kind] ?? 5) || (s * 7 + k) % 3 - 1)[0]; p = await post(`/api/table/${id}/move`, { move: m.id, at: p.last }) } }
  if (!found) console.log(n, 'NOT FOUND'); writeFileSync(D, JSON.stringify(ids, null, 1)) }
