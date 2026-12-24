// The players of a fight in which ships go out and stay. turn(G, s, how) -> { keys, v }: the keys of a whole turn before 'end'. G is the rules (game.mjs).
// Every plan is tried on a copy of the fight, and nobody is told what lies in the draw pile. The search, in the order of one turn:
//   1. ships    every ship gets its short list (sends.mjs), and a beam goes through the ships one after the other
//   2. cards    on the best of those, a beam lays card after card, every way it can be played
//   3. ahead    each of those plans, with each order to the wheel, is played on for one turn by a quick hand, the better ones for two
//   4. again    the best few are taken up once more: every ship is tried elsewhere, now judged by what comes two turns later, so what the first beam cut too early comes back
import { look, seconds, sendings } from './sends.mjs'

/** How wide each step is. `wide` multiplies all of them: when twice as wide wins no more, it is wide enough (../shadow/COUNTS.md). */
export const WIDTH = { ships: 40, sets: 10, cards: 16, first: 180, second: 48, third: 12, again: 4 }

const won = (s) => (s.over === 'won' ? 1 : s.over ? -1 : 0)
/** What a ship is worth to have out; a card of it that is still aboard half of that, and one that is lost nothing. */
export const SHIP = { fighters: 4, bombers: 7, drones: 6, lead: 5, guard: 4, corvette: 9, tug: 7, boat: 6, frigate: 14, tender: 5, decoy: 3, destroyer: 14, layer: 5, cannon: 9, burglar: 5, hauler: 1 }
const shipWorth = (G, id) => SHIP[G.plain(id)] ?? 0
function ships(G, s) {
  let v = 0
  for (const p of s.ships) { const K = G.shipOf(p.card); v += shipWorth(G, p.card) * (K.once && !p.load ? 0.6 : 1) * (0.5 + (0.5 * p.hull) / K.hull) * (p.fuel === null || p.fuel > 1 ? 1 : 0.5) }
  for (const c of s.hand) v += 0.4 * shipWorth(G, c.id); for (const l of [s.deck, s.pile]) for (const id of l) v += 0.4 * shipWorth(G, id)
  return v
}
/** What a position is worth. care: what one of her hull is worth. */
export function worth(G, s, care = 12) {
  const { FOES } = G
  if (won(s) > 0) return 1000 + s.lights * care - s.turn * 4 + ships(G, s) * 0.3
  if (won(s) < 0) return -1000 + s.turn * 4
  let v = s.lights * care + ships(G, s) - s.turn * 2 - (s.steam ? 5 : 0)
  for (const f of s.foes) v -= FOES[f.kind].worth * 1.6 + 8 + FOES[f.kind].hits * 2 + 0.25 * Math.max(0, Math.abs(f.x - s.x) + Math.abs(f.y - s.y) - 6) - (f.held ? 3 : 0)
  for (const f of s.late) v -= FOES[f.kind].worth * 1.6 + 8 + FOES[f.kind].hits * 2
  for (const q of [0, 3]) { let k = 0, n = 0; for (let b = q; b < q + 3; b++) if (s.bays[b]?.what === 'gun') { k += G.gunOf(s.bays[b].card); n++ } v += k * 1.5 + (n === 3 ? k * 1.5 : 0) }
  for (const p of s.torps) v += p.mine ? 2 : -5
  if (s.tube?.what === 'ball') v += 4 // the Wrecking Ball, for every swing to come
  return v
}
/** What was reached and did not break has done nothing. A beam that adds ship after ship still has to know that the second one is on its way to something. */
const nearly = (G, s) => { let v = 0; for (const f of s.foes) if (f.took) v += G.FOES[f.kind].worth * Math.min(1, f.took / G.FOES[f.kind].size) ** 2; return v }

