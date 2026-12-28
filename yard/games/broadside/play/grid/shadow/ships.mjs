// What goes out of her bays and stays out: launched, sent, kept beside her or with a foe, called home, lost. The numbers are in cards.mjs, the order of a turn in core.mjs.
// A ship: { id, kind, card, x, y, face, hull, of: its whole hull, go, fuel, load, guard, sent, back: where it was as the turn began, stays: the id of whom it is with again by itself, last: { id, at } whom it worked on, or was sent to while it rests, on: the id of whom it stays with, 'him' for the other great ship, keep: [ahead, to starboard] beside her or beside him, at: which bay of his, 'bow' or 'stern', held: turns it cannot be sent, prey: the torpedo it is sent for, boarded: turns with that foe, gun: the card of the gun that a Loose Cannon is }.
import { CARDS, PARTS, plain } from './cards.mjs'
import { B, D, IN, ROWS, RULES, W, bayAt, bayHit, bears, berth, blocked, breaks, cell, count, course, farOf, free, gone, grid, her, hitHer, inMass, pace, inRubble, lying, longOf, onwards, parries, parry, reach, say, smallOf, struck, sleeps, sunk, under, wake, watches, wreck } from './core.mjs'
import { FOES, LOOT, cellsOf, fid, midOf, sizeOf, trips, wideOf } from './foes.mjs'
import { them } from './duel.mjs'
import { rule } from './ends/index.mjs'

export const sid = (p) => `s${p.id}`
/** Whoever she has taken is hers when the fight is won (../../run/table.mjs, TAKEN): their kinds, in the order they were taken. What blows up in the taking is nobody's, and he keeps no such list. */
const prize = (s, kind, blows) => { if (!s.chair && !blows && kind !== 'claw') s.prizes = [...(s.prizes ?? []), kind] }
const has = (s, part) => s.parts.includes(part)
const away = (f, x, y) => { let d = 99; for (const [a, b] of cellsOf(f)) d = Math.min(d, Math.abs(a - x) + Math.abs(b - y)); return d }
export const touches = (f, x, y) => away(f, x, y) === 1
const biggest = (a, b) => sizeOf(b) - sizeOf(a) || a.id - b.id
/** A place told from her: [ahead, to starboard]. */
export const rel = (s, x, y) => { const [dx, dy] = D[s.face], a = x - s.x, b = y - s.y; return [a * dx + b * dy, b * dx - a * dy] }
/** A small ship has room here: nobody lies here, rubble or not. */
const room = (v) => !v || v === 2
/** The nearest free place, by rings. */
function near(g, x, y, ok = () => true) {
  for (let r = 0; r < 24; r++) for (let i = -r; i <= r; i++) for (const j of r === Math.abs(i) ? [0] : [r - Math.abs(i), Math.abs(i) - r]) { const a = x + i, b = y + j; if (IN(a, b) && room(g[b * W + a]) && ok(a, b)) return [a, b] }
  return null
}

// ---------------------------------------------------------------- how many, and which bay
const pieces = (id) => CARDS[id].flights ?? 1
/** Five, and what her parts add to that. */
export const mayOut = (s) => s.parts.reduce((n, id) => n + (PARTS[id].out ?? 0), 5)
const outside = (s) => s.ships.reduce((n, p) => n + (p.card !== 'claw' && !p.gun), 0)
/** Ships that are out, and those on their way out. Who waits in a bay for a place is not counted. */
export const out = (s) => Math.min(mayOut(s), outside(s) + s.bays.reduce((n, c) => n + (c?.what === 'out' ? pieces(c.card) : 0), 0))
/** Who lies at this bay and holds it shut, or null: a Boarder, and a Boarding Pod of the other side from its first turn there. */
export const holder = (s, b) => { if (has(s, 'rail')) return null; const p = (s.him?.ships ?? []).find((p) => CARDS[p.card].boards && !p.rests && partOf(s, p.x, p.y) === b), f = !p && s.foes.find((f) => FOES[f.kind].shuts && ROWS[b % 3].some((t) => { const [x, y] = cell(s, t, b < 3 ? -2 : 2); return cellsOf(f).some(([a, c]) => a === x && c === y) })); return p ? sid(p) : f ? fid(f) : null }
const boarded = (s, b) => holder(s, b) !== null
export const shutBy = (s, b) => s.shut[b] ?? (sleeps(s, b) ? 'asleep' : boarded(s, b) ? 'boarded' : null)
export const open = (s, b) => !s.bays[b] && !shutBy(s, b)
/** The bay a part works on that works on one (PARTS, `bay`), or -1: the one it hangs at. A captain's is the bay the table names, always, and so is hers in a match that began before 23 December 2026. One rule for the Launch Rail, the Standing Patrol and the Standing Escort. (The lead, that day: "a place she chooses for a part must mean something".) */
export const worksOn = (s, id) => (!has(s, id) ? -1 : s.chair ? PARTS[id].bay : s.works?.[id] ?? PARTS[id].bay)
/** Can this card go on bay b? Orders are not asked. */
export function fits(s, id, b) {
  const K = CARDS[id]; if (K.order || K.tube || !open(s, b)) return false
  return !(K.gun && b === worksOn(s, 'catapult'))
}
/** Her bow has a tube, and his has one. It takes a torpedo, or the Wrecking Ball, which stays in it, and it is no bay: no Pod holds it, no blow reaches what lies in it, no full side counts it. (The lead, 2026-12-23: bow against bow, three Torpedoes in the hand could only leave sideways, and nobody passed the guns.) */
export const inTube = (s, id) => !!(CARDS[id].torp || CARDS[id].tube) && !s.tube
const whatOf = (K) => (K.ship ? 'out' : K.gun ? 'gun' : K.mine ? 'mine' : 'torpedo')
/** How much a card can take, in its bay and out of it. */
export const hullOf = (id) => (CARDS[id].ship ? CARDS[id].hull : 1)
/** A card goes on bay b. */
export function load(s, id, b, part = 0, far = 1) {
  const K = CARDS[id], c = { card: id, what: whatOf(K), hull: hullOf(id), ...(part && { part }), ...(far > 1 && { far }) }
  if (s.guns[b]) { s.pile.push(s.guns[b]); s.guns[b] = null } // an empty gun makes room for any card
  const k = (b + 3) % 6, rail = worksOn(s, 'catapult'), both = K.both && open(s, k) && !s.guns[k]; if (both) s.bays[k] = { ...c, part: 1 } // from the bay across as well; the card itself lies on the bay that was pressed
  s.bays[b] = c; if (s.seal === 1) return // nothing leaves her bays: it goes out when the next turn ends (bays)
  if (K.at === 'once' || b === rail) leaves(s, b); if (both && k === rail) leaves(s, k)
}
const fuelOf = (s, K) => (K.fuel ? K.fuel + (has(s, 'patrol') ? PARTS.patrol.fuel : 0) : null)
/** A ship of hers as it comes to lie at `at`, with what her parts give every one of them. */
/** How many spaces a ship of this card goes in a turn, with what her parts add. s: a fight, or a run. */
export const goesOf = (s, id) => CARDS[id].go + (has(s, 'bunkers') ? PARTS.bunkers.go : 0)
const made = (s, id, at, hull = hullOf(id)) => { const K = CARDS[id]; return { id: s.next++, kind: plain(id), card: id, x: at[0], y: at[1], face: s.face, hull, of: hullOf(id), go: goesOf(s, id), fuel: fuelOf(s, K), load: K.loads ?? 0, guard: K.guards ?? 0, sent: 0, on: null, keep: rel(s, ...at), prey: null, boarded: 0, age: 0, struck: 0 } }
/** Loose Cannon. The gun on bay b can go out: it is loaded, and its bay lets out what lies in it. */
export const unbolted = (s, b) => s.bays[b]?.what === 'gun' && s.seal !== 1 && !boarded(s, b) && !sleeps(s, b)
/** The guns of these bays go out at once and are ships, each beside its bay. They are not counted among those that may be out: with that count five others stood in the way of every second gun that was loaded for it (../../../cards.md). */
export function unbolts(s, from) {
  for (const b of from) {
    const at = unbolted(s, b) && near(grid(s), ...berth(s, b)); if (!at) continue
    const p = Object.assign(made(s, 'cannon', at), { gun: s.bays[b].card }); s.bays[b] = null; s.ships.push(p); say({ t: 'new', piece: shipOf(p), bay: b })
  }
}
/** It goes off without Fire, and stays loaded: a Close Gun, and with a Gun Deck every gun, but none under Hold Fire. So it is in a bay as well (core.mjs, own). */
const byItself = (s, p) => !!p.gun && !s.aim && (!!CARDS[p.gun].itself || has(s, 'gundeck'))
/** What ship p brings to whoever it works on now. A gun that is out is always alone there, and brings nothing until it goes off. */
export const bringsOf = (s, p) => { const G = CARDS[p.gun]; return !G ? (CARDS[p.card].hits ?? 0) + (s.took.blast && CARDS[p.card].hits ? p.hull : 0) : p.load && (s.fire || byItself(s, p)) ? shotFrom(s, p) : 0 }
export const shotFrom = (s, { gun }) => CARDS[gun].brings + (CARDS[gun].alone ?? 0) + (s.aimed ? CARDS.hold.adds : 0)
/** It has struck with what it had loaded. */
const spends = (s, p) => { if (CARDS[p.card].loads && !byItself(s, p) && !(p.gun && s.aimed === 2)) p.load-- }
/** Fire is what this one waits for. */
export const awaits = (s, p) => !!p.gun && !!p.load && !CARDS[p.gun].itself && !has(s, 'gundeck')
/** Where a Grapple hangs on the other great ship: the free place at its side that is nearest to her, or null. */
export function hangs(s) {
  const g = grid(s); let best = null, far = 999; const hers = B.cells(her(s))
  for (const [x, y] of B.cells(her(s.him))) for (const [dx, dy] of D) { const a = x + dx, b = y + dy; if (!IN(a, b) || g[b * W + a]) continue; let d = 99; for (const [p, q] of hers) d = Math.min(d, Math.abs(p - a) + Math.abs(q - b)); d = d * 10 + Math.abs(a - s.x) + Math.abs(b - s.y); if (d < far) { far = d; best = [a, b] } }
  return best
}
/** The turn in which a Grapple has closed on this small one is over: from now on it holds. */
export const hooked = (p) => { if (!p.hook) return; p.held = Math.max(p.held ?? 0, p.hook.turns); if (p.hook.draws) p.drawn = p.hook.turns; delete p.hook }
/** The ship it hangs on went on in the turn in which it closed, and may have swung: it hangs at its side again where it is nearest. */
export function rehang(s) { const p = s.ships.find((q) => q.card === 'claw'), touch = () => B.cells(her(s.him)).find(([a, b]) => Math.abs(a - p.x) + Math.abs(b - p.y) === 1); if (!p) return; if (!touch()) { const at = hangs(s); if (!at) return; [p.x, p.y] = at; say({ t: 'shove', id: sid(p), at: [...at], by: 'him' }) } const [x, y] = touch(); p.face = facing(x - p.x, y - p.y); p.keep = rel(s.him, p.x, p.y) }
/** It hangs there, a thing of its own: whoever breaks it frees that ship at once. draws: with every turn it holds, that ship comes a space nearer. */
export function hang(s, K) {
  const p = Object.assign(made(s, 'claw', hangs(s), 1), { of: 1, on: 'him', draws: K.draws ? 1 : 0 }), [x, y] = B.cells(her(s.him)).find(([a, b]) => Math.abs(a - p.x) + Math.abs(b - p.y) === 1); p.face = facing(x - p.x, y - p.y); p.keep = rel(s.him, p.x, p.y); s.ships.push(p); say({ t: 'new', piece: shipOf(p) })
}
/** Who leaves its bay: a ship lies beside it and keeps that place, a torpedo runs out of it, a mine lies on the ice. */
function leaves(s, b) {
  const c = s.bays[b], K = CARDS[c.card], face = (s.face + (b < 3 ? 3 : 1)) % 4, [x, y] = berth(s, b, c.far)
  if (K.ship && outside(s) + pieces(c.card) > mayOut(s)) return // as many as may be are out: it waits in its bay, and goes when one is lost or comes home. (2026-12-23: with five out, a ship card could only be thrown away, and an act that does nothing is the worst trade there is.)
  if (K.side) { // a Spread: three side by side, each of them where there is room for it
    const o = b < 3 ? -1 : 1, g = grid(s), rows = [0, -1, 1].map((i) => [2, 0, -2][b % 3] + i).filter((t) => { const [a, c] = cell(s, t, o * 2); return IN(a, c) && !g[c * W + a] }); if (!rows.length) return
    s.bays[b] = null; if (!c.part) s.pile.push(c.card)
    for (const t of rows) { const p = freed(s, c.card, cell(s, t, o), face, b), [a, c1] = cell(s, t, o * 2); p.x = a; p.y = c1; say({ t: 'go', id: sid(p), at: [a, c1] }) } return
  }
  if (!K.ship && (!IN(x, y) || grid(s)[y * W + x])) return // somebody lies right before it: a torpedo or a mine waits in its bay. Hitting whoever came alongside at once, a Torpedo was the answer to everything (23 December)
  s.bays[b] = null
  if (K.ship) for (let i = 0; i < pieces(c.card); i++) {
    const at = near(grid(s), x, y); if (!at) return
    const p = made(s, c.card, at, c.hull)
    s.ships.push(p); say({ t: 'new', piece: shipOf(p), bay: b })
  } else {
    const p = freed(s, c.card, cell(s, ROWS[b % 3][b % 3 === 1 ? 1 : 0], b < 3 ? -1 : 1), face, b); if (!c.part) s.pile.push(c.card)
    p.x = x; p.y = y; say({ t: 'go', id: sid(p), at: [x, y] })
  }
}
/** A torpedo or a mine is on its way, still at her side, `at`. */
export function freed(s, id, at, face, bay) {
  const K = CARDS[id], p = { id: s.next++, kind: K.mine ? 'mine' : 'torpedo', x: at[0], y: at[1], face, mine: 1, card: id, n: K.hits + (K.torp && has(s, 'magazine') ? PARTS.magazine.hits : 0), run: K.run ?? 0, turns: (K.turns ?? 0) + (K.torp && has(s, 'magazine') ? PARTS.magazine.turns : 0), hull: K.hull ?? 1 }
  s.torps.push(p); say({ t: 'new', piece: smallOf(p), bay }); return p
}
/** What lies in the tube leaves straight ahead, a Spread as three side by side. Whoever of the others lies right before her bow is hit at once; behind rubble or a ship of her own it waits, as in a bay. */
function tube(s) {
  if (!s.tube || s.tube.what === 'ball' || s.over) return
  const id = s.tube.card, g = grid(s), theirs = (v) => v === 3 || (v >= 10 && v < 40) || (v >= 55 && v < 70) || (v >= 70 && !s.torps[v - 70].mine)
  const ways = (CARDS[id].side ? [0, -1, 1] : [0]).map((o) => [o, cell(s, 4, o)]).filter(([, [x, y]]) => IN(x, y) && (!g[y * W + x] || theirs(g[y * W + x]))); if (!ways.length) return
  s.tube = null; s.pile.push(id)
  for (const [o, [x, y]] of ways) { const p = freed(s, id, cell(s, 3, o), s.face, 'bow'); if (grid(s)[y * W + x]) run(s, p, 1); else { p.x = x; p.y = y; say({ t: 'go', id: sid(p), at: [x, y] }) } }
}
export const shipOf = (p) => ({ id: sid(p), kind: p.kind, n: p.id, at: [p.x, p.y], face: p.face, facing: [...D[p.face]], cells: [[p.x, p.y]], hull: p.hull, hullMax: p.of, fuel: p.fuel, rests: !!p.rests, mine: true, ship: true, big: CARDS[p.card].hull > 2 ? 2.1 : 1.4, ...(p.gun && { gun: p.gun }) })

