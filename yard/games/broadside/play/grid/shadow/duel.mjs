// The match: a second great ship and whoever commands it, by the same rules (../../../duel.md). The state holds her side as it always did and his in `him`.
// `them` changes the two over, does something in his chair and changes them back. So whatever is written for her in core.mjs and ships.mjs serves him too, and nothing about him stands twice.
// Only the end of a turn knows both: each step is first looked at from both chairs, and only then is done what was seen. So nobody is first.
import { B, CARDS, D, MIDDLE, PARTS, RULES, W, barred, beam, bears, bound, cell, chants, clone, course, dawns, deal, dragged, drawn, fill, drives, flanks, follow, gripped, gunsOf, her, inMass, keeps, lapses, lasting, longOf, loses, lying, moved, pace, quick, reached, say, scrapes, shoots, shuffle, sweep, swings, torpedoes, under, wake, went, throttles, spared } from './core.mjs'
import { along, bays, budge, fights, hurt, lose, mayOut, mines, out, rails, rehang, rel, rounds, scraps, settled, shipIn } from './ships.mjs'
import { come, settle, spot, theyAim, theyFire, theyGo, tight } from './foes.mjs'
import { rule } from './ends/index.mjs'
import { reaps, sweepsOut } from './arms.mjs'

/** What each of the two has for itself. Everything else is there once. */
const SIDE = ['x', 'y', 'face', 'lights', 'lightsMax', 'parts', 'speed', 'dash', 'slide', 'rung', 'orders', 'crew', 'still', 'helm', 'fire', 'bays', 'tube', 'guns', 'shut', 'shuts', 'ships', 'gone', 'dead', 'hand', 'deck', 'pile', 'again', 'rerun', 'thrown', 'seam', 'kept', 'tugged', 'stuck', 'took', 'worn', 'seal', 'aim', 'aimed', 'grip', 'bound', 'call', 'wait', 'salvo']
export function swap(s) {
  const h = s.him; let v // every name of SIDE, one by one and not in a loop: whoever looks ahead does this all the time, and the loop was a quarter of a captain's thinking
  v = s.x; s.x = h.x; h.x = v; v = s.y; s.y = h.y; h.y = v; v = s.face; s.face = h.face; h.face = v; v = s.lights; s.lights = h.lights; h.lights = v;
  v = s.lightsMax; s.lightsMax = h.lightsMax; h.lightsMax = v; v = s.parts; s.parts = h.parts; h.parts = v; v = s.speed; s.speed = h.speed; h.speed = v;
  v = s.dash; s.dash = h.dash; h.dash = v; v = s.slide; s.slide = h.slide; h.slide = v; v = s.rung; s.rung = h.rung; h.rung = v; v = s.orders; s.orders = h.orders; h.orders = v; v = s.helm; s.helm = h.helm; h.helm = v;
  v = s.fire; s.fire = h.fire; h.fire = v; v = s.bays; s.bays = h.bays; h.bays = v; v = s.tube; s.tube = h.tube; h.tube = v; v = s.guns; s.guns = h.guns; h.guns = v; v = s.shut; s.shut = h.shut; h.shut = v; v = s.shuts; s.shuts = h.shuts; h.shuts = v;
  v = s.ships; s.ships = h.ships; h.ships = v; v = s.gone; s.gone = h.gone; h.gone = v; v = s.dead; s.dead = h.dead; h.dead = v;
  v = s.hand; s.hand = h.hand; h.hand = v; v = s.deck; s.deck = h.deck; h.deck = v; v = s.pile; s.pile = h.pile; h.pile = v; v = s.again; s.again = h.again; h.again = v;
  v = s.rerun; s.rerun = h.rerun; h.rerun = v; v = s.thrown; s.thrown = h.thrown; h.thrown = v; v = s.seam; s.seam = h.seam; h.seam = v; v = s.kept; s.kept = h.kept; h.kept = v; v = s.tugged; s.tugged = h.tugged; h.tugged = v; v = s.stuck; s.stuck = h.stuck; h.stuck = v; v = s.took; s.took = h.took; h.took = v; v = s.worn; s.worn = h.worn; h.worn = v; v = s.seal; s.seal = h.seal; h.seal = v;
  v = s.aim; s.aim = h.aim; h.aim = v; v = s.aimed; s.aimed = h.aimed; h.aimed = v; v = s.crew; s.crew = h.crew; h.crew = v; v = s.still; s.still = h.still; h.still = v; v = s.grip; s.grip = h.grip; h.grip = v; v = s.bound; s.bound = h.bound; h.bound = v; v = s.call; s.call = h.call; h.call = v; v = s.wait; s.wait = h.wait; h.wait = v; v = s.salvo; s.salvo = h.salvo; h.salvo = v;
  const f = s.foes; s.foes = s.mates; s.mates = f; for (const p of s.torps) p.mine = p.mine ? 0 : 1 // small foes are his friends: in his chair they only lie in the way
  s.chair ^= 1; if (s.over === 'won' || s.over === 'lost') s.over = s.over === 'won' ? 'lost' : 'won'
  return s
}
/** What a fight that an earlier build saved does not know, for her and for him: none of it had happened yet. The same state back when it lacks nothing. Whoever gives SIDE a new name that is read before a turn has ended puts it here. */
const LATER = { guns: () => Array(6).fill(null), worn: () => 0, grip: () => 0, tube: () => null, bound: () => null, thrown: () => null, slide: () => 0, seam: () => 0, kept: () => ({}), call: () => null, wait: () => 0, salvo: () => 0 }
/** Until 2026-12-23 a ship came aboard when the turn ended and lay in a bay till then: in such a save it is aboard. */
const docked = (q) => { const all = q.ships.filter((p) => p.bay != null); return all.length ? { ships: q.ships.filter((p) => p.bay == null), bays: q.bays.map((c, b) => (all.some((p) => p.bay === b) ? null : c)), hand: [...q.hand, ...all.map((p) => ({ uid: `h${p.id}.h0`, id: p.card, home: 1, free: 0 }))] } : {} }
export function whole(s) {
  if (s.launch !== undefined) { const { launch, ...q } = s; return whole({ ...q, works: { catapult: launch } }) } // for some hours of 2026-12-23 the Launch Rail alone worked on the bay it hung at
  const lacks = (q) => ({ ...Object.fromEntries(Object.entries(LATER).flatMap(([k, v]) => (q[k] === undefined ? [[k, v()]] : []))), ...docked(q) }), a = lacks(s), b = s.him ? lacks(s.him) : {}; return Object.keys({ ...a, ...b }).length ? { ...s, ...a, ...(s.him && { him: { ...s.him, ...b } }) } : s
}
/** Do this from the other chair. What is told meanwhile is told in the words of this one. */
export function them(s, fn) { if (!s.him) return undefined; swap(s); chants(); const out = fn(s); chants(); swap(s); return out }
const both = (s, fn) => { fn(s); them(s, fn) }
export const turned = (s) => swap(clone(s))
export const sealed = (s) => (s.him?.helm?.in ?? 0) >= 2
/** The state without his sealed swing: what comes after this turn is told as if she and he went straight on. */
export const open = (s) => (sealed(s) ? { ...s, him: { ...s.him, helm: null } } : s)
/** What the one in this chair can know. A sealed swing is not in it, and the order it took is not missing either. */
export function veiled(s) { const c = clone(open(s)); if (!c.him) return c; const h = c.him; h.deck = [...h.deck, ...h.hand.map((q) => q.id)].sort(); h.held = h.hand.length; h.hand = []; if (sealed(s)) h.orders++; if (h.call) h.call = null /* a side she has named he does not know of, or he would swing the other way */; c.seed = 1; return c }

