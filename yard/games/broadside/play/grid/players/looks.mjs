// The players of a fight in which ships go out and stay. Each one: turn(G, s, how) -> { keys, v }, the keys of a whole turn before 'end'.
// G is the rules (small.mjs, or ../shadow/door.mjs for the game). Every plan is tried on a copy of the fight; nobody is told what lies in the draw pile.
//
// The search, in the order of one turn:
//   1. ships    every ship gets its short list (sends.mjs), a beam goes through the ships one after the other
//   2. cards    on the best of those, a beam lays card after card on every bay it can go to
//   3. ahead    each of those plans, with each order to the wheel, is played on for one turn by a quick hand, the better ones for two
//   4. again    the best few are taken up once more: every ship is tried elsewhere, now judged by what comes two turns later, so what the first beam cut too early comes back
import { look, sendings } from './sends.mjs'

/** How wide each step is. `wide` multiplies all of them: when four times as wide wins no more, it is wide enough (COUNTS.md). */
export const WIDTH = { ships: 24, sets: 5, cards: 8, first: 90, second: 24, third: 6, again: 2 }

const won = (s) => (s.over === 'won' ? 1 : s.over ? -1 : 0)
/** What a ship of a kind is worth to have out; a card of it that is still aboard half of that, and one that is lost nothing. */
export const SHIP = { fighters: 4, bombers: 7, corvette: 9, tug: 7, boarding: 6, frigate: 14 }
/** What a position is worth. care: what one of her hull is worth. */
export function worth(G, s, care = 12) {
  const { FOES, CARDS } = G
  if (won(s) > 0) return 1000 + s.lights * care - s.turn * 4 + ships(G, s) * 0.3
  if (won(s) < 0) return -1000 + s.turn * 4
  let v = s.lights * care + ships(G, s) - s.turn * 2
  for (const f of s.foes) v -= FOES[f.kind].worth * 1.6 + 8 + FOES[f.kind].hits * 2 + 0.25 * Math.max(0, Math.abs(f.x - s.x) + Math.abs(f.y - s.y) - 6) - (f.held ? 3 : 0)
  for (const f of s.late) v -= FOES[f.kind].worth * 1.6 + 8 + FOES[f.kind].hits * 2
  for (const q of [0, 3]) { let k = 0; for (let b = q; b < q + 3; b++) if (s.bays[b] && CARDS[s.bays[b].card].gun) k += CARDS[s.bays[b].card].gun; v += k * 1.5 + (k >= 6 ? 6 : 0) }
  for (const p of s.torps) v += p.mine ? 2 : -5
  return v
}
function ships(G, s) { let v = 0; for (const p of s.ships) v += (SHIP[p.kind] ?? 6) * (p.load ? 1 : 0.6) * (p.hull / G.CARDS[p.kind].hull) * (p.fuel > 1 ? 1 : 0.5); for (const l of [s.hand, s.deck, s.pile]) for (const c of l) v += 0.4 * (SHIP[c.id ?? c] ?? 0); return v }
/** What was reached and did not break has done nothing. A beam that adds ship after ship still has to know that the second one is on its way to something. */
const nearly = (G, s) => { let v = 0; for (const f of s.foes) if (f.had) v += G.FOES[f.kind].worth * (f.had / G.FOES[f.kind].size) ** 2; return v }

/** The turn with these keys, ended; null when one of them cannot be done. */
function ends(G, s, keys) { const c = G.clone(s); for (const k of keys) if (!G.act(c, k)) return null; G.act(c, 'end'); return c }
const helms = (s) => (s.helm || s.orders < 1 ? [''] : ['', 'wheel:-1', 'wheel:1'])

/** Where a card can go: the keys. */
export function lays(G, s, c) {
  const K = G.CARDS[c.id]; if (K.now) return s.foes.map((f) => `card:${c.uid}:${G.fid(f)}`)
  return [0, 1, 2, 3, 4, 5].filter((b) => !s.bays[b]).map((b) => `card:${c.uid}:${b}`)
}
/** The same plan in other words: two Fighters on two bays, either way round. */
const same = (s, keys) => keys.map((k) => { const [w, a, b] = k.split(':'); return w === 'card' ? `${s.hand.find((c) => c.uid === a)?.id}:${b}` : k }).sort().join()

