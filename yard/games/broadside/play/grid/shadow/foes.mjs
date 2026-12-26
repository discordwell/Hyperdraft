// Who comes at her: what each foe is, how it aims, fires and moves, what falls on her from afar, who is still to come and who breaks off. Rules only, like core.mjs, which plays the turn and calls what is exported here.
// The two files import each other. So nothing here may use anything of core.mjs before a fight begins: only inside functions.
import { B, CARDS, D, H, IN, PARTS, RULES, W, bayAt, bayHit, barred, beam, bears, blocked, cell, clone, count, course, free, gone, grid, her, hitHer, inMass, inRubble, longOf, loses, lying, none, pace, parries, parry, reach, rubbleIn, say, smallOf, struck, sunk, watches } from './core.mjs'
import { them } from './duel.mjs'
import { hooked, hurt, lure, stopper, trail } from './ships.mjs'
const has = (s, part) => s.parts.includes(part)

// ---------------------------------------------------------------- what they are
/** The war fleet that closed the gaps (../../../foes.md). size: what must reach it in one turn; less does nothing. wide: 2 by 2. go: spaces a turn. hits: hull, or what lies in the bay. every: turns between two of its shots. worth: for the players.
    sends: what comes out of it, a torpedo or a Flight, and at most `most` of those are out. leads: it wants its place by where she will lie so many turns on, not by where she lies when it is there. flight: small craft, nothing is in their way.
    twice: each of its two rows fires, one after the other. long: its one shot is told so many turns before, down one line, and it stands until it has fired; then it goes up to `shifts`. through: what the shot meets takes off it what it has itself, and the rest goes on. shuts: the bay it lies at. tough: she cannot crush it, only shove it aside. lays: what a mine it leaves behind costs her. idle: it never fires, and holds nobody here alone. calls: whoever is with it goes when it is gone, and it does not go by itself.
    great: half of a great ship, and of whose (../her/captains.js), which the rule of an end moves (ends/halves.mjs): it has a hull that keeps its losses, `hull` and `whole` of the foe itself, and Bulkheads; nobody boards it, and her bow rams it. */
export const FOES = {
  flight: { size: 1, wide: 1, go: 5, hits: 1, reach: 5, every: 1, worth: 6, flight: 1 },
  torpedoBoat: { size: 2, wide: 1, go: 4, hits: 4, reach: 10, every: 2, worth: 12, sends: 'torpedo', leads: 2 },
  gunboat: { size: 5, wide: 2, go: 3, hits: 2, twice: 1, reach: 3, every: 2, worth: 25 },
  monitor: { size: 6, wide: 2, go: 2, hits: 6, reach: 12, every: 1, worth: 34, leads: 2, long: 3, shifts: 6, through: 1 },
  minelayer: { size: 3, wide: 1, go: 3, hits: 0, reach: 0, every: 2, worth: 14, leads: 1, lays: 3 },
  screen: { size: 4, wide: 2, go: 3, hits: 0, reach: 0, every: 1, worth: 12, idle: 1 },
  carrier: { size: 8, wide: 2, go: 1, hits: 0, reach: 0, every: 2, worth: 45, sends: 'flight', most: 3, calls: 1 },
  boarder: { size: 2, wide: 1, go: 4, hits: 2, reach: 1, every: 1, worth: 16, shuts: 1 }, // it only held the bay at first, and six of them cost her nothing (23 December)
  breaker: { size: 8, wide: 2, go: 2, hits: 4, reach: 1, every: 1, worth: 40, tough: 1, through: 1 },
  half: { size: 99, wide: 3, go: 9, hits: 0, reach: 0, every: 1, worth: 0, idle: 1, tough: 1, great: 'halves' },
  chaser: { size: 3, wide: 1, go: 3, hits: 3, reach: 3, every: 2, worth: 12 }, // 3 and not 4: it keeps up straight on, and a swing leaves it at her side for its next shot, where what lies in a bay takes it
}

/** What a Burglar takes from a small foe that has aimed: its shot, as the card of hers that is nearest to it. Whoever is not here has nothing it could take. */
export const LOOT = { torpedoBoat: 'torpedo', gunboat: 'gun', chaser: 'gun', monitor: 'long', minelayer: 'mine', carrier: 'fighters', boarder: 'boat' }
export const fid = (f) => `f${f.id}`
export const wideOf = (f) => FOES[f.kind].wide
export const cellsOf = (f) => { const n = wideOf(f); if (n === 1) return [[f.x, f.y]]; if (n === 2) return [[f.x, f.y], [f.x + 1, f.y], [f.x, f.y + 1], [f.x + 1, f.y + 1]]; return Array.from({ length: n * n }, (_, i) => [f.x + i % n, f.y + Math.floor(i / n)]) }
export const midOf = (f) => { const k = (wideOf(f) - 1) / 2; return [f.x + k, f.y + k] }
export const foe = (s, kind, x, y, face, shell = 0) => ({ id: s.next++, kind, x, y, face, held: 0, aims: 0, count: s.next % 2, slow: 0, took: 0, had: 0, to: null, ...(shell && { shell, shut: 1 }) })
/** What must reach it this turn: twice its size while its shell is shut (`shuts`). */
export const sizeOf = (f) => FOES[f.kind].size * (f.shut ? 2 : 1)
export const bodyOf = (f) => ({ id: fid(f), kind: f.kind, n: f.id, at: midOf(f), face: f.face, facing: [...D[f.face]], cells: cellsOf(f), hull: f.hull ?? sizeOf(f), hullMax: f.whole ?? sizeOf(f), ...(FOES[f.kind].great ? { big: 1, great: FOES[f.kind].great, half: 'back', long: longOf({ bound: { half: 'back' } }), most: PARTS.bulkheads.most } : { big: FOES[f.kind].wide > 1 ? 3.1 : 2.1 }) })

