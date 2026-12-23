// What goes out of her bays and stays out: launched, sent, kept beside her or with a foe, called home, lost. The numbers are in cards.mjs, the order of a turn in core.mjs.
// A ship: { id, kind, card, x, y, face, hull, of: its whole hull, go, fuel, load, guard, sent, on: the id of the foe it stays with, keep: [ahead, to starboard] beside her, bay: where it is coming aboard, prey: the torpedo it is sent for, boarded: turns with that foe }.
import { CARDS, PARTS, plain } from './cards.mjs'
import { B, D, IN, ROWS, W, berth, cell, course, free, gone, grid, her, hitHer, reach, say, smallOf, struck, sunk } from './core.mjs'
import { FOES, cellsOf, fid, midOf, sizeOf, trips, wideOf } from './foes.mjs'

export const sid = (p) => `s${p.id}`
const has = (s, part) => s.parts.includes(part)
const away = (f, x, y) => { let d = 99; for (const [a, b] of cellsOf(f)) d = Math.min(d, Math.abs(a - x) + Math.abs(b - y)); return d }
export const touches = (f, x, y) => away(f, x, y) === 1
const biggest = (a, b) => sizeOf(b) - sizeOf(a) || a.id - b.id
/** A place told from her: [ahead, to starboard]. */
export const rel = (s, x, y) => { const [dx, dy] = D[s.face], a = x - s.x, b = y - s.y; return [a * dx + b * dy, b * dx - a * dy] }
/** The nearest free place, by rings. */
function near(g, x, y, ok = () => true) {
  for (let r = 0; r < 24; r++) for (let i = -r; i <= r; i++) for (const j of r === Math.abs(i) ? [0] : [r - Math.abs(i), Math.abs(i) - r]) { const a = x + i, b = y + j; if (IN(a, b) && !g[b * W + a] && ok(a, b)) return [a, b] }
  return null
}

// ---------------------------------------------------------------- how many, and which bay
const pieces = (id) => CARDS[id].flights ?? 1
export const mayOut = (s) => (has(s, 'deck2') ? PARTS.deck2.out : 5)
/** Ships that are out, and those on their way out. Who is coming aboard has left its place free. */
export const out = (s) => s.ships.filter((p) => p.bay === null).length + s.bays.reduce((n, c) => n + (c?.what === 'out' ? pieces(c.card) : 0), 0)
/** A Boarder lies at that bay and holds it shut. */
const boarded = (s, b) => s.foes.some((f) => FOES[f.kind].shuts && ROWS[b % 3].some((t) => { const [x, y] = cell(s, t, b < 3 ? -2 : 2); return cellsOf(f).some(([a, c]) => a === x && c === y) }))
export const shutBy = (s, b) => s.shut[b] ?? (boarded(s, b) ? 'boarded' : null)
export const open = (s, b) => !s.bays[b] && !shutBy(s, b)
/** Can this card go on bay b? Orders are not asked. */
export function fits(s, id, b) {
  const K = CARDS[id]; if (K.order || !open(s, b)) return false
  if (K.ship) return out(s) + pieces(id) <= mayOut(s)
  return !(K.gun && b === 0 && has(s, 'catapult'))
}
const whatOf = (K) => (K.ship ? 'out' : K.gun ? 'gun' : K.mine ? 'mine' : 'torpedo')
/** How much a card can take, in its bay and out of it. */
export const hullOf = (s, id) => (CARDS[id].ship ? CARDS[id].hull + (has(s, 'deck2') ? PARTS.deck2.hull : 0) : 1)
/** A card goes on bay b. */
export function load(s, id, b) {
  const K = CARDS[id], c = { card: id, what: whatOf(K), hull: hullOf(s, id) }
  if (K.side) { const q = K.both ? [0, 1, 2, 3, 4, 5] : [0, 1, 2].map((i) => b - (b % 3) + i); for (const k of q) if (k === b || open(s, k)) s.bays[k] = { ...c, part: k === b ? 0 : 1 } } // the card itself lies on the bay that was pressed
  else s.bays[b] = c
  if (K.at === 'once' || (b === 0 && has(s, 'catapult'))) leaves(s, b)
}
/** Who leaves its bay: a ship lies beside it and keeps that place, a torpedo runs out of it, a mine lies on the ice. */
function leaves(s, b) {
  const c = s.bays[b], K = CARDS[c.card], face = (s.face + (b < 3 ? 3 : 1)) % 4, [x, y] = berth(s, b)
  if (!K.ship && (!IN(x, y) || grid(s)[y * W + x])) return // somebody lies right before it: a torpedo or a mine waits in its bay. Hitting whoever came alongside at once, a Torpedo was the answer to everything (23 December)
  s.bays[b] = null
  if (K.ship) for (let i = 0; i < pieces(c.card); i++) {
    const at = near(grid(s), x, y); if (!at) return
    const p = { id: s.next++, kind: plain(c.card), card: c.card, x: at[0], y: at[1], face: s.face, hull: c.hull, of: hullOf(s, c.card), go: K.go + (has(s, 'bunkers') ? PARTS.bunkers.go : 0), fuel: K.fuel ? K.fuel + (has(s, 'bunkers') ? PARTS.bunkers.fuel : 0) : null, load: K.loads ?? 0, guard: K.guards ?? 0, sent: 0, on: null, keep: rel(s, ...at), bay: null, prey: null, boarded: 0, age: 0, struck: 0 }
    s.ships.push(p); say({ t: 'new', piece: shipOf(p), bay: b })
  } else {
    const [ax, ay] = cell(s, ROWS[b % 3][b % 3 === 1 ? 1 : 0], b < 3 ? -1 : 1), more = K.torp && has(s, 'magazine')
    const p = { id: s.next++, kind: K.mine ? 'mine' : 'torpedo', x: ax, y: ay, face, mine: 1, card: c.card, n: K.hits + (more ? PARTS.magazine.hits : 0), run: K.run ? Math.max(1, K.run + (more ? PARTS.magazine.run : 0)) : 0, turns: K.turns ?? 0, hull: K.hull ?? 1 }
    s.torps.push(p); say({ t: 'new', piece: smallOf(p), bay: b }); if (!c.part) s.pile.push(c.card)
    p.x = x; p.y = y; say({ t: 'go', id: sid(p), at: [x, y] })
  }
}
export const shipOf = (p) => ({ id: sid(p), kind: p.kind, n: p.id, at: [p.x, p.y], face: p.face, facing: [...D[p.face]], cells: [[p.x, p.y]], hull: p.hull, hullMax: p.of, mine: true, ship: true, big: CARDS[p.card].hull > 2 ? 2.1 : 1.4 })

