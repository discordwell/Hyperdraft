// The rules of a match as match.mjs asks for them: game.mjs, and what is only there with a captain on the other side. In every state the one in the chair is `me`: the captain's is turned(state).
// All that knows how the other side is kept in the state stands here.
import * as C from '../shadow/core.mjs'
import { swap, turned } from '../shadow/duel.mjs'
import { comes, heading, himAt, mark, partOf, shotFrom } from '../shadow/ships.mjs'
import { rule } from '../shadow/ends/index.mjs'
import { G, takes } from './game.mjs'

const { D } = C, NOT = [0, 0]
/** Where a great ship lies after this turn: the same thing, further on. It turns about its middle, the mass of act 3 stops it, and the rule of an end may move it. s: the match; without it neither is asked. */
const next = (b, s = null) => { const mass = s?.mass, fast = C.gripped(b), nth = (b.nth ?? 0) + 1, drag = s && !fast && b.helm?.in !== 1 ? C.dragged(s, 'chair' in b ? !!b.chair : !s.chair, nth) : 0, a = fast ? { ...b, helm: null } : drag ? { ...b, helm: { by: drag, in: 1 } } : b, [by, go] = C.barred(mass, a, a.helm?.in === 1 ? a.helm.by : 0, a.helm?.in === 1 ? 0 : C.pace(a)), [dx, dy] = D[C.bears(a)], to = { x: a.x + dx * go, y: a.y + dy * go, face: (a.face + by + 4) % 4 }, [ex, ey] = (s && rule(s).pulls?.(s, to, 'chair' in b ? !!b.chair : !s.chair, b)) || NOT; return { ...a, nth, x: to.x + ex, y: to.y + ey, face: to.face, dash: 0, slide: 0, still: a.still ? a.still - 1 : 0, grip: a.grip ? a.grip - 1 : 0, bound: held(a, s), helm: fast || drag ? b.helm && b.helm.in > 1 && !fast ? { ...b.helm, in: b.helm.in - 1 } : b.helm : a.helm && a.helm.in > 1 ? { ...a.helm, in: a.helm.in - 1 } : null } }
/** What still holds it after this turn. It is asked for one turn after the other with the same s, so the turn in which it is free comes nearer instead. */
const held = (a, s) => (s && a.bound?.until ? (a.bound.until > s.turn + 1 ? { ...a.bound, until: a.bound.until - 1 } : null) : a.bound)
/** The armor that something flying one way meets on this great ship, by that way against its face: from behind, on a side, on the bow, on a side. A bow wears. */
const FACED = ['stern', 'port', 'bow', 'starboard'], armor = (q, way) => C.barelyAt(q, FACED[way])
/** The parts of a great ship a small one can lie beside: its bays, its bow, its stern. */
const WHERE = [0, 1, 2, 3, 4, 5, 'bow', 'stern'], SIDES = [{ side: 'stern', where: ['stern'] }, { side: 'port', where: [0, 1, 2] }, { side: 'starboard', where: [3, 4, 5] }, { side: 'bow', where: ['bow'] }]
/** Can ship p get beside that part of the other: { there: it is there already }, or null. to: what ways() gave for it. */
const besideHim = (s, where, to, p) => (partOf(s.him, p.x, p.y) === where ? { there: true } : comes(s, p, himAt(s, where), to) ? { there: false } : null)
const rel = (a, x, y) => { const [dx, dy] = D[a.face], p = x - a.x, q = y - a.y; return [p * dx + q * dy, q * dx - p * dy] }
/** Long side to long side, the same way, and no further off than Fire reaches from middle to middle. */
const abreast = (a, b) => { const [t, o] = rel(a, b.x, b.y); return a.face === b.face && Math.abs(o) <= C.RULES.reach + 2 && Math.abs(t) <= 6 }
/** The places for a mine that he comes over if he goes on as he goes, the soonest first, and then those a swing would bring him over; else the one nearest to his way. Not where he lies already when it is there. */
function layMine(s, c, all) {
  const me = next(s, s), his = next(s.him, s), then = next(his, s), on = (a, [x, y]) => M.on(a, x, y), turn = (by) => (his.helm ? null : next({ ...his, helm: { by, in: 1 } }, s)), ways = [then, next(then, s), turn(-1), turn(1)].filter(Boolean), out = [], rest = []
  for (const [key] of all) { const [, , b, far] = key.split(':'), at = C.berth(me, +b, +far); if (on(his, at)) continue; const i = ways.findIndex((w) => on(w, at)); if (i >= 0) out.push([i, key]); else rest.push([Math.abs(at[0] - then.x) + Math.abs(at[1] - then.y), key]) }
  const l = out.length ? out : rest; return l.sort((a, b) => a[0] - b[0]).slice(0, out.length ? 5 : 1).map(([, key]) => [key])
}
/** The guns that go out by these keys (Loose Cannon), each sent beside one side of his and set off there. */
function fires(s, keys) { const c = C.clone(s); if (!keys.every((k) => G.act(c, k))) return []; const n = c.ships.length - s.ships.length; return SIDES.flatMap((q) => { const d = C.clone(c), l = []; for (let i = 1; i <= n; i++) { const w = q.where.find((w) => G.act(d, `send:new${i}:him:${w}`)); if (w !== undefined) l.push(`send:new${i}:him:${w}`) } return l.length ? [[...keys, ...l, ...(C.canFire(d) ? ['fire'] : [])]] : [] }) }
/** Every way a card can be played; a flight that leaves at once can go to the other at once, to an empty bay of each side before a full one. */
function lays(s, c) {
  const out = G.lays(s, c), K = C.CARDS[c.id]; if (K.mine) return layMine(s, c, out); if (K.order === 'gun') return out.flatMap((keys) => (keys.length > 1 ? [keys] : [keys, ...fires(s, keys)])); if (K.hauls && K.at === 'once') return out.flatMap((keys) => [keys, ...takes(M, s, keys[0])]); if (K.at !== 'once' || !K.hits || Math.abs(s.x - s.him.x) + Math.abs(s.y - s.him.y) > K.go + 9) return out
  const from = out.find((l) => l.length === 1); if (from) for (const q of SIDES) { const w = q.where.find((b) => typeof b !== 'number' || !s.him.bays[b]) ?? q.where[0]; out.push([from[0], `send:new:him:${w}`]) }
  return out
}
/** A number out of what only the one in this chair knows, the same for the same state: the hand, and how both lie. */
const mixed = (s) => { let h = 2166136261; for (const v of [s.turn, s.x, s.y, s.him.x, s.him.y, s.lights, s.him.lights, ...s.hand.map((c) => c.id + c.uid)]) for (const ch of String(v)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return h }
/** Nobody knows what will be drawn: both piles are dealt anew, and the other is given as many cards of theirs as they hold. */
function blind(from) {
  const s = C.clone(from), h = s.him; s.seed = mixed(from); s.deck = C.shuffle(s, s.deck.sort()); h.deck = C.shuffle(s, h.deck.sort())
  if (!h.hand.length) for (let i = 0; i < (h.held ?? 0) && h.deck.length; i++) h.hand.push({ uid: `o${i}`, id: h.deck.pop() })
  return s
}
/** The cells a torpedo comes to in three turns, `[x, y, the turn, which way it flies]`: the ground stops it, and near the mass it turns. */
function flies(s, p) {
  const out = [], q = { ...p }
  for (let turn = 1; turn <= 3; turn++) {
    const ice = C.rubbleIn(s, turn - 1); let [dx, dy] = D[q.face]; for (let i = 0; i < q.run; i++) { if (q.turns) { const face = heading(s, q, q.run - i, turn - 1); if (face !== q.face) { q.face = face; q.turns--; [dx, dy] = D[face] } } q.x += dx; q.y += dy; if (C.inMass(s, q.x, q.y) || ice.includes(q.y * C.W + q.x)) return out; out.push([q.x, q.y, turn, q.face]) }
    const to = rule(s).pulls?.(s, q, null); if (to) { q.x += to[0]; q.y += to[1]; if (to[0] || to[1]) out.push([q.x, q.y, turn, to[0] ? 1 - to[0] : 2 - to[1]]) }
    if (s.mass && !q.bent && C.fromMass(s, q.x, q.y) <= C.RULES.mass) { const by = Math.sign((s.mass[1] - q.y) * dx - (s.mass[0] - q.x) * dy); if (by) { q.face = (q.face + by + 4) % 4; q.bent = 1 } }
  }
  return out
}
export const M = { ...G, flies, turned, swap, blind, mixed, next, armor, WHERE, besideHim, rel, lays, D,
  him: (s) => s.him, ships: (s, mine) => (mine ? s.ships : s.him.ships), torps: (s, mine) => s.torps.filter((p) => !!p.mine === !!mine && p.kind === 'torpedo'),
  sides: (s) => SIDES.map((q) => ({ ...q, armor: C.barelyAt(s.him, q.side) })),
  /** The long side of the other that looks at the one in the chair, where both lie after this turn: { side, abreast }, or null when it is the bow or the stern. */
  faces: (s) => { const h = next(s.him, s), q = next(s, s), [t, o] = rel(h, q.x, q.y); return Math.abs(o) < 3 || Math.abs(t) > 12 ? null : { side: o < 0 ? 'port' : 'starboard', abreast: abreast(q, h) } },
  /** The swing that lays the one in the chair abreast of the other, if the other goes on as it goes: -1 or 1, or undefined. */
  turnsIn: (s) => { const q = next(s, s), h = next(next(s.him, s), s); return s.helm ? undefined : [-1, 1].find((by) => abreast(next({ ...q, helm: { by, in: 1 } }, s), h)) },
  /** Which side of a great ship a place beside it belongs to, as it stands in a key: a bay, bow or stern. */
  sideOf: (where) => SIDES.find((q) => q.where.some((w) => String(w) === where))?.side,
  /** The key with which p comes to side q of the other, `to` being what ways() gives for it: '' when it is there, null when it cannot: beside an empty bay before a full one, for there it is the hull that is hit. */
  reaches: (s, p, q, to) => { const l = q.where.map((w) => ({ w, at: besideHim(s, w, to, p) })).filter((e) => e.at); if (!l.length) return null; const e = l.find((e) => e.at.there) ?? l.find((e) => typeof e.w === 'number' && !s.him.bays[e.w]) ?? l[0]; return e.at.there ? '' : `him:${e.w}` },
  /** What a gun that is out brings when it goes off (Loose Cannon), and whether anybody lies there for it to go off at. */
  loose: shotFrom, atHim: (s, p) => !!mark(s, p),
  on: (a, x, y) => { const [t, o] = rel(a, x, y); return Math.abs(t) <= 3 && Math.abs(o) <= 1 },
  /** A gun in a bay that sleeps can be woken at any time for no order: it is worth what it would be awake, or whoever looks ahead wakes them all at once for nothing (28 December 2026). */
  brings: (a, b) => C.count(a.bound?.asleep?.[b] ? { ...a, bound: { ...a.bound, asleep: a.bound.asleep.map((q, i) => (i === b ? 0 : q)) } } : a, b), sweeps: C.sweeps,
  /** Not into the mass where the swing would come at once and be stopped: that is an order for nothing, and the way of this turn with it. */
  maySwing: (s, w) => !w || (C.canWheel(s, w) && !(C.quick(s, w) && !C.barred(s.mass, s, w, 0)[0])),
  /** Near the mass this swing comes with this turn and not with the next. */
  atOnce: (s, w) => !!w && C.quick(s, w),
  /** The turn is over and these two swings had been ordered in it. */
  swung: (s, w, h) => { if (w && !s.helm) s.helm = { by: w, in: 1 }; if (h && !s.him.helm) s.him.helm = { by: h, in: 1 } },
}