// ---------------------------------------------------------------- they fire
export function theyFire(s) { if (s.wait > 0) return; for (let i = s.wait < 0 ? 1 : 0; i >= 0; i--) for (const f of s.foes.slice()) if (!s.over && s.foes.includes(f)) shoot(s, f) }
/** The first thing in the line out of its front, row by row: [what the grid holds there, x, y, how far, the cells up to it]. A Flight has no line: it goes for the nearest small ship within its reach, and for one of her bays when none is out. */
export function lineOf(f, g, s, far = FOES[f.kind].reach) {
  const z = wideOf(f), [dx, dy] = D[f.face], out = []
  const K = FOES[f.kind], shot = (x, y, d) => (d > far ? out : [{ v: g[y * W + x], x, y, far: d, cells: [[x, y]] }]), stop = K.hits && !K.sends && stopper(s, f); if (stop) return shot(stop.x, stop.y, 1)
  if (K.sends) return out
  if (K.flight) return shot(...prey(s, f, lying(s)))
  const d = K.long ? null : lure(s, f); if (d) return shot(d.x, d.y, span(f, d))
  for (let r = 0; r < z; r++) {
    let x = f.x + (dx > 0 ? z - 1 : 0) + (dx ? 0 : r), y = f.y + (dy > 0 ? z - 1 : 0) + (dy ? 0 : r); const cells = []; let v = 0
    for (let i = 1; i <= far && !v; i++) { x += dx; y += dy; if (!IN(x, y)) break; cells.push([x, y]); v = blocked(s, x, y) ? 2 : g[y * W + x] }
    out.push({ v, x, y, far: cells.length, cells })
  }
  return out
}
/** What a Flight goes for: the nearest small ship of hers that is out, or else the nearest of the cells `at` her sides, where her bays are: [x, y, how far]. */
function prey(s, f, at) {
  const near = (list) => list.reduce((m, [x, y]) => { const d = Math.abs(x - f.x) + Math.abs(y - f.y); return d < m[2] ? [x, y, d] : m }, [0, 0, 999]), out = s.ships.filter((p) => !inRubble(s, p.x, p.y))
  return near(out.length ? out.map((p) => [p.x, p.y]) : [-3, -2, -1, 0, 1, 2, 3].flatMap((t) => [cell(at, t, -1), cell(at, t, 1)]))
}
const span = (f, p) => { let d = 99; for (const [x, y] of cellsOf(f)) d = Math.min(d, Math.abs(x - p.x) + Math.abs(y - p.y)); return d }
export const inWake = (s, f) => cellsOf(f).some(([x, y]) => s.wake.includes(y * W + x))
function shoot(s, f) {
  const K = FOES[f.kind]; if (!f.aims || K.lays) return
  if (K.long) return // its shot falls when it was told to: `tight`
  if (K.sends === 'flight') { launch(s, f); return }
  if (K.sends) { // a torpedo out of its front
    const g = grid(s), [dx, dy] = D[f.face], [mx, my] = midOf(f), z = wideOf(f) / 2 + 0.5, at = [Math.round(mx + z * dx + (dx || z === 1 ? 0 : (s.x > mx ? 0.5 : -0.5))), Math.round(my + z * dy + (dy || z === 1 ? 0 : (s.y > my ? 0.5 : -0.5)))]
    if (s.wait < 0 && IN(...at) && g[at[1] * W + at[0]]) { at[0] += dx; at[1] += dy } // the second one lies before the first
    if (IN(...at) && !g[at[1] * W + at[0]]) { const p = { id: s.next++, kind: 'torpedo', x: at[0], y: at[1], face: f.face, n: K.hits, run: RULES.run }; s.torps.push(p); say({ t: 'new', piece: smallOf(p) }) }
    return
  }
  const fires = (line, n = K.hits) => { if (!line || friend(line.v) || s.over) return; say({ t: 'shot', id: fid(f), cells: line.cells, at: line.v ? [line.x, line.y] : null }); lands(s, f, line, n) }, all = lineOf(f, grid(s), s)
  const near = watches(s) && all.find((l) => l.v === 1); if (near) { const c = parry(s, bayHit(s, near.x, near.y, K.flight ? sideways(s, near.x, near.y) : f.face), cellsOf(f), !K.flight && near.far > 1); if (c >= 0) { const { card } = s.bays[c]; parries(s, c, midOf(f)); if (CARDS[card].hold) f.held = Math.max(f.held, 1); reach(s, f, count(s, c), card); return } } // under Hold Fire, or a Close Gun
  if (K.twice && all.length > 1) { fires(all[0]); fires(lineOf(f, grid(s), s)[1]) } // the second meets what the first has left
  else if (K.twice) fires(all[0], K.hits * 2) // a Decoy or an upgraded Corvette takes both
  else fires(all.filter((l) => !friend(l.v)).sort((a, b) => (b.v > 2 || b.v === 1 ? 100 - b.far : 0) - (a.v > 2 || a.v === 1 ? 100 - a.far : 0))[0])
}
/** In a match: he and his ships, whom no small foe shoots at. */
const friend = (v) => v === 3 || (v >= 55 && v < 70)
/** What stands first in its line takes it, whoever that is: she, a small ship or a torpedo of hers, or one of their own. */
function lands(s, f, { v, x, y }, n) {
  if (v === 1) hitHer(s, x, y, f.kind === 'flight' ? sideways(s, x, y) : f.face, n, fid(f), !!FOES[f.kind].through)
  else if (v >= 70) struck(s, s.torps[v - 70], fid(f)); else if (v >= 40) hurt(s, s.ships[v - 40], n, fid(f)); else if (v >= 10) reach(s, s.foes[v - 10], n, fid(f), [x, y])
}
/** Which way a hit on her side cell [x, y] flies that comes from outside. */
const sideways = (s, x, y) => (s.face + (-(x - s.x) * D[s.face][1] + (y - s.y) * D[s.face][0] < 0 ? 1 : 3)) % 4
/** A Flight comes out of a Carrier, where there is room beside it. */
function launch(s, f) {
  if (s.foes.filter((q) => q.kind === 'flight').length >= FOES[f.kind].most) return
  const g = grid(s), [mx, my] = midOf(f), at = [[-1, 0], [-1, 1], [2, 0], [2, 1], [0, -1], [1, -1], [0, 2], [1, 2]].map(([a, b]) => [f.x + a, f.y + b]).filter(([x, y]) => free(g, x, y, 1)).sort((a, b) => Math.abs(a[0] - s.x) + Math.abs(a[1] - s.y) - Math.abs(b[0] - s.x) - Math.abs(b[1] - s.y))[0]; if (!at) return
  const q = foe(s, 'flight', ...at, Math.abs(s.x - mx) > Math.abs(s.y - my) ? (s.x > mx ? 0 : 2) : s.y > my ? 1 : 3); q.count = 0; s.foes.push(q); say({ t: 'new', piece: bodyOf(q) })
}