// ---------------------------------------------------------------- where it can be sent
const LEVEL = () => 0
/** So many spaces more the rule of an end makes of a flight's way from one place to another. */
const climb = (s) => rule(s).climbs?.(s) ?? LEVEL
/** Every place it can be sent to: cell number to how far. Flights go over everything, the others only where a way is free, through each other. Into rubble and out of it is two spaces. */
export function ways(s, p, g = grid(s)) {
  if (p.held || p.card === 'claw' || p.tied || hauled(s, p)) return new Map()
  const K = CARDS[p.card], to = new Map(p.on === null || p.on === 'here' || p.gone ? [] : [[p.y * W + p.x, 0]]), { go } = p, rough = (n) => (s.rubble.length && s.rubble.includes(n) ? 1 : 0) // whoever is with a foe can be told to stay where it is
  const from = p.y * W + p.x, out = rough(from)
  if (K.fly) { const climbs = climb(s); for (let i = -go; i <= go; i++) for (let j = Math.abs(i) - go; j <= go - Math.abs(i); j++) { const x = p.x + i, y = p.y + j, n = y * W + x, far = Math.abs(i) + Math.abs(j) + out + rough(n) + climbs(p.x, p.y, x, y); if ((i || j) && far <= go && IN(x, y) && room(g[n])) to.set(n, far) } return to }
  const seen = new Map([[from, 0]]), line = Array.from({ length: go + 1 }, () => []); line[0].push(from)
  for (let k = 0; k < go; k++) for (const c of line[k]) if (seen.get(c) === k) { const x = c % W, y = (c - x) / W, slow = rough(c); for (const [dx, dy] of D) { const a = x + dx, b = y + dy, n = b * W + a, v = g[n]; if (!IN(a, b) || !(room(v) || (v >= 40 && v < 55))) continue; const far = k + (slow || rough(n) ? 2 : 1); if (far > go || seen.get(n) <= far) continue; seen.set(n, far); line[far].push(n); if (room(v)) to.set(n, far) } }
  return to
}
/** Why ship p does not get to any of these places in a turn although they lie near enough: the way there costs more than its spaces, and n of them are missing. null: somebody stands in it. ("Way blocked" was said of a flight, and nothing blocks one: a careful reader, 25 December 2026.) */
export function dear(s, p, cells) {
  const q = { ...p, held: 0, go: 2 * W }, costs = (t) => { const to = ways(t, q); return Math.min(...cells.map(([x, y]) => to.get(y * W + x) ?? Infinity)) }, n = costs(s); if (n === Infinity || n <= p.go) return null
  return { why: costs({ ...s, rubble: [] }) <= p.go ? 'Rubble counts double' : CARDS[p.card].fly ? 'Away from him counts double' : `The way there is ${n}`, is: 'far', n: n - p.go }
}
/** Is this place before a gun of hers that is loaded, where she lies now or after this turn? */
function before(s) { const c = course(s), at = [s, { ...s, x: c.x, y: c.y, face: c.face }], q = new Set(); for (const o of at) for (let b = 0; b < 6; b++) if (s.bays[b]?.what === 'gun') for (const t of ROWS[b % 3]) for (let far = 2; far <= farOf(o, CARDS[s.bays[b].card]); far++) q.add(String(cell(o, t, b < 3 ? -far : far))); return (x, y) => q.has(`${x},${y}`) }
/** From where ship p does its work on a small ship q: beside it. */
export const reaches = (p, q) => (!q.card && q.kind !== 'torpedo' ? (x, y) => away(q, x, y) === 1 : (x, y) => next1(q, x, y))
/** The ships of hers that Guard Flight p can be sent to: whoever is out, and no Guard Flight. */
export const wards = (s, p) => (CARDS[p.card].guards ? s.ships.filter((q) => q !== p && !CARDS[q.card].guards && q.card !== 'claw') : [])
/** The nearest place it can lie at that is good: [x, y], or null. It may lie there already. worse(): of a place, how many spaces of way it is worth to lie at another one. */
export function nearest(p, good, to, worse) {
  if (p.held) return null
  const here = !p.gone && good(p.x, p.y); if (here && !worse?.(p.x, p.y)) return [p.x, p.y]
  const all = here ? [[p.x, p.y, 0]] : []; for (const [n, d] of to) { const x = n % W, y = (n - x) / W; if (good(x, y)) all.push([x, y, d]) }
  let best = null, far = 999; for (const [x, y, d] of all) { const k = d + (worse && all.length > 1 ? worse(x, y) : 0); if (k < far) { far = k; best = [x, y] } } return best
}
/** The places at a foe that are better left free: with one of them taken, one ship less of hers that has no order yet could come to work on it. to: for each of those ships the places it could take. */
function needed(to) {
  const many = (without) => { const by = new Map(), finds = (i, seen) => to[i].some((n) => n !== without && !seen.has(n) && seen.add(n) && (!by.has(n) || finds(by.get(n), seen)) && by.set(n, i)); return to.filter((_, i) => finds(i, new Set())).length }, all = many()
  return new Set([...new Set(to.flat())].filter((n) => many(n) < all))
}
/** What speaks against a place when the game chooses it for ship p: a torpedo of hers runs through it this turn, his great ship comes over it, the rule of an end takes whoever lies there, a loaded gun of hers fires over it, a small ship of his that lies beside it stops it there, so that it would do nothing to the one it is sent to (a newcomer, 23 December: "His Corvette pulls my Fighters off him"), or another ship of hers that has no order yet would need it to work on the same one. (The lead, 23 December, of a fresh player.) */
function against(s, p, good, f) {
  const lanes = new Set(), fly = CARDS[p.card].fly, guns = fly ? null : before(s), under = !s.him || fly || f?.id === 'him' ? null : course(s.him).swept, shuns = f?.id === 'him' && !s.chair ? rule(s).shuns?.(s) : null; let theirs = null // whoever is with him goes where he goes
  for (const t of s.torps) if (t.mine && t.kind === 'torpedo') { const [dx, dy] = D[t.face]; for (let i = 1, x = t.x + dx, y = t.y + dy; i <= t.run * (1 + s.rerun) && IN(x, y) && !blocked(s, x, y); i++, x += dx, y += dy) lanes.add(y * W + x) }
  const others = () => s.ships.filter((q) => { const K = CARDS[q.card]; return q !== p && !q.sent && !q.held && !good(q.x, q.y) && ((K.hits && (!K.loads || q.load > 0)) || K.boards || K.shoves) }).map((q) => [...ways(s, q).keys()].filter((n) => good(n % W, Math.floor(n / W))))
  return (x, y) => { const n = y * W + x; return (lanes.has(n) ? 200 : 0) + (under?.[n] || shuns?.(x, y) ? 100 : 0) + (guns?.(x, y) ? 50 : 0) + (f && CARDS[p.card].hits && stops(s, x, y, f.id) ? 40 : 0) + ((theirs ??= needed(others())).has(n) ? 25 : 0) }
}
/** One of hers that lies at q and stays with it goes over to another place at it, and leaves its own to ship p, for which none is free: [that ship, where it goes], or null. q: { f, good }, as whom() gives it. (A newcomer, 23 December: "To his stern" took one of three places, and the next ship had none it could reach.) */
export function yields(s, p, q) {
  if (p.held || (!p.back?.tow && !s.ships.some((r) => r.on === q.f.id && r.id !== p.id))) return null // nobody of hers is with that one
  const from = recalled(s, p), me = from.ships.find((r) => r.id === p.id)
  for (const r of from.ships) if (r.id !== p.id && r.on === q.f.id && !r.held && !CARDS[r.card].shoves /* from where it shoves is what counts */ && q.good(r.x, r.y) && ways({ ...from, ships: from.ships.filter((o) => o !== r) }, me).has(r.y * W + r.x)) {
    const c = recalled(from, r), it = c.ships.find((o) => o.id === r.id), good = (x, y) => q.good(x, y) && (x !== r.x || y !== r.y), at = nearest(it, good, ways(c, it), against(c, it, good, q.f)); if (at) return [r, at]
  }
  return null
}
/** Can ship p come to work on q.f, by a free place or by one that another of hers leaves to it? to: what ways() gives for it. */
export const comes = (s, p, q, to) => serves(s, p, q.f) && !!(nearest(p, q.good, to) || yields(s, p, q))
/** The great ship of the other side, by one of its parts, as whom() gives it. */
export const himAt = (s, at) => ({ f: { id: 'him', at }, good: (x, y) => partOf(s.him, x, y) === at })
/** The card a Burglar takes from f: a small foe that has aimed, or { id: 'him', at }, a bay of the other great ship that lets out what lies in it. null: there is nothing. */
export function loot(s, f) {
  if (f.id !== 'him') return !f.card && (f.aims || s.chains.some((c) => c.row != null && c.by === f.id)) ? LOOT[f.kind] ?? null : null
  return typeof f.at === 'number' && !sleeps(s.him, f.at) ? s.him.bays[f.at]?.card ?? null : null
}
/** Is there anything for ship p to do at f? Everybody but a Burglar can be sent to whoever is there. */
export const serves = (s, p, f) => !CARDS[p.card].robs || !!loot(s, f)
/** Whom Burglar p steals from where it lies now, or null. */
const robbed = (s, p) => { const m = CARDS[p.card].robs && (s.him ? mark(s, p) : target(s, p)), f = m && (m.f ?? m.q ?? m); return f && loot(s, f) ? f : null }
/** It takes that card and is aboard again: both lie in her hand. What he had is out of his deck for the rest of the fight. */
function steals(s, p, f) {
  const card = s.ships.includes(p) && loot(s, f); if (!card) return
  const { at } = f, K = CARDS[p.card]; say({ t: 'work', id: sid(p), to: f.id === 'him' ? 'him' : fid(f), n: 1, how: 'rob', card, ...(f.id === 'him' && { bay: at }) })
  if (f.id === 'him') { if (!s.him.bays[at].part) s.him.gone.push(card); s.him.bays[at] = null } else { f.aims = 0; if (f.to?.lays) f.to = { ...f.to, lays: false } /* anew: a copy of a fight shares `to` with it, and a theft that was only tried took the mine of a Minelayer nobody had robbed (25 December 2026) */; s.chains = s.chains.filter((c) => c.row == null || c.by !== f.id) }
  aboard(s, p); s.hand.push({ uid: `${s.turn}.h${s.next++}`, id: card, home: 1, ...(K.free && { free: 1, stolen: 1 }) })
}
const preyOf = (s) => s.torps.filter((q) => !q.mine && q.kind === 'torpedo')
/** The bays it can come aboard by. */
export function homes(s, p, to) {
  const K = CARDS[p.card]; if (K.stays || p.tied || hauled(s, p)) return []
  return [0, 1, 2, 3, 4, 5].filter((b) => open(s, b) && ROWS[b % 3].some((t) => { const [x, y] = cell(s, t, b < 3 ? -2 : 2); return (x === p.x && y === p.y) || (K.fly ? Math.abs(x - p.x) + Math.abs(y - p.y) + (inRubble(s, p.x, p.y) ? 1 : 0) + climb(s)(p.x, p.y, x, y) <= p.go : to.has(y * W + x)) }))
}
/** Beside which part of the great ship h the place x, y lies: a bay 0 to 5, 'bow', 'stern', or null. */
export function partOf(h, x, y) { const [t, o] = rel(h, x, y), [aft, fore] = longOf(h); return Math.abs(o) === 2 && t >= aft && t <= fore ? (o < 0 ? 0 : 3) + bayAt(t) : Math.abs(o) > 1 ? null : t === fore + 1 ? 'bow' : t === aft - 1 ? 'stern' : null }
export const PARTS_OF = [0, 1, 2, 3, 4, 5, 'bow', 'stern']
/** Sent to a foe it stays with that one and goes where it goes. Sent to a place it keeps that place beside her, next to a foe too: there it works on the foe and stands in its way. Sent into rubble it stays there, 'here', whoever goes on. */
function stands(s, p, f) { p.on = f ? f.id : inRubble(s, p.x, p.y) ? 'here' : null; p.at = f?.at ?? null; p.keep = null; restand(s, p) }
/** Its place beside the great ship it goes along with is where it is now. */
export function restand(s, p) { if (p.on === 'here' && !inRubble(s, p.x, p.y)) p.on = null; if (p.on === null) p.keep = rel(s, p.x, p.y); else if (p.on === 'him') p.keep = rel(s.him, p.x, p.y) }
/** Foe f is gone: whoever was with it keeps the place where it is now, beside her. */
export function left(s, f) { for (const p of s.ships) if (p.on === f.id) stands(s, p, null) }
/** Ship p comes aboard at once, through bay b or from anywhere, and lies in her hand: whole, with all its fuel. One order more and it goes out again, by any bay. (The lead, 2026-12-23: "That is deploying, it is the game's own word." It took the turn before, and the next one to go out again, and in 2 of 100 turns somebody did it.) */
export function aboard(s, p, b = null, free = 0) {
  if (p.twice) s.orders += RULES.twice // it does not work now: the order comes back
  s.ships = s.ships.filter((q) => q !== p); them(s, () => { for (const q of s.ships) if (q.on === p.id) stands(s, q, null) })
  s.hand.push({ uid: `${s.turn}.h${s.next++}`, id: p.gun ?? p.card, home: 1, free }); say({ t: 'home', id: sid(p), bay: b, card: p.gun ?? p.card }); say({ t: 'gone', id: sid(p), at: [p.x, p.y], why: 'home' })
}
/** Ship p is where it was as the turn began, and whoever of the other side went after it as well: so she can send it as often as she likes, and it goes no further for that. Gives what takes this back, or null. */
function recall(s, p) {
  if (!p.back || p.back.by) return null
  const { tow } = p.back, load = tow && thing(s, tow.id), along = load ? [p, load.q] : []
  const taken = (r, { x, y }) => [...s.ships, ...(s.him?.ships ?? []), ...s.torps.filter((t) => t.kind !== 'mine')].some((q) => q !== r && !along.includes(q) && q.x === x && q.y === y) || s.foes.some((f) => away(f, x, y) === 0)
  const all = [p, ...(s.him?.ships ?? []).filter((r) => r.back?.by === p.id && !taken(r, r.back))], away1 = taken(p, p.back)
  const his = load ? tow.his.flatMap((was) => { const r = s.him.ships.find((q) => q.id === was.id); return r && !taken(r, was) ? [[r, was]] : [] }) : [], moved = [...all, ...(load?.q ? [load.q] : []), ...his.map(([r]) => r)], now = moved.map((r) => ({ ...r })), { rubble, wrecks } = s
  if (load) { // what it took along goes back with it, and whoever of the other side went after that
    if (load.q) Object.assign(load.q, tow.was); else shifts(s, load.n, tow.was); if (load.q?.kind !== 'mine' && taken(load.q, tow.was)) p.tied = load.q ? load.id : lump(s, tow.was)
    for (const [r, was] of his) { if (r.x !== was.x || r.y !== was.y) them(s, () => say({ t: 'go', id: sid(r), at: [was.x, was.y] })); Object.assign(r, was) }
  }
  for (const r of all) { const { by, tow: _, ...was } = r.back; if (by && (r.x !== was.x || r.y !== was.y)) them(s, () => say({ t: 'go', id: sid(r), at: [was.x, was.y] })); Object.assign(r, was, { back: null }) }
  p.gone = away1 // somebody else of hers was sent to where it lay: from there it goes, and there it cannot stay
  return () => { moved.forEach((r, i) => Object.assign(r, now[i])); Object.assign(s, { rubble, wrecks }); if (p.tied) p.tied = 0 }
}
/** The state in which it is told where ship p can be sent: the same one, unless p has gone somewhere this turn. */
export function recalled(s, p) {
  if (!p.back || p.back.by) return s
  const own = (q) => ({ ...q }), c = { ...s, ships: s.ships.map(own), torps: s.torps.map(own), ...(s.him && { him: { ...s.him, ships: s.him.ships.map(own) } }) } // a copy of all that goes back, and no more: it is asked for every ship of a turn
  recall(c, c.ships.find((q) => q.id === p.id)); return c
}
const placeOf = (p) => ({ x: p.x, y: p.y, face: p.face, on: p.on, at: p.at ?? null, keep: p.keep, boarded: p.boarded, left: p.left ?? null, ward: p.ward ?? null, over: p.over ?? null })
/** to: 'c<x>,<y>' in places on the board itself, a foe 'f7', a torpedo 's9', or a bay 'b3'. For nothing, and as often as she likes. */
export function send(s, id, to, how) {
  const p = s.ships.find((q) => sid(q) === id); if (!p || s.over || hauled(s, p)) return false
  const seen = [p.x, p.y], tow = p.back?.tow, had = tow && thing(s, tow.id), undo = recall(s, p), with1 = CARDS[p.card].hauls && how?.[0] === 'c', same = had && to === (had.q ? had.id : lump(s, tow.was))
  if (with1 ? tows(s, p, to, how, seen, same ? had : null) : !p.tied && sends(s, p, to, how, seen)) { if (had && !same) { hauls(s, p, had, tow.was, true); if (had.q) escorts(s, had.q) } escorts(s, p); return true }
  undo?.(); return false
}