/** He takes his place. far: so many turns he looks ahead. at: [ahead of her, to her starboard, face against hers]; m, a: how the seed has turned and moved everything that is there (`stand`), him with it. fixed: turned with it and not moved, for whom one space to the side is another match. */
export function seat(s, [m, a], { hull = 12, deck, parts = [], at = [17, 5, 2], temper = '', name = '', who = '', great = '', form = 1, stays = 0, far = 3, last = null, then = null, chase = null, later = null, end = null, fixed = 0, orders = RULES.orders }) {
  const [t, o, f] = at, [x, y] = cell(s, t, o * m + (fixed ? 0 : a)), face = (s.face + (m < 0 && f % 2 ? 4 - f : f)) % 4
  s.him = { x, y, face, lights: hull, lightsMax: hull, parts, speed: RULES.ahead, dash: 0, slide: 0, rung: 0, orders, crew: orders, still: 0, helm: null, fire: 0, bays: Array(6).fill(null), tube: null, guns: Array(6).fill(null), shut: Array(6).fill(null), shuts: Array(6).fill(null), ships: [], gone: [], dead: [], hand: [], deck: shuffle(s, deck.slice()), pile: [], again: 0, rerun: 0, salvo: 0, wait: 0, thrown: null, seam: 0, kept: {}, call: null, tugged: 0, stuck: 0, seal: 0, aim: 0, aimed: 0, took: {}, worn: 0, grip: 0, bound: null }
  s.mates = []; s.chair = 0; s.captain = { name, who, great, form, temper, stays, far, last, then, chase, later, ...(end && { end }), deck: deck.slice() }; s.waits = 1
  them(s, () => fill(s))
}