// ---------------------------------------------------------------- what comes down on her
/** A Monitor says its shot: down one line, across the place where she lies when it falls. It stands from now on, and the line is its own: whoever shoves it shoves the line. */
function tell(s, f, there, lure) {
  const K = FOES[f.kind], hits = (r) => lineFrom(s, f, r, K.long - 1).some(([x, y]) => there.lies[y * W + x]), row = [0, 1].slice(0, K.wide).find((r) => (lure ? lineFrom(s, f, r, K.long - 1).some(([x, y]) => x === lure.x && y === lure.y) : hits(r))) ?? (lure ? 0 : null); if (row === null) return
  const cells = lineFrom(s, f, row, K.long - 1); s.chains.push({ by: f.id, kind: f.kind, in: K.long, n: K.hits, row, cells, mid: cells.find(([x, y]) => there.lies[y * W + x]) ?? cells[0] ?? midOf(f) })
}
/** The cells before row r of it, to the first rubble or to the end of its reach. later: so many turns on, when the rubble has moved. */
function lineFrom(s, f, r, later = 0) {
  const ice = rubbleIn(s, later), z = wideOf(f), [dx, dy] = D[f.face], out = []; let x = f.x + (dx > 0 ? z - 1 : 0) + (dx ? 0 : r), y = f.y + (dy > 0 ? z - 1 : 0) + (dy ? 0 : r)
  for (let i = 1; i <= FOES[f.kind].reach; i++) { x += dx; y += dy; if (!IN(x, y) || ice.includes(y * W + x) || inMass(s, x, y)) break; out.push([x, y]) }
  return out
}
const lineTold = (s, f) => s.chains.find((c) => c.row != null && c.by === f.id)
/** What comes down, as it stands now: the line of a Monitor is where the Monitor is. */
export const fallsOf = (s) => s.chains.map((c) => { const f = c.row != null && s.foes.find((q) => q.id === c.by); if (!f) return c; let cells = lineFrom(s, f, c.row, c.in - 1); const there = outline(s)[Math.min(3, c.in - 1)], met = cells.findIndex(([x, y]) => there.lies[y * W + x]); if (met >= 0) cells = cells.slice(0, met + 1) /* she lies there then, and what is behind her has nothing to fear */; return { ...c, cells, mid: cells.find((q) => q[0] === c.mid[0] || q[1] === c.mid[1]) ?? cells[0] ?? midOf(f) } })
export function tight(s) {
  if (s.wait > 0) return
  for (const c of s.chains.slice()) if (!--c.in) {
    if (c.row != null) { // a Monitor fires
      s.chains = s.chains.filter((q) => q !== c); const f = s.foes.find((q) => q.id === c.by); if (!f) continue
      for (let n = c.n * (s.wait < 0 ? 2 : 1), last = null; n > 0;) { // on through whatever breaks
        const all = lineOf(f, grid(s), s), line = all[c.row] ?? all[0], v = line?.v ?? 0, q = v >= 40 && v < 70 ? s.ships[v - 40] : v >= 10 && v < 40 ? s.foes[v - 10] : null, had = q ? q.hull ?? sizeOf(q) : v >= 70 ? 1 : 99; if (!line || (last && !v)) break
        say({ t: 'shot', id: fid(f), cells: line.cells, at: v ? [line.x, line.y] : null, falls: `c${c.by}.${s.turn + 1}` }); lands(s, f, line, n); if (s.over) return; n -= had; last = line; if (!v || (q && (s.ships.includes(q) || s.foes.includes(q)))) break
      }
      continue
    }
    s.chains = s.chains.filter((q) => q !== c); const lies = B.nums(her(s)), at = c.cells.find(([x, y]) => lies.includes(y * W + x))
    say({ t: 'shot', id: `f${c.by}`, cells: [], at: at ?? c.mid, falls: `c${c.by}.${s.turn + 1}` })
    for (const p of s.ships.slice()) if (!inRubble(s, p.x, p.y) && c.cells.some(([x, y]) => x === p.x && y === p.y)) hurt(s, p, c.n, `f${c.by}`)
    if (!at) continue
    const n = c.n * (s.wait < 0 ? 2 : 1); if (s.him) { hitHer(s, ...at, (s.face + (B.dirs[s.face][0] * (at[0] - s.x) + B.dirs[s.face][1] * (at[1] - s.y) > 0 ? 2 : 0)) % 4, n, `f${c.by}`); continue } say({ t: 'hit', by: `f${c.by}`, to: 'me', cell: at, bay: -1, dmg: loses(s, n), stopped: 0, card: null, lost: false, past: 'falls' }); if (s.lights <= 0) { s.over = 'lost'; return }
  }
}