// ---------------------------------------------------------------- what a Hauler takes along
/** A block of rubble is meant by the place it lies at on the board itself: 'r12,-3'. */
const lump = (s, { x, y }) => `r${x + s.ox},${y + s.oy}`
/** The thing an id means, where it lies now: { id, x, y, q: the ship, torpedo or mine, n: or the cell of the block }, or undefined. */
function thing(s, id) {
  if (id[0] === 'r') { const [x, y] = id.slice(1).split(',').map((v, i) => v - [s.ox, s.oy][i]); return s.rubble.includes(y * W + x) ? { id, x, y, n: y * W + x } : undefined }
  const q = [...s.torps, ...s.ships].find((r) => sid(r) === id); return q && { id, x: q.x, y: q.y, q }
}
const shifts = (s, n, { x, y }) => { const to = (c) => (c === n ? y * W + x : c); s.rubble = s.rubble.map(to); if (s.wrecks) s.wrecks = s.wrecks.map((w) => ({ ...w, n: to(w.n) })) }
/** One sees it go along with Hauler p, or back alone (back): from where t lay to where it lies. piece: as what, for it may be hers now; a block of rubble has none. */
const hauls = (s, p, { q, x, y }, to, back) => say({ t: 'haul', id: sid(p), ...(back && { back: 1 }), ...(q && { piece: s.ships.includes(q) ? shipOf(q) : smallOf(q) }), from: [x, y], at: [to.x, to.y] })
/** The Hauler that has taken ship q along this turn: until the next one it is where that one has set it down. */
export const hauled = (s, q) => s.ships.find((r) => r.back?.tow?.id === sid(q))
/** What Hauler p has taken along this turn: { home: its id where it lay before, id, x, y: where it lies now }, or null. */
export function towed(s, p) { const { tow } = p.back ?? {}, t = tow && thing(s, tow.id); return t ? { ...t, home: t.q ? t.id : lump(s, tow.was) } : null }
/** What Hauler p can get beside from where it was as the turn began: [{ id, x, y, q, n, why: it cannot go along, or null }]. No Grapple, and no block that somebody lies in. (Until it was counted it had to lie beside the thing already: then only 4 to 12 of 100 turns had anything worth taking anywhere, 24 December 2026.) */
export function things(s, p) {
  const { hauls } = CARDS[p.card]; if (!hauls || p.held || p.rests || hauled(s, p)) return []
  const empty = (n) => ![...s.ships, ...(s.him?.ships ?? [])].some((q) => q.y * W + q.x === n), all = [...s.torps.filter((q) => q.mine || hauls > 1), ...s.ships.filter((q) => q !== p && q.card !== 'claw')].map((q) => ({ id: sid(q), x: q.x, y: q.y, q })), to = ways(s, { ...p, tied: 0 })
  for (const n of s.rubble) { const x = n % W, y = (n - x) / W; if (empty(n)) all.push({ id: lump(s, { x, y }), x, y, n }) }
  return all.filter((t) => (!p.tied || p.tied === t.id) && (next1(p, t.x, t.y) || B.dirs.some(([dx, dy]) => to.has((t.y + dy) * W + t.x + dx)))).map((t) => ({ ...t, why: t.q?.held ? 'It is held' : s.ships.some((r) => r !== p && r.back?.tow?.id === t.id) ? 'Another Hauler has it' : null }))
}
/** Where Hauler p can set t down, as far from where t lies now as it goes itself, and where it lies then: beside it, right behind on the way they came where nothing speaks against that place. Cell number of t to cell number of p. */
export function tracks(s, p, t) {
  const ship = s.ships.includes(t.q), c = { ...s, torps: s.torps.filter((q) => q !== t.q), ships: s.ships.filter((q) => q !== t.q && q !== p), rubble: t.q ? s.rubble : s.rubble.filter((n) => n !== t.n) }, g = grid(c), from = t.y * W + t.x, to = ways(c, { ...p, tied: 0, on: null, gone: false, x: t.x, y: t.y }, g), out = new Map(), bad = against(c, p, () => false); if (room(g[from])) to.set(from, 0)
  for (const n of to.keys()) {
    const x = n % W, y = (n - x) / W; if (n === from || (!ship && (g[n] || c.torps.some((q) => q.x === x && q.y === y)))) continue
    let far = 999, at = -1; for (const [dx, dy] of B.dirs) { const k = (y + dy) * W + x + dx, d = IN(x + dx, y + dy) && to.has(k) ? to.get(k) + bad(x + dx, y + dy) : 999; if (d < far) { far = d; at = k } } if (at >= 0) out.set(n, at)
  }
  return out
}
/** Hauler p takes what `id` means along and sets it down at `to`. A ship works on whoever it is set down at, and stays with that one. What was theirs is hers now, and a torpedo of theirs is turned round. had: the same thing, where it lies on the board, taken along anew. */
function tows(s, p, id, to, seen, had) {
  const t = things(s, p).find((q) => q.id === id), [x, y] = to.slice(1).split(',').map((v, i) => v - [s.ox, s.oy][i]), at = t && !t.why ? tracks(s, p, t).get(y * W + x) : undefined; if (at === undefined) return false
  const { q } = t, ship = s.ships.includes(q), end = { x, y }, tow = { id: q ? id : lump(s, end), was: q ? { ...q } : { x: t.x, y: t.y }, his: ship && s.him ? s.him.ships.filter((r) => r.on === q.id).map((r) => ({ ...r })) : [] }
  if (!q) shifts(s, t.n, end); else Object.assign(q, end)
  if (q && !ship && !q.mine) { q.mine = 1; if (q.kind === 'torpedo') q.face = (q.face + 2) % 4 }
  goes(s, p, [at % W, Math.floor(at / W)], null, seen); Object.assign(p, { over: null /* it goes two ways, and round every mine */, sent: 1, stays: null, prey: null, pull: 0, tied: 0, face: facing(x - p.x, y - p.y), back: { ...p.back, tow } })
  hauls(s, p, had ?? t, end)
  if (ship) { const K = CARDS[q.card], { on } = q, as = { ...q, on: null }, m = (K.hits || K.shoves || K.boards || q.gun) && (s.him ? mark(s, as) : target(s, as)); Object.assign(q, { sent: 1, stays: null, prey: null, ward: null, over: null }); stands(s, q, m ? m.f ?? m.q ?? m : null); if (q.on !== on) q.boarded = 0; them(s, () => chase(s, q, t.x, t.y)); escorts(s, q) }
  return true
}
/** Whom a key means by 'f7', 'him' with a part of him, or 's9', and where it can be worked on from: { f, good }, or null. */
function whom(s, p, to, how) {
  if (to[0] === 'f') { const f = s.foes.find((q) => fid(q) === to); return f ? { f, good: reaches(p, f) } : null }
  if (to === 'him') return s.him ? himAt(s, how) : null
  const own = wards(s, p).find((q) => sid(q) === to); if (own) return { ward: own, good: reaches(p, own) }
  const q = s.him?.ships.find((q) => sid(q) === to); return q ? { f: q, good: reaches(p, q) } : null
}
/** The mine of the other side that ship p cannot go round on its way to this place, by its id, or null: it goes over it and sets it off. Flights go over a mine and nothing happens. */
function crossed(s, p, [x1, y1]) {
  if (flight(p)) return null
  const lie = s.torps.filter((q) => q.kind === 'mine' && !q.mine && (q.x !== x1 || q.y !== y1)); if (!lie.length) return null
  const g = grid(s), by = (q) => Math.abs(p.x - q.x) + Math.abs(p.y - q.y) + Math.abs(x1 - q.x) + Math.abs(y1 - q.y); for (const q of lie) g[q.y * W + q.x] ||= 5
  return ways(s, p, g).has(y1 * W + x1) ? null : lie.sort((a, b) => by(a) - by(b) || a.id - b.id)[0].id
}
/** Ship p goes to this place and stays with f, or keeps the place. seen: where it lies on the board, sent again. */
function goes(s, p, at, f, seen = [p.x, p.y], ward = null) {
  const back = placeOf(p), { x, y, on } = p; p.over = at[0] !== x || at[1] !== y ? crossed(s, p, at) : null; if (at[0] !== x || at[1] !== y) { if (CARDS[p.card].lays) p.left = [x, y]; p.face = facing(at[0] - x, at[1] - y); [p.x, p.y] = at }
  if (at[0] !== seen[0] || at[1] !== seen[1]) say({ t: 'go', id: sid(p), at: [...at] })
  p.back = back; p.gone = false; p.ward = ward?.id ?? null; stands(s, p, f); if (ward) { p.on = ward.on; restand(s, p) } /* it goes where that one goes */ if (p.on !== on) p.boarded = 0; if (p.x !== x || p.y !== y) them(s, () => chase(s, p, x, y))
}
/** As a turn of hers begins, whoever worked on somebody is on its way to the same one again, if it can get there. It is her own order that goes on: a press sends it to anybody else. A flight with one turn of fuel left does not go by itself, for it would not come home. (The lead, 23 December, of a fresh player: "placing many flights by hand every turn was the tiring part".) */
export function onward(s) {
  for (const p of s.ships) { p.back = null; p.stays = null }
  for (const p of s.ships) {
    const K = CARDS[p.card], w = p.last; if (!w || (K.loads && p.load <= 0 && !p.gun /* it is loaded where it lies */) || (p.fuel === 1 && !K.stays)) continue
    const all = ways(s, p), side = w.at % 3 >= 0 ? [0, 1, 2].map((i) => w.at - (w.at % 3) + i) : []
    for (const part of w.id === 'him' ? [...new Set([w.at, ...side, ...PARTS_OF])] : [null]) {
      const q = whom(s, p, w.id, part); if (!q || (K.boards && part !== null && (typeof part !== 'number' || s.him.shut[part] === 'taken'))) continue
      const at = p.held ? (q.good(p.x, p.y) ? [p.x, p.y] : null) : nearest(p, q.good, all, against(s, p, q.good, q.f)); if (!at) continue
      p.stays = w.id; if (at[0] !== p.x || at[1] !== p.y) goes(s, p, at, q.f); break
    }
  }
  for (const q of s.ships) escorts(s, q)
}
/** Ship q has gone somewhere: the Guard Flight that was sent to it goes there too, if it can fly so far from where it was as the turn began. */
function escorts(s, q) {
  for (const p of s.ships) if (p.ward === q.id && !p.held && !next1(q, p.x, p.y)) {
    const seen = [p.x, p.y], undo = recall(s, p), good = reaches(p, q), at = nearest(p, good, ways(s, p), against(s, p, good)); if (at) goes(s, p, at, null, seen, q); else undo?.()
  }
}
/** Whoever can make room for ship p at q does it: the place it leaves, or null. */
function after(s, p, q) {
  const [{ id }, to] = yields(s, p, q) ?? [{}], r = s.ships.find((o) => o.id === id); if (!r) return null
  const at = [r.x, r.y]; recall(s, r); goes(s, r, to, q.f, at); escorts(s, r); return at
}
function sends(s, p, to, how, seen) {
  const g = grid(s), all = ways(s, p, g), K = CARDS[p.card]; let at = null, f, ward = null, prey = null
  if (to[0] === 'b') {
    const b = Number(to.slice(1)); if (!homes(s, p, all).includes(b)) return false
    aboard(s, p, b, has(s, 'crew') ? 1 : 0); return true
  }
  if (to[0] === 'c') { const [x, y] = to.slice(1).split(',').map(Number); if (!all.has((y - s.oy) * W + x - s.ox)) return false; at = [x - s.ox, y - s.oy] }
  else if (to[0] === 's' && K.clears && preyOf(s).some((t) => sid(t) === to)) { const q = preyOf(s).find((t) => sid(t) === to); if (q) { let far = 99; for (const [n] of all) { const x = n % W, y = (n - x) / W, d = Math.abs(x - q.x) + Math.abs(y - q.y); if (d < far) { far = d; at = [x, y] } } if (far > 1) return false; prey = q.id } }
  else { const q = whom(s, p, to, /^\d$/.test(how) ? Number(how) : how); f = q?.f; if (f && !serves(s, p, f)) return false; ward = q?.ward; at = q && nearest(p, q.good, all, against(s, p, q.good, q.f)); if (f && !at) at = after(s, p, q) }
  if (!at) return false
  goes(s, p, at, f, seen, ward); p.sent = 1; p.stays = null; p.prey = prey; p.pull = K.pulls && how === 'pull' ? 1 : 0
  return true
}
const next1 = (q, x, y) => Math.abs(q.x - x) + Math.abs(q.y - y) === 1
/** q, a ship of the other side, has been sent away from x0, y0: a flight of hers that is with it goes after it as far as it can fly, everybody else is left where they are, and so is a flight with one turn of fuel left, for it would not come home (`onward` says the same). */
function chase(s, q, x0, y0) {
  for (const p of s.ships) if (p.on === q.id) {
    p.back ??= { ...placeOf(p), by: q.id }; const at = CARDS[p.card].fly && p.fuel !== 1 && near(grid(s), q.x, q.y, (x, y) => next1(q, x, y)); if (at && Math.abs(at[0] - p.x) + Math.abs(at[1] - p.y) <= p.go) { [p.x, p.y] = at; say({ t: 'go', id: sid(p), at: [...at] }) } else stands(s, p, null)
  }
}
export const facing = (dx, dy) => (Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 2 : 0) : dy < 0 ? 3 : 1)
/** In its bay it lies on her deck and goes where she goes. */