// ---------------------------------------------------------------- the end of a turn, for both
/** Who is lost. When both are, she is not: she holds together with 1 hull. (The keeper and the lead, 2026-12-23: a run had ended on a turn in which both fell.) */
const captainOf = (s) => (s.chair ? s : s.him)
export function judge(s) {
  if (s.over) return true
  if (captainOf(s).lights <= 0) rule(s).falls?.(s) // he may be more than this one hull
  const all = [['him', s.him], ['me', s]]; if (all.every(([, q]) => q.lights <= 0)) { const [id, she] = all[s.chair ? 0 : 1]; she.lights = 1; say({ t: 'holds', id }) }
  for (const [id, q] of all) if (q.lights <= 0) { s.over = id === 'me' ? 'lost' : 'won'; say({ t: 'gone', id, at: [q.x, q.y], why: 'destroyed' }) }
  return !!s.over
}
/** Half of his hull is gone: that is the wall the board draws in it (words.mjs, lasts). */
const halved = (q) => q.lights * 2 <= q.lightsMax
/** None of his ships is out. Then he does not hold out until the clock calls him beaten: when a turn ends so, he breaks at that wall. Whoever holds the end of an act has no wall.
 *  Not "none left": one that lay in his hand while guns filled all six bays kept him whole for seven turns (24 December 2026). */
export const alone = (s) => !!RULES.breaks && !s.captain.stays && !captainOf(s).ships.some((p) => p.card !== 'claw')
/** He breaks at the wall. What is left of his hull goes with it, and it is told like every loss. */
function gives(s) { const q = captainOf(s); if (!alone(s) || !halved(q)) return false; say({ t: 'breaks', id: s.chair ? 'me' : 'him', dmg: q.lights }); q.lights = 0; return judge(s) }
/** Whoever lies in wait has waited long enough: from that turn on, or as soon as she is that near, he is another (captains.mjs, `then`). */
function springs(s) { const { from, near, temper } = s.captain.then; if (s.turn >= from || Math.max(Math.abs(s.x - s.him.x), Math.abs(s.y - s.him.y)) <= near) s.captain = { ...s.captain, temper, then: null } }
/** Whoever stays has kept away long enough: from turn 12 on he comes at her, and every turn it matters more to him; from turn 16 on he makes one space more than she does, for of two that are as fast the one who runs is never met.
 *  (On Regular one Carrier stood at turn 40 with 5 hull, 23 December.) */