// ---------------------------------------------------------------- they go, and aim
/** Whoever has come to lie on a mine of hers sets it off, or had to go over it: over, its id. Flights go over it. */
export function trips(s, f, over = null) {
  if (FOES[f.kind].flight) return
  for (const p of s.torps.filter((q) => q.kind === 'mine' && q.mine)) if (s.foes.includes(f) && s.torps.includes(p) && (p.id === over || cellsOf(f).some(([x, y]) => x === p.x && y === p.y))) {
    const K = CARDS[p.card ?? 'mine']; sunk(s, p, 'spent'); reach(s, f, p.n, 'mine', [p.x, p.y]); if (K.holds && s.foes.includes(f)) { f.held = Math.max(f.held, K.holds); say({ t: 'state', id: fid(f), is: 'held' }) }
  }
}
/** So far f gets this turn: whoever holds it stops it, and each shove takes a space. One that has told its shot stands, unless she comes down on it (`flees`); once it has fired it may go further. */
const goes = (s, f) => { const K = FOES[f.kind], c = K.long && lineTold(s, f), go = f.held ? 0 : K.long && (!c || c.in <= 1) ? K.shifts : K.go; return s.wait > 0 ? 0 : Math.max(0, go * (s.wait < 0 ? 2 : 1) - (f.slow ?? 0)) }
let SEEN, LINE
/** The places f reaches in `go` spaces: LINE holds them, SEEN how far each one is, and one more. It has to have room all the way, so whoever is boxed in stays; a Flight only where it stops. */
function ways(f, g, go, me) {
  SEEN ??= new Uint8Array(W * H); LINE ??= new Int16Array(W * H); SEEN.fill(0); let end = 0; const { wide: z, flight } = FOES[f.kind]
  const push = (x, y, k) => { SEEN[y * W + x] = k + 1; LINE[end++] = y * W + x }; push(f.x, f.y, 0)
  for (let q = 0; q < end; q++) { const c = LINE[q], k = SEEN[c]; if (k > go) break; const x = c % W, y = (c - x) / W; for (const [dx, dy] of D) { const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a + z > W || b + z > H || SEEN[b * W + a] || !(flight || free(g, a, b, z, me))) continue; push(a, b, k) } }
  return end
}
/** The mine of hers that f cannot go round on its way to this place, by its id, or null. */
function crossed(s, f, g, go, me, [x1, y1]) {
  if (FOES[f.kind].flight) return null
  const on = (q, x, y) => cellsOf({ ...f, x, y }).some(([a, b]) => a === q.x && b === q.y), lie = s.torps.filter((q) => q.kind === 'mine' && q.mine && !on(q, x1, y1) && !on(q, f.x, f.y)); if (!lie.length) return null
  const h = g.slice(), by = (q) => Math.abs(f.x - q.x) + Math.abs(f.y - q.y) + Math.abs(x1 - q.x) + Math.abs(y1 - q.y); for (const q of lie) h[q.y * W + q.x] ||= 5
  ways(f, h, go, me); return SEEN[y1 * W + x1] ? null : lie.sort((a, b) => by(a) - by(b) || a.id - b.id)[0].id
}
/** They go where they said when the turn began. Is the place taken by now, or the way to it shut, then as near to it as they get. */
export function theyGo(s) {
  pins(s); them(s, () => pins(s)); each(s); for (const f of s.foes) hooked(f)
}
/** She comes down sideways: whoever small of theirs lies right beside her on that side has no time to leave any more, a flight neither. A Breaker is shoved aside as ever. */
function pins(s) {
  if (!s.slide || !pace(s) || (s.helm && s.helm.in === 0)) return
  const [aft, fore] = longOf(s), at = new Set(); for (let t = aft; t <= fore; t++) at.add(String(cell(s, t, 2 * beam(s))))
  for (const f of s.foes) if (!FOES[f.kind].tough && cellsOf(f).some((c) => at.has(String(c)))) f.held = Math.max(f.held, 1)
  for (const p of s.him?.ships ?? []) if (at.has(`${p.x},${p.y}`)) p.held = Math.max(p.held ?? 0, 1)
}
function each(s) {
  let g = null
  for (const f of s.foes.slice()) {
    const K = FOES[f.kind], z = K.wide, to = f.to, go = goes(s, f), hers = s.ships.some((p) => p.on === f.id); f.to = null; if (!to || !s.foes.includes(f)) continue
    if (f.held) { f.held--; f.count = to.count; if (FOES[f.kind].great) f.stood = s.turn; continue }
    g = hers ? grid(s, f.id) : g ?? grid(s); const me = 10 + s.foes.indexOf(f), end = ways(f, g, go, me), was = [f.x, f.y]; let at = [to.x, to.y]
    if (!SEEN[at[1] * W + at[0]] || !free(g, ...at, z, me)) {
      const { swept } = course(s, s.helm?.in === 0 ? s.helm.by : 0); let best = 99; at = was
      for (let q = 0; q < end; q++) { const c = LINE[q], x = c % W, y = (c - x) / W, d = Math.abs(x - to.x) + Math.abs(y - to.y) + (SEEN[c] - 1) * 0.01 + (cellsOf({ ...f, x, y }).some(([a, b]) => swept[b * W + a]) ? 20 : 0); if (d < best && free(g, x, y, z, me)) { best = d; at = [x, y] } }
    }
    if (hers) g = null
    if (at[0] !== f.x || at[1] !== f.y) { const over = crossed(s, f, g ?? grid(s), go, me, at); [f.x, f.y] = at; g = null; say({ t: 'go', id: fid(f), at: midOf(f) }); trail(s, f, ...was); if (K.long) s.chains = s.chains.filter((c) => c.by !== f.id) /* it had to leave: its shot is gone */; trips(s, f, over); if (!s.foes.includes(f)) continue; if (to.lays) mine(s, f, was) }
    if (to.face !== f.face) { const by = ((to.face - f.face + 5) % 4) - 1; f.face = to.face; say({ t: 'turn', id: fid(f), at: midOf(f), face: f.face, by }) }
    f.count = to.count
  }
}
/** Will a mine where it lies now be in her way? If she comes over that place in the turn after the next, and not sooner: the wheel still gets her out of the way. */
const inWay = (s, { x, y }) => { const [, now, next, then] = outline(s), at = y * W + x; return !now.swept[at] && !next.swept[at] && !!then.swept[at] && !s.torps.some((p) => p.x === x && p.y === y) }
function mine(s, f, [x, y]) {
  if (course(s, s.helm?.in === 0 ? s.helm.by : 0).swept[y * W + x]) return // she was swung at once
  const p = { id: s.next++, kind: 'mine', x, y, face: f.face, n: FOES[f.kind].lays }; s.torps.push(p); say({ t: 'new', piece: smallOf(p) })
}
let OUT = [null, null]
/** Where she lies now, after this turn, after the next and after the one that follows, as her wheel stands: the outlines everybody sees. */
export function outline(s) {
  const k = `${s.x},${s.y},${s.face},${s.speed},${s.dash},${s.slide},${s.helm ? s.helm.by * 4 + s.helm.in : 9},${s.mass}`; if (OUT[0] === k) return OUT[1]
  const out = [lying(s)]; let c = { x: s.x, y: s.y, face: s.face, speed: s.speed, dash: s.dash, slide: s.slide, helm: s.helm, mass: s.mass }
  for (let i = 0; i < 3; i++) { const n = (c.dash || c.speed) + 4, [dx, dy] = D[bears(c)]; if (!IN(c.x + dx * n, c.y + dy * n)) { out.push(out.at(-1)); continue } /* a Throttle at four takes her out of the window within three turns: 23 December */ const to = course(c), h = c.helm; out.push(to); c = { x: to.x, y: to.y, face: to.face, speed: s.speed, dash: 0, slide: 0, helm: h && h.in > 1 ? { by: h.by, in: h.in - 1 } : null, mass: s.mass } }
  OUT = [k, out]; return out
}
/** Everybody says now where they go at the end of this turn, one after the other. It holds whatever is laid afterwards. */
export function settle(s) { const c = clone(s), g = grid(c), to = course(c); c.foes.forEach((f, i) => { const K = FOES[f.kind], due = K.lays && f.count === 1, lays = due && inWay(c, f); if (K.lays) s.foes[i].aims = lays ? 1 : 0; for (const p of c.ships) if (p.on === f.id) g[p.y * W + p.x] = 0 /* they go with it */; moves(c, f, g, to); s.foes[i].to = { x: f.x, y: f.y, face: f.face, count: due && !lays ? 1 : f.count, lays }; if (s.wait > 0) { const q = s.foes[i]; q.aims = K.lays ? 0 : q.aims; q.to = { x: q.x, y: q.y, face: q.face, count: q.count, lays: false } } }) }
/** Turns towards her where it stands, when she has come to rest: along that line it fires at the next END. */
function aim(s, f, g = grid(s)) {
  const K = FOES[f.kind], fires = !K.idle && !K.lays && !K.long && !(K.shuts && has(s, 'rail')) && (K.every === 1 || f.count === 1), was = f.face
  if (!(K.long && lineTold(s, f))) { const c = { ...f, held: 1 }; moves(s, c, g, lying(s), 10 + s.foes.indexOf(f), 0); f.face = c.face }
  const d = !K.flight && !K.lays && !K.idle && !lineTold(s, f) && lure(s, f); if (d) { const [mx, my] = midOf(f); f.face = Math.abs(d.x - mx) > Math.abs(d.y - my) ? (d.x > mx ? 0 : 2) : d.y > my ? 1 : 3 }
  if (f.face !== was) say({ t: 'turn', id: fid(f), at: midOf(f), face: f.face, by: ((f.face - was + 5) % 4) - 1 })
  if (K.long && !lineTold(s, f)) tell(s, f, outline(s)[2], d)
  f.aims = fires && (!K.flight || lineOf(f, g, s).length) ? 1 : 0
}
/** A foe with a shell (road.mjs) opens it in the turn in which it strikes at something, and in no other. */
const opens = (s, f, g) => (FOES[f.kind].long ? lineTold(s, f)?.in === 1 : f.aims && lineOf(f, g, s).some((l) => l.v === 1 || l.v >= 40))
/** When she has come to rest they turn to her and say what they do next. */
export function theyAim(s) {
  const g = grid(s); for (const f of s.foes) { f.had = f.kept ? 0 : f.took; f.took = 0; f.slow = 0; aim(s, f, g); if (f.shell) f.shut = opens(s, f, g) ? 0 : 1 }
}
/** WHAT EACH OF THEM WANTS, as numbers: where it would lie, and which way it would look there.
 *  place(q): q.t and q.o say how far ahead of her middle and to her starboard, q.far how far from it. She lies there as she will when it matters to this one (`leads`).
 *  look(q): q.hit says how many of its rows meet her from there, q.rel which way it looks against her (0 her way, 1 from port to starboard, 2 at her bow, 3 from starboard to port), q.side that it looks across her. Never more than 31. */
