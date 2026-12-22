// SIX SIDES, on hexes. She has six sides, each a stack of at most three cards: what is laid there takes a hit now and fires from next turn, down a lane of its own.
// The lanes of two neighbours cross. She goes two ahead every turn, and the wheel answers at the end of the next one.
// Headings and sides are counted to port, a sixth each: 0 ahead, 1 port bow, 2 port stern, 3 astern, 4 starboard stern, 5 starboard bow. A cell is [q, r], as in ../board/cells.js.
// The turn: they fire, then she fires, then she goes two ahead and swings, torpedoes run, everybody else moves, newcomers come, the hand is filled.
export const GRID = 'hex'
export const OPEN = [9.6, 6.7] // no edge: the board goes with her and shows so much of it ahead and abeam, in cells
export const SIDES = ['bow', 'port bow', 'port stern', 'stern', 'starboard stern', 'starboard bow']
const AHEAD = 2, ORDERS = 2, DEEP = 3, FULL = 6, REACH = 6, HAND = 4, TURNS = 10, TORPEDO = 4, RUNS = 4, HULL = { hard: 12, regular: 16 }, HULKS = 12

const D = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]], W = 14, N = 2 * W + 1
const mod = (n) => ((n % 6) + 6) % 6, at = (q, r) => (r + W) * N + q + W, far = (q, r) => (Math.abs(q) + Math.abs(r) + Math.abs(q + r)) / 2, inside = (q, r) => q >= -W && q <= W && r >= -W && r <= W
const key = (q, r) => q * 1000 + r

// Her cells, her lanes and her guns, for each heading, measured from her middle.
const HER = D.map((_, h) => {
  const row = [[0, 0], [1, 0], [2, 0], [3, 0], [-1, 0], [-2, 0], [-3, 0]]; for (let i = 0; i < 6; i++) row.push([i - 2, -1], [i - 3, 1])
  const spin = (c) => { for (let i = 0; i < h; i++) c = [c[0] + c[1], -c[0]]; return [c[0] + 0, c[1] + 0] }, cells = row.map(spin), body = new Uint8Array(N * N), lane = new Uint8Array(N * N)
  for (const [q, r] of cells) body[at(q, r)] = 1
  const lines = D.map((_, i) => { const [a, b] = D[mod(h + i)]; return cells.filter(([q, r]) => !body[at(q + a, r + b)]).map((from) => ({ from, cells: Array.from({ length: REACH }, (_, k) => [from[0] + a * (k + 1), from[1] + b * (k + 1)]) })) })
  lines.forEach((all, i) => { for (const l of all) for (const [q, r] of l.cells) lane[at(q, r)] |= 1 << i })
  // Eighteen of her nineteen cells are the places of the cards, three for a side, the bridge is the one in the middle.
  const slots = [[[3, 0], [2, 0], [1, 0]], [[3, -1], [2, -1], [1, -1]], [[-2, -1], [-1, -1], [0, -1]], [[-3, 0], [-2, 0], [-1, 0]], [[-3, 1], [-2, 1], [-1, 1]], [[2, 1], [1, 1], [0, 1]]].map((s) => s.map(spin))
  return { cells, body, lane, lines, slots }
})
const covers = (q0, r0, h, q, r) => { q -= q0; r -= r0; return inside(q, r) && HER[h].body[at(q, r)] === 1 }
const body = (s, q, r) => covers(s.q, s.r, s.h, q, r)
/** The sides a cell lies before, as bits. */
const lanes = (s, q, r) => { q -= s.q; r -= s.r; return inside(q, r) ? HER[s.h].lane[at(q, r)] : 0 }

