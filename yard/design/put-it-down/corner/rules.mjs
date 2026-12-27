// The turn of the stair: all the rules. No page, nothing imported. The state is plain JSON.
// The landing is seen from above, on six-sided tiles. The piano lies on three in a line: STRONG holds one end, QUICK the other.
// Moving one end one notch swings the piano a sixth of a turn about the other end: that end goes two tiles in a straight line, the middle one.

// ---------- the landing ----------
export const W = 11, H = 7, NOWHERE = W * H
export const cellAt = (c, r) => (c < 0 || r < 0 || c >= W || r >= H ? NOWHERE : c * H + r)
const EVEN = [[0, -1], [1, -1], [1, 0], [0, 1], [-1, 0], [-1, -1]], ODD = [[0, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]]
export const NB = []
for (let c = 0; c < W; c++) for (let r = 0; r < H; r++) NB.push((c & 1 ? ODD : EVEN).map(([x, y]) => cellAt(c + x, r + y)))
NB.push([0, 0, 0, 0, 0, 0].map(() => NOWHERE))
// '.' tile, '#' none, 'a' the stair they came by, 'z' the stair they must leave by.
export const LANDS = [
  ['...........', '...........', '...........', '.....#.....', '....###....', '#a#######z#', '#a#######z#'],
  ['###........', '...........', '...........', '...........', '...##......', '#a#######z#', '#a#######z#'],
  ['........###', '...........', '...........', '...........', '......##...', '#a#######z#', '#a#######z#'],
  ['...........', '...........', '...........', '.......#...', '....####...', '#a#######z#', '#a#######z#'],
  ['.....#.....', '...........', '...........', '...........', '....###....', '#a#######z#', '#a#######z#'],
].map((rows) => { const floor = new Uint8Array(NOWHERE + 1); rows.forEach((line, r) => [...line].forEach((ch, c) => { if (ch !== '#') floor[cellAt(c, r)] = 1 })); return { rows, floor } })
const IN = cellAt(1, 4), OUT2 = cellAt(9, 6), LANE = new Set([cellAt(1, 5), cellAt(1, 6), cellAt(9, 5), cellAt(9, 6)])
export const tiles = (s, d) => { const m = NB[s][d]; return [s, m, NB[m][d]] }

// Where one move of the piano takes it and what it sweeps. `end` 's' or 'q' with way 1 (clockwise) or -1, or 'w' with a direction.
function go(s, d, end, way) {
  if (end === 'w') { const a = tiles(s, d), b = a.map((c) => NB[c][way]); return { s: b[0], d, t: way, first: NOWHERE, then: b.filter((c) => !a.includes(c)), all: b } }
  const [, , q] = tiles(s, d), pivot = end === 'q' ? s : q, from = end === 'q' ? d : (d + 3) % 6, to = (from + way + 6) % 6
  const m = NB[pivot][to], e = NB[m][to]
  return { s: end === 'q' ? s : e, d: end === 'q' ? to : (to + 3) % 6, t: (from + 2 * way + 6) % 6, first: NB[m][from], then: [e, m], all: [pivot, m, e] }
}
const MOVES = [['q', 1], ['q', -1], ['s', 1], ['s', -1], ['w', 0], ['w', 1], ['w', 2], ['w', 3], ['w', 4], ['w', 5]]
const fits = (floor, g) => floor[g.all[0]] && floor[g.all[1]] && floor[g.all[2]] && (g.first === NOWHERE ? true : floor[g.first])
// How far every place of the piano is from some places, on an empty landing: a step of both costs `walk`, a swing 1.
const maps = new Map()
function far(land, goals, walk) {
  const key = land + ':' + goals.join() + ':' + walk; let map = maps.get(key); if (map) return map
  const floor = LANDS[land].floor, ring = [goals.slice()]; map = new Int16Array((NOWHERE + 1) * 6).fill(99)
  for (const g of goals) map[g] = 0
  for (let n = 0; n < ring.length; n++) for (const at of ring[n] ?? []) if (map[at] === n) for (const [end, way] of MOVES) {
    const g = go((at / 6) | 0, at % 6, end, way), cost = n + (end === 'w' ? walk : 1), to = g.s * 6 + g.d
    const free = end !== 'w' && g.first === NOWHERE ? false : fits(floor, g)
    if (free && map[to] > cost) { map[to] = cost; (ring[cost] ??= []).push(to) }
  }
  if (maps.size > 4000) maps.clear(); maps.set(key, map); return map
}
const both = (s, d) => [s * 6 + d, tiles(s, d)[2] * 6 + (d + 3) % 6]
export const wayOut = (st) => far(st.land, both(OUT2, 0), 2)[st.s * 6 + st.d]
export const toRug = (st) => (st.rug ? far(st.land, both(st.rug.s, st.rug.d), 1)[st.s * 6 + st.d] : 99)