/** The turns after this one, played quickly: ships that can break somebody together go there, the hand goes out on the bays nobody is aiming at. */
function quick(G, s, w, h) {
  const c = G.clone(s), see = look(G, c), { CARDS, FOES } = G; if (w && !G.act(c, w)) return null; if (h && !G.act(c, 'fire')) return null
  const idle = [], on = new Map()
  for (const p of c.ships) { const K = CARDS[p.kind]; if (K.fuel && (p.fuel <= 1 || (K.once && !p.load))) { for (let b = 0; b < 6; b++) if (G.act(c, `send:s${p.id}:b${b}`)) break; continue } if (K.works && p.on != null) on.set(p.on, (on.get(p.on) ?? 0) + K.works); else if (K.works || K.takes) idle.push(p) }
  for (const f of c.foes.slice().sort((a, b) => FOES[b.kind].worth / FOES[b.kind].size - FOES[a.kind].worth / FOES[a.kind].size)) {
    let need = FOES[f.kind].size - (on.get(f.id) ?? 0); if (need <= 0) continue
    const can = idle.filter((p) => G.cellsOf(f).some(([x, y]) => Math.abs(x - p.x) + Math.abs(y - p.y) <= CARDS[p.kind].go + 1)), sum = can.reduce((a, p) => a + (CARDS[p.kind].works ?? 0), 0)
    for (const p of can) { if (need <= 0) break; if (sum >= need || CARDS[p.kind].takes) if (G.act(c, `send:s${p.id}:${G.fid(f)}`)) { need -= CARDS[p.kind].works ?? 0; idle.splice(idle.indexOf(p), 1) } }
  }
  const bays = [1, 4, 0, 3, 2, 5].sort((a, b) => see.hit.has(a) - see.hit.has(b))
  for (const q of c.hand.slice().sort((a, b) => (SHIP[b.id] ?? 5) - (SHIP[a.id] ?? 5))) { if (!c.orders) break; if (CARDS[q.id].now) continue; for (const b of bays) if (G.act(c, `card:${q.uid}:${b}`)) break }
  G.act(c, 'end'); return c
}
/** The best she comes to in k more turns, by the quick hand, whichever way the wheel goes. */
function ahead(G, s, k, value) {
  if (s.over || !k) return value(s)
  let best = -1e9; const fire = s.bays.some((c) => c && G.CARDS[c.card].gun)
  for (const w of helms(s)) { let top = null, high = -1e9; for (const h of fire ? [0, 1] : [0]) { const c = quick(G, s, w, h); if (!c) continue; const v = value(c); if (v > high) { high = v; top = c } } if (top) best = Math.max(best, k === 1 ? high : ahead(G, top, k - 1, value)) }
  return best
}
/** Nobody knows the draw pile. */
export const blind = (G, s) => { const c = G.clone(s); c.seed = (c.seed ^ 0x2a5f31) >>> 0; c.deck = G.shuffle(c, c.deck.sort()); return c }