function comes(s) {
  const { last } = s.captain, n = s.turn - RULES.lasts; s.captain = { ...s.captain, temper: { ...last, pull: last.pull + n / 2, care: Math.max(last.bite / 2, last.care - n / 2) } }
}
/** What closes, opens or comes aboard in the middle of a match and is told from the start (captains.mjs, `later`): from that turn on he has these parts as well. takes: so many of his orders it takes in that turn. (The Other One; letter 36 of the lead, 23 December 2026: "what grows, grows from turn five on".) */
function grows(s) { const { parts, takes = 0 } = s.captain.later; s.captain = { ...s.captain, later: null }; them(s, () => { s.orders -= takes; for (const id of parts) { s.parts = [...s.parts, id]; say({ t: 'order', is: 'done', what: 'part', id, in: 0 }) } }) }
/** He makes the speed he hunts at. */
function chases(s) { const to = hunts(s, s.him.speed, s.speed, s.turn), by = to - s.him.speed; if (by) them(s, () => { s.speed = to; say({ t: 'order', is: 'begins', what: 'speed', by, in: 1, now: true }) }) }
/** The speed of a captain in that turn, his own and hers given: what is told of the turn after this one reckons with it (cone, also). */
const hunts = (s, his, hers, turn) => (turn >= (s.captain.chase ?? (s.captain.last ? RULES.hunts : Infinity)) ? Math.max(his, Math.min(PARTS.telegraph.fast, hers + 1)) : his)
/** Does a side that she named stand, for the next swing of his? In the turn in which that comes `right` says what came of it. It is over as well when he can never swing there again: an arm of his is gone, or he is the back of himself. */
export const calling = (s) => !!s.call && s.call.right === undefined && !!s.him && swings(s.him, s.call.by)
/** The sides she can name, -1 and 1: those he can swing to at all, be it next turn or later. One that stands already only with the better card, and the other one always: it takes the place of the first. */
export const callable = (s, more = 0) => (s.him ? [-1, 1].filter((by) => swings(s.him, by) && !(calling(s) && s.call.by === by && s.call.more >= more)) : [])
/** He swings to that side, and where it is the one she named he has no orders in this turn, or none any more; more: and she has hers twice over. */
function judges(s, by) {
  const { call } = s; if (!calling(s)) return; const right = call.by === by; s.call = { by: call.by, right }; say({ t: 'called', id: 'him', by: call.by, right }); if (right) { s.him.orders = 0; if (call.more) s.orders += s.crew }
}
/** The ship in this chair swings in the turn in which it orders that: with its Bow Thrusters, or near the mass. */
export const named = (s, by) => them(s, () => judges(s, by))
/** A turn begins: a side that was named stands until he swings, and a swing that he sealed comes now. Not one that a rule drags him into: that is no swing of his. */
function calls(s) {
  if (!s.call) return; if (!calling(s)) { s.call = null; return }
  if (s.him.helm?.in === 1 && !gripped(s.him)) judges(s, s.him.helm.by)
}
export function match(s, weigh) {
  both(s, () => { if (s.helm && !gripped(s)) { s.helm.in--; say({ t: 'order', is: s.helm.in ? 'begins' : 'done', what: 'wheel', by: s.helm.by, in: s.helm.in }) } })
  rule(s).swings?.(s)
  for (let i = 0, n = Math.max(rounds(s), rounds(s.him)); i <= n; i++) fights(s, i)
  both(s, rails); both(s, drawn); both(s, scraps); torpedoes(s); both(s, mines); tight(s); theyFire(s); if (captainOf(s).lights <= 0 && judge(s)) return s // he is lost before his guns go off; she, lost by now, still goes and fires: all of a turn is at once
  theyGo(s); go(s); both(s, sweep); if (judge(s)) return s
  moved(s); both(s, bays); if (judge(s)) return s // out of a tube a torpedo hits at once when their bows touch
  come(s)
  if (gives(s)) return s
  s.turn++; both(s, keeps); both(s, () => { s.worn = (s.worn ?? 0) + (s.took.plates ?? 0); lapses(s); s.shut = s.shuts; s.shuts = s.shut.map((q) => (q === 'taken' ? q : null)); s.orders = s.crew + spared(s); if (s.still) s.still--; if (s.grip && !--s.grip) them(s, () => { const p = s.ships.find((q) => q.card === 'claw'); if (p) lose(s, p, 'spent') }); else if (s.grip === CARDS.grapple.turns) them(s, () => rehang(s)) })
  dawns(s); both(s, calls)
  if (!s.captain.stays && (s.turn > RULES.lasts || Math.max(Math.abs(s.x - s.him.x), Math.abs(s.y - s.him.y)) > RULES.apart)) { const beaten = s.turn > RULES.lasts && halved(s.him); s.over = beaten ? 'won' : 'away'; say({ t: 'away', beaten }) } // he breaks off, and with half his hull gone he is beaten
  if (!s.over) rule(s).turns?.(s)
  if (s.captain.later && s.turn >= s.captain.later.from) grows(s) // whoever looks ahead sees it too
  if (s.over || weigh) return s
  if (s.captain.then) springs(s)
  if (s.captain.last && s.turn >= RULES.lasts) comes(s)
  chases(s)
  if (s.captain.stays && s.turn >= RULES.lasts && s.turn % 2 === 0) them(s, () => { if (out(s) < mayOut(s)) shipIn(s, 'corvette', cell(s, -5, 0)) }) // never more than he may have out
  theyAim(s)
  both(s, () => { deal(s) })
  follow(s); spot(s); settle(s); s.waits = 1
  return s
}