// ---------- the cards ----------
// who pays: 'q', 's', or 'b' for one from each. aim: what it is dropped on. word: it is talk.
export const CARDS = {
  wide: { name: 'WIDE SWING', who: 'q', cost: 1, aim: 'swing', text: 'QUICK swings two notches.' },
  heave: { name: 'HEAVE', who: 's', cost: 1, aim: 'swing', text: 'STRONG swings a notch and hits 3 harder.' },
  stride: { name: 'STRIDE', who: 'q', cost: 1, aim: 'step', text: 'Both walk one step.' },
  elbow: { name: 'ELBOW', who: 's', cost: 1, aim: 'near', text: 'Somebody beside the piano loses 2 and is thrown back 3.' },
  word: { name: 'A QUIET WORD', who: 'q', cost: 1, aim: 'hear', word: 1, text: 'Somebody within 2 of QUICK loses 3.' },
  feet: { name: 'FEET APART', who: 's', cost: 1, aim: '', text: 'Save 4 breath. Nobody can pull the piano this turn.' },
  // swing
  whirl: { name: 'WHIRL', who: 'q', cost: 2, aim: 'swing', text: 'QUICK swings three notches and hits 1 harder.' },
  momentum: { name: 'MOMENTUM', who: 's', cost: 1, aim: '', stays: 1, text: 'Stays. Each notch hits 1 harder than the last, until you turn back.' },
  carousel: { name: 'BOTH ROUND', who: 's', cost: 1, aim: 'turn', text: 'QUICK swings a notch, then STRONG, the same way.' },
  catchit: { name: 'SECOND WIND', who: 'q', cost: 0, aim: '', text: 'For each one the piano hit this turn: 1 more for STRONG, 2 breath saved.' },
  // talk
  crowd: { name: 'TELL THEM ALL', who: 'q', cost: 1, aim: '', word: 1, text: 'Everybody within 2 of QUICK loses 2.' },
  help: { name: 'GIVE US A HAND', who: 'q', cost: 1, aim: 'weak', word: 1, text: 'Somebody within 2 with 3 or less left helps: 1 more for STRONG, every turn.' },
  patter: { name: 'PATTER', who: 'q', cost: 1, aim: '', stays: 1, text: 'Stays. Every word said makes the next take 1 more.' },
  wait: { name: 'ONE MOMENT', who: 's', cost: 1, aim: 'any', word: 1, text: 'Somebody does nothing this turn and loses 1.' },
  // chairs
  chair: { name: 'PUT A CHAIR', who: 'q', cost: 1, aim: 'tile', text: 'Put a chair on a tile within 2 of the piano. Save 3 breath.' },
  kick: { name: 'KICK', who: 's', cost: 1, aim: 'kick', text: 'A chair beside the piano flies off: the first person it meets loses 5.' },
  bowl: { name: 'BOWLING', who: 's', cost: 1, aim: '', stays: 1, text: 'Stays. A chair the piano hits flies on: the first person it meets loses 4.' },
  wall: { name: 'BARRICADE', who: 's', cost: 1, aim: '', stays: 1, text: 'Stays. Each turn, every chair on the landing saves 1 breath.' },
  // between two
  sorry: { name: 'SO SORRY', who: 'q', cost: 0, aim: '', word: 1, text: 'Everybody the piano hit this turn loses 2 and does nothing.' },
  sit: { name: 'DO SIT DOWN', who: 'q', cost: 1, aim: 'any', word: 1, text: 'Put a chair by somebody: they lose 2 and do nothing this turn.' },
}
export const DECKS = {
  plain: ['wide', 'wide', 'heave', 'heave', 'stride', 'stride', 'elbow', 'word', 'word', 'feet'],
  swing: ['wide', 'wide', 'heave', 'momentum', 'momentum', 'carousel', 'carousel', 'whirl', 'catchit', 'feet', 'sorry'],
  talk: ['word', 'word', 'crowd', 'crowd', 'help', 'help', 'patter', 'wait', 'stride', 'wide', 'sorry'],
  chairs: ['chair', 'chair', 'kick', 'kick', 'bowl', 'wall', 'sit', 'stride', 'heave', 'wide', 'elbow'],
}