// size: what one turn must bring to wreck it. hit: what its shot takes. go: cells a turn. beat: it fires every so many turns.
// want: the sides of hers it likes, and near: how far off; or heavy: it goes straight on and turns one notch a turn.
export const KINDS = {
  tollBoat: { size: 1, hit: 1, go: 3, want: [1, 2, 4, 5], near: 2, beat: 1 },
  lineBoat: { size: 2, hit: 2, go: 3, want: [3], near: 1, beat: 1 },
  dredger: { size: 5, hit: 4, go: 3, heavy: true, beat: 2 },
  icebreaker: { size: 3, hit: 3, go: 3, heavy: true, beat: 2, gate: true }, // the side it points at cannot hurt it
  torpedoBoat: { size: 2, hit: 0, go: 2, want: [1, 2, 4, 5], near: 4, beat: 2, torpedo: true },
  minelayer: { size: 2, hit: 0, go: 4, want: [0], near: 5, beat: 1, mines: true },
  hulk: { size: 3, hit: 0, still: true },
  mine: { size: 1, hit: 0, still: true, low: true, crash: 2 },
}
export const LINEUPS = [
  { id: 'first', name: 'Four small ones', soft: true, foes: [['tollBoat', 0], ['lineBoat', 0], ['tollBoat', 2], ['dredger', 2]] },
  { id: 'rush', name: 'Morning Tolls', foes: [['tollBoat', 0], ['tollBoat', 0], ['torpedoBoat', 0], ['tollBoat', 1], ['icebreaker', 1], ['tollBoat', 2], ['torpedoBoat', 3], ['tollBoat', 3]] },
  { id: 'wide', name: 'The Dredger', foes: [['dredger', 0], ['tollBoat', 0], ['icebreaker', 1], ['tollBoat', 2], ['torpedoBoat', 2], ['tollBoat', 2]] },
  { id: 'close', name: 'Lines Astern', foes: [['lineBoat', 0], ['minelayer', 0], ['icebreaker', 1], ['lineBoat', 2], ['torpedoBoat', 3], ['lineBoat', 3]] },
]
export const DECKS = { plain: Array(12).fill('charge') }
export const NAMES = { charge: 'Charge', wheel: 'The wheel', guard: 'Tug', fighter: 'Fighters', hull: 'Her hull' }