// ---------------------------------------------------------------- two great ships go
const meet = (a, b) => a.some((n) => b.includes(n))
/** What the one in this chair does with this space: the cells it covers meanwhile, those its bow comes into, and where it lies then. */
function wants(s, by, moves) {
  const p = her(s), now = B.nums(p), halted = moves && !!s.mass && !barred(s.mass, s, by, by ? 0 : 1)[by ? 0 : 1]; if (!moves || halted) return { now, covers: now, bow: [], to: null, halted }
  if (!by) { const side = beam(s), q = B.goes(p, side); return { now, covers: B.nums({ ...p, at: q.at }), bow: side ? [] : q.nums, to: { at: q.at, face: s.face }, way: bears(s), side } }
  const q = B.turnsBy(p, by), [ax, ay] = D[s.face], [bx, by1] = D[q.face]
  return { now, covers: [...now, ...q.nums], bow: q.nums.filter((n) => (n % W - s.x) * (ax + bx) + (Math.floor(n / W) - s.y) * (ay + by1) > 0), to: { at: p.at, face: q.face }, way: q.face, by, over: q.nums }
}
const sideOf = (s, way) => ['stern', 'port', 'bow', 'starboard'][(way - s.face + 4) % 4]
/** No bow goes before it: a swing, or a ship that goes sideways. Whoever lies there stops it. */
const blind = (q) => !!(q.by || q.side)
/** Space by space, together. After each space loaded guns go off, of both at once. Whoever's bow meets the other rams and stands. */
function go(s) {
  const chairs = (fn) => { const a = fn(s, 0), b = them(s, () => fn(s, 1)); return [a, b] }
  const guns = chairs(() => gunsOf(s)), by = chairs(() => (s.helm && s.helm.in === 0 ? s.helm.by : 0)), far = chairs((_, i) => (by[i] ? 1 : pace(s))), stands = [false, false], dark = chairs(() => course(s, s.helm && s.helm.in === 0 ? s.helm.by : 0).swept)
  const fire = () => { if (!guns.some((g) => g.brings.some(Boolean))) return; const all = chairs((_, i) => shoots(s, guns[i])); if (all[0].length || all[1].length) chairs((_, i) => { for (const shot of all[i]) shot() }) } // with no gun loaded nobody changes chairs for it: that is what a turn's end does most
  const hit = (i, fn) => (i ? them(s, fn) : fn(s))
  fire()
  chairs((_, i) => { if (by[i] && !s.helm) { by[i] = 0; far[i] = pace(s); dark[i] = course(s, 0).swept } }) // an arm that these guns broke off took the swing with it (ends/rake.mjs)
  const burns = [drives(s) && !by[0], drives(s.him) && !by[1]], takes = [Math.abs(s.slide) > 1, Math.abs(s.him.slide) > 1]; let pushes = 0
  for (let k = 0; k < Math.max(...far); k++) {
    const w = chairs((_, i) => wants(s, k ? 0 : by[i], k < far[i] && !stands[i])); let ram = null, on = -1, off = -1 // on: whose bow drives on. off: whose side takes the other along
    if (s.mass) chairs((_, i) => { if (w[i].halted) { stands[i] = true; say({ t: 'held', id: 'me', by: 'mass' }) } }) // the mass lets nobody past
    if (meet(w[0].covers, w[1].covers)) {
      const a = meet(w[0].bow, w[1].covers), b = meet(w[1].bow, w[0].covers)
      if (a && b) ram = 'both'; else if (a || b) ram = a ? 0 : 1
      if (burns[0] !== burns[1]) on = ram === 'both' ? (w[burns[0] ? 1 : 0].by ? -1 : burns[0] ? 0 : 1) : ram !== null && burns[ram] ? ram : -1
      if (ram === null) off = w.findIndex((q, i) => q.side && takes[i])
      if (a || !b) { if (a || (blind(w[0]) && off !== 0)) { stands[0] = on !== 0; w[0] = { ...w[0], covers: w[0].now, to: null } } }
      if (b || !a) { if (b || (blind(w[1]) && off !== 1)) { stands[1] = on !== 1; w[1] = { ...w[1], covers: w[1].now, to: null } } }
      chairs((_, i) => { if (stands[i] && ram === null && blind(w[i]) && !w[i].to) say({ t: 'held', id: 'me', by: 'him' }) }) // her stern finds no room: she does not swing, or she comes against him with her side
      if (off >= 0) w[off] = { ...w[off], covers: w[off].now, to: null } // the other one goes first
      if (meet(w[0].covers, w[1].covers)) for (const i of [0, 1]) { stands[i] = on !== i && !(w[i].side && takes[i]); w[i].to = null } // no room for the other either
    }
    const was = chairs((_, i) => {
      if (!w[i].to) return null
      const now = w[i].now; [s.x, s.y] = w[i].to.at; if (w[i].by) { s.face = w[i].to.face; s.took.swung = w[i].by; say({ t: 'turn', id: 'me', at: [s.x, s.y], face: s.face, by: w[i].by, pivot: 0 }) } else say(went(s))
      return now
    })
    chairs((_, i) => { if (by[i] && !k) s.helm = s.helm.then ?? null; if (was[i]) w[i].by ? settled(s) : along(s, !!was[1 - i]) })
    chairs((_, i) => { if (was[i]) { under(s, w[i].by ? w[i].over : B.nums(her(s)), dark[i]); if (w[i].by) scrapes(s, w[i].over, w[i].by); flanks(s, B.nums(her(s))); wake(s, was[i]) } })
    if (was[1]) rule(s).went?.(s, was[1], w[1].by ?? 0)
    chairs((_, i) => { if (was[i] && !w[i].side) reaps(s, w[i].by ?? 0) })
    if (on >= 0) { if (!hit(1 - on, () => pushed(s, w[on].way, ram === 'both', pushes++))) stands[on] = true; else hit(on, () => { const was = B.nums(her(s)), { at } = B.goes(her(s)); if (meet(B.nums({ ...her(s), at }), B.nums(her(s.him)))) return; [s.x, s.y] = at; say({ t: 'go', id: 'me', at: [s.x, s.y] }); along(s); under(s, B.nums(her(s)), dark[on]); wake(s, was) }) }
    else if (off >= 0) stands[off] = !hit(off, () => presses(s, dark[off]))
    else if (ram === 'both') { s.still = s.him.still = 2; const [mine, other] = chairs(() => loses(s, costs(s))); say({ t: 'ram', by: 'both', to: 'both', side: 'bow', dmg: mine, cost: other, swings: w.map((q) => q.by || 0) }) }
    else if (ram !== null) hit(1 - ram, () => rammed(s, w[ram].way, w[ram].by || 0))
    if (captainOf(s).lights <= 0) return
    fire()
  }
  chairs(() => sweepsOut(s))
}
/** What a ram costs the one who rams, and bow against bow both do. (At 3 each, whoever has 12 hull went bow to bow with everybody lighter: 23 December.) */
const costs = (h) => (h.parts.includes('ram') ? 0 : RULES.ramCost)
/** The other one's bow has gone into the ship in this chair, along `way`: past any armor, and it is pushed a space. */
function rammed(s, way, by) {
  const n = loses(s, s.him.parts.includes('ram') ? PARTS.ram.hits : RULES.ram), cost = them(s, () => loses(s, costs(s)))
  say({ t: 'ram', by: 'him', to: 'me', side: sideOf(s, way), dmg: n, cost, swings: [by] }); s.him.still = 2; reached(s, sideOf(s, way), Infinity)
  budge(s, D[way], 'him')
}