// ---------------------------------------------------------------- where it can be sent
/** Every place it can be sent to: cell number to how far. Flights go over everything, boats only where a way is free, through each other. */
export function ways(s, p, g = grid(s)) {
  const K = CARDS[p.card], to = new Map(p.on === null ? [] : [[p.y * W + p.x, 0]]), { go } = p // whoever is with a foe can be told to stay where it is
  if (K.fly) { for (let i = -go; i <= go; i++) for (let j = Math.abs(i) - go; j <= go - Math.abs(i); j++) { const x = p.x + i, y = p.y + j; if ((i || j) && IN(x, y) && !g[y * W + x]) to.set(y * W + x, Math.abs(i) + Math.abs(j)) } return to }
  const from = p.y * W + p.x, seen = new Map([[from, 0]]), line = [from]
  for (const c of line) { const k = seen.get(c); if (k === go) continue; const x = c % W, y = (c - x) / W; for (const [dx, dy] of D) { const a = x + dx, b = y + dy, n = b * W + a; if (!IN(a, b) || seen.has(n) || (g[n] && !(g[n] >= 40 && g[n] < 70))) continue; seen.set(n, k + 1); line.push(n); if (!g[n]) to.set(n, k + 1) } }
  return to
}
/** Is this place before a gun of hers that is loaded, where she lies now or after this turn? */
function before(s) { const c = course(s), at = [s, { ...s, x: c.x, y: c.y, face: c.face }], q = new Set(); for (const o of at) for (let b = 0; b < 6; b++) if (s.bays[b]?.what === 'gun') for (const t of ROWS[b % 3]) for (let far = 2; far <= 5; far++) q.add(String(cell(o, t, b < 3 ? -far : far))); return (x, y) => q.has(`${x},${y}`) }
/** The nearest place beside foe f it can lie at: [x, y], or null. It may lie there already. shy: places it takes only when there is no other. */
export function besideFoe(p, f, to, shy) {
  if (touches(f, p.x, p.y)) return [p.x, p.y]
  let best = null, far = 999; for (const [n, d] of to) { const x = n % W, y = (n - x) / W; if (!touches(f, x, y)) continue; const k = d + (shy && !CARDS[p.card].fly && shy(x, y) ? 50 : 0); if (k < far) { far = k; best = [x, y] } } return best
}
const preyOf = (s) => s.torps.filter((q) => !q.mine && q.kind === 'torpedo')
/** The bays it can come aboard by. */
export function homes(s, p, to) {
  const K = CARDS[p.card]; if (K.stays) return []
  return [0, 1, 2, 3, 4, 5].filter((b) => open(s, b) && ROWS[b % 3].some((t) => { const [x, y] = cell(s, t, b < 3 ? -2 : 2); return (x === p.x && y === p.y) || (K.fly ? Math.abs(x - p.x) + Math.abs(y - p.y) <= p.go : to.has(y * W + x)) }))
}
/** Sent to a foe it stays with that one and goes where it goes. Sent to a place it keeps that place beside her, next to a foe too: there it works on the foe and stands in its way. */
function stands(s, p, f) { p.on = f ? f.id : null; p.keep = f ? null : rel(s, p.x, p.y) }
/** Foe f is gone: whoever was with it keeps the place where it is now, beside her. */
export function left(s, f) { for (const p of s.ships) if (p.on === f.id) stands(s, p, null) }
/** to: 'c<x>,<y>' in places on the board itself, a foe 'f7', a torpedo 's9', or a bay 'b3'. Once a turn, for nothing. */
export function send(s, id, to, how) {
  const p = s.ships.find((q) => sid(q) === id); if (!p || p.sent || p.bay !== null || s.over) return false
  const g = grid(s), all = ways(s, p, g), K = CARDS[p.card]; let at = null, f, prey = null
  if (to[0] === 'b') {
    const b = Number(to.slice(1)); if (!homes(s, p, all).includes(b)) return false
    p.bay = b; p.on = null; p.prey = null; p.boarded = 0; p.sent = 1; p.keep = null; s.bays[b] = { card: p.card, what: 'home', hull: p.hull, ship: p.id }; dock(s, p); say({ t: 'go', id, at: [p.x, p.y] }); return true
  }
  if (to[0] === 'c') { const [x, y] = to.slice(1).split(',').map(Number); if (!all.has((y - s.oy) * W + x - s.ox)) return false; at = [x - s.ox, y - s.oy] }
  else if (to[0] === 'f') { f = s.foes.find((q) => fid(q) === to); at = f && besideFoe(p, f, all, before(s)) } // not before a loaded gun, if it can help it
  else if (to[0] === 's' && K.clears) { const q = preyOf(s).find((t) => sid(t) === to); if (q) { let far = 99; for (const [n] of all) { const x = n % W, y = (n - x) / W, d = Math.abs(x - q.x) + Math.abs(y - q.y); if (d < far) { far = d; at = [x, y] } } if (far > 1) return false; prey = q.id } }
  if (!at) return false
  const was = p.on; if (at[0] !== p.x || at[1] !== p.y) { if (K.lays) p.left = [p.x, p.y]; p.face = facing(at[0] - p.x, at[1] - p.y); [p.x, p.y] = at; say({ t: 'go', id, at: [...at] }) }
  p.sent = 1; p.prey = prey; stands(s, p, f); p.pull = K.pulls && how === 'pull' ? 1 : 0; if (p.on !== was) p.boarded = 0
  return true
}
const facing = (dx, dy) => (Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 2 : 0) : dy < 0 ? 3 : 1)
/** In its bay it lies on her deck and goes where she goes. */
export function dock(s, p) { [p.x, p.y] = cell(s, ROWS[p.bay % 3][p.bay % 3 === 1 ? 1 : 0], p.bay < 3 ? -1 : 1); p.face = s.face }