// ---------- the people ----------
// Each wants it put down for a reason of his own, and the reason is his rule.
export const KINDS = {
  rug: { name: 'WANTS IT HERE', hp: 9, feet: 3, text: 'Pulls the piano one move nearer the rug. If it stands on the rug, it stays there.' },
  quiet: { name: 'WANTS QUIET', hp: 7, feet: 3, n: 5, text: 'Goes up to one of the two and argues: breath lost.' },
  leg: { name: 'WANTS A RIDE', hp: 6, feet: 3, n: 3, text: 'Takes hold of an end: a notch of that end costs 1 more, and 3 breath go each turn. Every notch shakes them.' },
  seat: { name: 'WANTS A SEAT', hp: 7, feet: 1, text: 'Puts a chair in the way out. QUICK is stopped by a chair that has nowhere to go; STRONG breaks it.' },
  big: { name: 'OWNS THE FLOOR', hp: 16, feet: 4, n: 5, text: 'Is not knocked aside: the piano stops at him. Stands in the way out, rolls out the rug beside you, pulls twice.' },
}
export const FIGHTS = {
  first: { people: ['rug', 'quiet'], chairs: 1 },
  hard: { people: ['rug', 'quiet', 'leg', 'seat'], chairs: 1 },
  boss: { people: ['big', 'quiet'], chairs: 2 },
}

// ---------- the state ----------
const roll = (st, n) => { st.rng = (st.rng + 0x6d2b79f5) | 0; let t = Math.imul(st.rng ^ (st.rng >>> 15), 1 | st.rng); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (((t ^ (t >>> 14)) >>> 0) / 4294967296 * n) | 0 }
const shuffle = (st, a) => { for (let i = a.length - 1; i > 0; i--) { const j = roll(st, i + 1); [a[i], a[j]] = [a[j], a[i]] } return a }
const copy = (st) => ({ ...st, eff: { ...st.eff }, people: st.people.map((p) => ({ ...p, plan: { ...p.plan } })), chairs: st.chairs.map((c) => ({ ...c })), rug: st.rug && { ...st.rug }, stays: { ...st.stays }, hit: st.hit.slice(), hand: st.hand.slice(), draw: st.draw.slice(), gone: st.gone.slice(), kept: st.kept.slice() })
const personAt = (st, cell) => { for (const p of st.people) if (p.cell === cell && !p.hold) return p; return null }
const chairAt = (st, cell) => { for (const c of st.chairs) if (c.cell === cell) return c; return null }
const open = (st, cell) => LANDS[st.land].floor[cell] === 1 && !personAt(st, cell) && !chairAt(st, cell)
// Steps from some tiles to every other, over open tiles only (the piano, chairs and people are in the way).
function steps(st, from, most, mind = true) {
  const on = tiles(st.s, st.d), dist = new Int8Array(NOWHERE + 1).fill(-1); let ring = from.slice(); for (const c of ring) dist[c] = 0
  for (let n = 1; n <= most && ring.length; n++) { const next = []; for (const c of ring) for (const x of NB[c]) if (dist[x] < 0 && (mind ? open(st, x) && !on.includes(x) : x !== NOWHERE)) { dist[x] = n; next.push(x) } ring = next }
  return dist
}
const apart = (st, a, b) => { const d = steps(st, [a], 12, false)[b]; return d < 0 ? 99 : d }
const reach = (st, from, n) => { const d = steps(st, from, n, false); return (c) => d[c] >= 0 }