// ---------------------------------------------------------------- what it does when the turn ends
/** The other one has laid Wait for It: whatever is small on the side of the one in this chair stands where it is this turn and does nothing. A Grapple hangs on. */
export const stilled = (s, p) => (s.him?.wait ?? 0) > 0 && p.card !== 'claw'
/** Does it work in round i of this turn? In the first all do but those that rest, for they worked twice the turn before, and those that have done it by now (raid); in the second whoever has an order to. Again: all of them, both times. */
const works = (s, i) => (p) => !stilled(s, p) && (!!s.again || (i ? !!p.twice : !p.rests)) && (!!i || !p.done)
/** The rounds after the first. s: either of the two great ships. */
export const rounds = (s) => (s.again || s.ships.some((p) => p.twice) ? 1 : 0)
/** Is there something for it to do twice, where it lies now? */
export const busy = (s, p) => { const K = CARDS[p.card]; if (K.robs) return !!robbed(s, p); if (K.sends && p.age % K.sends === 0) return true; if (!(K.hits && (!K.loads || p.load > 1 || (p.load && byItself(s, p)))) && !K.boards && !K.shoves) return false; if (!s.him) { const f = target(s, p); return !!f && !(K.boards && sizeOf(f) > K.upto) && !(K.shoves && FOES[f.kind].fixed) }
  const m = mark(s, p); return !!m && !(K.boards && (m.f ? sizeOf(m.f) > K.upto : m.id === 'him' && (typeof m.at !== 'number' || s.him.shut[m.at] === 'taken' || s.him.parts.includes('rail')))) && !(K.shoves && m.f && FOES[m.f.kind].fixed) }
