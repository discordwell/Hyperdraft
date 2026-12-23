// Who comes at her: what each foe is, how it aims, fires and moves, what falls on her from afar, who is still to come and who breaks off. Rules only, like core.mjs, which plays the turn and calls what is exported here.
// The two files import each other. So nothing here may use anything of core.mjs before a fight begins: only inside functions.
import { B, CARDS, D, H, IN, RULES, W, bayAt, cell, clone, course, free, gone, grid, her, hitHer, lying, none, reach, say, smallOf, sunk } from './core.mjs'
import { hurt, touches, trail } from './ships.mjs'

// ---------------------------------------------------------------- what they are
/** chain: every so many turns something comes down where she would lie, told so many turns before, for so many lights: from one ferry's side to the other's (far), or only at her bow. apart: so long the next foe waits with its own. It asks for the wheel two turns early, and no card answers it (the lead, 2026-12-22).
    size: what must reach it in one turn; less does nothing. wide: 2 by 2. go: spaces a turn. hits: lights, or a card. every: turns between its shots. worth: for the players. */
export const FOES = {
  // The war fleet that closed the gaps (../../../foes.md). The fields it brings: every: turns between two of its shots. sends: what comes out of it, a torpedo or a Flight, and at most `most` of those are out. leads: it wants its place by where she will lie so many turns on, not by where she lies when it is there.
  // flight: small craft, nothing is in their way. long: its one shot is told so many turns before, down one line, and it stands until it has fired; then it goes up to `shifts`. lays: what a mine it leaves behind costs her. idle: it never fires, and holds nobody here alone. calls: whoever sails with it goes when it is gone.
  flight: { size: 1, wide: 1, go: 5, hits: 1, reach: 5, every: 1, worth: 6, flight: 1 },
  torpedoBoat: { size: 2, wide: 1, go: 4, hits: 4, reach: 10, every: 2, worth: 12, sends: 'torpedo', leads: 2 },
  gunboat: { size: 4, wide: 2, go: 3, hits: 4, reach: 3, every: 2, worth: 25 },
  monitor: { size: 6, wide: 2, go: 2, hits: 6, reach: 12, every: 1, worth: 34, leads: 2, long: 3, shifts: 6 },
  minelayer: { size: 3, wide: 1, go: 3, hits: 0, reach: 0, every: 2, worth: 14, leads: 1, lays: 3 },
  screen: { size: 4, wide: 2, go: 3, hits: 0, reach: 0, every: 1, worth: 12, idle: 1 },
  carrier: { size: 10, wide: 2, go: 1, hits: 0, reach: 0, every: 2, worth: 45, sends: 'flight', most: 3 },
  // The harbor of Her Shadow, until its fights are gone from road.mjs. The chaser is of both.
  toll: { size: 1, wide: 1, go: 4, hits: 2, reach: 3, every: 2, worth: 5 },
  chaser: { size: 3, wide: 1, go: 3, hits: 3, reach: 3, every: 2, worth: 12 }, // 3 and not 4: it keeps up straight on, and a swing leaves it at her side for its next shot, where a card takes it. With 4 it cost three times as many lights, and a fresh player called it a tax (22 December)
  freighter: { size: 4, wide: 2, go: 3, hits: 4, reach: 3, every: 2, worth: 25 },
  ferry: { size: 5, wide: 2, go: 3, hits: 6, reach: 6, every: 2, clears: 1, worth: 30, along: 3, chain: 4, told: 3, far: 9, lands: 6, apart: 1 }, // along: beside her on a line that runs her way it can never hit her, and such fights stood still; so far off it lays its chain anew (2026-12-22)
  laden: { size: 10, wide: 2, go: 3, hits: 4, reach: 3, every: 2, worth: 40, as: 'freighter', throws: 3, load: 2, ice: 4, gives: 3 }, // gives: lights that come back when she crushes it (the lead, 2026-12-22). the same, full of ice, and that is what it throws: 2 less after each time it fires, three times, and then it is a Freighter like any other (the lead, 2026-12-22: a fight may not stand still). No card and no Tug stops the ice, or waiting costs nothing and every deck wins alike
  icebreaker: { size: 6, wide: 2, go: 3, hits: 4, reach: 3, every: 2, worth: 40, as: 'freighter', tough: 1, opens: 1 }, // tough: she cannot crush it and only shoves it aside, so it runs from nothing and does not mind which side is loaded. opens: it lies in open water, like her wake, and leaves it behind: a card took every one of its shots, and nobody had to shoot it. Its size asks for a full side: every fight ended by crushing, and a gun plan never came to its shot (a fresh player, 2026-12-22)
  depot: { size: 10, wide: 2, go: 0, hits: 3, reach: 99, every: 4, sends: 1, worth: 40, load: 2, throws: 3, chain: 2, told: 3, far: 1, lands: 6, apart: 1, gives: 1 }, // gives: a fresh player only kept clear until it left, with all 12, and never had to get on top of it (the lead, 2026-12-22). 3 brought 6 voyages more of 100 home, 1 brings 2 once its ice is thrown and nobody else big is left, it breaks off with the small ones: alone it stayed for ever, and a fight against it did not end (22 December)
}

