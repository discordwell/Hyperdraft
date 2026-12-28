// One turn of a match, thought through from either chair: thinking(M, s, temper, how) yields now and then and returns { keys, v }. M: the rules of a match (chairs.mjs). s: what the one in the chair may know, `veiled`.
// Whoever orders first does not know her swing, and whoever orders second does not know his. So nobody hopes: every plan is a row of numbers, one for each way the other may go, and each of those is what comes of it after a good answer.
//   1. plans     ships and cards, a beam as in looks.mjs, but it begins with whole strikes: what can reach one side of the other goes there together, for armor is only passed together
//   2. ways      each of the best plans, with every order to the wheel, against every order to the other's: played on by a quick hand on both sides until the swing has come round
//   3. deeper    the best few once more, one turn further, with the swings of the next turn as well
//   4. one way   out of the best plan's rows and columns the odds with which he should swing, and what only he can know, his hand, draws from them: he cannot be read, and the same state gives the same keys
// Steps are counted, never time: `how` is so many of each.
import { look, seconds, sendings } from './sends.mjs'
import { SHIP } from './looks.mjs'
import { wished } from './wishes.mjs'

export const HARD = { ships: 8, sets: 4, cards: 5, plans: 20, last: 5, far: 3 }
export const REGULAR = { ships: 5, sets: 2, cards: 3, plans: 6, last: 0, far: 2 } // the swing of this turn has come round, and no more
const SWINGS = [0, -1, 1], LOST = 2000