const MINDS = {
  flight: { goal: (s, f, to) => prey(s, f, to), place: (q) => -Math.abs(q.mx - q.goal[0]) - Math.abs(q.my - q.goal[1]), look: (q) => toward(q, q.goal[0], q.goal[1]) },
  torpedoBoat: { place: (q) => -Math.abs(Math.abs(q.o) - 7) * 2 - Math.max(0, Math.abs(q.t) - 2) - (q.o * q.was < 0 ? 8 : 0), look: (q) => (q.hit && q.side ? 20 : 0) },
  gunboat: { place: (q) => -Math.abs(Math.abs(q.o) - 2.5) * 2 - Math.abs(q.t), look: (q) => (q.hit && q.side ? 20 - (q.o < 0 ? q.port : q.starboard) * 3 + q.hit * 4 : 0) }, // it comes to the emptier side
  chaser: { place: (q) => -(Math.abs(q.t + 4) + Math.abs(q.o)) * 1.5, look: (q) => (q.hit ? (q.rel === 0 ? 30 : 8) : 0) },
  monitor: { place: (q) => -Math.abs(Math.abs(q.o) - 7.5) * 2 - Math.max(0, Math.abs(q.t) - 2) - (q.o * q.was < 0 ? 4 : 0), look: (q) => (q.hit && q.side ? 20 : 0) },
  minelayer: { place: (q) => -Math.abs(q.t - 6) * 2 - Math.max(0, Math.abs(q.o) - 1) * 3 - (Math.abs(q.o - q.was) < 1 ? 1 : 0), look: (q) => (q.rel === 0 ? 1 : 0) }, // from side to side before her bow
  screen: { goal: (s, f, to) => shield(s, f, to), place: (q) => (q.goal ? -Math.abs(q.mx - q.goal[0]) - Math.abs(q.my - q.goal[1]) : 0), look: (q) => toward(q, q.to.x, q.to.y) },
  boarder: { place: (q, s) => -Math.abs(Math.abs(q.o) - 2) * 6 - Math.max(0, Math.abs(q.t) - 3) * 6 + wants(s, q), look: (q) => (q.hit && q.side ? 20 : q.d === q.face ? 1 : 0) }, // it lies at the bay with the most in it, and stays there
  breaker: { place: (q) => -Math.abs(Math.abs(q.o) - 2.5) * 4 - Math.max(0, Math.abs(q.t) - 2) * 2, look: (q) => (q.hit && q.side ? 20 + q.hit * 4 : 0) },
  carrier: { place: (q) => MINDS.monitor.place(q), look: (q) => (q.d === q.face ? 1 : 0) }, // it kept away first, one space a turn, and nobody got there in twenty turns (23 December)
}
/** What the bay is worth at which a Boarder would lie there: a free one more, for nothing goes out of it then. */
const wants = (s, q) => { const b = (q.o < 0 ? 0 : 3) + bayAt(q.t); return s.bays[b] ? 1 : 3 }
const toward = (q, x, y) => D[q.d][0] * Math.sign(x - q.mx) * Math.abs(x - q.mx) + D[q.d][1] * Math.sign(y - q.my) * Math.abs(y - q.my) > Math.max(Math.abs(x - q.mx), Math.abs(y - q.my)) - 0.1 ? 1 : 0
/** Where a Screen belongs: right before the largest of them, on the side toward her. */
function shield(s, f, to) {
  if (s.him) { const h = s.him, dx = to.x - h.x, dy = to.y - h.y, [fx] = D[h.face]; return Math.abs(dx) > Math.abs(dy) ? [h.x + Math.sign(dx) * (fx ? 5 : 3), h.y + Math.sign(dy) * 2] : [h.x + Math.sign(dx) * 2, h.y + Math.sign(dy) * (fx ? 3 : 5)] } // before their captain, on the side she is on
  const b = s.foes.filter((q) => !FOES[q.kind].idle).sort((a, c) => sizeOf(c) - sizeOf(a) || a.id - c.id)[0]; if (!b) return null
  const [x, y] = midOf(b), dx = to.x - x, dy = to.y - y, off = wideOf(b) / 2 + 1; return Math.abs(dx) > Math.abs(dy) ? [x + Math.sign(dx) * off, y] : [x, y + Math.sign(dy) * off]
}
const Q = { t: 0, o: 0, far: 0, mx: 0, my: 0, was: 0, goal: null, to: null, face: 0, d: 0, rel: 0, side: 0, hit: 0, gap: 0, fx: 0, fy: 0, port: 0, starboard: 0 }
/** The cells their captain goes over this turn. Reckoned and not read off the board: he may be on his way out of the window, which moves only when the turn is over (23 December: with Launchers beside him the page broke). */
function hisWay({ him: h, mass }, mark) {
  const swings = h.helm?.in === 1 ? h.helm.by : 0, [by, go] = barred(mass, h, swings, swings ? 0 : pace(h)), [dx, dy] = D[h.face]
  if (by) for (let t = -3; t <= 3; t++) for (let o = -1; o <= 1; o++) { mark(h.x + t, h.y + o); mark(h.x + o, h.y + t) }
  else for (let t = -3; t <= 3 + go; t++) for (let o = -1; o <= 1; o++) mark(h.x + dx * t - dy * o, h.y + dy * t + dx * o)
}
/** Where foe f goes when she comes to lie at `to`: out of her black, and each kind to what it wants. Writes the place into f and into the grid. on: 1 before she goes, 0 when she has come to rest. */
export function moves(s, f, g, to, me = 10 + s.foes.indexOf(f), on = 1) {
  const K = FOES[f.kind], M = MINDS[f.kind]; if (K.great) return
  const z = K.wide, go = goes(s, f), T = K.leads ? outline(s)[Math.min(3, on + K.leads)] : to, [hx, hy] = D[T.face], [x0, y0, x1, y1] = T.box, half = (z - 1) / 2
  let danger = K.tough ? none : to.swept; const mark = (x, y) => { if (IN(x, y) && !danger[y * W + x]) { if (danger === to.swept || danger === none) danger = danger.slice(); danger[y * W + x] = 1 } }
  if (s.him) hisWay(s, mark) // his way is no place for a friend either
  if (go) for (const p of s.torps) if (!p.mine && p.kind !== 'mine') for (let k = 0; k <= (p.run ?? RULES.run) * 2; k++) mark(p.x + D[p.face][0] * k, p.y + D[p.face][1] * k) // they know where their own torpedoes run
  if (on && s.drift) for (const n of rubbleIn(s, 1)) mark(n % W, Math.floor(n / W)) // nor where the rubble comes to lie
  const ice = rubbleIn(s, on + (K.long ? K.long - 1 : 0)) // as it lies when this one fires
  for (const c of s.chains) if (c.row != null && c.by !== f.id) for (const [x, y] of c.cells) mark(x, y) // and keep out of a line that is told
  const n = (q) => { let k = 0; for (let b = q; b < q + 3; b++) if (s.bays[b]?.what === 'gun') k++; return k }
  Q.port = n(0); Q.starboard = n(3); Q.to = T; Q.goal = M.goal?.(s, f, to) ?? null; Q.face = f.face; Q.was = -(f.x + half - T.x) * hy + (f.y + half - T.y) * hx
  if (K.long && lineTold(s, f) && lineTold(s, f).in > 1 && !cellsOf(f).some(([x, y]) => to.swept[y * W + x])) { f.count = (f.count + 1) % K.every; return } // it has told its shot and stands
  const end = ways(f, g, go, me); let best = -1e9, bx = f.x, by = f.y, bf = f.face
  for (let q = 0; q < end; q++) {
    const c = LINE[q], k = SEEN[c] - 1, x = c % W, y = (c - x) / W; if (K.flight && !free(g, x, y, z, me)) continue
    let bad = 0; for (let a = 0; a < z; a++) for (let b = 0; b < z; b++) bad += danger[(y + b) * W + x + a]
    Q.mx = x + half; Q.my = y + half; Q.t = (Q.mx - T.x) * hx + (Q.my - T.y) * hy; Q.o = -(Q.mx - T.x) * hy + (Q.my - T.y) * hx; Q.far = Math.abs(Q.mx - T.x) + Math.abs(Q.my - T.y)
    const base = -bad * 40 - k * 0.1 + M.place(Q, s); if (base + 31 <= best) continue
    for (let d = 0; d < 4; d++) {
      const [dx, dy] = D[d]; Q.hit = 0
      const row = dx ? y <= y1 && y + z - 1 >= y0 : x <= x1 && x + z - 1 >= x0, gap = d === 0 ? x0 - (x + z - 1) : d === 1 ? y0 - (y + z - 1) : d === 2 ? x - x1 : y - y1
      if (row && gap >= 1 && gap <= K.reach) for (let r = 0; r < z; r++) { const px = x + (dx > 0 ? z - 1 : 0) + (dx ? 0 : r), py = y + (dy > 0 ? z - 1 : 0) + (dy ? 0 : r)
        for (let i = 1; i <= gap; i++) { const e = (py + dy * i) * W + px + dx * i; if (i === gap) { if (T.lies[e]) { Q.hit++; Q.fx = px + dx * i; Q.fy = py + dy * i } break } const w = g[e]; if ((w === 2 && !s.drift) || w === 5 || ice.includes(e) || (w >= 10 && w !== me && !(w >= 40 && w < 70))) break } } // a small ship of hers does not keep it from aiming: that ship takes the shot
      Q.d = d; Q.gap = gap; Q.rel = (d - T.face + 4) % 4; Q.side = Q.rel & 1
      const v = base - d * 0.001 + M.look(Q, s, K)
      if (v > best) { best = v; bx = x; by = y; bf = d }
    }
  }
  if (bx !== f.x || by !== f.y) { for (let a = 0; a < z; a++) for (let b = 0; b < z; b++) g[(f.y + b) * W + f.x + a] = 0; f.x = bx; f.y = by; for (let a = 0; a < z; a++) for (let b = 0; b < z; b++) g[(by + b) * W + bx + a] = me }
  f.face = bf; f.count = (f.count + 1) % K.every
}