/** The orders in which the quick hand fills her bays: both sides, or one of them first. */
const SIDES = [[1, 4, 0, 3, 2, 5], [1, 0, 2, 4, 3, 5], [4, 3, 5, 1, 0, 2]]
/** The turns after this one, played quickly: ships that can break somebody together go there, the hand goes out on the bays nobody is aiming at. */
function quick(G, s, w, h, last, { hand = (l) => l, sends = null } = {}, side = 0) {
  const c = G.clone(s), see = look(G, c), { FOES } = G; if (w && !G.act(c, w)) return null; for (const p of c.ships) if (p.gun && !p.load) G.act(c, `load:s${p.id}`)
  if (h && !G.act(c, 'fire')) return null
  if (sends) for (const p of c.ships.slice()) { const k = sends(sendings(G, c, p, see), p, c).find((q) => q.key && q.why !== 'home')?.key; if (k) G.act(c, k) }
  else {
    const idle = [], on = new Map()
    for (const p of c.ships.slice()) {
      const K = G.shipOf(p.card); if (p.sent) continue
      if (!K.stays && ((p.fuel !== null && p.fuel <= 1) || (K.once && !p.load && !p.gun))) { for (const b of SIDES[side]) if (!c.bays[b] && G.act(c, `send:s${p.id}:b${b}`)) break; continue }
      if (K.works && p.on !== null) on.set(p.on, (on.get(p.on) ?? 0) + K.works); else if (K.works || K.takes) idle.push(p)
    }
    if (idle.length) for (const f of c.foes.slice().sort((a, b) => FOES[b.kind].worth / FOES[b.kind].size - FOES[a.kind].worth / FOES[a.kind].size)) {
      let need = G.sizeOf(f) - (on.get(f.id) ?? 0); if (need <= 0) continue
      const can = idle.filter((p) => Math.abs(f.x - p.x) + Math.abs(f.y - p.y) <= G.shipOf(p.card).go + 1), sum = can.reduce((a, p) => a + G.shipOf(p.card).works, 0)
      for (const p of can) { if (need <= 0) break; const K = G.shipOf(p.card); if ((K.works && sum >= need) || (K.takes && G.sizeOf(f) <= K.upto)) if (G.act(c, `send:s${p.id}:${G.fid(f)}`)) { need -= K.works; idle.splice(idle.indexOf(p), 1) } }
    }
  }
  const bays = SIDES[side].slice().sort((a, b) => see.hit.has(a) - see.hit.has(b))
  for (const q of hand(c.hand).slice().sort((a, b) => (shipWorth(G, b.id) || 5) - (shipWorth(G, a.id) || 5))) {
    if (!c.orders && G.CARDS[q.id].cost) continue; if (G.isOrder(q.id)) continue
    for (const b of bays) if (!c.bays[b] && G.act(c, `card:${q.uid}:${b}`)) break
  }
  G.act(c, last ? 'weigh' : 'end'); return c
}
/** The best she comes to in k more turns, by the quick hand, whichever way the wheel goes. In the last of them an order to the wheel would come too late to be seen, so none is tried. */
function ahead(G, s, k, value, how) {
  if (s.over || !k) return value(s)
  let best = -1e9; const fire = s.bays.some((c) => c?.what === 'gun') || s.ships.some((p) => p.gun)
  for (const w of k === 1 && !how.slow ? [''] : how.ways ?? G.helms(s)) { let top = null, high = -1e9; for (const h of fire ? [0, 1] : [0]) for (let q = 0; q < how.sides; q++) { const c = quick(G, s, w, h, k === 1, how, q); if (!c) continue; const v = value(c); if (v > high) { high = v; top = c } } if (top) best = Math.max(best, k === 1 ? high : ahead(G, top, k - 1, value, how)) }
  return best
}
/** Nobody knows the draw pile. */
export const blind = (G, s) => { const c = G.clone(s); c.seed = (c.seed ^ 0x2a5f31) >>> 0; c.deck = G.shuffle(c, c.deck.sort()); return c }