// ---------------------------------------------------------------- what a position is worth
const shipWorth = (M, id) => SHIP[M.plain(id)] ?? 0
const outWorth = (M, l) => { let v = 0; for (const p of l) { const K = M.shipOf(p.card); v += shipWorth(M, p.card) * (K.once && !p.load ? 0.5 : 1) * (0.5 + (0.5 * p.hull) / K.hull) * (p.fuel === null || p.fuel > 1 ? 1 : 0.5) } return v }
/** Ships that wait in their bays because five are out: the best so many are worth something, and each beyond them is a bay he does without. With six waiting he had none left for a gun or a torpedo (a fresh player, 23 December: "looks stupid for a captain"). */
const waiting = (M, q, most) => { const l = q.bays.flatMap((c) => (c?.what === 'out' ? [shipWorth(M, c.card)] : [])).sort((a, b) => b - a); return l.slice(0, most).reduce((a, b) => a + b, 0) - Math.max(0, l.length - most) * 4 }
/** The armor that a shot flying along `way` meets on great ship b. */
const faced = (M, b, way) => M.armor(b, (way - b.face + 4) % 4)
/** Does a Decoy of b lie on that side of a, nearer than b? Then the guns of a go off at it (ships.mjs, bait). */
const baited = (M, a, b, o) => b.ships.some((p) => M.shipOf(p.card).lures && (([, q]) => q * o > 0 && Math.abs(q) > 1 && Math.abs(q) <= Math.abs(o))(M.rel(a, p.x, p.y)))
/** What the guns of a side bring to where the other lies: { n: past the armor, k: loaded, armor }, or null when the other is not before that side. */
function bears(M, a, b) {
  const [t, o] = M.rel(a, b.x, b.y), q = o < 0 ? 0 : 3; if (Math.abs(o) < 2 || Math.abs(o) > (a.aimed ? M.CARDS.hold.reach + 2 : 8) || Math.abs(t) > 5) return null
  let k = 0; for (let i = q; i < q + 3; i++) k += M.brings(a, i)
  if (baited(M, a, b, o)) return null
  const armor = faced(M, b, (a.face + (o < 0 ? 3 : 1)) % 4); return { k, armor, n: Math.max(0, k - armor) }
}
/** How near the bow of a is to going into b: 0 not at all, 1 now. From ahead it is bow against bow. */
function rams(M, a, b) {
  const [t, o] = M.rel(a, b.x, b.y), across = (a.face + b.face) % 2, half = across ? 3 : 1; if (t < 3 || t > 14 || Math.abs(o) > half + 1) return 0
  return (1 - (t - 4) / 11) * ((b.face + 2) % 4 === a.face ? -0.3 : 1)
}
/** Torpedoes on their way to b, by the turn and the side they arrive on: what of it comes past the armor, how many come with others, how many alone. */
function arriving(M, s, torps, b) {
  const by = new Map(), then = M.next(b, s), after = M.next(then, s), at = [b, then, after]
  for (const p of torps) for (const [x, y, turn, face] of M.flies(s, p)) { if (M.on(at[turn - 1], x, y)) { const k = `${turn}:${(face - at[turn - 1].face + 4) % 4}`, e = by.get(k) ?? { n: 0, l: 0, armor: faced(M, at[turn - 1], face) }; e.n += p.n ?? 4; e.l++; by.set(k, e); break } }
  let past = 0, together = 0, alone = 0; for (const e of by.values()) { past += Math.max(0, e.n - e.armor); if (e.l > 1) together += e.l; else alone++ } return { past, together, alone }
}
/** What the mines of one side bring that b comes over if it goes on as it goes. Next turn it can hardly get out of the way any more, for a swing comes a turn late; the turn after it can. */
const mined = (M, s, b, mine) => { const lie = s.torps.filter((q) => q.kind === 'mine' && !!q.mine === mine); if (!lie.length) return 0; const then = M.next(b, s), after = M.next(then, s); return lie.reduce((n, q) => n + q.n * (M.on(then, q.x, q.y) ? 0.8 : M.on(after, q.x, q.y) ? 0.3 : 0), 0) }
/** What small ships could bring to one side of b next turn, past the armor of a long side: one alone does nothing, and three that are out together do. */
const pressing = (M, l, b) => { let n = 0; for (const p of l) { const K = M.shipOf(p.card), k = K.works || (p.load > 0 ? K.once : 0); if (k && (p.fuel === null || p.fuel > 1) && Math.abs(p.x - b.x) + Math.abs(p.y - b.y) <= K.go + 4) n += k } return Math.max(0, n - 2) }
/** So many spaces more to b for whoever lies on the other side of its own great ship a and has to go round it: no flight. */
const round = (M, a, p, b) => { if (M.shipOf(p.card).fly) return 0; const [t, o] = M.rel(a, p.x, p.y), [, q] = M.rel(a, b.x, b.y); return Math.abs(t) <= 3 && o * q < 0 && Math.abs(q) > 1 ? 2 * (4 - Math.abs(t)) : 0 }
/** What the small ships of a are to b, each by itself: all it hits for when it is beside b, or can go behind it next turn, where no armor is; half of that when it can go to a side or to the bow; and less and less the more turns it is away. One alone does little at a side, and still it has to be answered. */
const threat = (M, l, a, b) => { let n = 0; for (const p of l) { const K = M.shipOf(p.card), k = K.works || (p.load > 0 ? K.once : 0); if (!k || (p.fuel !== null && p.fuel <= 1)) continue; const [t, o] = M.rel(b, p.x, p.y), x = Math.abs(t), y = Math.abs(o), more = round(M, a, p, b), end = Math.abs(x - 4) + Math.max(0, y - 1) + more, d = Math.min(end, Math.max(0, x - 3) + Math.abs(y - 2) + more); n += !d || (t < 0 && end <= K.go) ? k : (k / 2) * Math.min(1, K.go / d) } return n }
/** How far those that can hit are from where they could: a ship that is on its way is worth more than one that waits beside its own. */
const apart = (M, l, b) => { let n = 0; for (const p of l) { const K = M.shipOf(p.card), k = K.works || (p.load > 0 ? K.once : 0) || K.takes || K.robs; if (k) n += Math.min(3, k) * Math.max(0, Math.abs(p.x - b.x) + Math.abs(p.y - b.y) - K.go - 3) } return n * 0.1 }
function posture(M, a, b, T) {
  const g = bears(M, a, b), e = bears(M, b, a); let v = rams(M, a, b) * T.ram - rams(M, b, a) * T.care * 0.6
  if (g) v += (g.n * 1.5 + g.k * 0.4) * T.guns + (g.armor ? 0 : T.stern); if (e) v -= (e.n * 1.5 + e.k * 0.4) * T.care * 0.1 + (e.armor ? 0 : T.stern) - (e.armor > 2 ? T.bow : 0)
  return v - Math.abs(Math.abs(b.x - a.x) + Math.abs(b.y - a.y) - T.near) * T.pull
}
/** A Wrecking Ball hangs at the bow of a: does b lie where a swing would bring it, to one side or the other? What it takes then is seen when the swing is played; this is for the turns before, and says where to lie. */
const swept = (M, a, b, id) => [-1, 1].some((by) => M.sweeps(a, by, M.CARDS[id]).some(([x, y]) => M.on(b, x, y)))
/** He swings to h: what comes of a side that she has named, Called It (../shadow/duel.mjs, calls). */
const named = (M, s, h) => { const { call } = s; if (!h || s.over || !call || call.right !== undefined) return; const right = call.by === h; s.call = { by: call.by, right }; if (right) { M.him(s).orders = 0; if (call.more) s.orders += s.crew } }
/** So many orders: to wake a bay is none, and is given for what it brings. */
const given = (keys) => keys.reduce((n, k) => n + !k.startsWith('wake:'), 0)
/** From the chair: what s is worth to somebody of this temper. */
export function worth(M, s, T) {
  if (s.over) return s.over === 'won' ? LOST + s.lights * T.care - s.turn : s.over === 'lost' ? -LOST + s.turn : (s.lights * T.care - M.him(s).lights * T.bite) / 2 - (T.away ?? 0) // away: too far apart, or the twelfth turn is over
  const h = M.him(s), mine = M.ships(s, 1), his = M.ships(s, 0), calm = (q) => (q.aimed ? { ...q, aimed: 0 } : q), s0 = calm(s), h0 = calm(h) /* what Hold Fire adds is gone with the turn it is for */; let v = (s.lights - (s.worn ?? 0) * T.plate) * T.care - (h.lights - (h.worn ?? 0) * T.plate) * T.bite + outWorth(M, mine) * T.ships - outWorth(M, his) * T.hunt
  for (const f of s.foes) v -= f.hull === undefined ? (M.FOES[f.kind].worth ?? 5) * 1.5 : f.hull * T.bite // half of him is worth what is left of its hull (../shadow/ends/halves.mjs)
  const a = arriving(M, s, M.torps(s, 1), h), b = arriving(M, s, M.torps(s, 0), s); v += a.past * T.bite * 0.45 + a.together * T.salvo + a.alone * T.alone - b.past * T.care * 0.45 - b.together + mined(M, s, h, true) * T.bite - mined(M, s, s, false) * T.care
  if (T.home) v += waiting(M, s, T.waits) * T.ships * T.home - waiting(M, h, T.waits) * T.hunt * T.home // as many as may be are out: it waits in its bay and goes when one is lost
  if (T.home) for (const c of s.hand) if (/\.h\d/.test(c.uid)) v += (shipWorth(M, c.id) || 6 /* only a Burglar brings what is no ship */) * T.ships * T.home // who came home lies in the hand, whole and with fuel
  for (let b = 0; b < 6; b++) { v += M.brings(s0, b) * T.guns * 0.35; v -= M.brings(h0, b) * 0.35 } // a gun that is loaded waits for its turn, on whichever side it lies; an empty one is an order away from it
  for (let b = 0; b < 6; b++) { if (s.guns[b]) v += M.gunOf(s.guns[b]) * T.guns * 0.2; if (h.guns[b]) v -= M.gunOf(h.guns[b]) * 0.2 }
  if (s.tube?.what === 'ball') v += T.bite * 0.6 // it is there for every swing to come
  v -= T.reach * apart(M, mine, h); v += pressing(M, mine, h) * T.bite * 0.3 - pressing(M, his, s) * T.care * 0.3
  if (T.press) v += T.press * threat(M, mine, s, h)
  if (s.call && s.call.right === undefined) v += T.care * (s.call.more ? 0.7 : 0.4) // it stands until he swings, and is right about one time of two
  // How they lie to each other now, after the turn that is certain, and after one more straight on: a ship this heavy is judged by where she is going.
  let me = s, you = h; for (const part of [0.4, 0.35, 0.25]) { v += part * (posture(M, me, you, T) + (s.tube?.what === 'ball' && swept(M, me, you, s.tube.card) ? T.bite * 1.6 : 0) + (T.wish ? wished(M, s, me, you, T.wish) : 0)); me = M.next(calm(me), s); you = M.next(calm(you), s) }
  return v
}