// ---------------------------------------------------------------- who comes, and who breaks off
/** Where a foe that is still to come will come up: seen from her as she lies when it is told. */
function spotted(s, { t, kind, shell, from: [a, o, r] }) { const n = FOES[kind].wide, [x, y] = cell(s, a, o); return { t, kind, shell, x: Math.max(0, Math.min(W - n, x)), y: Math.max(0, Math.min(H - n, y)), face: (s.face + r) % 4 } }
export function spot(s) { s.late = s.late.map((q) => (q.from && q.t - s.turn < RULES.told ? spotted(s, q) : q)) }
export function come(s) { // who is due comes on; when something lies there, as near to it as there is room
  for (const q of s.late.slice()) if (q.t <= s.turn || (!s.him && !s.foes.length)) { // with nobody left the next one comes at once; in a match he is there, and who comes to him comes when it is due
    const p = q.from ? spotted(s, q) : q, g = grid(s), z = FOES[q.kind].wide; let x = 0, y = 0, far = 999; for (let a = 0; a <= W - z; a++) for (let b = 0; b <= H - z; b++) { const d = Math.abs(a - p.x) + Math.abs(b - p.y); if (d < far && free(g, a, b, z)) { far = d; x = a; y = b } }
    s.late = s.late.filter((r) => r !== q); const f = foe(s, q.kind, x, y, p.face, q.shell); f.count = 0; s.foes.push(f); say({ t: 'new', piece: bodyOf(f), due: 1 }); trips(s, f)
  }
}
/** It is decided, and nobody waits for the end of it: from turn 5 on one Gunship is left, nobody is due, and no hit of it can sink her; or the Carrier is gone, and whoever was with it goes. many: a fight that began with one is fought to its end. */
const decided = (s) => { const [f] = s.foes; return (s.called && !s.foes.some((q) => FOES[q.kind].calls)) || (s.many && s.turn >= 5 && s.foes.length === 1 && !s.late.length && f.kind === 'gunboat' && s.lights > FOES.gunboat.hits * 2) }
/** They break off, told a turn before: when nobody large is left of those who led, or when turn RULES.long is over. A Carrier that is there keeps them all. */
export function breakOff(s) {
  if (s.leave || decided(s)) { for (const f of s.foes.slice()) gone(s, f, 'left'); s.chains = []; s.late = [] }
  const large = s.foes.some((f) => FOES[f.kind].size >= 4 && !FOES[f.kind].idle); if (large) s.led = 1; if (s.foes.some((f) => FOES[f.kind].calls)) s.called = 1
  s.leave = !s.foes.length || s.called ? 0 : s.turn >= RULES.long - 1 ? 2 : !s.late.length && !large && s.led ? 1 : 0 // the small ones fire once more (the lead, 2026-12-22: no long tail once a fight is decided)
}