/** The other one's bow has gone into the ship in this chair under the upgraded Full Burn, and drives on: this ship is pushed before it, a space at a time. The first time it is a ram like any other, bow against bow excepted; every space after that takes its own. Whether there was room.
 *  (The lead, 23 December 2026: "where a deck has no turn that makes one laugh, change ONE card so that it has". The deck of the ram had its bow in him once in four matches and won 21 of 100.) */
function pushed(s, way, bow, had) {
  const first = !bow && !had, n = loses(s, !first ? CARDS.ahead2.pushes : s.him.parts.includes('ram') ? PARTS.ram.hits : RULES.ram), cost = first ? them(s, () => loses(s, costs(s))) : 0
  say({ t: 'ram', by: 'him', to: 'me', side: sideOf(s, way), dmg: n, cost, swings: [0], ...(bow && { bow: 1 }) }); reached(s, sideOf(s, way), Infinity); if (bow && !s.still) s.still = 2
  s.him.still = 2; return budge(s, D[way], 'him')
}

/** Sidestep, upgraded: the ship in this chair goes its space to the side when the other one has gone, and whoever still lies there is taken along: a space, and so much of its hull, past any armor. false: there was no room for that. */
function presses(s, dark) {
  const was = B.nums(her(s)), { at } = B.goes(her(s), beam(s)), way = bears(s)
  if (meet(B.nums({ ...her(s), at }), B.nums(her(s.him))) && !them(s, () => taken(s, way))) { say({ t: 'held', id: 'me', by: 'him' }); return false }
  [s.x, s.y] = at; say(went(s)); along(s); under(s, B.nums(her(s)), dark); flanks(s, B.nums(her(s))); wake(s, was); return true
}
function taken(s, way) {
  if (!budge(s, D[way], 'him')) return false
  const n = CARDS.side2.pushes, [x, y] = cell(s, 0, 0), dmg = loses(s, n); say({ t: 'hit', by: 'side', to: 'me', bay: -1, dmg, n, stopped: 0, cell: [x - D[way][0], y - D[way][1]], his: 1 }); return true
}