// ------------------------------------------------ the state
const card = (c) => ({ id: c.id, fresh: c.fresh })
const copy = (s) => ({ ...s, side: s.side.map((c) => c.map(card)), foes: s.foes.map((f) => ({ ...f })), torps: s.torps.map((x) => ({ ...x })), hand: [...s.hand], draw: [...s.draw], spent: [...s.spent] })
function dice(s) { s.dice = (s.dice + 0x6d2b79f5) >>> 0; let t = Math.imul(s.dice ^ (s.dice >>> 15), 1 | s.dice); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const live = (s) => s.foes.filter((f) => !KINDS[f.kind].still)
const ready = (s, i) => { let n = 0; for (const c of s.side[i]) if (!c.fresh) n++; return n }

export function start(seed, lineup = 'first', difficulty = 'hard', deck = 'plain') {
  const L = LINEUPS.find((l) => l.id === lineup), charges = (n) => Array.from({ length: n }, () => ({ id: 'charge', fresh: false }))
  const s = { lineup, turn: 1, delay: 2, q: 0, r: 0, h: 0, helm: 0, wheel: 0, left: ORDERS, hull: HULL[difficulty] ?? 12, whole: HULL[difficulty] ?? 12, side: [0, 1, 1, 0, 1, 1].map(charges), fires: 0, guard: 1, fighter: L.foes.some(([k]) => k === 'torpedoBoat') ? 1 : 0, foes: [], torps: [], due: [], next: 1, hand: [], draw: [...DECKS[deck]].sort(), spent: [], dice: (seed * 7919 + lineup.length * 31) >>> 0 }
  for (let i = 0; i < HULKS; i++) { let q, r; do { q = Math.floor(dice(s) * 31) - 15; r = Math.floor(dice(s) * 31) - 15 } while (far(q, r) < 6 || s.foes.some((f) => f.q === q && f.r === r)); s.foes.push({ id: `i${s.next++}`, kind: 'hulk', q, r, h: 0, wait: 99, aim: false }) }
  s.due = L.foes.map(([kind, turn]) => ({ kind, turn, way: Math.floor(dice(s) * 6), off: Math.floor(dice(s) * 7) - 3, far: 7 + Math.floor(dice(s) * 2) }))
  arrive(s, 0, []); plan(s); fill(s)
  return s
}
/** Newcomers. Where they will come from was settled at the start. */
function arrive(s, turn, out) {
  s.due = s.due.filter((d) => {
    if (d.turn > turn) return true
    const [a, b] = D[d.way], [c, e] = D[mod(d.way + (d.off < 0 ? -2 : 2))], n = Math.abs(d.off)
    let q = s.q + a * d.far + c * n, r = s.r + b * d.far + e * n
    while (s.foes.some((f) => f.q === q && f.r === r) || body(s, q, r)) { q += a; r += b }
    const f = { id: `f${s.next++}`, kind: d.kind, q, r, h: mod(d.way + 3), wait: 1, aim: false }
    s.foes.push(f); out.push({ t: 'new', piece: piece(f) })
    return false
  })
}
/** The first thing a shot meets: her, somebody else, or nothing. */
function along(s, f, h = f.h) {
  const [a, b] = D[h]
  for (let k = 1; k <= REACH; k++) { const q = f.q + a * k, r = f.r + b * k; if (body(s, q, r)) return { her: true, side: mod(h + 3 - s.h), k, cell: [q, r] }; for (const o of s.foes) if (o.q === q && o.r === r && !KINDS[o.kind].low) return { foe: o, k, cell: [q, r] } }
  return null
}
function plan(s) { for (const f of s.foes) f.aim = f.wait <= 0 && KINDS[f.kind].hit > 0 && !!along(s, f)?.her }
function fill(s) { while (s.hand.length < HAND) { if (!s.draw.length) { if (!s.spent.length) break; s.draw = s.spent.sort(); s.spent = [] } s.hand.push(s.draw.splice(Math.floor(dice(s) * s.draw.length), 1)[0]) } s.hand.sort() }

// ------------------------------------------------ what a turn does
/** A hit on one side of her: cards first, the newest first, then her hull. Bow and stern take double. */
function hurt(s, i, n, by, cell, out, who) {
  if (i % 3 === 0) n *= 2
  const e = { t: 'hit', by, to: 'me', side: SIDES[i], full: n, dmg: 0, stopped: 0, cell, who }; out.push(e)
  if (s.guard === i) { s.guard = -1; e.stopped = n; e.guard = true; out.push({ t: 'gone', id: 'guard', why: 'destroyed', at: cell }); return }
  while (n > 0 && s.side[i].length) { s.spent.push(s.side[i].pop().id); n--; e.stopped++ }
  s.hull -= n; e.dmg = n
}
const wreck = (s, f, why, out) => { s.foes.splice(s.foes.indexOf(f), 1); out.push({ t: 'gone', id: f.id, at: [f.q, f.r], why }) }
/** What some of her sides bring to one foe. */
export function force(s, f, mask = 63) {
  const m = lanes(s, f.q, f.r) & mask; let n = 0
  for (let i = 0; i < 6; i++) if (m >> i & 1 && !(KINDS[f.kind].gate && mod(s.h + i + 3) === f.h)) { const k = ready(s, i); n += k === DEEP ? FULL : k }
  return n
}
function theirs(s, out) {
  for (const f of s.foes.slice()) {
    if (!f.aim || !s.foes.includes(f)) continue
    const x = along(s, f), K = KINDS[f.kind], [a, b] = D[f.h]; f.wait = K.beat
    out.push({ t: 'shot', id: f.id, cells: Array.from({ length: x ? x.k : REACH }, (_, i) => [f.q + a * (i + 1), f.r + b * (i + 1)]), at: x?.cell ?? null })
    if (x?.her) hurt(s, x.side, K.hit, f.id, x.cell, out)
    else if (x) { const big = KINDS[x.foe.kind].size; out.push({ t: 'hit', by: f.id, to: x.foe.id, dmg: K.hit >= big ? big : 0, stopped: K.hit >= big ? 0 : K.hit, cell: x.cell }); if (K.hit >= big) wreck(s, x.foe, 'destroyed', out) }
  }
}
function hers(s, out) {
  if (!s.fires) return
  const met = s.foes.filter((f) => !KINDS[f.kind].low && lanes(s, f.q, f.r) & s.fires).map((f) => ({ f, n: force(s, f, s.fires), got: 0 }))
  for (let i = 0; i < 6; i++) {
    const k = ready(s, i); if (!(s.fires >> i & 1) || !k) continue
    const face = mod(6 - s.h - i), add = k === DEEP ? FULL : k; let hits = 0
    HER[s.h].lines[i].forEach((l, gun) => {
      out.push({ t: 'gun', id: 'me', side: SIDES[i], gun, from: [l.from[0] + s.q, l.from[1] + s.r], cells: l.cells.map(([q, r]) => [q + s.q, r + s.r]), face })
      for (const m of met) {
        if (!l.cells.some(([q, r]) => q + s.q === m.f.q && r + s.r === m.f.r)) continue
        const size = KINDS[m.f.kind].size, no = KINDS[m.f.kind].gate && mod(s.h + i + 3) === m.f.h, had = m.got; m.got += no ? 0 : add; hits++
        // Less than its size in one turn, and nothing happened. The last side that brings enough is the one that wrecks it.
        out.push({ t: 'hit', by: 'charge', to: m.f.id, side: SIDES[i], dmg: had < size && m.got >= size ? size : 0, stopped: m.got >= size ? 0 : no ? add : m.got, of: size, gate: no, cell: [m.f.q, m.f.r] })
        if (had < size && m.got >= size) wreck(s, m.f, 'destroyed', out)
      }
    })
    out.push({ t: 'side', id: 'me', side: SIDES[i], by: 'charge', hits })
    s.side[i] = s.side[i].filter((c) => { if (!c.fresh) s.spent.push(c.id); return c.fresh })
  }
}
/** Her hull comes to a new place. What lies there is a wreck and costs her its size. She does not slow down. */
function goes(s, q, r, h, out) {
  const side = (x) => { const m = lanes(s, x.q, x.r); for (const k of [0, 1, 5, 2, 4, 3]) if (m >> k & 1) return k; return 0 }
  const run = s.foes.filter((f) => !body(s, f.q, f.r) && covers(q, r, h, f.q, f.r)).map((f) => [f, side(f)]), met = s.torps.filter((x) => covers(q, r, h, x.q, x.r)).map((x) => [x, side(x)])
  const by = mod(h - s.h); s.q = q; s.r = r; s.h = h
  out.push(by ? { t: 'turn', id: 'me', at: [q, r], face: mod(6 - h), by: by === 1 ? -1 : 1, pivot: 0 } : { t: 'go', id: 'me', at: [q, r] })
  for (const [f, i] of run) { hurt(s, i, KINDS[f.kind].crash ?? KINDS[f.kind].size, f.id, [f.q, f.r], out, f.kind); out.push({ t: 'hit', by: 'hull', to: f.id, dmg: KINDS[f.kind].size, stopped: 0, cell: [f.q, f.r] }); wreck(s, f, 'crushed', out) }
  for (const [x, i] of met) { hurt(s, i, TORPEDO, x.id, [x.q, x.r], out, 'torpedo'); s.torps.splice(s.torps.indexOf(x), 1); out.push({ t: 'gone', id: x.id, at: [x.q, x.r], why: 'spent' }) }
}
function torpedoes(s, out) {
  for (const x of s.torps.slice()) {
    const [a, b] = D[x.h]; let gone = null
    for (let i = 0; i < RUNS && !gone; i++) {
      x.q += a; x.r += b; out.push({ t: 'go', id: x.id, at: [x.q, x.r] })
      if (body(s, x.q, x.r)) { gone = 'spent'; if (s.fighter) { s.fighter = 0; gone = 'destroyed'; out.push({ t: 'use', id: 'fighter' }, { t: 'hit', by: 'fighter', to: x.id, dmg: 1, stopped: 0, cell: [x.q, x.r] }) } else hurt(s, mod(x.h + 3 - s.h), TORPEDO, x.id, [x.q, x.r], out) }
      else { const o = s.foes.find((f) => f.q === x.q && f.r === x.r && !KINDS[f.kind].low); if (o) { gone = 'spent'; const big = KINDS[o.kind].size, w = TORPEDO >= big; out.push({ t: 'hit', by: x.id, to: o.id, dmg: w ? big : 0, stopped: w ? 0 : TORPEDO, cell: [x.q, x.r] }); if (w) wreck(s, o, 'destroyed', out) } }
    }
    if (gone || far(x.q - s.q, x.r - s.r) > 12) { s.torps.splice(s.torps.indexOf(x), 1); out.push({ t: 'gone', id: x.id, at: [x.q, x.r], why: gone ?? 'left' }) }
  }
}
function others(s, out) {
  const full = new Set(s.foes.map((f) => key(f.q, f.r))), path = new Set(); for (const x of s.torps) full.add(key(x.q, x.r))
  for (const [q, r] of HER[s.h].cells) for (let i = 1; i <= AHEAD; i++) path.add(key(q + s.q + D[s.h][0] * i, r + s.r + D[s.h][1] * i)) // where she is going next: nobody stands there
  for (const f of s.foes.slice()) {
    const K = KINDS[f.kind]; if (K.still || !s.foes.includes(f)) continue
    const from = [f.q, f.r], h = f.h; let sends; full.delete(key(f.q, f.r)); f.wait--
    if (K.heavy) heavy(s, f, full, path, out); else sends = quick(s, f, full, path, out)
    full.add(key(f.q, f.r))
    if (f.h !== h) out.push({ t: 'turn', id: f.id, at: [f.q, f.r], face: mod(6 - f.h), by: ((mod(h - f.h) + 2) % 6) - 2 })
    if (sends !== undefined) { const x = { id: `t${s.next++}`, q: f.q + D[f.h][0], r: f.r + D[f.h][1], h: f.h }; s.torps.push(x); full.add(key(x.q, x.r)); f.wait = K.beat; out.push({ t: 'new', by: f.id, piece: torp(x) }) }
    if (K.mines && key(...from) !== key(f.q, f.r) && !s.foes.some((o) => o.q === from[0] && o.r === from[1]) && !body(s, ...from)) { const m = { id: `m${s.next++}`, kind: 'mine', q: from[0], r: from[1], h: 0, wait: 99, aim: false }; s.foes.push(m); full.add(key(...from)); out.push({ t: 'new', by: f.id, piece: piece(m) }) }
  }
}
/** A big one goes straight on, through hulks too, and then turns one notch towards where she is going. */
function heavy(s, f, full, path, out) {
  const [a, b] = D[f.h]
  for (let i = 0; i < KINDS[f.kind].go; i++) {
    const q = f.q + a, r = f.r + b, o = s.foes.find((o) => o.q === q && o.r === r && KINDS[o.kind].still); let gone = null
    if (o) { s.foes.splice(s.foes.indexOf(o), 1); full.delete(key(q, r)); gone = o }
    const stop = full.has(key(q, r)) || body(s, q, r) || path.has(key(q, r))
    if (!stop) { f.q = q; f.r = r; out.push({ t: 'go', id: f.id, at: [q, r] }) }
    if (gone) out.push({ t: 'gone', id: gone.id, at: [q, r], why: 'crushed' })
    if (stop) break
  }
  let least = 99, h = f.h
  for (const n of [0, 1, -1]) { const x = mod(f.h + n), d = (along(s, f, x)?.her ? 0 : 10) + far(f.q + D[x][0] * 4 - s.q, f.r + D[x][1] * 4 - s.r); if (d < least) { least = d; h = x } }
  f.h = h
}
/** After how many turns a torpedo from here meets her if she goes straight on; 0 if it does not. */
function meets(s, q, r, h) {
  if (body(s, q, r)) return 0
  const [a, b] = D[h], [u, v] = D[s.h]; let x = s.q, y = s.r
  for (let n = 1; n <= 2; n++) { x += u * AHEAD; y += v * AHEAD; if (covers(x, y, s.h, q, r)) return n; for (let i = 0; i < RUNS; i++) { q += a; r += b; if (covers(x, y, s.h, q, r)) return n } }
  return 0
}
/** A small one goes any way it likes, and then looks at her. Returns the way it sends a torpedo, if it does. */
function quick(s, f, full, path, out) {
  const K = KINDS[f.kind], first = { q: f.q, r: f.r, from: null }, seen = new Set([key(f.q, f.r)]); let best = null, most = -1e9, edge = [first]
  for (let n = 0; n <= K.go; n++) {
    const nx = []
    for (const c of edge) {
      const { q, r } = c
      if (!path.has(key(q, r))) {
        const m = lanes(s, q, r); let v = -1e8, h = -1, sends
        if (K.torpedo && f.wait <= 0) for (let d = 0; d < 6; d++) { const x = q + D[d][0], y = r + D[d][1]; if (full.has(key(x, y))) continue; const w = meets(s, x, y, d); if (w) { const u = 100 + w * 5 - n * 0.1 - Math.abs(far(q - s.q, r - s.r) - 7); if (u > v) { v = u; h = d; sends = d } } }
        if (sends === undefined) for (const w of K.want) if (m >> w & 1) {
          const d = mod(s.h + w + 3); let k = 0
          for (let i = 1; i <= REACH; i++) { const a = q + D[d][0] * i, b = r + D[d][1] * i; if (body(s, a, b)) { k = i; break } if (full.has(key(a, b))) break }
          if (k) { const u = (K.torpedo ? 20 : 100) - Math.abs(k - K.near) * 3 - n * 0.1 - w * 0.01; if (u > v) { v = u; h = d } }
        }
        if (h < 0) { let d = 99; for (const w of K.want) { const [a, b] = D[mod(s.h + w)], k = (w % 3 ? 2 : 3) + K.near; d = Math.min(d, far(q - s.q - a * k, r - s.r - b * k)) } v = -d * 2 - n * 0.1 }
        if (v > most) { most = v; best = { c, h, sends } }
      }
      if (n < K.go) for (const [a, b] of D) { const x = q + a, y = r + b, z = key(x, y); if (seen.has(z) || full.has(z) || body(s, x, y)) continue; seen.add(z); nx.push({ q: x, r: y, from: c }) }
    }
    edge = nx
  }
  if (!best) return undefined
  const way = []; for (let c = best.c; c.from; c = c.from) way.unshift([c.q, c.r])
  for (const c of way) out.push({ t: 'go', id: f.id, at: c })
  f.q = best.c.q; f.r = best.c.r
  if (best.h >= 0) f.h = best.h; else { let d = 99; for (let h = 0; h < 6; h++) { const k = far(f.q + D[h][0] * 3 - s.q, f.r + D[h][1] * 3 - s.r); if (k < d) { d = k; f.h = h } } }
  return best.sends
}

function end(s, out) {
  theirs(s, out); hers(s, out); s.fires = 0
  for (let i = 0; i < AHEAD; i++) goes(s, s.q + D[s.h][0], s.r + D[s.h][1], s.h, out)
  const w = s.delay > 1 ? s.helm : s.wheel
  if (w) { out.push({ t: 'order', is: 'done', what: 'wheel', by: -w }); goes(s, s.q, s.r, mod(s.h + w), out) }
  s.helm = s.delay > 1 ? s.wheel : 0; s.wheel = 0
  torpedoes(s, out); others(s, out); arrive(s, s.turn, out); plan(s)
  for (const side of s.side) for (const c of side) c.fresh = false
  s.left = ORDERS; fill(s); s.turn++
}

// ------------------------------------------------ what the page and the players ask
export const over = (s) => (s.hull <= 0 ? 'lost' : !s.due.length && !live(s).length ? 'won' : s.turn > TURNS ? 'lost' : null)
/** How it was lost, for the words. */
export const why = (s) => (s.hull <= 0 ? 'dark' : 'late')
const uids = (hand) => { const n = {}; return hand.map((id) => ({ uid: `${id}#${(n[id] = (n[id] ?? 0) + 1)}`, id })) }

export function legal(s) {
  const out = [{ key: 'end', kind: 'end', text: 'End turn' }]
  if (s.left) for (const { uid } of uids(s.hand)) {
    for (let i = 0; i < 6; i++) if (s.side[i].length - (s.fires >> i & 1 ? ready(s, i) : 0) < DEEP) out.push({ key: `lay:${uid}:${i}`, kind: 'load', card: uid, text: `Load ${SIDES[i]}`, to: { side: SIDES[i] } })
    if (!s.wheel) for (const w of [-1, 1]) out.push({ key: `wheel:${uid}:${w}`, kind: 'helm', card: uid, text: `Wheel to ${w < 0 ? 'port' : 'starboard'}`, to: { wheel: w } })
  }
  for (let i = 0; i < 6; i++) if (ready(s, i)) out.push(s.fires >> i & 1 ? { key: `hold:${i}`, kind: 'hold', text: `Hold ${SIDES[i]}`, to: { side: SIDES[i] } } : { key: `fire:${i}`, kind: 'fire', text: `Fire ${SIDES[i]}`, to: { side: SIDES[i] } })
  if (s.guard >= 0) for (let i = 0; i < 6; i++) if (i !== s.guard) out.push({ key: `guard:${i}`, kind: 'guard', card: 'guard', text: `Tug to ${SIDES[i]}`, to: { side: SIDES[i] } })
  return out
}
export function step(state, k) {
  const s = copy(state), out = [], [what, a, b] = k.split(':')
  if (what === 'end') end(s, out)
  else if (what === 'lay') { const id = a.split('#')[0]; s.hand.splice(s.hand.indexOf(id), 1); s.left--; s.side[b].push({ id, fresh: true }); out.push({ t: 'use', id }, { t: 'order', is: 'given', what: 'load', side: SIDES[b] }) }
  else if (what === 'wheel') { const id = a.split('#')[0]; s.hand.splice(s.hand.indexOf(id), 1); s.spent.push(id); s.left--; s.wheel = -b; out.push({ t: 'use', id: 'wheel' }, { t: 'order', is: 'given', what: 'wheel', by: +b }) }
  else if (what === 'fire' || what === 'hold') { s.fires ^= 1 << a; if (what === 'fire') out.push({ t: 'order', is: 'given', what: 'fire', side: SIDES[a] }) }
  else if (what === 'guard') { s.guard = +a; out.push({ t: 'use', id: 'guard' }) }
  return { state: s, events: out }
}
export const guess = (s, seed) => ({ ...s, dice: (s.dice ^ Math.imul(seed + 1, 2654435761)) >>> 0 })
export const now = (s) => ({ ...s, delay: 1 })

const piece = (f) => { const { size, still } = KINDS[f.kind]; return { id: f.id, kind: f.kind, at: [f.q, f.r], face: mod(6 - f.h), facing: D[f.h], cells: [[f.q, f.r]], hull: size, hullMax: size, still } }
const torp = (x) => ({ id: x.id, kind: 'torpedo', at: [x.q, x.r], face: mod(6 - x.h), facing: D[x.h], cells: [[x.q, x.r]], hull: 1, hullMax: 1 })
export function see(s) {
  const own = (c) => [c[0] + s.q, c[1] + s.r], H = HER[s.h], wheel = (w) => `she swings to ${w > 0 ? 'port' : 'starboard'}`
  const sides = SIDES.map((side, i) => ({ side, cells: H.slots[i].map(own), on: s.side[i].map(card), fires: !!(s.fires >> i & 1), brings: ready(s, i) === DEEP ? FULL : ready(s, i), guard: s.guard === i }))
  return {
    turn: s.turn, clock: { left: TURNS + 1 - s.turn, of: TURNS }, crew: [s.left, ORDERS], hand: uids(s.hand), piles: { draw: s.draw.length, spent: s.spent.length },
    fleet: [...(s.guard >= 0 ? [{ uid: 'guard', id: 'tug', at: SIDES[s.guard] }] : []), ...(s.fighter ? [{ uid: 'fighter', id: 'fighters' }] : [])],
    me: { at: [s.q, s.r], face: mod(6 - s.h), facing: D[s.h], cells: H.cells.map(own), hull: Math.max(0, s.hull), hullMax: s.whole, sides,
      shields: Object.fromEntries(SIDES.map((n, i) => [n, s.side[i].length + (s.guard === i ? 3 : 0)])), ready: Object.fromEntries(SIDES.map((n, i) => [n, ready(s, i)])),
      orders: [...(s.helm ? [{ text: wheel(s.helm), in: 1 }] : []), ...(s.wheel ? [{ text: wheel(s.wheel), in: s.delay }] : [])] },
    foes: live(s).map(piece), small: [...s.foes.filter((f) => KINDS[f.kind].still).map(piece), ...s.torps.map(torp), ...(s.guard >= 0 ? [{ id: 'guard', kind: 'tugs', mine: true, rides: true, at: sides[s.guard].cells[s.guard % 3 ? 1 : 0], face: mod(6 - s.h - s.guard), facing: D[mod(s.h + s.guard)], cells: [sides[s.guard].cells[s.guard % 3 ? 1 : 0]], hull: 1, hullMax: 1 }] : [])],
  }
}
/** Which of her sides everybody stands before: { f3: ['port bow', 'port stern'] }. */
export const before = (s) => Object.fromEntries(live(s).map((f) => { const m = lanes(s, f.q, f.r); return [f.id, SIDES.filter((_, i) => m >> i & 1)] }))
/** The next turn, which is settled, and the three the wheel can still choose from: [{ wheel: null | -1 | 0 | 1, state, events }]. */
export function deals(s) {
  const first = step(s, 'end'), out = [{ wheel: null, ...first }]
  if (over(first.state) !== null) return out
  for (const w of [-1, 0, 1]) { const a = copy(s); a.wheel = -w; out.push({ wheel: w, ...step(step(a, 'end').state, 'end') }) }
  return out
}