export function start({ seed = 1, fight = 'first', deck = 'plain', health = 22, land } = {}) {
  const st = { seed, fight, deck, rng: seed * 7919 | 0, turn: 0, land: 0, hp: health, max: health, s: IN, d: 0, eff: { q: 0, s: 0 }, helpers: 0, people: [], chairs: [], rug: null, guard: 0, planted: false, stays: {}, words: 0, spin: 0, way: 0, hit: [], hand: [], draw: [], gone: [], kept: [], next: 1, over: null }
  st.land = land ?? roll(st, LANDS.length)
  st.draw = shuffle(st, (Array.isArray(deck) ? deck : DECKS[deck]).slice())
  const F = FIGHTS[fight], floor = LANDS[st.land].floor, spots = []
  const home = far(st.land, both(st.s, st.d), 1), out = far(st.land, both(OUT2, 0), 2)
  if (F.people.includes('rug')) {
    const rugs = []
    for (let i = 0; i < NOWHERE * 6; i++) { const t = tiles((i / 6) | 0, i % 6); if (home[i] >= 4 && home[i] <= 5 && out[i] >= 4 && out[i] < 90 && i % 6 < 3 && !t.some((c) => LANE.has(c))) rugs.push(i) }
    const g = rugs[roll(st, rugs.length)]; st.rug = { s: (g / 6) | 0, d: g % 6 }
  }
  const near = steps(st, tiles(st.s, st.d), 12, false)
  for (let c = 0; c < NOWHERE; c++) if (floor[c] && !LANE.has(c) && near[c] >= 3) spots.push(c)
  shuffle(st, spots)
  for (const kind of F.people) { const i = Math.max(0, spots.findIndex((c) => (kind === 'big' ? near[c] >= 6 : near[c] <= 6))), cell = spots.splice(i, 1)[0]; st.people.push({ id: st.next++, kind, cell, hp: KINDS[kind].hp, max: KINDS[kind].hp, hold: '', off: false, plan: {} }) }
  for (let i = 0; i < F.chairs; i++) st.chairs.push({ id: st.next++, cell: spots.pop() })
  deal(st); return st
}

function deal(st) {
  st.turn++; st.eff = { q: 2, s: 2 + st.helpers }; st.guard = 0; st.planted = false; st.hit = []
  st.gone.push(...st.hand); st.hand = []
  while (st.hand.length < 5) { if (!st.draw.length) { if (!st.gone.length) break; st.draw = shuffle(st, st.gone); st.gone = [] } st.hand.push(st.draw.pop()) }
  for (const p of st.people) { p.off = false; p.plan = plan(st, p) }
}
function plan(st, p) {
  const n = KINDS[p.kind].n
  if (p.kind === 'quiet') return { do: 'argue', at: roll(st, 2) ? 'q' : 's', n }
  if (p.kind === 'leg') return { do: 'hold' }
  if (p.kind === 'rug') return { do: 'pull', n: 1 }
  if (p.kind === 'seat') return { do: 'chair', cell: inTheWay(st) }
  if (st.turn % 3 === 1) return { do: 'rug', ...newRug(st) }
  return st.turn % 3 === 2 ? { do: 'pull', n: 2 } : { do: 'argue', at: roll(st, 2) ? 'q' : 's', n }
}
// The tile that the piano would sweep on its shortest way out.
function inTheWay(st) {
  const map = far(st.land, both(OUT2, 0), 2), floor = LANDS[st.land].floor; let s = st.s, d = st.d; const on = tiles(s, d), found = []
  for (let k = 0; k < 4 && found.length < 6; k++) {
    let best = null, low = map[s * 6 + d]
    for (const [end, way] of MOVES) { const g = go(s, d, end, way), v = map[g.s * 6 + g.d]; if (v < low && fits(floor, g)) { low = v; best = g } }
    if (!best) break
    if (k > 0) for (const c of [best.first, ...best.then]) if (open(st, c) && !on.includes(c) && !LANE.has(c)) found.push(c)
    s = best.s; d = best.d
  }
  return found.length ? found[roll(st, found.length)] : NOWHERE
}
function newRug(st) {
  const map = far(st.land, both(st.s, st.d), 1), list = []
  for (let i = 0; i < NOWHERE * 6; i++) if (map[i] === 3 && i % 6 < 3 && !tiles((i / 6) | 0, i % 6).some((c) => LANE.has(c))) list.push(i)
  const g = list.length ? list[roll(st, list.length)] : st.s * 6 + st.d; return { s: (g / 6) | 0, d: g % 6 }
}