/** Is there something for it to do once? Bombers have one load, and do nothing twice with it. */
const would = (s, p) => busy(s, p.load ? { ...p, load: 2 } : p)
/** The foe it works on: the one it stays with, or else the biggest that lies beside it. */
export const target = (s, p) => { const f = p.on !== null && s.foes.find((q) => q.id === p.on); return f && touches(f, p.x, p.y) ? f : s.foes.filter((q) => touches(q, p.x, p.y)).sort(biggest)[0] ?? null }
/** The small ship of the other side beside x, y that lets nobody there hit anybody else, unless that is the one meant. */
const stops = (s, x, y, meant) => s.him?.ships.find((q) => CARDS[q.card].stops && q.id !== meant && next1(q, x, y) && !inRubble(s, q.x, q.y))
/** In a match: whom it works on, the one it stays with or else the biggest beside it: { id, f: a small foe }, { id, q: a ship of the other side }, { id: 'him', at: the part of the great ship }, or null. */
export function mark(s, p) {
  const at = partOf(s.him, p.x, p.y), all = [...(at === null ? [] : [{ id: 'him', at, big: 99 }]), ...s.foes.filter((f) => touches(f, p.x, p.y)).map((f) => ({ id: fid(f), f, big: sizeOf(f) })), ...s.him.ships.filter((q) => next1(q, p.x, p.y)).map((q) => ({ id: sid(q), q, big: q.of }))]
  const stop = CARDS[p.card]?.hits && stops(s, p.x, p.y); if (stop) return all.find((m) => m.q === stop)
  return all.find((m) => m.id === 'him' ? p.on === 'him' : (m.f ?? m.q).id === p.on) ?? all.sort((a, b) => b.big - a.big)[0] ?? null
}
/** As the work of a turn begins: whom each ship goes on with by itself in the next one (onward) is written down anew, by what it does now. One that rests does nothing, nor does one that has done its work. If it was sent somewhere this turn, it goes on with whoever it lies at there, or with nobody; without an order it goes on with the one it worked on before.
 *  (The lead, 2026-12-24: "The game may never overrule an order." Sent to another foe while it rested, it went back to the old one.) */