/** how: { care, far: turns ahead after this one, wide, sides: how many ways the quick hand lays, ways: the orders to the wheel it may give, sends(list, ship, s) and hand(cards): what a dull player leaves out, value } */
export function turn(G, from, { care = 12, far = 2, wide = 1, width = WIDTH, sides = 1, ways, sends, hand = (l) => l, slow = false, value = (s) => worth(G, s, care) } = {}) {
  const root = blind(G, from), see = look(G, root), n = (k) => Math.ceil((width[k] ?? WIDTH[k]) * wide), stats = turn.stats, how = { ways, hand, sends, sides, slow }
  // A plan: keys, said: the same in words that do not tell two cards of a kind apart, mid: the turn so far, s: the turn ended, v: what that is worth, b: what the beam goes by
  const name = (mid, k) => { const [w, a, b] = k.split(':'); return w === 'card' ? `${mid.hand.find((c) => c.uid === a)?.id}:${b}` : k }
  /** One step more on a plan: null when a key cannot be done. */
  const more = (p, keys) => { const mid = G.clone(p.mid), said = p.said.slice(); for (const k of keys) { said.push(name(mid, k)); if (!G.act(mid, k)) return null } return { keys: [...p.keys, ...keys], said, mid } }
  /** Ended, with these last orders. Only weighed: they have not aimed yet and nobody has drawn, which no beam reads and which is half of the work. */
  const ended = (p, last) => { const c = G.clone(p.mid); for (const k of last) if (!G.act(c, k)) return null; G.act(c, 'weigh'); stats.ends++; const v = value(c); return { ...p, last, s: null, over: c.over, v, b: v + nearly(G, c) } }
  /** Ended for good, for the turns after it. */
  const played = (p) => { if (!p.s) { const c = G.clone(p.mid); for (const k of p.last) G.act(c, k); G.act(c, 'end'); p.s = c; p.now = p.v } return p }
  const all = [], lists = root.ships.map((p) => { const l = sendings(G, root, p, see); return sends ? sends(l, p, root) : l }), wheel = ways ?? G.helms(root), start = { keys: [], said: [], mid: root }
  for (const last of root.bays.some((c) => c?.what === 'gun') || root.ships.some((p) => p.gun) || root.hand.some((c) => G.gunOf(c.id)) ? [[], ['fire']] : [[]]) {
    const seen = new Set(), try1 = (p, keys) => { const q = more(p, keys); if (!q) return null; const k = q.said.slice().sort().join(); if (seen.has(k)) return null; seen.add(k); return ended(q, last) ?? { ...q, b: -1e9 } } // fire with nothing loaded yet: it goes on, and is no plan by itself
    // 1. ships
    let front = [ended(start, last) ?? { ...start, b: -1e9 }]; const sets = [...front]
    for (const list of lists) { const next = [...front]; for (const p of front) for (const { key } of list) if (key) { const q = try1(p, [key]); if (q) next.push(q) } front = next.sort((a, b) => b.b - a.b).slice(0, n('ships')) }
    all.push(...front)
    // 2. cards
    for (const set of new Set([...front.slice(0, n('sets')), ...sets])) {
      let lay = [set]
      for (let i = 0; i < 6; i++) {
        const next = []; for (const p of lay) { const kinds = new Set(); for (const c of hand(p.mid.hand)) { if (kinds.has(c.id)) continue; kinds.add(c.id); for (const keys of G.lays(p.mid, c)) { const q = try1(p, keys); if (q) next.push(q) } } for (const keys of [...G.loads(p.mid), ...G.twices(p.mid), ...seconds(G, p.mid)]) { const q = try1(p, keys); if (q) next.push(q) } }
        if (!next.length) break; lay = next.sort((a, b) => b.b - a.b).slice(0, n('cards')); all.push(...lay)
      }
    }
  }
  // 3. ahead: with each order to the wheel
  let list = []; for (const p of all.sort((a, b) => b.b - a.b)) if (p.last) for (const w of wheel) { const q = w ? ended(p, [w, ...p.last]) : p; if (q) list.push(q) }
  const deeper = (l, k) => { for (const p of l) if (p.far !== k) { const u = ahead(G, played(p).s, k, value, how); stats.ahead++; p.far = k; p.v = 0.25 * p.now + 0.75 * u } return l.sort((a, b) => b.v - a.v) }
  const done = (p) => { const keys = [...p.keys, ...p.last], i = keys.findIndex((k) => k.startsWith('card:') && G.shows(from.hand.find((c) => c.uid === k.split(':')[1])?.id)); return { ...p, plan: keys, keys: G.real(from, i < 0 ? keys : keys.slice(0, i + 1)), more: i >= 0 } } // more: a card came up that nobody could know: the rest is thought over again
  const wins = list.filter((p) => won(p) > 0).sort((a, b) => b.v - a.v); if (wins.length) return done(wins[0])
  list = keepWheels(list.sort((a, b) => b.b - a.b), n('first'), wheel); if (far > 0) deeper(list, 1); else list.sort((a, b) => b.v - a.v)
  if (far > 1) list = deeper(keepWheels(list, n('second'), wheel), 2)
  // 4. again
  if (far > 0) for (const p of list.slice(0, n('again'))) {
    let top = p; for (let i = 0; i < lists.length; i++) {
      const id = `send:s${root.ships[i].id}:`, tries = []; for (const { key } of lists[i]) { const keys = [...(key ? [key] : []), ...top.keys.filter((k) => !k.startsWith(id))]; if (keys.length === top.keys.length && keys.every((k) => top.keys.includes(k))) continue; const m = more(start, keys), q = m && ended(m, top.last); if (q) tries.push(q) }
      const some = slow || far < 2 ? tries : deeper(tries, 1).slice(0, 3); deeper(some, Math.min(far, 2)); if (some[0]?.v > top.v + 0.01) { top = some[0]; list.push(top) }
    }
  }
  if (far > 2) list = deeper(list.sort((a, b) => b.v - a.v).slice(0, n('third')), 3)
  return done(list.sort((a, b) => b.v - a.v)[0])
}
turn.stats = { ends: 0, ahead: 0 }
/** The best n, and among them half of the room shared out evenly over the orders to the wheel, so that a swing is not dropped before it has come round. */
function keepWheels(l, n, wheel) { const out = new Set(), of = (p) => p.last.find((k) => k !== 'fire') ?? ''; for (const w of wheel) { let k = 0; for (const p of l) if (of(p) === w && k++ < n / wheel.length / 2) out.add(p) } for (const p of l) { if (out.size >= n) break; out.add(p) } return [...out] }