// ---------- moving the piano ----------
function hurt(st, p, n, ev, by) {
  p.hp -= n; ev.push({ t: 'hurt', id: p.id, n, by })
  if (p.hp <= 0) { ev.push({ t: 'leaves', id: p.id, cell: p.cell, hold: p.hold }); st.people = st.people.filter((x) => x !== p) }
}
const land1 = (st, cell, all) => { // the nearest open tile the piano is not on
  const d = steps(st, [cell], 9, false); let best = NOWHERE, low = 99
  for (let c = 0; c < NOWHERE; c++) if (d[c] > 0 && d[c] < low && open(st, c) && !all.includes(c) && !LANE.has(c)) { low = d[c]; best = c }
  return best
}
// Push whatever stands on a tile one tile on. false: it stops the piano.
function shove(st, cell, t, all, how, ev) {
  const p = personAt(st, cell), c = p ? null : chairAt(st, cell); if (!p && !c) return true
  if (p?.kind === 'big') { if (!how.soft) ev.push({ t: 'stopped', cell, id: p.id }); return false }
  const to = NB[cell][t]
  if (c && how.fly && fly(st, c, t, all, 4, ev)) return true
  if (LANDS[st.land].floor[to] && !all.includes(to) && shove(st, to, t, all, { ...how, soft: true }, ev)) { (p ?? c).cell = to; ev.push({ t: 'pushed', id: (p ?? c).id, from: cell, to }); if (p && !how.soft) how.met.add(p.id); return true }
  if (how.soft) { return false }
  if (p) { how.met.add(p.id); how.flat.add(p.id); p.cell = land1(st, cell, all); ev.push({ t: 'ducks', id: p.id, from: cell, to: p.cell }); return true }
  if (LANE.has(cell) || how.end === 's') { st.chairs = st.chairs.filter((x) => x !== c); ev.push({ t: 'breaks', id: c.id, cell }); return true }
  ev.push({ t: 'stopped', cell, id: c.id }); return false
}
function fly(st, c, t, all, n, ev) {
  let at = c.cell; const from = at
  for (;;) { const to = NB[at][t]; if (!LANDS[st.land].floor[to] || all.includes(to) || chairAt(st, to)) break; const p = personAt(st, to); if (p) { c.cell = at; ev.push({ t: 'flies', id: c.id, from, to: at }); hurt(st, p, n, ev, 'chair'); break } at = to }
  if (c.cell === from && at !== from) { c.cell = at; ev.push({ t: 'flies', id: c.id, from, to: at }) }
  if (all.includes(c.cell)) { st.chairs = st.chairs.filter((x) => x !== c); ev.push({ t: 'breaks', id: c.id, cell: c.cell }); return true }
  return c.cell !== from
}
// One notch of an end, or one step of both. Returns false, and leaves the state half done, when something stops it: work on a copy.
function move(st, end, way, extra, ev) {
  const g = go(st.s, st.d, end, way), floor = LANDS[st.land].floor
  if (!fits(floor, g) || (end !== 'w' && g.first === NOWHERE)) return false
  const how = { end, met: new Set(), flat: new Set(), fly: st.stays.bowl }, was = { s: st.s, d: st.d }, here = []
  if (g.first !== NOWHERE && !shove(st, g.first, g.t, [g.all[0], g.all[1]], how, here)) { ev.push(...here); return false }
  for (const c of g.then) if (!shove(st, c, g.t, g.all, how, here)) { ev.push(...here); return false }
  st.s = g.s; st.d = g.d
  if (end !== 'w') { st.spin = way === st.way ? st.spin + 1 : 0; st.way = way }
  ev.push({ t: 'move', end, way, from: was, to: { s: g.s, d: g.d } }, ...here)
  const n = (end === 's' ? 1 : 0) + extra + (end !== 'w' && st.stays.momentum ? st.spin * st.stays.momentum : 0)
  for (const p of st.people.slice()) {
    const met = how.met.has(p.id) || (p.hold && p.hold === end); if (!met) continue
    if (!st.hit.includes(p.id)) st.hit.push(p.id)
    const all = n + (how.flat.has(p.id) ? 2 : 0) + (p.hold ? 1 : 0); if (all) hurt(st, p, all, ev, how.flat.has(p.id) ? 'wall' : 'piano')
  }
  finish(st, ev); return true
}
function finish(st, ev) {
  if (st.over) return
  if (wayOut(st) === 0) { st.over = 'won'; ev.push({ t: 'out' }) }
}