/** how: { care, far: turns ahead after this one, wide, ways: the orders to the wheel it may give, sends(list, ship) and hand(cards): what a dull player leaves out, value } */
export function turn(G, from, { care = 12, far = 2, wide = 1, ways, sends = (l) => l, hand = (l) => l, value = (s) => worth(G, s, care) } = {}) {
  const s = blind(G, from), see = look(G, s), n = (k) => Math.ceil(WIDTH[k] * wide), seen = new Map(), stats = turn.stats
  const run = (keys) => { const k = same(s, keys); if (seen.has(k)) return null; const c = ends(G, s, keys); stats.ends++; const p = c && { keys, s: c, v: value(c) }; if (p) p.b = p.v + nearly(G, c); seen.set(k, 1); return p }
  const guns = s.bays.some((c) => c && G.CARDS[c.card].gun), all = [], lists = s.ships.map((p) => sends(sendings(G, s, p, see), p))
  const wheel = ways ?? helms(s)
  for (const h of guns || s.hand.some((c) => G.CARDS[c.id].gun) ? [0, 1] : [0]) {
    const end = h ? ['fire'] : []
    // 1. ships
    let front = [guns || !h ? run(end) ?? { keys: end, b: -1e9 } : { keys: end, b: -1e9 }]
    const sets = [...front]
    for (const list of lists) { const next = [...front]; for (const p of front) for (const { key } of list) if (key) { const q = run([key, ...p.keys]); if (q) next.push(q) } front = next.sort((a, b) => b.b - a.b).slice(0, n('ships')) }
    all.push(...front.filter((p) => p.s)); const best = [...new Set([...front.slice(0, n('sets')), ...sets])]
    // 2. cards
    const cards = hand(s.hand)
    for (const set of best) {
      let lay = [set]
      for (let i = 0; i < 4; i++) {
        const next = []; for (const p of lay) { const used = new Set(p.keys.map((k) => k.split(':')[1])), kinds = new Set(); for (const c of cards) { if (used.has(c.uid) || kinds.has(c.id)) continue; kinds.add(c.id); for (const k of lays(G, s, c)) { const q = run([...p.keys.filter((x) => x !== 'fire'), k, ...end]); if (q) next.push(q) } } }
        if (!next.length) break; lay = next.sort((a, b) => b.b - a.b).slice(0, n('cards')); all.push(...lay)
      }
    }
  }
  // 3. ahead: with each order to the wheel
  let list = []; for (const p of all.sort((a, b) => b.b - a.b)) for (const w of wheel) { if (!w) { list.push(p); continue } const c = ends(G, s, [w, ...p.keys]); stats.ends++; if (c) { const v = value(c); list.push({ keys: [w, ...p.keys], s: c, v, b: v + nearly(G, c) }) } }
  const deeper = (l, k) => { for (const p of l) if (p.far !== k) { const u = ahead(G, p.s, k, value); stats.ahead++; p.far = k; p.v = 0.25 * value(p.s) + 0.75 * u } return l.sort((a, b) => b.v - a.v) }
  const win = list.find((p) => won(p.s) > 0); if (win) { const wins = list.filter((p) => won(p.s) > 0).sort((a, b) => b.v - a.v); return wins[0] }
  list = keepWheels(list.sort((a, b) => b.b - a.b), n('first'), wheel); if (far > 0) deeper(list, 1)
  if (far > 1) list = deeper(keepWheels(list, n('second'), wheel), 2)
  // 4. again
  if (far > 0) for (const p of list.slice(0, n('again'))) {
    let top = p; for (let i = 0; i < s.ships.length; i++) { const id = `send:s${s.ships[i].id}:`, tries = []; for (const { key } of lists[i]) { const keys = [...(key ? [key] : []), ...top.keys.filter((k) => !k.startsWith(id))]; if (keys.join() === top.keys.join()) continue; const c = ends(G, s, keys); stats.ends++; if (c) tries.push({ keys, s: c, v: value(c) }) } deeper(tries, Math.min(far, 2)); if (tries[0]?.v > top.v + 0.01) { top = tries[0]; list.push(top) } }
  }
  if (far > 2) list = deeper(list.sort((a, b) => b.v - a.v).slice(0, n('third')), 3)
  return list.sort((a, b) => b.v - a.v)[0] ?? { keys: [], v: -1e9 }
}
turn.stats = { ends: 0, ahead: 0 }
/** The best n, and among them a third of the room for each order to the wheel, so that a swing is not dropped before it has come round. */
function keepWheels(l, n, wheel) { const out = new Set(), of = (p) => p.keys.find((k) => k.startsWith('wheel')) ?? ''; for (const w of wheel) { let k = 0; for (const p of l) if (of(p) === w && k++ < n / wheel.length / 2) out.add(p) } for (const p of l) { if (out.size >= n) break; out.add(p) } return [...out] }