// ---------------------------------------------------------------- what is told of him
/** Where the one in the other chair can lie after the turn after this one, as things stand: only what is possible for anybody who has seen what was spent in the open. at: where he lies after this turn { x, y, face, still }.
 *  mine: her own, by what she has ordered and still can. sweeps: every space it passes over on that way, for what lies there is crushed; reckoned in the middle of the board, for two turns on she may lie outside the window. */
export function cone(s, at, mine = false) {
  if (gripped(at)) { const [dx, dy] = at.drawn ?? [0, 0], then = { ...(mine ? s : s.him), ...at, x: at.x + dx, y: at.y + dy, dash: 0, slide: 0, mass: s.mass }, cells = footprint(s, then, !mine, 0); return [{ by: 0, cells, sweeps: rule(s).pulls ? overs(hull(then), cells) : cells }] } // held: it lies where it lies, or where a refitted Grapple draws it, unless it breaks the Grapple (also). The rule of an end draws it all the same, out of where it lies
  const own = mine ? s : s.him, waits = gripped(own) /* a swing half done waits as long as a Grapple holds it, and comes in the first turn in which it is free */, h = bounded(!!s.chair === mine ? { ...own, speed: hunts(s, own.speed, mine ? s.him.speed : s.speed, s.turn + 1) } : own, at), can = s.shown && !mine ? [h.helm?.in > 1 ? h.helm.by : 0] /* looked back on: his sealed swing is open (../board/back.js) */ : mine ? (s.helm ? [(waits ? s.helm.in === 1 : s.helm.in > 1) ? s.helm.by : 0] : s.orders <= 0 ? [0] : any(h)) : h.helm && !sealed(s) ? [waits && swings(h, h.helm.by) ? h.helm.by : 0] : (sealed(s) ? h.orders + 1 : h.orders) <= 0 ? [0] : any(h).filter((by) => (!by || swings(own, by)) /* what he could not order this turn does not come in the next */ && !quick({ ...h, mass: s.mass }, by)) /* near the mass that swing is seen, and comes at once */, then = { ...h, ...at, dash: 0, slide: 0, mass: s.mass, bound: lasting(h, s.turn + 1) }
  return ways(s, can, mine).map(({ by, ...more }) => ({ by, ...more, cells: footprint(s, then, !mine, by), sweeps: passes(course({ ...then, x: MIDDLE[0], y: MIDDLE[1], mass: s.mass && [s.mass[0] - then.x + MIDDLE[0], s.mass[1] - then.y + MIDDLE[1]] }, by).swept).map(([x, y]) => [x - MIDDLE[0] + then.x, y - MIDDLE[1] + then.y]) })).map((w) => (rule(s).pulls ? { ...w, sweeps: overs(w.sweeps, w.cells) } : w))
}
/** The spaces a swing to that side takes him over from where he lies then, whether or not he can order one now. */
export const turning = (s, at, by) => passes(course({ ...s.him, ...at, dash: 0, slide: 0, still: 0, grip: 0, helm: null, mass: null, x: MIDDLE[0], y: MIDDLE[1] }, by).swept).map(([x, y]) => [x - MIDDLE[0] + at.x, y - MIDDLE[1] + at.y])
/** What a great ship does with each of these swings of its own when the rule of an end can drag it: with none of its own it goes ahead, or swings as the other one does. `drag` marks those. Of hers that is known, for it is open; of his every swing he can have ordered. */
const ways = (s, can, mine) => {
  const own = can.map((by) => ({ by })); if (!can.includes(0) || !rule(s).drags) return own
  const other = !mine || s.chair ? [dragged(s, !mine, 2)] : sealed(s) || !s.him.helm ? ((sealed(s) ? s.him.orders + 1 : s.him.orders) <= 0 || !dragged({ ...s, him: { ...s.him, helm: { by: 1, in: 2 } } }, false, 2) ? [0] : [-1, 0, 1]) : [dragged(s, false, 2)]
  return [...own.filter((w) => w.by || other.includes(0)), ...other.filter((by) => by && !can.includes(by)).map((by) => ({ by, drag: 1 }))]
}
/** What the rule of an end leaves this great ship once this turn is over, where `at` says it: an arm that breaks off now is gone in the turn after (ends/rake.mjs). */
const bounded = (h, at) => (at.bound === undefined ? h : { ...h, bound: at.bound })
/** What it comes to lie on as the rule of an end moves it, beside what it passes over by itself. */
export const overs = (sweeps, cells) => [...new Map([...sweeps, ...cells].map((c) => [String(c), c])).values()]
const passes = (swept) => { const out = []; for (let n = 0; n < swept.length; n++) if (swept[n]) out.push([n % W, Math.floor(n / W)]); return out }
const any = (h) => [-1, 0, 1].filter((by) => !by || swings(h, by))
/** The cells of a great ship when a turn has ended in which it made a swing, or `go` spaces, and the rule of an end has moved it. Reckoned and not looked up on the board: two turns on she may lie outside the window, and the window follows her there. */
const footprint = (s, p, his, by, go = pace(p)) => {
  [by, go] = barred(p.mass, p, by, bound(p, go))
  const [dx, dy] = D[p.face], q = by ? { ...p, face: (p.face + by + 4) % 4 } : { ...p, x: p.x + dx * go, y: p.y + dy * go }, to = rule(s).pulls?.(s, q, his, p); if (to) { q.x += to[0]; q.y += to[1] }
  return hull(q)
}
const hull = (q) => { const [aft, fore] = longOf(q), out = []; for (let t = aft; t <= fore; t++) for (let o = -1; o <= 1; o++) out.push(cell(q, t, o)); return out }
/** Where else he can lie then, when he gives an order for it next turn: she sees that one before she orders. needs: the part or the card it takes, out of what lies open. */
export function also(s, at) {
  const h = bounded(s.chair ? s.him : { ...s.him, speed: hunts(s, s.him.speed, s.speed, s.turn + 1) }, at), then = { ...h, ...at, dash: 0, slide: 0, mass: s.mass, bound: lasting(h, s.turn + 1) }, had = new Set(), key = (cells) => cells.map(String).sort().join(), sure = cone(s, at), out = [], his = new Set([...h.deck, ...h.pile, ...h.hand.map((c) => c.id)]) /* which cards he has is no secret, only where they are */, card = (id) => [id, `${id}2`].find((c) => his.has(c))
  for (const { cells } of sure) had.add(key(cells))
  const pull = dragged(s, true, 2), add = (by, go, needs) => { by ||= pull; if (by && !swings(then, by)) return; const cells = footprint(s, then, true, by, go), k = key(cells); if (!had.has(k)) { had.add(k); out.push({ by, go, needs, cells }) } }
  if (gripped(at)) { then.grip = 0; const { slow, fast } = PARTS.telegraph; if (!at.still) for (const go of throttles(h) ? [h.speed, h.speed - 1, h.speed + 1] : [h.speed]) if (go === h.speed || (go >= slow && go <= fast)) add(0, go, go === h.speed ? ['free'] : ['free', 'telegraph']); return out } // one hit breaks the Grapple, and then it goes on this very turn; what it has ordered beside that waits
  const over = card('over'), dash = card('ahead'), tugs = h.parts.includes('bowTugs') && !h.tugged, { slow, fast } = PARTS.telegraph
  for (const by of [-1, 1]) if (quick(then, by)) add(by, 0, ['mass'])
  for (const by of [-1, 1]) { if (tugs) add(by, 0, ['bowTugs']); if (over) add(by, 0, [over]) }
  if (throttles(h) && !at.still) for (const go of [h.speed - 1, h.speed + 1]) if (go >= slow && go <= fast) { for (const { by } of sure) add(by, go, ['telegraph']); if (over) for (const by of [-1, 1]) add(by, go, ['telegraph', over]) }
  if (dash && !at.still) { const { go } = CARDS[dash]; add(0, go, [dash]); if (over) for (const by of [-1, 1]) add(by, go, [dash, over]) }
  return out
}