// ---------- what one can do ----------
const holders = (st, end) => st.people.filter((p) => p.hold === end).length
const price = (st, end) => 1 + holders(st, end)
const can = (st, end, way) => {
  const g = go(st.s, st.d, end, way); if (!fits(LANDS[st.land].floor, g) || (end !== 'w' && g.first === NOWHERE)) return false
  const met = (x) => !x.hold && (x.cell === g.first || g.then.includes(x.cell))
  return !(st.people.some(met) || st.chairs.some(met)) || move(copy(st), end, way, 0, [])
}
const pays = (st, C) => (C.who === 'b' ? st.eff.q >= C.cost && st.eff.s >= C.cost : st.eff[C.who] >= C.cost)
function aims(st, id) {
  const C = CARDS[id], on = tiles(st.s, st.d)
  if (C.aim === '') return id === 'catchit' || id === 'sorry' ? (st.hit.length ? [''] : []) : id === 'crowd' ? (st.people.some((p) => hears(st, p, 2)) ? [''] : []) : ['']
  if (C.aim === 'swing') return ['+', '-'].filter((w) => can(st, C.who, w === '+' ? 1 : -1))
  if (C.aim === 'turn') return ['+', '-'].filter((w) => can(st, 'q', w === '+' ? 1 : -1))
  if (C.aim === 'step') return [0, 1, 2, 3, 4, 5].filter((d) => can(st, 'w', d)).map(String)
  if (C.aim === 'near') { const r = reach(st, on, 1); return st.people.filter((p) => p.hold || r(p.cell)).map((p) => String(p.id)) }
  if (C.aim === 'hear') return st.people.filter((p) => hears(st, p, 2)).map((p) => String(p.id))
  if (C.aim === 'weak') return st.people.filter((p) => p.hp <= 3 && hears(st, p, 2)).map((p) => String(p.id))
  if (C.aim === 'any') return st.people.map((p) => String(p.id))
  if (C.aim === 'tile') { const d = steps(st, on, 2, false), a = []; for (let c = 0; c < NOWHERE; c++) if (d[c] > 0 && open(st, c) && !LANE.has(c)) a.push(String(c)); return a }
  if (C.aim === 'kick') { const r = reach(st, on, 1); return st.chairs.filter((c) => r(c.cell)).map((c) => String(c.id)) }
  return []
}
const hears = (st, p, n) => p.hold === 'q' || (p.hold ? n >= 2 : apart(st, tiles(st.s, st.d)[2], p.cell) <= n)
export function legal(st) {
  if (st.over) return []
  const out = []
  for (const end of ['q', 's']) if (st.eff[end] >= price(st, end)) for (const [w, way] of [['+', 1], ['-', -1]]) if (can(st, end, way)) out.push({ key: end + w, kind: 'swing', text: `${end === 'q' ? 'QUICK' : 'STRONG'} swings ${way > 0 ? 'clockwise' : 'the other way'}` })
  if (st.eff.q && st.eff.s) for (let d = 0; d < 6; d++) if (can(st, 'w', d)) out.push({ key: 'w' + d, kind: 'step', text: 'Both walk one step' })
  st.hand.forEach((id, i) => { if (pays(st, CARDS[id])) for (const a of aims(st, id)) out.push({ key: `c${i}:${a}`, kind: 'card', text: CARDS[id].name }) })
  out.push({ key: 'end', kind: 'end', text: 'END TURN' }); return out
}
// Why a move of the piano does not go: the tile and the thing that stop it, or null when it is a wall or the breath for it is spent.
export function stop(st, end, way) { const c = copy(st), ev = []; return move(c, end, way, 0, ev) ? null : ev.find((e) => e.t === 'stopped') ?? { t: 'stopped', cell: NOWHERE } }

