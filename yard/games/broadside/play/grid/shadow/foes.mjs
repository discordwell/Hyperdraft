// Who comes at her: what each foe is, how it aims, fires and moves, what falls on her from afar, who is still to come and who breaks off. Rules only, like core.mjs, which plays the turn and calls what is exported here.
// The two files import each other. So nothing here may use anything of core.mjs before a fight begins: only inside functions.
import { B, CARDS, D, H, IN, RULES, W, bayAt, cell, clone, course, free, gone, grid, her, hitHer, lying, none, reach, say, smallOf, struck, sunk } from './core.mjs'
import { hurt, lure, stopper, trail } from './ships.mjs'

// ---------------------------------------------------------------- what they are
/** chain: every so many turns something comes down where she would lie, told so many turns before, for so many lights: from one ferry's side to the other's (far), or only at her bow. apart: so long the next foe waits with its own. It asks for the wheel two turns early, and no card answers it (the lead, 2026-12-22).
    size: what must reach it in one turn; less does nothing. wide: 2 by 2. go: spaces a turn. hits: lights, or a card. every: turns between its shots. worth: for the players. */
export const FOES = {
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
export const foe = (s, kind, x, y, face) => ({ id: s.next++, kind, x, y, face, held: 0, slow: 0, aims: 0, count: s.next % 2, took: 0, had: 0, thrown: 0, wait: 0, to: null })
/** Its next shot is ice: past every card and every Tug. */
export const throwsIce = (f) => !!FOES[f.kind].ice && f.thrown < FOES[f.kind].throws
/** What must reach it this turn. They fire before she does, so what it throws now is gone from it by then. */
export const sizeOf = (f, soon = 0) => FOES[f.kind].size - (FOES[f.kind].load ?? 1) * Math.min(FOES[f.kind].throws ?? 0, f.thrown + soon)
/** It has nothing left to throw: an empty Laden Freighter, and an Icebreaker, which never throws. */
const spent = (f) => f.kind === 'icebreaker' || (FOES[f.kind].ice && f.thrown >= FOES[f.kind].throws)
export const bodyOf = (f) => ({ id: fid(f), kind: f.kind, n: f.id, at: midOf(f), face: f.face, facing: [...D[f.face]], cells: cellsOf(f), hull: sizeOf(f, f.aims && FOES[f.kind].ice ? 1 : 0), hullMax: FOES[f.kind].size, throws: !!f.aims && !!FOES[f.kind].ice && sizeOf(f) > sizeOf(f, 1), big: f.kind === 'laden' ? 3.5 : FOES[f.kind].wide === 2 ? 3.1 : 2.1 })

// ---------------------------------------------------------------- they fire
export function theyFire(s) { for (const f of s.foes.slice()) if (!s.over && s.foes.includes(f)) shoot(s, f) }
/** The first thing in the line out of its front, row by row: [what the grid holds there, x, y, how far, the cells up to it]. */
export function lineOf(f, g, far = FOES[f.kind].reach) {
  const z = wideOf(f), [dx, dy] = D[f.face], out = []
  for (let r = 0; r < z; r++) {
    let x = f.x + (dx > 0 ? z - 1 : 0) + (dx ? 0 : r), y = f.y + (dy > 0 ? z - 1 : 0) + (dy ? 0 : r); const cells = []; let v = 0
    for (let i = 1; i <= far && !v; i++) { x += dx; y += dy; if (!IN(x, y)) break; cells.push([x, y]); v = g[y * W + x] }
    out.push({ v, x, y, far: cells.length, cells })
  }
  return out
}
export const inWake = (s, f) => cellsOf(f).some(([x, y]) => s.wake.includes(y * W + x))
function shoot(s, f) {
  const K = FOES[f.kind]; if (!f.aims) return
  if (K.sends) { // a torpedo out of its front
    const g = grid(s), [dx, dy] = D[f.face], [mx, my] = midOf(f), at = [Math.round(mx + 1.5 * dx + (dx ? 0 : (s.x > mx ? 0.5 : -0.5))), Math.round(my + 1.5 * dy + (dy ? 0 : (s.y > my ? 0.5 : -0.5)))]
    if (IN(...at) && !g[at[1] * W + at[0]]) { const p = { id: s.next++, kind: 'torpedo', x: at[0], y: at[1], face: f.face, n: 3, run: RULES.run }; s.torps.push(p); say({ t: 'new', piece: smallOf(p) }) }
    return
  }
  if (f.kind === 'toll') { // your small ships first
    const far = (p) => Math.abs(p.x - f.x) + Math.abs(p.y - f.y), p = s.ships.filter((q) => q.bay === null && far(q) <= 4).sort((a, b) => far(a) - far(b))[0]
    if (p) { say({ t: 'shot', id: fid(f), cells: [], at: [p.x, p.y] }); hurt(s, p, 1, fid(f)); return }
  }
  const ice = K.throws && f.thrown++ < K.throws ? K.ice : 0, stops = stopper(s, f)
  if (stops) { say({ t: 'shot', id: fid(f), cells: [], at: [stops.x, stops.y] }); hurt(s, stops, ice || K.hits, fid(f)); return }
  let lines = lineOf(f, grid(s)).filter((l) => l.v !== 3 && !(l.v >= 55 && l.v < 70)); if (!K.both && lines.length > 1) lines = [lines.sort((a, b) => (b.v > 2 || b.v === 1 ? 100 - b.far : 0) - (a.v > 2 || a.v === 1 ? 100 - a.far : 0))[0]]
  for (const { v, x, y, cells } of lines) {
    say({ t: 'shot', id: fid(f), cells, at: v ? [x, y] : null })
    if (v === 1) hitHer(s, x, y, f.face, ice || K.hits, fid(f), { ice })
    else if (v >= 70) { const p = s.torps[v - 70]; if (p) struck(s, p) } else if (v >= 40) { const p = s.ships[v - 40]; if (p) hurt(s, p, ice || K.hits, fid(f)) } else if (v >= 10) reach(s, s.foes[v - 10], K.hits, fid(f), [x, y])
    if (s.over) return
  }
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
/** What was told turns ago comes down: on her, and on whatever ship of hers lies there. */
export function tight(s) {
  for (const c of s.chains.slice()) if (!--c.in) {
    s.chains = s.chains.filter((q) => q !== c); const lies = B.nums(her(s)), at = c.cells.find(([x, y]) => lies.includes(y * W + x))
    say({ t: 'shot', id: `f${c.by}`, cells: [], at: at ?? c.mid, falls: `c${c.by}.${s.turn + 1}` })
    for (const p of s.ships.slice()) if (p.bay === null && c.cells.some(([x, y]) => x === p.x && y === p.y)) hurt(s, p, c.n, `f${c.by}`)
    if (!at) continue
    const { n } = c; if (s.him) { hitHer(s, ...at, (s.face + (B.dirs[s.face][0] * (at[0] - s.x) + B.dirs[s.face][1] * (at[1] - s.y) > 0 ? 2 : 0)) % 4, n, `f${c.by}`); continue } s.lights -= n; say({ t: 'hit', by: `f${c.by}`, to: 'me', cell: at, bay: -1, dmg: n, stopped: 0, card: null, lost: false, past: 'falls' }); if (s.lights <= 0) { s.over = 'lost'; return }
  }
}

// ---------------------------------------------------------------- they go, and aim
/** Whoever has come to lie on a mine sets it off. */
export function trips(s, f) {
  for (const p of s.torps.filter((q) => q.kind === 'mine' && (q.mine || !s.him))) if (s.foes.includes(f) && s.torps.includes(p) && cellsOf(f).some(([x, y]) => x === p.x && y === p.y)) {
    const K = CARDS[p.card ?? 'mine']; sunk(s, p, 'spent'); reach(s, f, p.n, 'mine', [p.x, p.y]); if (K.holds && s.foes.includes(f)) { f.held = Math.max(f.held, K.holds); say({ t: 'state', id: fid(f), is: 'held' }) }
  }
}
/** The places foe f can get to in `go` spaces, itself among them: only where a way is free, so ships of hers can box it in. A flight goes over everything. */
function ways(s, f, g, go) {
  const z = wideOf(f), me = 10 + s.foes.indexOf(f), line = [[f.x, f.y, 0]], seen = new Set([f.y * W + f.x]), over = FOES[f.kind].flight, along = f.kind === 'ferry' ? f.face % 2 : -1
  for (const [x, y, k] of line) if (k < go) D.forEach(([dx, dy], d) => { const a = x + dx, b = y + dy, n = b * W + a; if (seen.has(n) || !IN(a, b) || !IN(a + z - 1, b + z - 1) || (along >= 0 && d % 2 !== along) || (!over && !free(g, a, b, z, me))) return; seen.add(n); line.push([a, b, k + 1]) })
  return over ? line.filter(([x, y]) => free(g, x, y, z, me)) : line
}
/** They go where they said when the turn began. Is the place taken by now, or no way there free, then to the nearest place they can get to. */
export function theyGo(s) {
  let g = null
  for (const f of s.foes.slice()) {
    const K = FOES[f.kind], to = f.to; f.to = null; if (!to || !s.foes.includes(f)) continue
    if (f.held) { f.held--; f.count = to.count; continue }
    const go = Math.max(0, K.go - (f.slow ?? 0)), hers = s.ships.some((p) => p.on === f.id), dark = course(s, s.helm?.in === 0 ? s.helm.by : 0).swept, [x0, y0] = [f.x, f.y]; if (!hers) g ??= grid(s)
    let best = 999, at = [f.x, f.y]
    for (const [x, y, far] of ways(s, f, hers ? grid(s, f.id) : g, go)) { const d = Math.abs(x - to.x) + Math.abs(y - to.y), v = d + far * 0.01 + (d && dark[y * W + x] ? 20 : 0); if (v < best) { best = v; at = [x, y] } }
    if (at[0] !== f.x || at[1] !== f.y) { [f.x, f.y] = at; g = null; say({ t: 'go', id: fid(f), at: midOf(f) }); trail(s, f, x0, y0); trips(s, f); if (!s.foes.includes(f)) continue }
    if (to.face !== f.face) { const by = ((to.face - f.face + 5) % 4) - 1; f.face = to.face; say({ t: 'turn', id: fid(f), at: midOf(f), face: f.face, by }) }
    f.count = to.count
  }
}
/** Everybody says now where they go at the end of this turn, one after the other. It holds whatever is laid afterwards. */
export function settle(s) { const c = clone(s), g = grid(c), to = course(c); c.foes.forEach((f, i) => { for (const p of c.ships) if (p.on === f.id) g[p.y * W + p.x] = 0 /* they go with it */; moves(c, f, g, to); s.foes[i].to = { x: f.x, y: f.y, face: f.face, count: f.count } }) }
/** Turns towards her where it stands, when she has come to rest: along that line it fires at the next END. */
function aim(s, f, g = grid(s)) {
  const K = FOES[f.kind], fires = K.every === 1 || f.count === 1, was = f.face
  if (f.kind !== 'ferry') { const c = { ...f, held: 1 }; moves(s, c, g, { ...course(s, 0), ...lying(s) }, 10 + s.foes.indexOf(f)); f.face = c.face; const p = lure(s, f); if (p) { const [x, y] = midOf(f), a = p.x - x, b = p.y - y; f.face = Math.abs(a) >= Math.abs(b) ? (a < 0 ? 2 : 0) : b < 0 ? 3 : 1 } }
  if (f.face !== was) say({ t: 'turn', id: fid(f), at: midOf(f), face: f.face, by: ((f.face - was + 5) % 4) - 1 })
  f.aims = fires ? 1 : 0
}
/** When she has come to rest they turn to her and say what they do next. */
export function theyAim(s) {
  for (const f of s.foes) if (FOES[f.kind].opens) for (const [x, y] of cellsOf(f)) if (!s.wake.includes(y * W + x)) s.wake.push(y * W + x)
  const g = grid(s); for (const f of s.foes) { f.had = f.took; f.took = 0; f.slow = 0; aim(s, f, g); f.wait = Math.max(0, f.wait - 1) }
  if (!s.helm) { const f = s.foes.find((q) => FOES[q.kind].chain && !q.held && !q.wait && q.thrown < (FOES[q.kind].throws ?? 99)); if (f) { across(s, f); f.thrown++; f.wait = FOES[f.kind].chain; for (const q of s.foes) if (q !== f && FOES[q.kind].chain) q.wait = Math.max(q.wait, FOES[q.kind].apart ?? 0) } } // never while she is swinging: then no order gets her out in time
}
let SEEN, LINE
/** Where foe f goes when she comes to lie at `to`: out of her shadow, and each kind to what it wants. Writes the place into f and into the grid. */
export function moves(s, f, g, to, me = 10 + s.foes.indexOf(f)) {
  const K = FOES[f.kind], z = K.wide, go = f.held ? 0 : K.go, [hx, hy] = D[to.face], [x0, y0, x1, y1] = to.box
  let danger = K.tough ? none : to.swept; if (s.torps.length && go) { danger = danger.slice(); for (const p of s.torps) if (p.kind !== 'mine') for (let k = 0; k <= (p.run ?? RULES.run); k++) { const x = p.x + D[p.face][0] * k, y = p.y + D[p.face][1] * k; if (IN(x, y)) danger[y * W + x] = 1 } }
  const n = (q) => { let k = 0; for (let b = q; b < q + 3; b++) if (s.bays[b]) k++; return k }, port = n(0), starboard = n(3)
  SEEN ??= new Uint8Array(W * H); LINE ??= new Int16Array(W * H); SEEN.fill(0); let end = 0, best = -1e9, bx = f.x, by = f.y, bf = f.face
  const push = (x, y, k) => { SEEN[y * W + x] = k + 1; LINE[end++] = y * W + x }; push(f.x, f.y, 0)
  if (f.kind === 'ferry') { for (const way of [1, -1]) for (let k = 1; k <= go; k++) { const x = f.x + D[f.face][0] * k * way, y = f.y + D[f.face][1] * k * way; if (!free(g, x, y, z, me)) break; push(x, y, k) } }
  else for (let q = 0; q < end; q++) { const c = LINE[q], k = SEEN[c]; if (k > go) break; const x = c % W, y = (c - x) / W; for (const [dx, dy] of D) { const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a + z > W || b + z > H || SEEN[b * W + a] || !free(g, a, b, z, me)) continue; push(a, b, k) } }
  const loose = f.kind === 'ferry' && !f.held && Math.abs(D[f.face][0] ? f.y - to.y : f.x - to.x) > ((f.face - to.face) % 2 ? K.reach + 2 : K.along) ? 1 : 0 // its chain cannot bring it to where it hits her: it lays it anew, toward her
  for (let q = 0; q < end; q++) {
    const c = LINE[q], k = SEEN[c] - 1, x = c % W, y = (c - x) / W; let bad = 0; for (let a = 0; a < z; a++) for (let b = 0; b < z; b++) bad += danger[(y + b) * W + x + a]
    const mx = x + (z - 1) / 2, my = y + (z - 1) / 2, t = (mx - to.x) * hx + (my - to.y) * hy, o = -(mx - to.x) * hy + (my - to.y) * hx, far = Math.abs(mx - to.x) + Math.abs(my - to.y)
    let base = -bad * 40 - k * 0.1
    if (f.kind === 'toll') base -= far; else if (f.kind === 'chaser') base -= (Math.abs(t + 4) + Math.abs(o)) * 1.5; else if ((K.as ?? f.kind) === 'freighter') base -= Math.abs(Math.abs(o) - 2.5) * 2 + Math.abs(t); else if (f.kind === 'depot') base += Math.min(9, far) * 0.5
    if (base + 31 <= best) continue
    for (let d = 0; d < 4; d++) {
      if (f.kind === 'ferry' && (d - f.face + 4) % 2 !== loose) continue // it runs on its chain, forward or back
      const [dx, dy] = D[d]; let v = base - d * 0.001, hit = 0, fx = 0, fy = 0
      const row = dx ? y <= y1 && y + z - 1 >= y0 : x <= x1 && x + z - 1 >= x0, gap = d === 0 ? x0 - (x + z - 1) : d === 1 ? y0 - (y + z - 1) : d === 2 ? x - x1 : y - y1
      if (row && gap >= 1 && gap <= K.reach) for (let r = 0; r < z; r++) { const px = x + (dx > 0 ? z - 1 : 0) + (dx ? 0 : r), py = y + (dy > 0 ? z - 1 : 0) + (dy ? 0 : r)
        for (let i = 1; i <= gap; i++) { const e = (py + dy * i) * W + px + dx * i; if (i === gap) { if (to.lies[e]) { hit++; fx = px + dx * i; fy = py + dy * i } break } const w = g[e]; if (w === 2 || (w >= 10 && w !== me && !(w >= 40 && w < 70))) break } }
      const rel = (d - to.face + 4) % 4, side = rel & 1
      if (f.kind === 'toll') { if (hit && side) v += 20 + (s.bays[(rel === 1 ? 0 : 3) + bayAt((fx - to.x) * hx + (fy - to.y) * hy)] ? 10 : 0); else if (hit) v += 12 }
      else if (f.kind === 'chaser') { if (hit) v += rel === 0 ? 30 : 8 }
      else if ((K.as ?? f.kind) === 'freighter') { if (hit && side) v += 20 - (K.tough ? 0 : o < 0 ? port : starboard) * 3 + hit * 4 }
      else if (f.kind === 'ferry') { if (hit) v += 30 - gap; else { const on = (to.x - mx) * dx + (to.y - my) * dy, off = Math.abs((to.x - mx) * dy) + Math.abs((to.y - my) * dx); v -= off + (on < 0 ? 12 : 0) + Math.abs(on) * 0.3 } }
      else if (hit) v += 20 - (side ? 0 : 6)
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
    s.late = s.late.filter((r) => r !== q); const f = foe(s, q.kind, x, y, p.face); f.count = 0; s.foes.push(f); say({ t: 'new', piece: bodyOf(f), due: 1 }); trips(s, f)
  }
}
/** One Freighter is left, or a Laden one that is empty, nobody is due, and no hit of it can sink her: it turns away and the fight is won. (A fresh player, 2026-12-23, of the last three turns of two fights: "one lone Freighter, no danger, and I still had to wait for steam and load again". The rule is Full Side's.) many: a fight that began with one is fought to its end. */
const decided = (s) => { const [f] = s.foes; return s.many && s.foes.length === 1 && !s.late.length && (FOES[f.kind].as ?? f.kind) === 'freighter' && sizeOf(f) === 4 && s.lights > FOES[f.kind].hits }
export function breakOff(s) {
  if (s.leave || decided(s)) { for (const f of s.foes.slice()) gone(s, f, 'left'); s.chains = [] } // what they had laid goes with them (22 December: on a turn that was won the ice still lay there in red)
  const large = s.foes.filter((f) => FOES[f.kind].size >= 4 && (FOES[f.kind].go || f.thrown < FOES[f.kind].throws)), big = large.length // a Depot Ship that has thrown its ice holds nobody here
  s.alone = s.late.length || !(big === 1 || large.every(spent)) ? 0 : big === s.big ? s.alone + 1 : 1
  s.big = big
  s.leave = !s.late.length && s.foes.length && (!big || s.alone > RULES.alone) ? 1 : 0 // nobody big is left: the small ones fire once more and break off (the lead, 2026-12-22: no long tail once a fight is decided)
}