// ---------------------------------------------------------------- a quick hand, in the chair it is given
/** What can reach each side of the other this turn, together with what is there: [{ keys, n: past the armor }], the best first. */
export function strikes(M, s) {
  let g = null; const from = (p) => { const c = p.back ? M.recalled(s, p) : s; return c === s ? M.ways(s, p, g ??= M.grid(s)) : M.ways(c, c.ships.find((q) => q.id === p.id)) } // one that went on by itself is sent from where it was as the turn began
  const free = M.ships(s, 1).filter((p) => !p.sent && !p.rests).map((p) => { const K = M.shipOf(p.card), k = p.gun ? p.load && M.loose(s, p) : K.works || (p.load > 0 ? K.once : 0); return { p, k, to: k && Math.abs(p.x - M.him(s).x) + Math.abs(p.y - M.him(s).y) <= p.go + 7 ? from(p) : null } }).filter((q) => q.to), out = []
  for (const q of M.sides(s)) {
    let n = 0; const keys = []
    for (const { p, k, to: all } of free) { const to = M.reaches(s, p, q, all); if (to === null) continue; n += k; if (to) keys.push(`send:s${p.id}:${to}`) }
    if (n) out.push({ keys, n: n - q.armor, side: q.side })
  }
  return out.sort((a, b) => b.n - a.n)
}
/** Orders of a turn without the wheel, done to s itself: what is out strikes together or comes home, the hand goes out on the side where the other lies, and the guns fire when he is before them. keep: orders to leave. */
export function quick(M, s, keep = 0) {
  if (s.over) return s
  for (const p of M.ships(s, 1)) if (p.gun && !p.load && s.orders > keep) M.act(s, `load:s${p.id}`)
  const [best] = strikes(M, s); if (best && best.n > 0) for (const k of best.keys) M.act(s, k)
  for (const p of M.ships(s, 1)) if (!p.sent) { const K = M.shipOf(p.card); if (K.beside && !p.load && [2, 3].slice(0, K.beside).some((off) => [[2, -off], [0, -off], [-2, -off], [2, off], [0, off], [-2, off]].some(([t, o]) => { const [x, y] = M.cell(s, t, o); return M.act(s, `send:s${p.id}:c${x + s.ox},${y + s.oy}`) }))) continue; if (!K.stays && ((p.fuel !== null && p.fuel <= 1) || (K.once && !p.load && !p.gun))) for (let b = 0; b < 6; b++) if (!s.bays[b] && M.act(s, `send:s${p.id}:b${b}`)) break }
  for (const p of M.ships(s, 1)) if (M.shipOf(p.card).robs && !p.sent) for (const b of [0, 1, 2, 3, 4, 5]) if (M.him(s).bays[b] && M.act(s, `send:s${p.id}:him:${b}`)) break
  const h = M.him(s), [t, o] = M.rel(M.next(s, s), h.x, h.y), before = t > 0 && t < 14 && Math.abs(o) < 3 /* he lies ahead: a torpedo leaves by the bow */, bays = o < 0 ? [1, 0, 2, 4, 3, 5] : [4, 3, 5, 1, 0, 2], g = bears(M, s, h) ?? bears(M, M.next(s, s), M.next(h, s))
  if ((g?.k > g?.armor || M.ships(s, 1).some((p) => p.gun && p.load && M.atHim(s, p))) && s.orders > keep) M.act(s, 'fire')
  const load = () => { for (const b of bays) if (s.orders > keep) M.act(s, `load:${b}`) }
  for (const c of s.hand.slice().sort((a, b) => (shipWorth(M, b.id) || 6) - (shipWorth(M, a.id) || 6))) { const cost = M.costs(s, c); if (M.isOrder(c.id) || (cost && s.orders - cost < keep)) continue; if (!M.isShip(c.id)) load(); if (M.CARDS[c.id].mine) { const [l] = M.lays(s, c); if (l) M.act(s, l[0]); continue } if (before && M.CARDS[c.id].torp && M.act(s, `card:${c.uid}:bow`)) continue; for (const b of bays.filter((b) => !s.guns[b]).concat(bays.filter((b) => s.guns[b]))) if (!s.bays[b] && M.act(s, `card:${c.uid}:${b}`)) break }
  load(); for (const [k] of M.twices(s)) if (s.orders - M.RULES.twice >= keep) M.act(s, k)
  return s
}