export function step(state, key) {
  const st = copy(state), ev = []; if (st.over) return { state: st, events: ev }
  if (key === 'end') { night(st, ev); if (!st.over) deal(st); return { state: st, events: ev } }
  if (key[0] === 'c') return card(st, key, ev)
  const end = key[0], way = end === 'w' ? +key[1] : key[1] === '+' ? 1 : -1
  if (end === 'w') { st.eff.q--; st.eff.s-- } else st.eff[end] -= price(st, end)
  if (st.eff.q < 0 || st.eff.s < 0 || !move(st, end, way, 0, ev)) return { state: copy(state), events: ev.filter((e) => e.t === 'stopped') }
  return { state: st, events: ev }
}
const talk = (st, p, n, ev) => hurt(st, p, n + st.words * (st.stays.patter ?? 0), ev, 'word')
function card(st, key, ev) {
  const at = key.indexOf(':'), i = +key.slice(1, at), aim = key.slice(at + 1), id = st.hand[i], C = CARDS[id]
  st.eff[C.who] -= C.cost; st.hand.splice(i, 1); (C.stays ? st.kept : st.gone).push(id); ev.push({ t: 'card', id })
  const way = aim === '+' ? 1 : -1, who = st.people.find((p) => String(p.id) === aim)
  const swings = (end, n, extra) => { for (let k = 0; k < n && !st.over; k++) { const c = copy(st), e = []; if (!move(c, end, way, extra, e)) break; Object.assign(st, c); ev.push(...e) } }
  if (id === 'wide') swings('q', 2, 0)
  if (id === 'heave') swings('s', 1, 3)
  if (id === 'whirl') swings('q', 3, 1)
  if (id === 'carousel') { swings('q', 1, 0); swings('s', 1, 0) }
  if (id === 'stride') move(st, 'w', +aim, 0, ev)
  if (id === 'elbow') {
    if (who.hold) { const on = tiles(st.s, st.d); who.cell = land1(st, who.hold === 's' ? on[0] : on[2], on); who.hold = '' }
    const on = tiles(st.s, st.d), t = [0, 1, 2, 3, 4, 5].find((d) => on.includes(NB[who.cell][(d + 3) % 6])) ?? 0, from = who.cell
    for (let k = 0; k < 3 && who.kind !== 'big'; k++) { const to = NB[who.cell][t]; if (!open(st, to) || on.includes(to)) break; who.cell = to }
    ev.push({ t: 'pushed', id: who.id, from, to: who.cell }); hurt(st, who, 2, ev, 'elbow')
  }
  if (id === 'word') talk(st, who, 3, ev)
  if (id === 'feet') { st.guard += 4; st.planted = true }
  if (id === 'momentum' || id === 'patter' || id === 'bowl' || id === 'wall') st.stays[id] = (st.stays[id] ?? 0) + 1
  if (id === 'catchit') { st.eff.s += st.hit.length; st.guard += 2 * st.hit.length }
  if (id === 'crowd') for (const p of st.people.filter((p) => hears(st, p, 2))) talk(st, p, 2, ev)
  if (id === 'help') { st.helpers++; st.eff.s++; ev.push({ t: 'helps', id: who.id, cell: who.cell }); st.people = st.people.filter((p) => p !== who) }
  if (id === 'wait') { who.off = true; talk(st, who, 1, ev) }
  if (id === 'sorry') for (const p of st.people.filter((p) => st.hit.includes(p.id))) { p.off = true; talk(st, p, 2, ev) }
  if (id === 'chair') { st.chairs.push({ id: st.next++, cell: +aim }); st.guard += 3; ev.push({ t: 'chair', id: st.next - 1, cell: +aim }) }
  if (id === 'sit') { who.off = true; const cell = land1(st, who.cell, tiles(st.s, st.d)); if (cell !== NOWHERE) { st.chairs.push({ id: st.next++, cell }); ev.push({ t: 'chair', id: st.next - 1, cell }) } talk(st, who, 2, ev) }
  if (id === 'kick') { const c = st.chairs.find((x) => String(x.id) === aim), on = tiles(st.s, st.d); fly(st, c, kickWay(st, c, on), on, 5, ev) }
  if (C.word) st.words++
  if (!st.over) finish(st, ev)
  return { state: st, events: ev }
}
// A kicked chair goes away from the piano, toward somebody if one of the ways has somebody on it.
function kickWay(st, c, on) {
  const ways = [0, 1, 2, 3, 4, 5].filter((d) => on.includes(NB[c.cell][(d + 3) % 6]) || on.includes(NB[c.cell][(d + 2) % 6]) || on.includes(NB[c.cell][(d + 4) % 6])).filter((d) => !on.includes(NB[c.cell][d]))
  for (const d of ways) for (let x = NB[c.cell][d]; LANDS[st.land].floor[x] && !on.includes(x) && !chairAt(st, x); x = NB[x][d]) if (personAt(st, x)) return d
  return ways[0] ?? 0
}