function anew(s) {
  for (const p of s.ships) if (!p.rests && !p.done && !stilled(s, p)) p.last = null; else if (p.sent) {
    const K = CARDS[p.card], works = p.prey == null && (K.hits || K.shoves || K.boards), f = works && !s.him && target(s, p), m = f ? { id: fid(f) } : works && s.him ? mark(s, p) : null; p.last = m ? { id: m.id, at: m.at ?? null } : null
  }
}
const isFlight = (f) => !!FOES[f.kind].flight
/** The Guard Flight that stops the next hit on q, a ship of hers, or on herself, null: it lies beside the one it was sent to, and has not stopped as many this turn as it can. */
export const guards = (s, q) => s.ships.find((p) => p.guard > 0 && !stilled(s, p) && (p.ward ?? null) === (q?.id ?? null) && p !== q && (q ? next1(q, p.x, p.y) : partOf(s, p.x, p.y) !== null)) ?? null
/** Does a Guard Flight stop this hit of n? Then nothing of it is left. */
export function guarded(s, q, n, by) { const p = guards(s, q); if (!p) return false; p.guard--; say({ t: 'work', id: sid(p), to: q ? sid(q) : 'me', n, how: 'guard', by: s.him && !/^[sf]\d/.test(by ?? '') ? 'him' : by }); return true }
const flight = (p) => !!CARDS[p.card].fly
/** Small ships of both sides work, from the same board: first it is looked at what everybody does, then it is done. i: the how manieth time this turn. alone: only those of the one in this chair do (raid); the guns that go off by themselves at whoever strikes do so all the same. */
export function fights(s, i, alone = false) {
  const { chair } = s, idle = () => alone && s.chair !== chair
  const both = (fn) => { const at = (c) => (what) => (c ? them(s, what) : what(s)); return [...fn(s).map((q) => [at(0), q]), ...them(s, () => fn(s)).map((q) => [at(1), q])] }, doIt = (list) => { for (const [there, q] of list) there(q) }
  if (!i) both((side) => { if (!idle()) anew(side); return [] })
  const halted = new Set(), mine = () => idle() ? [] : s.ships.filter((p) => works(s, i)(p) && !halted.has(p.id)), all = () => s.ships // halted: a gun was faster
  // torpedoes and flights are taken out
  doIt(both(() => {
    const out = [], cut = new Set(), take = (p, q, how) => { cut.add(q.id); out.push(() => { const torp = s.torps.includes(q); if (!torp && !s.him.ships.includes(q)) return; say({ t: 'work', id: sid(p), to: sid(q), n: 1, how }); if (torp) sunk(s, q); else them(s, () => { say({ t: 'hit', by: sid(p), to: sid(q), dmg: q.hull, stopped: 0, cell: [q.x, q.y], lost: true, card: q.gun ?? q.card, his: 1 }); lose(s, q, 'destroyed') }) }) }
    for (const p of mine()) { if (p.prey !== null) { const q = s.torps.find((t) => t.id === p.prey); p.prey = null; if (q) { take(p, q, 'clear'); continue } } const m = CARDS[p.card].clears && mark(s, p); if (m?.q && flight(m.q) && !m.q.away) take(p, m.q, 'clear') }
    for (const q of watches(s) && (!alone || idle()) ? s.him.ships.filter((r) => !cut.has(r.id) && works(s.him, i)(r) && them(s, () => would(s, r) || (!!r.gun && bringsOf(s, r) > 0))) : []) { // who strikes at a side of hers, under Hold Fire or where a Close Gun lies
      const m = them(s, () => mark(s, q)), c = m?.id === 'him' && typeof m.at === 'number' ? parry(s, m.at, [[q.x, q.y]]) : -1; if (c < 0) continue
      cut.add(q.id); halted.add(q.id); const n = count(s, c), { card } = s.bays[c]; out.push(() => { if (!s.him.ships.includes(q)) return; parries(s, c, [q.x, q.y]); if (CARDS[card].hold) q.held = Math.max(q.held ?? 0, 2); them(s, () => hurt(s, q, n, card)) })
    }
    return out
  }))
  // stealing: before anybody strikes, so what is gone does nothing this turn
  doIt(both(() => mine().flatMap((p) => { const f = robbed(s, p); return f ? [() => steals(s, p, f)] : [] })))
  // hits
  doIt(both(() => mine().flatMap((p) => {
    const K = CARDS[p.card], G = CARDS[p.gun], m = mark(s, p), hits = bringsOf(s, p), holds = K.holds ?? G?.hold; if (G && m) p.last = { id: m.id, at: m.at ?? null } /* it stays with whoever it lies at, gone off or not */; if (!hits || !m || (K.loads && p.load <= 0)) return []
    const beside = (q) => q !== p && (m.id === 'him' ? q.card !== 'claw' && partOf(s.him, q.x, q.y) !== null /* wherever at him it lies */ : m.f ? touches(m.f, q.x, q.y) : next1(m.q, q.x, q.y)), n = m.f && K.clears && isFlight(m.f) ? sizeOf(m.f) : hits + (K.leads ? all().filter(beside).length : 0), [x, y] = [p.x, p.y]; p.last = { id: m.id, at: m.at ?? null }; if (K.loads) { spends(s, p); if (K.away) p.away = 1 }
    return [() => {
      if (m.f ? !s.foes.includes(m.f) : m.q && !s.him.ships.includes(m.q)) return
      say({ t: 'work', id: sid(p), to: m.id, n, how: 'hit' })
      if (m.f) { if (holds) { m.f.held = Math.max(m.f.held, holds); say({ t: 'state', id: m.id, is: 'held' }) } reach(s, m.f, n, sid(p)) }
      else if (m.q) { if (holds) m.q.held = Math.max(m.q.held ?? 0, holds + 1) /* this turn is counted off when it ends (bays), and it has gone already: with one less it was free again before it could be sent (23 December) */; them(s, () => hurt(s, m.q, n, sid(p))) }
      else { const c = B.cells(her(s.him)).find(([a, b]) => Math.abs(a - x) + Math.abs(b - y) === 1); them(s, () => hitHer(s, ...c, facing(c[0] - x, c[1] - y), n, sid(p), !!G?.through)) }
      if (s.took.blast && !p.gun) lose(s, p, 'destroyed') // Scuttle
    }]
  })))
  // boarding: two turns at the same bay, and it is out of the match
  doIt(both(() => mine().flatMap((p) => {
    const K = CARDS[p.card], m = K.boards && mark(s, p), what = m && (m.id === 'him' ? `him${m.at}` : m.id); if (!m || (m.f && sizeOf(m.f) > K.upto) || (m.id === 'him' && (typeof m.at !== 'number' || s.him.shut[m.at] === 'taken' || s.him.parts.includes('rail')))) { p.boarded = 0; return [] }
    if (p.boards !== what) { p.boards = what; p.boarded = 0 } p.boarded++; p.last = { id: m.id, at: m.at ?? null }
    return [() => {
      if (m.f ? !s.foes.includes(m.f) : m.q && !s.him.ships.includes(m.q)) return
      say({ t: 'work', id: sid(p), to: m.id, n: p.boarded, how: 'board' }); if (p.boarded < K.boards) return
      p.boarded = 0; if (m.f) gone(s, m.f, 'taken', K.bursts && { burst: 1 }); else if (m.q) them(s, () => lose(s, m.q, 'taken', K.bursts && { burst: 1 })); else them(s, () => takes(s, m.at))
      if (m.f || m.q) prize(s, m.f?.kind ?? m.q.card, K.bursts); if (!m.f) say({ t: 'taken', id: sid(p), bay: m.q ? null : m.at }); if (K.bursts) bursts(s, p, m.id === 'him' ? null : m.f ? midOf(m.f) : [m.q.x, m.q.y], K.bursts)
    }]
  })))
  // pushing: whoever was sent to the great ship pushes that one, a space
  doIt(both(() => mine().flatMap((p) => { const K = CARDS[p.card], m = K.shoves && mark(s, p), t = m && (m.f ?? m.q ?? null); if (m) p.last = { id: m.id, at: m.at ?? null }; if (m?.id === 'him') return [() => { if (s.ships.includes(p)) heaves(s, p) }]; return !t || (m.f && FOES[m.f.kind].fixed) ? [] : [() => { if (m.f ? s.foes.includes(t) : s.him.ships.includes(t)) drives(s, p, t, K.shoves) }] })))
  doIt(both(() => idle() ? [] : [() => leavesBehind(s, i)]))
}
/** Has ship p anything to do where it lies now? */
export const strikes = (s, p) => works(s, 0)(p) && (p.prey !== null || (would(s, p) && !(p.gun && !bringsOf(s, p))))
/** Hit and Run: her ships work now and not when the turn ends, and then each can go its whole way from where it is. Whoever had nothing to do has its work before it still. */
export function raid(s) {
  const all = s.ships.filter((p) => strikes(s, p))
  if (s.him) fights(s, 0, true); else work(s)
  for (const p of all) p.done = 1
  for (const p of s.ships) { p.sent = 0; p.back = null } for (const q of s.him?.ships ?? []) if (q.back?.by) q.back = null
}
/** What Pod p took blows up: n to the nearest of theirs. at: where it lay, null for a bay of the great ship. */
function bursts(s, p, at, n) {
  const hits = (x, y) => () => them(s, () => hitHer(s, x, y, facing(x - p.x, y - p.y), n, sid(p))), body = s.him ? B.cells(her(s.him)) : []
  if (!at) { const c = body.find(([a, b]) => Math.abs(a - p.x) + Math.abs(b - p.y) === 1); return hits(...c)() }
  const far = ([x, y]) => Math.abs(x - at[0]) + Math.abs(y - at[1]), all = [...s.foes.map((f) => ({ d: away(f, ...at), hit: () => { say({ t: 'shot', id: sid(p), cells: [], at: midOf(f) }); reach(s, f, n, sid(p)) } })), ...(s.him?.ships ?? []).map((q) => ({ d: far([q.x, q.y]), hit: () => them(s, () => hurt(s, q, n, sid(p))) })), ...body.map((c) => ({ d: far(c), hit: hits(...c) }))]
  all.sort((a, b) => a.d - b.d)[0]?.hit()
}
/** Bay b of the ship in this chair is boarded: nothing goes on it again, and what lay in it is gone. */
function takes(s, b) {
  const c = s.bays[b]; s.shut[b] = s.shuts[b] = 'taken'; s.bays[b] = null; if (s.guns[b]) { s.pile.push(s.guns[b]); s.guns[b] = null } say({ t: 'shut', bay: b, why: 'taken' }); if (!c) return
  if (c.what === 'out') lost(s, c.card);
}
/** Whoever lies on a mine of the other side sets it off, and whoever went over it this turn. Flights go over it. */
export function mines(s) { for (const q of s.torps.filter((r) => r.kind === 'mine' && !r.mine)) { const p = s.ships.find((r) => !flight(r) && (r.over === q.id || (r.x === q.x && r.y === q.y))); if (p) { sunk(s, q, 'spent'); hurt(s, p, q.n, sid(q)); if (CARDS[q.card]?.holds) p.held = Math.max(p.held ?? 0, CARDS[q.card].holds + 1) } } }
/** A ship of the one in this chair that nobody launched: it comes from outside to x, y. */
export function shipIn(s, id, [x, y]) {
  const at = near(grid(s), Math.max(1, Math.min(W - 2, x)), Math.max(1, Math.min(W - 2, y))); if (!at) return
  const p = made(s, id, at)
  s.ships.push(p); say({ t: 'new', piece: shipOf(p), due: 1 })
}
export function work(s, i = 0) {
  const mine = () => s.ships.filter(works(s, i)), on = (p, f) => { p.last = { id: fid(f), at: null } }
  if (!i) anew(s)
  for (const p of mine()) if (p.prey !== null) { const q = s.torps.find((t) => t.id === p.prey); p.prey = null; if (q) { say({ t: 'work', id: sid(p), to: sid(q), n: 1, how: 'clear' }); sunk(s, q) } }
  for (const p of mine()) { const f = robbed(s, p); if (f) steals(s, p, f) }
  const others = (p, f) => s.ships.filter((q) => q !== p && touches(f, q.x, q.y)).length
  for (const p of mine()) {
    const K = CARDS[p.card], f = target(s, p), hits = bringsOf(s, p), holds = K.holds ?? CARDS[p.gun]?.hold; if (p.gun && f) on(p, f); if (!hits || !f || (K.loads && p.load <= 0)) continue
    const n = K.clears && isFlight(f) ? sizeOf(f) : hits + (K.leads ? others(p, f) : 0); on(p, f); if (K.loads) spends(s, p)
    say({ t: 'work', id: sid(p), to: fid(f), n, how: 'hit' }); if (holds) { f.held = Math.max(f.held, holds); say({ t: 'state', id: fid(f), is: 'held' }) } reach(s, f, n, sid(p)); if (s.took.blast && !p.gun) lose(s, p, 'destroyed') // Scuttle
  }
  for (const p of mine()) {
    const K = CARDS[p.card], f = K.boards && target(s, p); if (!f) { p.boarded = 0; continue } if (sizeOf(f) > K.upto) continue
    if (p.boards !== f.id) { p.boards = f.id; p.boarded = 0 } p.boarded++; on(p, f); say({ t: 'work', id: sid(p), to: fid(f), n: p.boarded, how: 'board' })
    if (p.boarded >= K.boards) { p.boarded = 0; gone(s, f, 'taken', K.bursts && { burst: 1 }); prize(s, f.kind, K.bursts); if (K.bursts) bursts(s, p, midOf(f), K.bursts) }
  }
  for (const p of mine()) { const K = CARDS[p.card], f = K.shoves && target(s, p); if (f && !FOES[f.kind].fixed) { on(p, f); drives(s, p, f, K.shoves) } }
  leavesBehind(s, i)
}
/** Destroyers send their torpedoes, Minelayers leave their mines. */
function leavesBehind(s, i) {
  for (const p of s.ships.filter(works(s, i))) { const K = CARDS[p.card]
    if (K.sends && p.age % K.sends === 0) { const [dx, dy] = D[p.face], x = p.x + dx, y = p.y + dy; if (IN(x, y)) { const q = { id: s.next++, kind: 'torpedo', x: p.x, y: p.y, face: p.face, mine: 1, card: 'torpedo', n: CARDS.torpedo.hits + (has(s, 'magazine') ? PARTS.magazine.hits : 0), run: CARDS.torpedo.run, turns: CARDS.torpedo.turns + (has(s, 'magazine') ? PARTS.magazine.turns : 0), hull: 1, from: p.id }; s.torps.push(q); say({ t: 'work', id: sid(p), to: null, n: q.n, how: 'send' }); say({ t: 'new', piece: smallOf(q) }) } }
    if (K.lays && p.left) { const [x, y] = p.left, [dx, dy] = D[p.face]; p.left = null; for (const [a, b] of K.lays > 1 ? [[x, y], [x - dy, y + dx], [x + dy, y - dx]] : [[x, y]]) if (IN(a, b) && !grid(s)[b * W + a]) { const q = { id: s.next++, kind: 'mine', x: a, y: b, face: p.face, mine: 1, card: 'mine', n: CARDS.mine.hits, run: 0, turns: 0, hull: 1 }; s.torps.push(q); say({ t: 'new', piece: smallOf(q) }) } } }
}
/** The great ship in this chair is pushed a space, by a bow or by a Pusher: whatever lies there comes under it. false: there is no room for it. */
export function budge(s, [dx, dy], by) {
  if (s.bound?.firm) return false
  const was = B.nums(her(s)), other = B.nums(her(s.him)), to = B.cells(her(s)).map(([x, y]) => [x + dx, y + dy]); if (to.some(([x, y]) => !IN(x, y) || inMass(s, x, y) || other.includes(y * W + x))) return false
  s.x += dx; s.y += dy; say({ t: 'shove', id: 'me', at: [s.x, s.y], by }); along(s); under(s, B.nums(her(s)), lying(s).lies); wake(s, was); return true
}
/** Pusher p at the great ship of the other side: one space, straight away from where it lies. */
function heaves(s, p) {
  const c = B.cells(her(s.him)).find(([x, y]) => Math.abs(x - p.x) + Math.abs(y - p.y) === 1); if (!c) return
  say({ t: 'work', id: sid(p), to: 'him', n: 1, how: 'shove' }); if (!them(s, () => budge(s, D[facing(c[0] - p.x, c[1] - p.y)], sid(p)))) say({ t: 'crash', id: 'him' })
}
/** A Tug shoves the foe beside it straight away from itself, a great one one space and not two; upgraded, it can pull it along instead. What it is shoved it cannot go this turn. */
function drives(s, p, f, n) {
  if (CARDS[f.card]) { // a ship of the other side
    const way = facing(f.x - p.x, f.y - p.y), back = p.pull ? -1 : 1, [dx, dy] = [D[way][0] * back, D[way][1] * back], id = sid(f); if (!next1(f, p.x, p.y)) return
    say({ t: 'work', id: sid(p), to: id, n, how: p.pull ? 'pull' : 'shove' })
    for (let i = 0; i < n; i++) { const x = f.x + dx, y = f.y + dy, v = IN(x, y) ? grid(s)[y * W + x] : 1; if (!room(v)) { if (p.pull && v >= 40 && v < 55 && s.ships[v - 40] === p) { const a = p.x + dx, b = p.y + dy; if (!IN(a, b) || !room(grid(s)[b * W + a])) return; p.x = a; p.y = b; restand(s, p); say({ t: 'shove', id: sid(p), at: [a, b], by: id }) } else { say({ t: 'crash', id }); break } } f.x = x; f.y = y; say({ t: 'shove', id, at: [x, y], by: sid(p) }) }
    them(s, () => restand(s, f)); return
  }
  const c = cellsOf(f).find(([x, y]) => Math.abs(x - p.x) + Math.abs(y - p.y) === 1); if (!c) return
  const way = facing(c[0] - p.x, c[1] - p.y), back = p.pull ? -1 : 1, [dx, dy] = [D[way][0] * back, D[way][1] * back], z = wideOf(f), far = FOES[f.kind].size >= 8 ? 1 : n
  say({ t: 'work', id: sid(p), to: fid(f), n: far, how: p.pull ? 'pull' : 'shove' })
  for (let i = 0; i < far && s.foes.includes(f); i++) {
    const g = grid(s, f.id); if (!free(g, f.x + dx, f.y + dy, z, 10 + s.foes.indexOf(f))) { say({ t: 'crash', id: fid(f) }); break }
    const [x, y] = [f.x, f.y]; f.x += dx; f.y += dy; f.slow = (f.slow ?? 0) + 1; say({ t: 'shove', id: fid(f), at: midOf(f), by: sid(p) }); trail(s, f, x, y); trips(s, f)
  }
}
/** Foe f lay at x, y and has gone: her ships that stay with it go with it. */
export function trail(s, f, x, y) {
  if (f.x === x && f.y === y) return
  const mine = s.ships.filter((p) => p.on === f.id); if (!mine.length) return
  const g = grid(s, f.id)
  for (const p of mine) {
    const a = p.x + f.x - x, b = p.y + f.y - y, at = IN(a, b) && room(g[b * W + a]) ? [a, b] : near(g, a, b, (q, r) => touches(f, q, r)) ?? near(g, a, b); if (!at) continue
    if (at[0] !== p.x || at[1] !== p.y) { [p.x, p.y] = at; say({ t: 'shove', id: sid(p), at: [...at], by: fid(f) }) } g[p.y * W + p.x] = 40 + s.ships.indexOf(p)
  }
}
/** She has gone a space: whoever keeps a place beside her has gone with her. */
export function along(s, comes = false) { // comes: the other great ship goes in this space as well, over whoever is carried into its way
  const g = grid(s, 'keep'), theirs = s.him ? s.him.ships.filter((p) => p.on === 'him') : [] // theirs: with her, as hers are with him
  const going = [...s.ships.filter((q) => q.on === null), ...theirs]; const stays = (p) => p.held || (theirs.includes(p) ? s.wait > 0 && p.card !== 'claw' : stilled(s, p)); for (const p of going) if (stays(p)) { p.keep = rel(s, p.x, p.y); g[p.y * W + p.x] ||= 40 } // held, it stays where it is, and nobody is carried onto it
  for (const p of going) {
    const mine = !theirs.includes(p), [a, b] = cell(s, ...p.keep), v = IN(a, b) ? g[b * W + a] : 1, [x0, y0] = [p.x, p.y]
    if (stays(p)) continue
    const at = comes && v === 3 && mine && !CARDS[p.card].fly ? [a, b] /* and the other great ship comes over it */ : near(g, a, b); if (!at) continue
    if (at[0] !== p.x || at[1] !== p.y) { [p.x, p.y] = at; say({ t: 'shove', id: sid(p), at: [...at], by: 'me' }); if (s.him) follows(s, p, x0, y0) } if (at[0] !== a || at[1] !== b || v !== 3) g[p.y * W + p.x] = mine ? 40 + s.ships.indexOf(p) : 55 + s.him.ships.indexOf(p)
  }
  if (s.torps.some((q) => q.kind === 'mine')) { mines(s); if (s.him) them(s, () => mines(s)) } // whoever goes along beside a great ship passes over what lies there, space by space
}
/** Ship q of either side has been carried along from x0, y0: whoever of the other side stays with it goes with it. */
function follows(s, q, x0, y0) {
  for (const p of [...s.ships, ...s.him.ships]) if (p.on === q.id) { const g = grid(s), a = p.x + q.x - x0, b = p.y + q.y - y0, at = IN(a, b) && room(g[b * W + a]) ? [a, b] : near(g, a, b, (x, y) => next1(q, x, y)); if (at && (at[0] !== p.x || at[1] !== p.y)) { [p.x, p.y] = at; say({ t: 'shove', id: sid(p), at: [...at], by: sid(q) }) } }
}
/** Those who hide in rubble that has moved go with it, the foremost first. was: where it lay. Where somebody lies in the way they stay behind. */
export function carried(s, was) {
  const [dx, dy] = s.drift, far = (p) => p.x * dx + p.y * dy
  for (const p of s.ships.filter((q) => q.on === 'here' && was.includes(q.y * W + q.x)).sort((a, b) => far(b) - far(a))) { const x = p.x + dx, y = p.y + dy; if (inRubble(s, x, y) && room(grid(s)[y * W + x])) { p.x = x; p.y = y; say({ t: 'shove', id: sid(p), at: [x, y], by: 'rubble' }) } }
}
/** Out of her way, over the edge of what she covers. */
export function dodge(s, p, dark) { const at = near(grid(s), p.x, p.y, (x, y) => !dark[y * W + x]); if (at) { [p.x, p.y] = at; restand(s, p); say({ t: 'shove', id: sid(p), at: [...at], by: 'him' }) } }
/** Out of the places she comes over. dark: everything she covers this turn. ahead: whoever keeps a place beside her goes with her anyway. */
export function clear(s, on, dark, ahead) {
  for (const p of s.ships) if (on(p.x, p.y) && !(ahead && p.on === null)) { const at = near(grid(s), p.x, p.y, (x, y) => !dark[y * W + x]); if (at) { [p.x, p.y] = at; if (s.him || p.on === 'here') restand(s, p); say({ t: 'shove', id: sid(p), at: [...at], by: 'me' }) } }
}
/** She has swung: they are where they were on the ice, and that is their place beside her from now on. */
export function settled(s) { for (const p of s.ships) if (p.on === null) p.keep = rel(s, p.x, p.y); for (const p of s.him?.ships ?? []) if (p.on === 'him') p.keep = rel(s, p.x, p.y) }
/** Whom foe f shoots at, whatever lies in its line: a ship of hers that stands beside it and lets no shot past. */
export const stopper = (s, f) => s.ships.find((p) => CARDS[p.card].stops && !inRubble(s, p.x, p.y) && touches(f, p.x, p.y)) ?? null
/** The Decoy foe f turns to and not to her: the nearest, if it is as near as she is. (Only a nearer one did nothing against a Gunboat: that one touches her.) */
export function lure(s, f) {
  const hers = B.cells(her(s)); let far = 99, at = null; for (const [x, y] of hers) far = Math.min(far, away(f, x, y))
  for (const p of s.ships) if (CARDS[p.card].lures && !inRubble(s, p.x, p.y) && away(f, p.x, p.y) <= far) { far = away(f, p.x, p.y); at = p }
  return at
}
/** In a match: the Decoy of the one in this chair that every gun of the other firing along `way` goes off at, if it lies on that side of him and as near to him as what came past. at: the cells of that. */
export function bait(s, way, at) {
  const [dx, dy] = D[way], his = B.cells(her(s.him)), off = ([x, y]) => Math.min(...his.map(([a, b]) => Math.abs(a - x) + Math.abs(b - y))); let far = Math.min(99, ...at.map(off)), it = null; if (far === 99) return null
  for (const p of s.ships) if (CARDS[p.card].lures && !inRubble(s, p.x, p.y) && (p.x - s.him.x) * dx + (p.y - s.him.y) * dy > 1) { const d = off([p.x, p.y]); if (d <= far) { far = d; it = p } }
  return it
}
/** A shot of n that meets a ship of hers. Drones that cover take it for whoever is within three of them. */
export function hurt(s, p, n, by) {
  if (!s.ships.includes(p) || p.away || guarded(s, p, n, by)) return
  if (!CARDS[p.card].covers) p = s.ships.find((q) => CARDS[q.card].covers && Math.abs(q.x - p.x) + Math.abs(q.y - p.y) <= CARDS[q.card].covers) ?? p
  p.hull -= n; p.struck = 1; say({ t: 'hit', by, to: sid(p), ...(s.him && by?.[0] !== 'f' && { his: 1 }), dmg: n, stopped: 0, cell: [p.x, p.y], lost: p.hull <= 0, card: p.gun ?? p.card }); if (p.hull <= 0) lose(s, p, 'destroyed')
}
/** It is out of the deck for the rest of the fight, a great one for good. */
export function lose(s, p, why, more) { if (!s.ships.includes(p)) return; s.ships = s.ships.filter((q) => q !== p); if (p.card === 'claw') { s.him.grip = 0; say({ t: 'gone', id: sid(p), at: [p.x, p.y], why }); return } them(s, () => { for (const q of s.ships) if (q.on === p.id) stands(s, q, null) }); lost(s, p.gun ?? p.card, s.ships.some((q) => q.kind === 'drones' && p.kind === 'drones')); say({ t: 'gone', id: sid(p), at: [p.x, p.y], why, ...more }) }
export function lost(s, card, more = false) { if (more) return; s.gone.push(card); if (CARDS[card].great) s.dead.push(card) }
/** Deck Guard: every small foe right beside her is hit, in the turn's first step like the work of her ships. */
export function rails(s) {
  if (!has(s, 'rail') || s.over) return
  const hers = B.cells(her(s)), beside = (x, y) => hers.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) === 1), { hits } = PARTS.rail
  for (const f of s.foes.slice()) { const at = s.foes.includes(f) && cellsOf(f).find(([x, y]) => beside(x, y)); if (at) reach(s, f, hits, 'rail', at) }
  for (const q of (s.him?.ships ?? []).slice()) if (q.card !== 'claw' && beside(q.x, q.y)) them(s, () => hurt(s, q, hits, 'rail')) // a Grapple that hangs on her is no ship: it was broken as it took hold, by every captain of act 3 (found by playing, 23 December)
}
/** So many spaces lie from ship p to her hull: 1 is right beside her. */
const offHer = (s, p) => { const [t, o] = rel(s, p.x, p.y), [aft, fore] = longOf(s); return Math.max(0, t - fore, aft - t) + Math.max(0, Math.abs(o) - 1) }
/** The end of the turn at her bays: fuel is counted, and what lies in them goes out. */
export function bays(s) {
  const tenders = s.ships.filter((p) => CARDS[p.card].mends), tended = (p) => tenders.some((t) => t !== p && Math.abs(t.x - p.x) + Math.abs(t.y - p.y) <= CARDS[t.card].mends)
  for (const p of s.ships.slice()) {
    const K = CARDS[p.card], by = tended(p); if (by) { p.hull = p.of; if (K.loads && !p.gun && tenders.some((t) => CARDS[t.card].loads && t !== p && Math.abs(t.x - p.x) + Math.abs(t.y - p.y) <= CARDS[t.card].mends)) p.load = K.loads }
    if (K.heals && !p.struck) p.hull = p.of
    const home = K.beside && offHer(s, p) <= K.beside; if (home) { p.load = K.loads; p.fuel = fuelOf(s, K) }
    if (p.fuel !== null && !by && !home && (p.fuel -= 1) <= 0) { const at = p.y * W + p.x; lose(s, p, 'fuel'); if (!grid(s)[at]) wreck(s, at, p.kind) } // a wreck: rubble like any other, one stops at it and hides in it, and whoever swings into it pays (the lead, 2026-12-23)
  }
  for (const b of [0, 3, 1, 4, 2, 5]) if (s.bays[b] && s.bays[b].what !== 'gun' && !s.over && s.seal !== 1 && !boarded(s, b) && !sleeps(s, b)) leaves(s, b) // behind a bay that is held shut it waits until they let go (the lead, 2026-12-23)
  tube(s)
  for (const p of s.ships) { p.away = 0; p.sent = 0; p.back = null; p.over = null; p.prey = null; p.rests = p.twice ? 1 : 0; p.twice = 0; p.done = 0; if (p.rests) say({ t: 'state', id: sid(p), is: 'rests' }); p.struck = 0; if (!stilled(s, p)) p.age++; if (p.held) p.held--; hooked(p); p.guard = CARDS[p.card].guards ?? 0; }
}
// ---------------------------------------------------------------- what she throws overboard
/** The spaces out of one side of her that it flies through, lane by lane, the middle one first. way: that side against her face, 0 ahead, 1 starboard, 2 astern, 3 port. */
export function lanes(s, way) {
  const [aft, fore] = longOf(s), mid = (aft + fore) / 2, rows = way % 2 ? Array.from({ length: fore - aft + 1 }, (_, i) => aft + i).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid)) : [0, -1, 1]
  return rows.map((r) => Array.from({ length: CARDS.jettison.within }, (_, i) => (way === 0 ? cell(s, fore + 1 + i, r) : way === 2 ? cell(s, aft - 1 - i, r) : cell(s, r, (way === 1 ? 1 : -1) * (2 + i)))).filter(([x, y]) => IN(x, y)))
}
/** Out of which sides it flies, in the order of its flight. way: one, or null for every one. */
export const sidesOf = ({ way }) => (way === null ? [2, 0, 3, 1] : [way])
/** Somebody of hers: one of her ships, or a small foe that is his friend. */
const hers = (v) => v === 1 || v === 4 || (v >= 40 && v < 55)
/** The lane the next piece takes: the one in which a foe comes first and is nearest, or with nobody there the middle one. { cells: those it comes through, v: what stands on the last (core.mjs, grid) }. One in which somebody of hers comes first is none, and null: there is no other. It flies past her own torpedoes, and past a flight of his that has struck, for nothing hits that any more this turn (his Bombers+ caught the pieces and took no harm: 24 December 2026). */
export function laneOf(s, way) {
  const g = grid(s), at = ([x, y]) => { const v = g[y * W + x]; return v >= 70 && s.torps[v - 70].mine || v >= 55 && v < 70 && s.him.ships[v - 55].away ? 0 : v }
  const all = lanes(s, way).map((cells) => { const i = cells.findIndex(at); return i < 0 ? { cells, v: 0 } : { cells: cells.slice(0, i + 1), v: at(cells[i]) } }).filter((l) => !hers(l.v)), foe = (l) => (l.v === 3 || l.v >= 10) && !blocked(s, ...l.cells.at(-1))
  return all.filter(foe).sort((a, b) => a.cells.length - b.cells.length)[0] ?? all[0] ?? null
}
/** Jettison: one card after another flies out of her, and each looks for its foe anew. What stops a torpedo stops it: rubble, which loses that block, and a gun of his that watches that side. */
export function scraps(s) {
  if (!s.thrown) return
  const { n } = s.thrown, sides = sidesOf(s.thrown), { hits } = CARDS.jettison; s.thrown = null
  for (let i = 0; i < n; i++) for (const way of sides) {
    const { cells, v } = s.over ? { cells: [] } : laneOf(s, way) ?? { cells: [] }; if (!cells.length) continue // hers have come to lie there since
    const face = (s.face + way) % 4, [dx, dy] = D[face]
    const from = [cells[0][0] - dx, cells[0][1] - dy], [x, y] = cells.at(-1), near = [x - dx, y - dy], c = v === 3 ? them(s, () => parry(s, bayHit(s, x, y, face), [near])) : -1
    say({ t: 'scrap', id: 'me', i, from, at: c < 0 ? [x, y] : near, face, ...(c >= 0 && { stopped: 1 }) })
    if (c >= 0) them(s, () => parries(s, c, near))
    else if (blocked(s, x, y)) breaks(s, (k) => k === y * W + x)
    else if (v === 3) them(s, () => hitHer(s, x, y, face, hits, 'jettison'))
    else if (v >= 70) struck(s, s.torps[v - 70], 'jettison')
    else if (v >= 55) them(s, () => hurt(s, s.ships[v - 55], hits, 'jettison'))
    else if (v >= 10) reach(s, s.foes[v - 10], hits, 'jettison', [x, y])
  }
}
/** Which way torpedo p flies on from here when it can still turn toward the other great ship: straight on when that brings it there, or when no turn does; else to the side on which it is there soonest. He is taken to go on straight, for a swing he has ordered is sealed. left: so many spaces it still runs this turn. gone: so many turns he has gone on since s. */
/** What stands on a place of the grid is a torpedo of p's own side: they fly past one another. (Two of a Spread turned in the same turn, and the one behind ran into the one before it: 23 December.) */
const fellow = (s, p, v) => { const q = v >= 70 ? s.torps[v - 70] : null; return q?.kind === 'torpedo' && !!q.mine === !!p.mine }
export function heading(s, p, left = p.run, gone = 0) {
  const h = p.mine ? s.him : s, [ax, ay] = D[h.face], [bx, by] = D[bears(h)], [aft, fore] = longOf(h); let g = null
  const meets = (face) => {
    const [dx, dy] = D[face]
    for (let i = 1; i <= left + 2 * p.run; i++) {
      const x = p.x + dx * i, y = p.y + dy * i, k = gone + (i <= left ? 0 : Math.ceil((i - left) / p.run)), now = k ? pace(h) : 0, far = k ? onwards(h, s.turn, k - 1) : 0, [t, o] = rel(h, x - bx * now - ax * far, y - by * now - ay * far); if (t > fore || t < aft || Math.abs(o) > 1) continue
      g ??= grid(s); for (let j = 1; j < i; j++) { const a = p.x + dx * j, b = p.y + dy * j, v = IN(a, b) ? g[b * W + a] : 1; if (v && v !== (p.mine ? 3 : 1) && !fellow(s, p, v)) return 99 } // somebody or something stands before him
      return i
    }
    return 99
  }
  if (meets(p.face) < 99) return p.face
  const [far, face] = [1, 3].map((q) => (p.face + q) % 4).map((q) => [meets(q), q]).sort((a, b) => a[0] - b[0])[0]; return far < 99 ? face : p.face
}
/** One torpedo goes n spaces. It hits the first thing in its way, whosever it is; only a torpedo of its own side it flies past. */
export function run(s, p, n = p.run) {
  for (let left = n; left > 0 && s.torps.includes(p) && !s.over; left--) {
    if (p.turns && s.him) { const face = heading(s, p, left); if (face !== p.face) { say({ t: 'turn', id: sid(p), at: [p.x, p.y], face, by: ((face - p.face + 5) % 4) - 1 }); p.face = face; p.turns-- } }
    const [dx, dy] = D[p.face], x = p.x + dx, y = p.y + dy; if (!IN(x, y)) { sunk(s, p, 'left'); break }
    if (blocked(s, x, y)) { breaks(s, (n) => n === y * W + x); sunk(s, p, 'spent'); break } // it breaks up there, whoever lies in it, and that block of rubble with it: the next one comes through (the lead, 2026-12-23: an act that does nothing leaves something behind)
    const g = grid(s), v = g[y * W + x]; if (fellow(s, p, v)) { // past it, if there is a place behind it this turn; if not, it waits here
      let k = 2; while (IN(p.x + dx * k, p.y + dy * k) && fellow(s, p, g[(p.y + dy * k) * W + p.x + dx * k])) k++; if (k > left) break
      for (let i = 1; i < k; i++) { p.x += dx; p.y += dy; say({ t: 'go', id: sid(p), at: [p.x, p.y] }) } left -= k - 2; continue
    }
    const q = v >= 40 && v < 70 ? (v < 55 ? s.ships[v - 40] : s.him.ships[v - 55]) : null
    if (!v || (q && p.from === q.id)) { p.x = x; p.y = y; say({ t: 'go', id: sid(p), at: [x, y] }); continue }
    const meets = () => { const c = parry(s, bayHit(s, x, y, p.face), [[p.x, p.y]]); if (c >= 0) { const { card } = s.bays[c]; parries(s, c, [p.x, p.y]); struck(s, p, card) } return c >= 0 }; if (v === 1 ? meets() : v === 3 && them(s, meets)) return
    say({ t: 'held', id: sid(p), by: v === 1 ? 'me' : v === 3 ? 'him' : v < 40 ? fid(s.foes[v - 10]) : q ? sid(q) : sid(s.torps[v - 70]) })
    const n = p.n + (p.mine ? s.ships : s.him?.ships ?? []).filter((r) => CARDS[r.card].torps && r.on === (v === 1 || v === 3 ? 'him' : v < 40 ? s.foes[v - 10].id : q?.id)).length // Lead Flights that are with it
    if (v === 1) hitHer(s, x, y, p.face, n, sid(p))
    else if (v === 3) them(s, () => hitHer(s, x, y, p.face, n, sid(p)))
    else if (v < 40) { const f = s.foes[v - 10]; reach(s, f, n, 'torpedo', [x, y]) }
    else if (v >= 55 && v < 70) them(s, () => hurt(s, q, n, sid(p)))
    else if (v < 70) hurt(s, q, n, p.mine ? 'torpedo' : sid(p))
    else struck(s, s.torps[v - 70], sid(p))
    sunk(s, p, 'spent')
  }
}