// ---------------------------------------------------------------- a turn
/** The odds of a small game: rows are mine, columns the other's, numbers are what it is worth to me. Each side answers the other's past, so often that it settles. */
export function odds(A) {
  const n = A.length, m = A[0].length, r = Array(n).fill(0), c = Array(m).fill(0), at = Array(n).fill(0), of = Array(m).fill(0), ROUNDS = 240; let i = 0
  for (let k = 0; k < ROUNDS; k++) { r[i]++; for (let j = 0; j < m; j++) of[j] += A[i][j]; let j = 0; for (let q = 1; q < m; q++) if (of[q] < of[j]) j = q; c[j]++; for (let q = 0; q < n; q++) at[q] += A[q][j]; i = 0; for (let q = 1; q < n; q++) if (at[q] > at[i]) i = q }
  return { rows: r.map((x) => x / ROUNDS), cols: c.map((x) => x / ROUNDS), v: (Math.max(...at) + Math.min(...of)) / 2 / ROUNDS }
}
/** first: the one in the chair orders before the other, who will see all but the swing. Otherwise the other's open orders are in s already, and only that swing is not known. */
export function* thinking(M, s, T, how = HARD, first = true) {
  const root = M.blind(s), see = look(M, root), stats = thinking.stats; let steps = 0; const beat = () => ++steps % 24 === 0
  const fire = root.bays.some((c) => c?.what === 'gun') || root.ships.some((p) => p.gun) || M.loads(root).length > 0 || root.hand.some((c) => M.gunOf(c.id))
  const name = (mid, k) => { const [w, a, ...at] = k.split(':'); return w === 'card' ? `${mid.hand.find((c) => c.uid === a)?.id}:${at.join(':')}` : k }
  const faces = T.side ? M.faces(root) : null, elsewhere = (k) => { const at = /^send:\w+:him:(\w+)/.exec(k); return !!at && M.sideOf(at[1]) !== faces.side }
  const more = (p, keys) => { if (faces && keys.some(elsewhere)) return null; const mid = M.clone(p.mid), said = p.said.slice(); for (const k of keys) { said.push(name(mid, k)); if (!M.act(mid, k)) return null } return { keys: [...p.keys, ...keys], said, mid } }
  const none = { keys: [], said: [], mid: root }, beside = T.side && !faces?.abreast && M.turnsIn(root), start = (beside && more(none, [`wheel:${beside}`])) || none // whoever fights with a long side begins every plan with the swing that lays him beside her
  const weigh = (p) => { const c = M.clone(p.mid); M.end(c, true); stats.ends++; p.b = worth(M, c, T) + given(p.keys) * T.does; return p }
  // 1. plans
  const seen = new Set(), all = [], add = (p, keys) => { const q = more(p, keys); if (!q) return null; const k = q.said.slice().sort().join(); if (seen.has(k)) return null; seen.add(k); all.push(weigh(q)); return q }
  all.push(weigh(start)); const engines = M.helms(root).filter((k) => /^(ring|tugs)/.test(k)) // the two parts that move the whole ship: one more order beside the wheel
  let front = [start, ...engines.map((k) => add(start, [k])), ...strikes(M, root).map((q) => q.keys.length && add(start, q.keys))].filter(Boolean)
  for (const p of M.ships(root, 1).toSorted((a, b) => !!M.shipOf(a.card).hauls - !!M.shipOf(b.card).hauls) /* what a Hauler takes along can go beside it first */) {
    const next = front.slice(); for (const q of front) if (!q.keys.some((k) => k.startsWith(`send:s${p.id}:`))) for (const { key } of p.card.startsWith('hauler') ? sendings(M, q.mid, q.mid.ships.find((r) => r.id === p.id) ?? p, see, T) /* it takes along what lies there by then */ : sendings(M, root, p, see, T)) if (key) { const r = add(q, [key]); if (r) next.push(r); if (beat()) yield }
    front = next.sort((a, b) => b.b - a.b).slice(0, how.ships)
  }
  for (const set of new Set([...front.slice(0, how.sets), start])) {
    let lay = [set, ...(fire ? [add(set, ['fire'])] : [])].filter(Boolean)
    for (let i = 0; i < 6; i++) {
      const next = []; for (const p of lay) { const kinds = new Set(); for (const c of p.mid.hand) { if (kinds.has(c.id)) continue; kinds.add(c.id); for (const keys of M.lays(p.mid, c)) { const q = add(p, keys); if (q) next.push(q); if (beat()) yield } } for (const keys of [...M.loads(p.mid), ...(T.once ? [] : M.twices(p.mid)), ...seconds(M, p.mid, T), ...(M.canFire(p.mid) ? [['fire']] : [])]) { const q = add(p, keys); if (q) next.push(q); if (beat()) yield } }
      if (!next.length) break; lay = next.sort((a, b) => b.b - a.b).slice(0, how.cards)
    }
  }
  // 2. ways: the other's answer is given once for each number of orders a swing leaves, for that is all it changes this turn
  const table = function* (p, far) {
    const mine = SWINGS.filter((w) => M.maySwing(p.mid, w) && !(w && faces?.abreast)), A = [], now = (s, w) => (M.atOnce(s, w) ? w : 0), other = M.turned(p.mid) // near the mass a swing is part of this turn
    const ends = new Map(), ended = (w, h) => { const a = now(p.mid, w), b = now(other, h), k = `${w ? 1 : 0}${h ? 1 : 0}${a}${b}`; if (!ends.has(k)) { const c = M.clone(p.mid); if (a) c.helm = { by: a, in: 1 }; if (b) M.him(c).helm = { by: b, in: 1 }; if (first) { M.swap(c); quick(M, c, h ? 1 : 0); M.swap(c) } M.end(c); stats.ends++; ends.set(k, c) } return ends.get(k) }
    const theirs = SWINGS.filter((h) => M.maySwing(other, h))
    for (const w of mine) { const row = []; for (const h of theirs) { const c = M.clone(ended(w, h)); if (!c.over) M.swung(c, now(p.mid, w) ? 0 : w, now(other, h) ? 0 : h); if (!now(other, h)) named(M, c, h); row.push(on(c, far - 1)); yield } A.push(row) }
    return { mine, A }
  }
  /** Played on by the quick hand of both, whoever orders first first; at more than one turn the swings of that turn are weighed as well. */
  const on = (c, far) => {
    if (c.over || !far) return worth(M, c, T)
    const d = M.clone(c), theirs1 = () => { M.swap(d); quick(M, d); M.swap(d) }; if (first) { quick(M, d); theirs1() } else { theirs1(); quick(M, d) }
    M.end(d, far === 1); stats.ends++; if (far === 1 || d.over) return worth(M, d, T)
    const mine = SWINGS.filter((w) => !d.helm || !w), theirs = SWINGS.filter((h) => !M.him(d).helm || !h), rows = mine.map((w) => theirs.map((h) => { const e = M.clone(d); M.swung(e, w, h); named(M, e, h); return on(e, 1) }))
    return Math.max(...rows.map((r) => 0.5 * Math.min(...r) + (0.5 * r.reduce((a, b) => a + b, 0)) / r.length))
  }
  const list = all.sort((a, b) => b.b - a.b).slice(0, how.plans); if (!list.includes(start)) list.push(start)
  for (const p of list.slice(0, 4)) for (const c of p.mid.hand) if (M.plain(c.id) === 'call') for (const keys of M.lays(p.mid, c)) { const q = more(p, keys); if (q) list.push(weigh(q)) } // Called It: which side it is to be only the rows below say
  const judge = function* (p, far) { const t = yield* table(p, far); if (T.nerve) t.A = t.A.map((r) => r.map((x) => x + (r[0] - x) * T.nerve)); const g = odds(t.A); Object.assign(p, t, { odds: g, v: 0.8 * g.v + 0.2 * p.b + given(p.keys) * T.does }) }
  for (const p of list) yield* judge(p, Math.min(2, how.far))
  list.sort((a, b) => b.v - a.v)
  // 3. deeper
  if (how.far > 2 && how.last) { const few = list.slice(0, how.last); for (const p of few) yield* judge(p, how.far); list.splice(0, few.length, ...few.sort((a, b) => b.v - a.v)) }
  // 4. one way
  const p = list[0], w = p.mine[drawn(M.mixed(s), p.odds.rows)]; return { keys: M.real(s, [...p.keys, ...(w ? [`wheel:${w}`] : [])]), v: p.v, plan: p, steps }
}
thinking.stats = { ends: 0 }
/** One of the rows, by a number out of what only this chair knows. A row with less than one in six is not taken: it was only tried on the way to the odds. */
function drawn(by, rows) { const l = rows.map((x) => (x < 1 / 6 ? 0 : x)), all = l.reduce((a, b) => a + b, 0); let u = ((Math.imul(by, 2654435761) >>> 0) / 4294967296) * all; for (let i = 0; i < l.length; i++) { if (l[i] && u < l[i]) return i; u -= l[i] } return l.indexOf(Math.max(...l)) }
export function think(...of) { const it = thinking(...of); for (;;) { const r = it.next(); if (r.done) return r.value } }