// ---------- the people's turn ----------
function lose(st, n, ev, id, end) { const held = Math.min(st.guard, n); st.guard -= held; st.hp -= n - held; ev.push({ t: 'breath', n: n - held, held, id, end }); if (st.hp <= 0 && !st.over) { st.hp = 0; st.over = 'lost'; ev.push({ t: 'worn' }) } }
// Walk to the nearest of some tiles, as far as the feet go. True when there.
function walkTo(st, p, goals, feet, ev) {
  if (goals.includes(p.cell)) return true
  const back = steps(st, goals.filter((c) => open(st, c) && !tiles(st.s, st.d).includes(c)), 40), from = p.cell, path = [from]
  let at = from
  for (let k = 0; k < feet; k++) { let best = NOWHERE, low = at === from ? 99 : back[at]; for (const x of NB[at]) if (back[x] >= 0 && back[x] < low) { low = back[x]; best = x } if (best === NOWHERE) break; at = best; path.push(at); if (low === 0) break }
  if (at !== from) { p.cell = at; ev.push({ t: 'walks', id: p.id, path }) }
  return goals.includes(at)
}
const beside = (st, cell) => NB[cell].filter((c) => LANDS[st.land].floor[c] && !tiles(st.s, st.d).includes(c))
function pull(st, p, ev) {
  const map = far(st.land, both(st.rug.s, st.rug.d), 1), now = map[st.s * 6 + st.d]
  if (now === 0) return
  if (st.planted) { ev.push({ t: 'fails', id: p.id }); return }
  const floor = LANDS[st.land].floor; let best = null, low = now
  for (const [end, way] of MOVES) {
    const g = go(st.s, st.d, end, way), v = map[g.s * 6 + g.d]; if (v >= low || !fits(floor, g)) continue
    const inWay = [g.first, ...g.then].some((c) => chairAt(st, c) || (personAt(st, c) && personAt(st, c) !== p)); if (inWay) continue
    low = v; best = { g, end, way }
  }
  if (!best) { ev.push({ t: 'fails', id: p.id }); return }
  const was = { s: st.s, d: st.d }; st.s = best.g.s; st.d = best.g.d; ev.push({ t: 'pulled', id: p.id, end: best.end, way: best.way, from: was, to: { s: st.s, d: st.d } })
  if (best.end !== 'w') { st.spin = 0; st.way = best.way }
  if (tiles(st.s, st.d).includes(p.cell)) { const from = p.cell; p.cell = land1(st, from, tiles(st.s, st.d)); ev.push({ t: 'ducks', id: p.id, from, to: p.cell }) }
}
const standsOn = (st) => st.rug && toRug(st) === 0
function night(st, ev) {
  if (st.stays.wall) st.guard += st.stays.wall * st.chairs.length
  for (const p of st.people.slice()) {
    if (st.over) break
    if (p.off) { ev.push({ t: 'idle', id: p.id }); continue }
    const K = KINDS[p.kind], P = p.plan, on = tiles(st.s, st.d)
    if (p.hold) { lose(st, K.n, ev, p.id, p.hold); continue }
    if (P.do === 'argue') { const cell = P.at === 'q' ? on[2] : on[0]; if (walkTo(st, p, beside(st, cell), K.feet, ev)) lose(st, P.n, ev, p.id, P.at) }
    if (P.do === 'hold') { if (walkTo(st, p, [...beside(st, on[2]), ...beside(st, on[0])], K.feet, ev)) { p.hold = beside(st, on[0]).includes(p.cell) ? 's' : 'q'; ev.push({ t: 'holds', id: p.id, end: p.hold, from: p.cell }); p.cell = NOWHERE } }
    if (P.do === 'pull' && st.rug) { if (walkTo(st, p, [...beside(st, on[2]), ...beside(st, on[0]), ...beside(st, on[1])], K.feet, ev)) for (let k = 0; k < P.n && !standsOn(st); k++) pull(st, p, ev) }
    if (P.do === 'chair') { if (open(st, P.cell) && !on.includes(P.cell) && st.chairs.length < 5) { st.chairs.push({ id: st.next++, cell: P.cell }); ev.push({ t: 'chair', id: st.next - 1, cell: P.cell, by: p.id }) } else ev.push({ t: 'fails', id: p.id }) }
    if (P.do === 'rug') { st.rug = { s: P.s, d: P.d }; ev.push({ t: 'rug', id: p.id }); walkTo(st, p, [cellAt(9, 4), cellAt(8, 4), cellAt(10, 4), cellAt(9, 3)], K.feet, ev) }
  }
  if (!st.over && standsOn(st)) { st.over = 'lost'; ev.push({ t: 'stays' }) }
  if (!st.over) { st.guard = 0; lose(st, weight(st), ev, 0, '') } // nothing saves the weight
}
export const weight = (st) => st.turn
export const forecast = (st) => { const c = copy(st), ev = []; if (!c.over) night(c, ev); return { state: c, events: ev } }
export const over = (st) => st.over