// ---------------------------------------------------------------- what it does when the turn ends
/** The foe it works on: the one it stays with, or else the biggest that lies beside it. */
export const target = (s, p) => { const f = p.on !== null && s.foes.find((q) => q.id === p.on); return f && touches(f, p.x, p.y) ? f : s.foes.filter((q) => touches(q, p.x, p.y)).sort(biggest)[0] ?? null }
const isFlight = (f) => !!FOES[f.kind].flight
/** Guard Flights take out what comes within three of them, by themselves. Who does it for this torpedo or flight? */
export const guards = (s, x, y) => s.ships.find((p) => p.guard > 0 && p.bay === null && Math.abs(p.x - x) + Math.abs(p.y - y) <= CARDS[p.card].near) ?? null
export function guarded(s, q) { // q: a torpedo of theirs or a foe that is a flight. True when it is gone
  const foe = !!FOES[q.kind], p = guards(s, q.x, q.y); if (!p) return false
  p.guard--; say({ t: 'work', id: sid(p), to: foe ? fid(q) : sid(q), n: 1, how: 'guard' }); if (foe) reach(s, q, FOES[q.kind].size, sid(p)); else sunk(s, q); return true
}
export function work(s) {
  const mine = () => s.ships.filter((p) => p.bay === null)
  for (const p of mine()) if (p.prey !== null) { const q = s.torps.find((t) => t.id === p.prey); p.prey = null; if (q) { say({ t: 'work', id: sid(p), to: sid(q), n: 1, how: 'clear' }); sunk(s, q) } }
  for (const q of [...preyOf(s), ...s.foes.filter(isFlight)]) guarded(s, q)
  const others = (p, f) => mine().filter((q) => q !== p && touches(f, q.x, q.y)).length
  for (const p of mine()) {
    const K = CARDS[p.card], f = target(s, p); if (!K.hits || !f || (K.loads && p.load <= 0)) continue
    const n = K.clears && isFlight(f) ? sizeOf(f) : K.hits + (K.leads ? others(p, f) : 0); if (K.loads) p.load--
    say({ t: 'work', id: sid(p), to: fid(f), n, how: 'hit' }); if (K.holds) { f.held = Math.max(f.held, K.holds); say({ t: 'state', id: fid(f), is: 'held' }) } reach(s, f, n, sid(p))
  }
  for (const p of mine()) {
    const K = CARDS[p.card], f = K.boards && target(s, p); if (!f) { p.boarded = 0; continue } if (sizeOf(f) > K.upto || FOES[f.kind].flight) continue
    if (p.boards !== f.id) { p.boards = f.id; p.boarded = 0 } p.boarded++; say({ t: 'work', id: sid(p), to: fid(f), n: p.boarded, how: 'board' })
    if (p.boarded >= K.boards) { p.boarded = 0; const q = K.takes && s.foes.filter((r) => r !== f).sort((a, b) => away(f, a.x, a.y) - away(f, b.x, b.y))[0]; if (q && away(f, q.x, q.y) <= 6) { say({ t: 'shot', id: fid(f), cells: [], at: midOf(q) }); reach(s, q, FOES[f.kind].hits ?? 2, sid(p)) } gone(s, f, 'taken') }
  }
  for (const p of mine()) { const K = CARDS[p.card], f = K.shoves && target(s, p); if (f && !FOES[f.kind].fixed) drives(s, p, f, K.shoves) }
  for (const p of mine()) { const K = CARDS[p.card]
    if (K.sends && p.age % K.sends === 0) { const [dx, dy] = D[p.face], x = p.x + dx, y = p.y + dy; if (IN(x, y)) { const q = { id: s.next++, kind: 'torpedo', x: p.x, y: p.y, face: p.face, mine: 1, card: 'torpedo', n: CARDS.torpedo.hits, run: CARDS.torpedo.run, turns: 0, hull: 1, from: p.id }; s.torps.push(q); say({ t: 'work', id: sid(p), to: null, n: q.n, how: 'send' }); say({ t: 'new', piece: smallOf(q) }) } }
    if (K.lays && p.left) { const [x, y] = p.left, [dx, dy] = D[p.face]; p.left = null; for (const [a, b] of K.lays > 1 ? [[x, y], [x - dy, y + dx], [x + dy, y - dx]] : [[x, y]]) if (IN(a, b) && !grid(s)[b * W + a]) { const q = { id: s.next++, kind: 'mine', x: a, y: b, face: p.face, mine: 1, card: 'mine', n: CARDS.mine.hits, run: 0, turns: 0, hull: 1 }; s.torps.push(q); say({ t: 'new', piece: smallOf(q) }) } } }
}
/** A Tug shoves the foe beside it straight away from itself, a great one one space and not two; upgraded, it can pull it along instead. What it is shoved it cannot go this turn. */
function drives(s, p, f, n) {
  const c = cellsOf(f).find(([x, y]) => Math.abs(x - p.x) + Math.abs(y - p.y) === 1); if (!c) return
  const way = facing(c[0] - p.x, c[1] - p.y), back = p.pull ? -1 : 1, [dx, dy] = [D[way][0] * back, D[way][1] * back], z = wideOf(f), far = sizeOf(f) >= 8 ? 1 : n
  say({ t: 'work', id: sid(p), to: fid(f), n: far, how: p.pull ? 'pull' : 'shove' })
  for (let i = 0; i < far && s.foes.includes(f); i++) {
    const g = grid(s, f.id); if (!free(g, f.x + dx, f.y + dy, z, 10 + s.foes.indexOf(f))) { say({ t: 'crash', id: fid(f) }); break }
    const [x, y] = [f.x, f.y]; f.x += dx; f.y += dy; f.slow = (f.slow ?? 0) + 1; say({ t: 'shove', id: fid(f), at: midOf(f), by: sid(p) }); trail(s, f, x, y); trips(s, f)
  }
}
/** Foe f lay at x, y and has gone: her ships that stay with it go with it. */
export function trail(s, f, x, y) {
  if (f.x === x && f.y === y) return
  const mine = s.ships.filter((p) => p.on === f.id && p.bay === null); if (!mine.length) return
  const g = grid(s, f.id)
  for (const p of mine) {
    const a = p.x + f.x - x, b = p.y + f.y - y, at = IN(a, b) && !g[b * W + a] ? [a, b] : near(g, a, b, (q, r) => touches(f, q, r)) ?? near(g, a, b); if (!at) continue
    if (at[0] !== p.x || at[1] !== p.y) { [p.x, p.y] = at; say({ t: 'shove', id: sid(p), at: [...at], by: fid(f) }) } g[p.y * W + p.x] = 40 + s.ships.indexOf(p)
  }
}
/** She has gone a space: whoever keeps a place beside her has gone with her. */
export function along(s) {
  const mine = s.ships.filter((p) => p.on === null), g = grid(s, 'keep'); for (const p of mine) {
    if (p.bay !== null) { dock(s, p); say({ t: 'shove', id: sid(p), at: [p.x, p.y], by: 'me' }); continue }
    const at = near(g, ...cell(s, ...p.keep)); if (!at) continue
    if (at[0] !== p.x || at[1] !== p.y) { [p.x, p.y] = at; say({ t: 'shove', id: sid(p), at: [...at], by: 'me' }) } g[p.y * W + p.x] = 40 + s.ships.indexOf(p)
  }
}
/** Out of the places she comes over. dark: everything she covers this turn. ahead: whoever keeps a place beside her goes with her anyway. */
export function clear(s, on, dark, ahead) {
  for (const p of s.ships) if (p.bay === null && on(p.x, p.y) && !(ahead && p.on === null)) { const at = near(grid(s), p.x, p.y, (x, y) => !dark[y * W + x]); if (at) { [p.x, p.y] = at; say({ t: 'shove', id: sid(p), at: [...at], by: 'me' }) } }
}
/** She has swung: they are where they were on the ice, and that is their place beside her from now on. */
export function settled(s) { for (const p of s.ships) if (p.bay !== null) { dock(s, p); say({ t: 'shove', id: sid(p), at: [p.x, p.y], by: 'me' }) } else if (p.on === null) p.keep = rel(s, p.x, p.y) }
/** Whom foe f shoots at, whatever lies in its line: a ship of hers that stands beside it and lets no shot past. */
export const stopper = (s, f) => s.ships.find((p) => CARDS[p.card].stops && p.bay === null && touches(f, p.x, p.y)) ?? null
/** The Decoy foe f turns to and not to her: the nearest, if it is as near as she is. (Only a nearer one did nothing against a Gunboat: that one touches her.) */
export function lure(s, f) {
  const hers = B.cells(her(s)); let far = 99, at = null; for (const [x, y] of hers) far = Math.min(far, away(f, x, y))
  for (const p of s.ships) if (CARDS[p.card].lures && p.bay === null && away(f, p.x, p.y) <= far) { far = away(f, p.x, p.y); at = p }
  return at
}
/** A shot of n that meets a ship of hers. Drones that cover take it for whoever is within three of them. */
export function hurt(s, p, n, by) {
  if (!s.ships.includes(p)) return
  if (!CARDS[p.card].covers) p = s.ships.find((q) => CARDS[q.card].covers && q.bay === null && Math.abs(q.x - p.x) + Math.abs(q.y - p.y) <= CARDS[q.card].covers) ?? p
  p.hull -= n; p.struck = 1; say({ t: 'hit', by, to: sid(p), dmg: n, stopped: 0, cell: [p.x, p.y], lost: p.hull <= 0, card: p.card }); if (p.hull <= 0) lose(s, p, 'destroyed')
}
/** It is out of the deck for the rest of the fight, a great one for good. */
function lose(s, p, why) { s.ships = s.ships.filter((q) => q !== p); if (p.bay !== null) s.bays[p.bay] = null; lost(s, p.card, s.ships.some((q) => q.kind === 'drones' && p.kind === 'drones')); say({ t: 'gone', id: sid(p), at: [p.x, p.y], why }) }
export function lost(s, card, more = false) { if (more) return; s.gone.push(card); if (CARDS[card].great) s.dead.push(card) }
/** The end of the turn at her bays: who has come in is aboard, fuel is counted, and what lies in them goes out. */
export function bays(s) {
  for (const p of s.ships.filter((q) => q.bay !== null)) { s.ships = s.ships.filter((q) => q !== p); s.bays[p.bay] = null; s.home.push(p.card); say({ t: 'home', id: sid(p), bay: p.bay, card: p.card }); say({ t: 'gone', id: sid(p), at: [p.x, p.y], why: 'home' }) }
  const tenders = s.ships.filter((p) => CARDS[p.card].mends), tended = (p) => tenders.some((t) => t !== p && Math.abs(t.x - p.x) + Math.abs(t.y - p.y) <= CARDS[t.card].mends)
  for (const p of s.ships.slice()) {
    const K = CARDS[p.card], by = tended(p); if (by) { p.hull = p.of; if (K.loads && tenders.some((t) => CARDS[t.card].loads && t !== p && Math.abs(t.x - p.x) + Math.abs(t.y - p.y) <= 2)) p.load = K.loads }
    if (K.heals && !p.struck) p.hull = p.of
    if (p.fuel !== null && !by && --p.fuel <= 0) lose(s, p, 'fuel')
  }
  for (const b of [0, 3, 1, 4, 2, 5]) if (s.bays[b] && s.bays[b].what !== 'gun' && !s.over) leaves(s, b)
  for (const p of s.ships) { p.sent = 0; p.struck = 0; p.age++; p.guard = CARDS[p.card].guards ?? 0; }
}
/** One torpedo goes n spaces. It hits the first thing in its way, whosever it is. */
export function run(s, p, n = p.run) {
  for (let i = 0; i < n && s.torps.includes(p) && !s.over; i++) {
    const [dx, dy] = D[p.face], x = p.x + dx, y = p.y + dy; if (!IN(x, y)) { sunk(s, p, 'left'); break }
    const v = grid(s)[y * W + x]; if (!v || (v >= 40 && v < 70 && p.from === s.ships[v - 40].id)) { p.x = x; p.y = y; say({ t: 'go', id: sid(p), at: [x, y] }); if (!p.mine && guarded(s, p)) return; continue }
    if (v === 2) { sunk(s, p, 'spent'); break } // it breaks up on a ridge
    say({ t: 'held', id: sid(p), by: v === 1 ? 'me' : v < 40 ? fid(s.foes[v - 10]) : v < 70 ? sid(s.ships[v - 40]) : sid(s.torps[v - 70]) })
    if (v === 1) hitHer(s, x, y, p.face, p.n, sid(p))
    else if (v < 40) { const f = s.foes[v - 10]; reach(s, f, p.n + (p.mine ? s.ships.filter((q) => CARDS[q.card].torps && q.on === f.id).length : 0), 'torpedo', [x, y]) }
    else if (v < 70) hurt(s, s.ships[v - 40], p.n, p.mine ? 'torpedo' : sid(p))
    else struck(s, s.torps[v - 70])
    sunk(s, p, 'spent')
  }
}