export const fid = (f) => `f${f.id}`
export const wideOf = (f) => FOES[f.kind].wide
export const cellsOf = (f) => (wideOf(f) === 1 ? [[f.x, f.y]] : [[f.x, f.y], [f.x + 1, f.y], [f.x, f.y + 1], [f.x + 1, f.y + 1]])
export const midOf = (f) => { const k = (wideOf(f) - 1) / 2; return [f.x + k, f.y + k] }
export const foe = (s, kind, x, y, face) => ({ id: s.next++, kind, x, y, face, held: 0, aims: 0, count: s.next % 2, slow: 0, took: 0, had: 0, thrown: 0, wait: 0, to: null })
/** Its next shot is ice: past every card and every Tug. */
export const throwsIce = (f) => !!FOES[f.kind].ice && f.thrown < FOES[f.kind].throws
/** What must reach it this turn. They fire before she does, so what it throws now is gone from it by then. */
export const sizeOf = (f, soon = 0) => FOES[f.kind].size - (FOES[f.kind].load ?? 1) * Math.min(FOES[f.kind].throws ?? 0, f.thrown + soon)
/** It has nothing left to throw: an empty Laden Freighter, and an Icebreaker, which never throws. */
const spent = (f) => f.kind === 'icebreaker' || (FOES[f.kind].ice && f.thrown >= FOES[f.kind].throws)
export const bodyOf = (f) => ({ id: fid(f), kind: f.kind, n: f.id, at: midOf(f), face: f.face, facing: [...D[f.face]], cells: cellsOf(f), hull: sizeOf(f, f.aims && FOES[f.kind].ice ? 1 : 0), hullMax: FOES[f.kind].size, throws: !!f.aims && !!FOES[f.kind].ice && sizeOf(f) > sizeOf(f, 1), big: f.kind === 'laden' ? 3.5 : FOES[f.kind].wide === 2 ? 3.1 : 2.1 })

// ---------------------------------------------------------------- they fire
export function theyFire(s) { for (const f of s.foes.slice()) if (!s.over && s.foes.includes(f)) shoot(s, f) }
/** The first thing in the line out of its front, row by row: [what the grid holds there, x, y, how far, the cells up to it]. A Flight has no line: it goes for the nearest small ship within its reach, and for one of her bays when none is out. */
export function lineOf(f, g, s, far = FOES[f.kind].reach) {
  const z = wideOf(f), [dx, dy] = D[f.face], out = []
  const K = FOES[f.kind], shot = (x, y, d) => (d > far ? out : [{ v: g[y * W + x], x, y, far: d, cells: [[x, y]] }]), stop = K.hits && s.ships.find((p) => CARDS[p.card].stops && p.bay === null && touches(f, p.x, p.y)); if (stop && !K.sends) return shot(stop.x, stop.y, 1) // nobody shoots past a Corvette that has learned to stand close
  if (K.sends) return out
  if (K.flight) return shot(...prey(s, f, lying(s)))
  const d = K.long ? null : lure(s, f); if (d) return shot(d.x, d.y, span(f, d))
  for (let r = 0; r < z; r++) {
    let x = f.x + (dx > 0 ? z - 1 : 0) + (dx ? 0 : r), y = f.y + (dy > 0 ? z - 1 : 0) + (dy ? 0 : r); const cells = []; let v = 0
    for (let i = 1; i <= far && !v; i++) { x += dx; y += dy; if (!IN(x, y)) break; cells.push([x, y]); v = g[y * W + x] }
    out.push({ v, x, y, far: cells.length, cells })
  }
  return out
}
/** What a Flight goes for: the nearest small ship of hers that is out, or else the nearest of the cells `at` her sides, where her bays are: [x, y, how far]. */
function prey(s, f, at) {
  const near = (list) => list.reduce((m, [x, y]) => { const d = Math.abs(x - f.x) + Math.abs(y - f.y); return d < m[2] ? [x, y, d] : m }, [0, 0, 999]), out = s.ships.filter((p) => p.bay === null)
  return near(out.length ? out.map((p) => [p.x, p.y]) : [-3, -2, -1, 0, 1, 2, 3].flatMap((t) => [cell(at, t, -1), cell(at, t, 1)]))
}
const span = (f, p) => { let d = 99; for (const [x, y] of cellsOf(f)) d = Math.min(d, Math.abs(x - p.x) + Math.abs(y - p.y)); return d }
/** A Decoy that lies as near to f as she does, or nearer: whoever aims, aims at it. (Only nearer did nothing against a Gunboat: that one touches her.) */
function lure(s, f) {
  let best = null, d = 99; for (const p of s.ships) if (CARDS[p.card].lures && p.bay === null && span(f, p) < d) { best = p; d = span(f, p) } if (!best) return null
  for (const [x, y] of B.cells(her(s))) if (span(f, { x, y }) < d) return null
  return best
}
export const inWake = (s, f) => cellsOf(f).some(([x, y]) => s.wake.includes(y * W + x))
function shoot(s, f) {
  const K = FOES[f.kind]; if (!f.aims || K.lays) return
  if (K.long) return // its shot falls when it was told to: `tight`
  if (K.sends === 'flight') { launch(s, f); return }
  if (K.sends) { // a torpedo out of its front
    const g = grid(s), [dx, dy] = D[f.face], [mx, my] = midOf(f), z = wideOf(f) / 2 + 0.5, at = [Math.round(mx + z * dx + (dx || z === 1 ? 0 : (s.x > mx ? 0.5 : -0.5))), Math.round(my + z * dy + (dy || z === 1 ? 0 : (s.y > my ? 0.5 : -0.5)))]
    if (IN(...at) && !g[at[1] * W + at[0]]) { const p = { id: s.next++, kind: 'torpedo', x: at[0], y: at[1], face: f.face, n: K.hits, run: RULES.run }; s.torps.push(p); say({ t: 'new', piece: smallOf(p) }) }
    return
  }
  if (f.kind === 'toll') { // your small ships first
    const p = s.ships.filter((q) => q.bay === null && span(f, q) <= 4).sort((a, b) => span(f, a) - span(f, b))[0]
    if (p) { say({ t: 'shot', id: fid(f), cells: [], at: [p.x, p.y] }); hurt(s, p, 1, fid(f)); return }
  }
  const ice = K.throws && f.thrown++ < K.throws ? K.ice : 0
  let lines = lineOf(f, grid(s), s); if (!K.both && lines.length > 1) lines = [lines.sort((a, b) => (b.v > 2 || b.v === 1 ? 100 - b.far : 0) - (a.v > 2 || a.v === 1 ? 100 - a.far : 0))[0]]
  for (const line of lines) { say({ t: 'shot', id: fid(f), cells: line.cells, at: line.v ? [line.x, line.y] : null }); lands(s, f, line, ice || K.hits, { ice }); if (s.over) return }
}
/** What stands first in its line takes it, whoever that is: she, a small ship or a torpedo of hers, or one of their own. */
function lands(s, f, { v, x, y }, n, more) {
  if (v === 1) hitHer(s, x, y, f.kind === 'flight' ? sideways(s, x, y) : f.face, n, fid(f), more)
  else if (v >= 70) sunk(s, s.torps[v - 70]); else if (v >= 40) hurt(s, s.ships[v - 40], n, fid(f)); else if (v >= 10) reach(s, s.foes[v - 10], n, fid(f), [x, y])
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
/** A chain across her way, told three turns ahead where her bow will be: no card takes it, only the wheel gets her out, or whoever laid it is gone by then. */
function across(s, f) {
  const K = FOES[f.kind], c = clone(s), a = course(c), to = course({ ...c, x: a.x, y: a.y, face: a.face }), [dx, dy] = D[to.face], cells = []
  for (const t of [2, 3]) for (let o = -K.far; o <= K.far; o++) { const x = to.x + t * dx - o * dy, y = to.y + t * dy + o * dx; if (IN(x, y)) cells.push([x, y]) }
  s.chains.push({ by: f.id, kind: f.kind, in: K.told, n: K.lands, cells, mid: [to.x + 3 * dx, to.y + 3 * dy] }); if (!s.strung) s.strung = s.turn
}
/** Loose ice, told two turns before it comes down: `on` districts where she lies by then if she goes straight on, `by` where she lies if the wheel goes over now. No card stops it. So one of the two is paid, and which one can be chosen (the lead, 2026-12-23: a first blow that can be chosen and not prevented). */
export function loosen(s) {
  const a = course(s), at = { ...s, x: a.x, y: a.y, face: a.face }, side = [-3, -2, 2, 3]
  for (const [by, n, rows, across] of [[-1, s.loose.on, [s.speed + 2, s.speed + 3], [-1, 0, 1]], [-2, s.loose.by, [-1, 0, 1], side]]) if (n) { const cells = rows.flatMap((t) => across.map((o) => cell(at, t, o))); s.chains.push({ by, kind: 'ice', in: 3, n, cells, mid: cells[1] }) }
}
/** A Monitor says its shot: down one line, across the place where she lies when it falls. It stands from now on, and the line is its own: whoever shoves it shoves the line. */
function tell(s, f, there, lure) {
  const K = FOES[f.kind], hits = (r) => lineFrom(s, f, r).some(([x, y]) => there.lies[y * W + x]), row = [0, 1].slice(0, K.wide).find((r) => (lure ? lineFrom(s, f, r).some(([x, y]) => x === lure.x && y === lure.y) : hits(r))) ?? (lure ? 0 : null); if (row === null) return
  const cells = lineFrom(s, f, row); s.chains.push({ by: f.id, kind: f.kind, in: K.long, n: K.hits, row, cells, mid: cells.find(([x, y]) => there.lies[y * W + x]) ?? cells[0] ?? midOf(f) })
}
/** The cells before row r of it, to the first ridge or to the end of its reach. */
function lineFrom(s, f, r) {
  const z = wideOf(f), [dx, dy] = D[f.face], out = []; let x = f.x + (dx > 0 ? z - 1 : 0) + (dx ? 0 : r), y = f.y + (dy > 0 ? z - 1 : 0) + (dy ? 0 : r)
  for (let i = 1; i <= FOES[f.kind].reach; i++) { x += dx; y += dy; if (!IN(x, y) || s.ridge.includes(y * W + x)) break; out.push([x, y]) }
  return out
}
const lineTold = (s, f) => s.chains.find((c) => c.row != null && c.by === f.id)
/** What comes down, as it stands now: the line of a Monitor is where the Monitor is. */
export const fallsOf = (s) => s.chains.map((c) => { const f = c.row != null && s.foes.find((q) => q.id === c.by); if (!f) return c; let cells = lineFrom(s, f, c.row); const there = outline(s)[Math.min(3, c.in - 1)], met = cells.findIndex(([x, y]) => there.lies[y * W + x]); if (met >= 0) cells = cells.slice(0, met + 1) /* she lies there then, and what is behind her has nothing to fear */; return { ...c, cells, mid: cells.find((q) => q[0] === c.mid[0] || q[1] === c.mid[1]) ?? cells[0] ?? midOf(f) } })
export function tight(s) {
  for (const c of s.chains.slice()) if (!--c.in) {
    if (c.row != null) { // a Monitor fires
      s.chains = s.chains.filter((q) => q !== c); const f = s.foes.find((q) => q.id === c.by); if (!f) continue
      const all = lineOf(f, grid(s), s), line = all[c.row] ?? all[0]; say({ t: 'shot', id: fid(f), cells: line.cells, at: line.v ? [line.x, line.y] : null, falls: `c${c.by}.${s.turn + 1}` }); lands(s, f, line, c.n); if (s.over) return; continue
    }
    s.chains = s.chains.filter((q) => q !== c); const lies = B.nums(her(s)), at = c.cells.find(([x, y]) => lies.includes(y * W + x))
    say({ t: 'shot', id: `f${c.by}`, cells: [], at: at ?? c.mid, falls: `c${c.by}.${s.turn + 1}` })
    for (const p of s.ships.slice()) if (p.bay === null && c.cells.some(([x, y]) => x === p.x && y === p.y)) hurt(s, p, c.n, `f${c.by}`)
    if (!at) continue
    const { n } = c; s.lights -= n; say({ t: 'hit', by: `f${c.by}`, to: 'me', cell: at, bay: -1, dmg: n, stopped: 0, card: null, lost: false, past: 'falls' }); if (s.lights <= 0) { s.over = 'lost'; return }
  }
}

// ---------------------------------------------------------------- they go, and aim
/** Whoever has come to lie on a mine of hers sets it off. */
export function trips(s, f) {
  for (const p of s.torps.filter((q) => q.kind === 'mine' && q.mine)) if (s.foes.includes(f) && s.torps.includes(p) && cellsOf(f).some(([x, y]) => x === p.x && y === p.y)) {
    const K = CARDS[p.card ?? 'mine']; sunk(s, p, 'spent'); reach(s, f, p.n, 'mine', [p.x, p.y]); if (K.holds && s.foes.includes(f)) { f.held = Math.max(f.held, K.holds); say({ t: 'state', id: fid(f), is: 'held' }) }
  }
}
/** So far f gets this turn: whoever holds it stops it, and each shove takes a space. One that has told its shot stands, unless she comes down on it (`flees`); once it has fired it may go further. */
const goes = (s, f) => { const K = FOES[f.kind], c = K.long && lineTold(s, f), go = f.held ? 0 : K.long && (!c || c.in <= 1) ? K.shifts : K.go; return Math.max(0, go - (f.slow ?? 0)) }
let SEEN, LINE
/** The places f reaches in `go` spaces: LINE holds them, SEEN how far each one is, and one more. It has to have room all the way, so whoever is boxed in stays; a Flight only where it stops. */
function ways(f, g, go, me) {
  SEEN ??= new Uint8Array(W * H); LINE ??= new Int16Array(W * H); SEEN.fill(0); let end = 0; const { wide: z, flight } = FOES[f.kind]
  const push = (x, y, k) => { SEEN[y * W + x] = k + 1; LINE[end++] = y * W + x }; push(f.x, f.y, 0)
  if (f.kind === 'ferry') { for (const way of [1, -1]) for (let k = 1; k <= go; k++) { const x = f.x + D[f.face][0] * k * way, y = f.y + D[f.face][1] * k * way; if (!free(g, x, y, z, me)) break; push(x, y, k) } }
  else for (let q = 0; q < end; q++) { const c = LINE[q], k = SEEN[c]; if (k > go) break; const x = c % W, y = (c - x) / W; for (const [dx, dy] of D) { const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a + z > W || b + z > H || SEEN[b * W + a] || !(flight || free(g, a, b, z, me))) continue; push(a, b, k) } }
  return end
}
/** They go where they said when the turn began. Is the place taken by now, or the way to it shut, then as near to it as they get. */
export function theyGo(s) {
  let g = null
  for (const f of s.foes.slice()) {
    const K = FOES[f.kind], z = K.wide, to = f.to, go = goes(s, f), hers = s.ships.some((p) => p.on === f.id); f.to = null; if (!to || !s.foes.includes(f)) continue
    if (f.held) { f.held--; f.count = to.count; continue }
    g = hers ? grid(s, f.id) : g ?? grid(s); const me = 10 + s.foes.indexOf(f), end = ways(f, g, go, me), was = [f.x, f.y]; let at = [to.x, to.y]
    if (!SEEN[at[1] * W + at[0]] || !free(g, ...at, z, me)) {
      const { swept } = course(s, s.helm?.in === 0 ? s.helm.by : 0); let best = 99; at = was
      for (let q = 0; q < end; q++) { const c = LINE[q], x = c % W, y = (c - x) / W, d = Math.abs(x - to.x) + Math.abs(y - to.y) + (SEEN[c] - 1) * 0.01 + (cellsOf({ ...f, x, y }).some(([a, b]) => swept[b * W + a]) ? 20 : 0); if (d < best && free(g, x, y, z, me)) { best = d; at = [x, y] } }
    }
    if (hers) g = null
    if (at[0] !== f.x || at[1] !== f.y) { [f.x, f.y] = at; g = null; say({ t: 'go', id: fid(f), at: midOf(f) }); trail(s, f, ...was); if (K.long) s.chains = s.chains.filter((c) => c.by !== f.id) /* it had to leave: its shot is gone */; trips(s, f); if (!s.foes.includes(f)) continue; if (to.lays) mine(s, f, was) }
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
  const k = `${s.x},${s.y},${s.face},${s.speed},${s.dash},${s.helm ? s.helm.by * 4 + s.helm.in : 9}`; if (OUT[0] === k) return OUT[1]
  const out = [lying(s)]; let c = { x: s.x, y: s.y, face: s.face, speed: s.speed, dash: s.dash, helm: s.helm }
  for (let i = 0; i < 3; i++) { const to = course(c), h = c.helm; out.push(to); c = { x: to.x, y: to.y, face: to.face, speed: s.speed, dash: 0, helm: h && h.in > 1 ? { by: h.by, in: h.in - 1 } : null } }
  OUT = [k, out]; return out
}
/** Everybody says now where they go at the end of this turn, one after the other. It holds whatever is laid afterwards. */
export function settle(s) { const c = clone(s), g = grid(c), to = course(c); c.foes.forEach((f, i) => { const K = FOES[f.kind], due = K.lays && f.count === 1, lays = due && inWay(c, f); if (K.lays) s.foes[i].aims = lays ? 1 : 0; for (const p of c.ships) if (p.on === f.id) g[p.y * W + p.x] = 0 /* they go with it */; moves(c, f, g, to); s.foes[i].to = { x: f.x, y: f.y, face: f.face, count: due && !lays ? 1 : f.count, lays } }) }
/** Turns towards her where it stands, when she has come to rest: along that line it fires at the next END. */
function aim(s, f, g = grid(s)) {
  const K = FOES[f.kind], fires = !K.idle && !K.lays && !K.long && (K.every === 1 || f.count === 1), was = f.face
  if (f.kind !== 'ferry' && !(K.long && lineTold(s, f))) { const c = { ...f, held: 1 }; moves(s, c, g, lying(s), 10 + s.foes.indexOf(f), 0); f.face = c.face }
  const d = f.kind !== 'ferry' && !K.flight && !K.lays && !K.idle && !lineTold(s, f) && lure(s, f); if (d) { const [mx, my] = midOf(f); f.face = Math.abs(d.x - mx) > Math.abs(d.y - my) ? (d.x > mx ? 0 : 2) : d.y > my ? 1 : 3 }
  if (f.face !== was) say({ t: 'turn', id: fid(f), at: midOf(f), face: f.face, by: ((f.face - was + 5) % 4) - 1 })
  if (K.long && !lineTold(s, f)) tell(s, f, outline(s)[2], d)
  f.aims = fires && (!K.flight || lineOf(f, g, s).length) ? 1 : 0
}
/** When she has come to rest they turn to her and say what they do next. */
export function theyAim(s) {
  for (const f of s.foes) if (FOES[f.kind].opens) for (const [x, y] of cellsOf(f)) if (!s.wake.includes(y * W + x)) s.wake.push(y * W + x)
  const g = grid(s); for (const f of s.foes) { f.had = f.took; f.took = 0; f.slow = 0; aim(s, f, g); f.wait = Math.max(0, f.wait - 1) }
  if (!s.helm) { const f = s.foes.find((q) => FOES[q.kind].chain && !q.held && !q.wait && q.thrown < (FOES[q.kind].throws ?? 99)); if (f) { across(s, f); f.thrown++; f.wait = FOES[f.kind].chain; for (const q of s.foes) if (q !== f && FOES[q.kind].chain) q.wait = Math.max(q.wait, FOES[q.kind].apart ?? 0) } } // never while she is swinging: then no order gets her out in time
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
  carrier: { place: (q) => Math.min(16, q.far) * 0.6, look: (q) => (q.d === q.face ? 1 : 0) },
  // The harbor of Her Shadow, until its fights are gone.
  toll: { place: (q) => -q.far, look: (q, s) => (q.hit && q.side ? 20 + (s.bays[(q.rel === 1 ? 0 : 3) + bayAt((q.fx - q.to.x) * D[q.to.face][0] + (q.fy - q.to.y) * D[q.to.face][1])] ? 10 : 0) : q.hit ? 12 : 0) },
  freighter: { place: (q) => MINDS.gunboat.place(q), look: (q, s, K) => (q.hit && q.side ? 20 - (K.tough ? 0 : q.o < 0 ? q.port : q.starboard) * 3 + q.hit * 4 : 0) },
  depot: { place: (q) => Math.min(9, q.far) * 0.5, look: (q) => (q.hit ? 20 - (q.side ? 0 : 6) : 0) },
  ferry: { place: () => 0, look: (q) => { if (q.hit) return 30 - q.gap; const [dx, dy] = D[q.d], on = (q.to.x - q.mx) * dx + (q.to.y - q.my) * dy; return -Math.abs((q.to.x - q.mx) * dy) - Math.abs((q.to.y - q.my) * dx) - (on < 0 ? 12 : 0) - Math.abs(on) * 0.3 } },
}
const toward = (q, x, y) => D[q.d][0] * Math.sign(x - q.mx) * Math.abs(x - q.mx) + D[q.d][1] * Math.sign(y - q.my) * Math.abs(y - q.my) > Math.max(Math.abs(x - q.mx), Math.abs(y - q.my)) - 0.1 ? 1 : 0
/** Where a Screen belongs: right before the largest of them, on the side toward her. */
function shield(s, f, to) {
  const b = s.foes.filter((q) => !FOES[q.kind].idle).sort((a, c) => sizeOf(c) - sizeOf(a) || a.id - c.id)[0]; if (!b) return null
  const [x, y] = midOf(b), dx = to.x - x, dy = to.y - y, off = wideOf(b) / 2 + 1; return Math.abs(dx) > Math.abs(dy) ? [x + Math.sign(dx) * off, y] : [x, y + Math.sign(dy) * off]
}
const Q = { t: 0, o: 0, far: 0, mx: 0, my: 0, was: 0, goal: null, to: null, face: 0, d: 0, rel: 0, side: 0, hit: 0, gap: 0, fx: 0, fy: 0, port: 0, starboard: 0 }
/** Where foe f goes when she comes to lie at `to`: out of her black, and each kind to what it wants. Writes the place into f and into the grid. on: 1 before she goes, 0 when she has come to rest. */
export function moves(s, f, g, to, me = 10 + s.foes.indexOf(f), on = 1) {
  const K = FOES[f.kind], M = MINDS[K.as ?? f.kind], z = K.wide, go = goes(s, f), T = K.leads ? outline(s)[Math.min(3, on + K.leads)] : to, [hx, hy] = D[T.face], [x0, y0, x1, y1] = T.box, half = (z - 1) / 2
  let danger = K.tough ? none : to.swept; const mark = (x, y) => { if (IN(x, y) && !danger[y * W + x]) { if (danger === to.swept || danger === none) danger = danger.slice(); danger[y * W + x] = 1 } }
  if (go) for (const p of s.torps) if (!p.mine && p.kind !== 'mine') for (let k = 0; k <= (p.run ?? RULES.run) * 2; k++) mark(p.x + D[p.face][0] * k, p.y + D[p.face][1] * k) // they know where their own torpedoes run
  for (const c of s.chains) if (c.row != null && c.by !== f.id) for (const [x, y] of c.cells) mark(x, y) // and keep out of a line that is told
  const n = (q) => { let k = 0; for (let b = q; b < q + 3; b++) if (s.bays[b]?.what === 'gun') k++; return k }
  Q.port = n(0); Q.starboard = n(3); Q.to = T; Q.goal = M.goal?.(s, f, to) ?? null; Q.face = f.face; Q.was = -(f.x + half - T.x) * hy + (f.y + half - T.y) * hx
  if (K.long && lineTold(s, f) && lineTold(s, f).in > 1 && !cellsOf(f).some(([x, y]) => to.swept[y * W + x])) { f.count = (f.count + 1) % K.every; return } // it has told its shot and stands
  const end = ways(f, g, go, me); let best = -1e9, bx = f.x, by = f.y, bf = f.face
  const loose = f.kind === 'ferry' && !f.held && Math.abs(D[f.face][0] ? f.y - to.y : f.x - to.x) > ((f.face - to.face) % 2 ? K.reach + 2 : K.along) ? 1 : 0 // its chain cannot bring it to where it hits her: it lays it anew, toward her
  for (let q = 0; q < end; q++) {
    const c = LINE[q], k = SEEN[c] - 1, x = c % W, y = (c - x) / W; if (K.flight && !free(g, x, y, z, me)) continue
    let bad = 0; for (let a = 0; a < z; a++) for (let b = 0; b < z; b++) bad += danger[(y + b) * W + x + a]
    Q.mx = x + half; Q.my = y + half; Q.t = (Q.mx - T.x) * hx + (Q.my - T.y) * hy; Q.o = -(Q.mx - T.x) * hy + (Q.my - T.y) * hx; Q.far = Math.abs(Q.mx - T.x) + Math.abs(Q.my - T.y)
    const base = -bad * 40 - k * 0.1 + M.place(Q); if (base + 31 <= best) continue
    for (let d = 0; d < 4; d++) {
      if (f.kind === 'ferry' && (d - f.face + 4) % 2 !== loose) continue // it runs on its chain, forward or back
      const [dx, dy] = D[d]; Q.hit = 0
      const row = dx ? y <= y1 && y + z - 1 >= y0 : x <= x1 && x + z - 1 >= x0, gap = d === 0 ? x0 - (x + z - 1) : d === 1 ? y0 - (y + z - 1) : d === 2 ? x - x1 : y - y1
      if (row && gap >= 1 && gap <= K.reach) for (let r = 0; r < z; r++) { const px = x + (dx > 0 ? z - 1 : 0) + (dx ? 0 : r), py = y + (dy > 0 ? z - 1 : 0) + (dy ? 0 : r)
        for (let i = 1; i <= gap; i++) { const e = (py + dy * i) * W + px + dx * i; if (i === gap) { if (T.lies[e]) { Q.hit++; Q.fx = px + dx * i; Q.fy = py + dy * i } break } const w = g[e]; if (w === 2 || (w >= 10 && w !== me && !(w >= 40 && w < 70))) break } } // a small ship of hers does not keep it from aiming: that ship takes the shot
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
function spotted(s, { t, kind, from: [a, o, r] }) { const n = FOES[kind].wide, [x, y] = cell(s, a, o); return { t, kind, x: Math.max(0, Math.min(W - n, x)), y: Math.max(0, Math.min(H - n, y)), face: (s.face + r) % 4 } }
export function spot(s) { s.late = s.late.map((q) => (q.from && q.t - s.turn < RULES.told ? spotted(s, q) : q)) }
export function come(s) { // who is due comes on; when something lies there, as near to it as there is room
  for (const q of s.late.slice()) if (q.t <= s.turn || !s.foes.length) {
    const p = q.from ? spotted(s, q) : q, g = grid(s), z = FOES[q.kind].wide; let x = 0, y = 0, far = 999; for (let a = 0; a <= W - z; a++) for (let b = 0; b <= H - z; b++) { const d = Math.abs(a - p.x) + Math.abs(b - p.y); if (d < far && free(g, a, b, z)) { far = d; x = a; y = b } }
    s.late = s.late.filter((r) => r !== q); const f = foe(s, q.kind, x, y, p.face); f.count = 0; s.foes.push(f); say({ t: 'new', piece: bodyOf(f), due: 1 })
  }
}
/** The rim of the window has brought two of them to the same place: the later one lies as near to it as there is room. */
export function part(s) {
  s.foes.forEach((f, i) => {
    const z = wideOf(f), on = (x, y) => s.foes.some((q, k) => k < i && x < q.x + wideOf(q) && q.x < x + z && y < q.y + wideOf(q) && q.y < y + z); if (!on(f.x, f.y)) return
    const g = grid({ ...s, foes: [] }); let far = 999, at = [f.x, f.y]; for (let a = 0; a <= W - z; a++) for (let b = 0; b <= H - z; b++) { const d = Math.abs(a - f.x) + Math.abs(b - f.y); if (d < far && !on(a, b) && free(g, a, b, z)) { far = d; at = [a, b] } } [f.x, f.y] = at
  })
}
/** One Freighter is left, or a Laden one that is empty, nobody is due, and no hit of it can sink her: it turns away and the fight is won. (A fresh player, 2026-12-23, of the last three turns of two fights: "one lone Freighter, no danger, and I still had to wait for steam and load again". The rule is Full Side's.) many: a fight that began with one is fought to its end. */
const decided = (s) => { const [f] = s.foes; return s.many && s.foes.length === 1 && !s.late.length && ['freighter', 'gunboat'].includes(FOES[f.kind].as ?? f.kind) && sizeOf(f) === 4 && s.lights > FOES[f.kind].hits }
export function breakOff(s) {
  if (s.leave || decided(s)) { for (const f of s.foes.slice()) gone(s, f, 'left'); s.chains = [] } // what they had laid goes with them (22 December: on a turn that was won the ice still lay there in red)
  const large = s.foes.filter((f) => FOES[f.kind].size >= 4 && !FOES[f.kind].idle && (FOES[f.kind].go || f.thrown < FOES[f.kind].throws)), big = large.length // a Depot Ship that has thrown its ice holds nobody here
  s.alone = s.late.length || !(big === 1 || large.every(spent)) ? 0 : big === s.big ? s.alone + 1 : 1
  s.big = big; if (big) s.led = 1
  s.leave = !s.late.length && s.foes.length && ((!big && s.led) || s.alone > RULES.alone) ? 1 : 0 // nobody big is left of those who led: the small ones fire once more and break off (the lead, 2026-12-22: no long tail once a fight is decided)
}
