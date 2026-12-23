// KICK: every gun kicks. The whole fight, no page. State is plain JSON; step() is pure.
export const meta = { id: 'freeo', title: 'Kick', heart: 'Every gun kicks: a shot throws what it hits one way and your own ship the other.' }

// ---------- the board: 7 rows of 11 and 10 hexes, cells are numbers, directions 0 E, 1 SE, 2 SW, 3 W, 4 NW, 5 NE ----------
export const ROWS = 7
export const WIDE = 11
export const CELLS = []                                   // [{ x, y, col, row }] in hex widths
const at = []
for (let r = 0; r < ROWS; r++) { at.push([]); for (let c = 0; c < WIDE - (r & 1); c++) { at[r].push(CELLS.length); CELLS.push({ x: c + (r & 1) / 2, y: r * 0.8660254, col: c, row: r }) } }
export const N = CELLS.length
export const NB = new Int16Array(N * 6)                   // the neighbour of cell c towards d, or -1 past the edge
CELLS.forEach((p, i) => { const o = p.row & 1; [[1, 0], [o, 1], [o - 1, 1], [-1, 0], [o - 1, -1], [o, -1]].forEach(([dc, dr], d) => { NB[i * 6 + d] = at[p.row + dr]?.[p.col + dc] ?? -1 }) })
const cube = (p) => { const q = p.col - (p.row - (p.row & 1)) / 2; return [q, p.row, -q - p.row] }
const DIST = new Uint8Array(N * N)
CELLS.forEach((a, i) => CELLS.forEach((b, j) => { const u = cube(a), v = cube(b); DIST[i * N + j] = Math.max(Math.abs(u[0] - v[0]), Math.abs(u[1] - v[1]), Math.abs(u[2] - v[2])) }))
export const dist = (a, b) => DIST[a * N + b]
export const opp = (d) => (d + 3) % 6

// ---------- the pieces ----------
// gun: { dmg, kick, reach, push (throws the target this far instead), dirs, pull, spin, blank }
export const CARDS = {
  cannon: { name: 'Cannon', cost: 1, build: 'starter', job: 'the plain shot: everything else is measured by it', text: '6. Kick 2.', gun: { dmg: 6, kick: 2, reach: 5 } },
  brace: { name: 'Brace', cost: 1, build: 'starter', job: 'shield, and one shot fired without being moved', text: '6 shield. Your next gun does not kick you.' },
  swivel: { name: 'Swivel', cost: 0, build: 'starter', job: 'the free small shot that puts you one hex right', text: '2. Kick 1.', gun: { dmg: 2, kick: 1, reach: 3 } },
  harpoon: { name: 'Harpoon', cost: 1, build: 'starter', job: 'the only gun that brings things closer; hooks rocks too', text: '4. Pulls you both together, 2 each.', gun: { dmg: 4, kick: 2, reach: 6, pull: 1 } },

  blank: { name: 'Blank', cost: 0, build: 'slide', job: 'a kick with no shot, and it is not a card down', text: 'No shot. Kick 3. Draw 1.', gun: { dmg: 0, kick: 3, reach: 0, blank: 1 }, draw: 1 },
  headway: { name: 'Headway', cost: 1, build: 'slide', job: 'turns distance into damage, all turn long', text: 'Power. Your guns hit 1 harder for each hex you slid this turn.', power: 'way' },
  sides: { name: 'Side Guns', cost: 1, build: 'slide', job: 'the slide itself shoots', text: 'Power. Each hex you slide beside a foe hits it for 2.', power: 'sides' },
  wind: { name: 'Second Wind', cost: 0, build: 'slide', job: 'turns distance into cards', text: 'Draw 1 for every 2 hexes you slid this turn.' },
  long: { name: 'Long Nine', cost: 1, build: 'slide', job: 'goes through a whole line, from anywhere', text: '5 to everything in line. Kick 3.', gun: { dmg: 5, kick: 3, reach: 11, pierce: 1 } },

  sledge: { name: 'Sledge', cost: 2, build: 'break', job: 'the longest throw, and you stay near', text: '6. Throws it 5. Kick 1.', gun: { dmg: 6, kick: 1, push: 5, reach: 4 } },
  toll: { name: 'Toll', cost: 1, build: 'break', job: 'crashes grow for the whole fight', text: 'Power. Each crash makes every later crash 1 a hex harder.', power: 'toll' },
  stern: { name: 'Iron Stern', cost: 1, build: 'break', job: 'makes your own body the hammer', text: 'Power. Your crashes do not hurt you, and hit twice as hard.', power: 'stern' },
  scrap: { name: 'Scrap', cost: 1, build: 'break', job: 'brings its own thing to crash with', text: 'Throw a wreck 4. Kick 1.', gun: { dmg: 0, kick: 1, reach: 1, scrap: 4 } },
  burst: { name: 'Burst', cost: 0, build: 'break', job: 'throws all around you, and you stay', text: 'Throw everything beside you 3 away.' },

  nerve: { name: 'Nerve', cost: 2, build: 'stand', job: 'standing in front of guns pays for more shots', text: 'Power. Hitting a foe that aims at you gives 1 energy.', power: 'nerve' },
  buttress: { name: 'Buttress', cost: 1, build: 'stand', job: 'the kick you do not take goes into the next shot', text: 'Power. Kick that does not move you goes into your next gun: 3 a hex.', power: 'buttress' },
  anchor: { name: 'Anchor', cost: 1, build: 'stand', job: 'nothing moves you, them included', text: '4 shield. Nothing moves you until your next turn.' },
  great: { name: 'Great Gun', cost: 2, build: 'stand', job: 'held fire: it waits in the hand and grows', text: '10. Kick 4. Stays in hand, 6 harder each turn.', gun: { dmg: 10, kick: 4, reach: 6 }, keep: 6 },
  stare: { name: 'Stare', cost: 0, build: 'stand', job: 'cards for being aimed at', text: 'Draw 1 for each foe that aims at you.' },

  powder: { name: 'Hot Powder', cost: 1, build: 'bridge', job: 'the strength of this game: longer slides, harder crashes, more to swallow', text: 'Power. All your guns kick 1 more.', power: 'powder' },
  triple: { name: 'Triple Load', cost: 1, build: 'bridge', job: 'the same gun again and again, each time from where the last one left you', text: 'Your next gun fires three times.' },
  spinner: { name: 'Spinner', cost: 1, build: 'bridge', job: 'turns a gun on whoever is behind it', text: '3. Kick 1. Turns it right around.', gun: { dmg: 3, kick: 1, reach: 5, spin: 1 } },
  taunt: { name: 'Taunt', cost: 0, build: 'bridge', job: 'a foe fires when you say, where it points', text: 'A foe in line fires now, not later.', aim: 1 },
  broad: { name: 'Broadside', cost: 2, build: 'bridge', job: 'three lines abreast: the one for a crowd', text: '7, three lines abreast. Kick 3.', gun: { dmg: 7, kick: 3, reach: 5, wide: 1 } },
}
export const ARTIFACTS = {
  fenders: { name: 'Fenders', text: 'You bounce off what you crash into, and it does not hurt.' },
  gyro: { name: 'Gyro', text: 'Nudge twice a turn.' },
  scope: { name: 'Long Glass', text: 'Down the barrel, you hit three times as hard.' },
  hold: { name: 'Salvage Arm', text: 'A foe dies: 1 energy, draw 1.' },
  tank: { name: 'Wreck Hooks', text: 'Wrecks fly 3 further and crash twice as hard.' },
}
const deckOf = (o) => Object.entries(o).flatMap(([k, n]) => Array(n).fill(k))
export const DECKS = {
  starter: deckOf({ cannon: 4, brace: 3, swivel: 2, harpoon: 1 }),
  slide: { cards: deckOf({ cannon: 3, brace: 2, swivel: 1, blank: 2, headway: 1, sides: 1, wind: 1, long: 1, powder: 1, triple: 1 }), artifacts: ['fenders', 'gyro'] },
  break: { cards: deckOf({ cannon: 3, brace: 2, harpoon: 1, sledge: 2, toll: 1, stern: 1, scrap: 1, burst: 1, powder: 1, spinner: 1 }), artifacts: ['tank', 'hold'] },
  stand: { cards: deckOf({ cannon: 3, brace: 3, swivel: 1, nerve: 1, buttress: 1, anchor: 1, great: 1, stare: 1, taunt: 1, broad: 1 }), artifacts: ['scope', 'gyro'] },
}

// how: line (a shot), charge (the ship itself), pull, lob (at a place). near: the distance it wants. spread: it looks for a line no friend has.
export const FOES = {
  dart: { name: 'Dart', hp: 12, move: 3, how: 'line', dmg: 6, kick: 1, reach: 3, near: 2, spread: 5, weight: 1, follow: 1, wish: 'its gun follows you' },
  gunboat: { name: 'Gunboat', hp: 26, move: 2, how: 'line', wide: 1, dmg: 10, kick: 2, reach: 5, near: 3, spread: 2, weight: 0, wish: 'keeps you at arm\'s length' },
  ram: { name: 'Ram', hp: 32, move: 2, how: 'charge', dmg: 14, kick: 2, reach: 5, near: 3, spread: 2, weight: 0, wish: 'lines up and charges' },
  mortar: { name: 'Mortar', hp: 18, move: 2, how: 'lob', dmg: 8, kick: 2, reach: 99, near: 4, spread: 0, weight: 0, wish: 'stays off your lines and shells where you are' },
  tug: { name: 'Tug', hp: 22, move: 3, how: 'pull', dmg: 5, kick: 2, reach: 6, near: 5, spread: 3, weight: 0, wish: 'drags you to its friends' },
  nest: { name: 'Nest', hp: 24, move: 2, how: 'launch', dmg: 0, kick: 0, reach: 0, near: 5, spread: 0, weight: 0, wish: 'lets torpedoes go' },
  torpedo: { name: 'Torpedo', hp: 4, move: 0, how: 'chase', dmg: 10, kick: 2, reach: 4, near: 0, spread: 0, weight: 1, wish: 'comes after you, four hexes a turn' },
  flag: { name: 'Flagship', hp: 110, move: 2, how: 'line', dmg: 9, kick: 2, reach: 5, near: 3, spread: 0, weight: -1, wish: 'three lines, then one great one, then it launches' },
}
export const FIGHTS = [
  { id: 'first', name: 'Three small', what: 'a Dart and a Gunboat, and a Ram on its way', foes: ['dart', 'gunboat'], later: [[3, 'ram']], rocks: 4, wrecks: 1 },
  { id: 'hard', name: 'The pack', what: 'four now, three on their way', foes: ['ram', 'gunboat', 'nest', 'dart'], later: [[3, 'tug'], [3, 'dart'], [4, 'mortar']], rocks: 5, wrecks: 1 },
  { id: 'boss', name: 'The Flagship', what: 'she launches as she goes', foes: ['flag', 'dart', 'dart'], rocks: 5, wrecks: 2 },
]
export const HAND = 5
export const ENERGY = 3
export const HEALTH = 60
export const CRASH = 2                                   // to both, for every hex a push has left over

// ---------- helpers ----------
const ROCK = { i: -1, rock: 1 }
const rnd = (S) => { let a = S.rng = (S.rng + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const shuffle = (S, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x } return a }
const clone = (S) => { const T = { ...S }; T.me = { ...S.me }; T.foes = S.foes.map((f) => ({ ...f })); T.wr = S.wr.map((w) => ({ ...w })); T.later = S.later.slice(); T.hand = S.hand.slice(); T.draw = S.draw.slice(); T.gone = S.gone.slice(); T.pow = { ...S.pow }; return T }
export const cardId = (c) => { const i = c.indexOf(':'); return i < 0 ? c : c.slice(0, i) }      // 'great:12' is a Great Gun that waited two turns
export const cardGrown = (c) => { const i = c.indexOf(':'); return i < 0 ? 0 : +c.slice(i + 1) }
const has = (S, a) => S.art.includes(a)

function who(S, c) {
  if (c < 0) return ROCK
  if (S.me.c === c) return S.me
  for (const f of S.foes) if (f.c === c) return f
  for (const w of S.wr) if (w.c === c) return w
  return S.rocks.includes(c) ? ROCK : null
}
// the first thing along a line, how far, and the last free cell before it
function trace(S, c, d, reach) {
  let last = c
  for (let n = 1; n <= reach; n++) { const t = NB[last * 6 + d], w = who(S, t); if (w) return { hit: w, c: t, n, last }; last = t }
  return { hit: null, c: last, n: reach, last }
}
// what a foe's gun is right now: the flagship changes hers every turn
export function gunOf(f) {
  const k = FOES[f.k]
  if (f.k === 'nest') return { how: f.n % 2 ? 'line' : 'launch', dmg: 6, kick: 1, reach: 4, dirs: f.n % 2 ? [0] : [], n: 1 }
  if (f.k !== 'flag') return { how: k.how, dmg: k.dmg, kick: k.kick, reach: k.reach, dirs: [0], wide: k.wide }
  return f.n % 3 === 0 ? { how: 'line', dmg: 10, kick: 2, reach: 5, dirs: [0, 3], wide: 1 } : f.n % 3 === 1 ? { how: 'line', dmg: 18, kick: 4, reach: 11, dirs: [0] } : { how: 'launch', dmg: 0, kick: 0, reach: 0, dirs: [], n: 2 }
}
// The lines a gun fires along: [the cell it leaves from, the direction]. A broadside is three lines abreast.
export function linesOf(c, h, g) {
  const out = []
  for (const o of g.dirs) {
    const d = (h + o) % 6
    out.push([c, d])
    if (g.wide) { const a = NB[c * 6 + (d + 1) % 6], b = NB[c * 6 + (d + 5) % 6]; if (a >= 0) out.push([a, d, 1]); if (b >= 0) out.push([b, d, 1]) }
  }
  return out
}
// The first thing on such a line. A line abreast starts one step ahead of the ship, so it reaches one less.
function first(S, l, reach) {
  if (l[2]) { const w = who(S, l[0]); if (w) return { hit: w, c: l[0], n: 1, last: l[0] }; const r = trace(S, l[0], l[1], reach - 1); r.n++; return r }
  return trace(S, l[0], l[1], reach)
}
// Where its gun points now. A Dart's follows you, one point either way.
export function pointsNow(S, f) {
  if (FOES[f.k].follow && !f.spent) { const R = FOES[f.k].reach; for (const o of [0, 1, 5]) if (trace(S, f.c, (f.h + o) % 6, R).hit === S.me) return (f.h + o) % 6 }
  return f.h
}
// A torpedo takes the shortest open way to you. -> { path, got }: the cells it runs, and whether it arrives
const runs = new Int8Array(N)
export function chase(S, f) {
  const goal = S.me.c, reach = FOES.torpedo.reach
  runs.fill(-1); runs[goal] = 0
  const list = [goal]
  for (let q = 0; q < list.length && runs[f.c] < 0; q++) { const c = list[q]; for (let d = 0; d < 6; d++) { const t = NB[c * 6 + d]; if (t < 0 || runs[t] >= 0) continue; if (t !== f.c && who(S, t)) continue; runs[t] = runs[c] + 1; list.push(t) } }
  if (runs[f.c] < 0) return { path: [], got: false, d: f.h }
  const path = []; let c = f.c, d = f.h
  while (path.length < reach) { let go = -1; for (let k = 0; k < 6; k++) { const e = (d + [0, 1, 5, 2, 4, 3][k]) % 6, t = NB[c * 6 + e]; if (t >= 0 && runs[t] === runs[c] - 1) { go = t; d = e; break } } if (go === goal) return { path, got: true, d }; c = go; path.push(c) }
  return { path, got: false, d }
}
export function aimsAtMe(S, f) {
  if (f.spent) return false
  const g = gunOf(f)
  if (g.how === 'lob') return DIST[f.a * N + S.me.c] < 2
  if (g.how === 'chase') return chase(S, f).got
  const h = pointsNow(S, f)
  for (const l of linesOf(f.c, h, g)) if (first(S, l, g.reach).hit === S.me) return true
  return false
}

// ---------- hurting, sliding, crashing ----------
function hurtMe(S, n, ev) {
  if (n <= 0) return
  const s = Math.min(S.me.sh, n)
  S.me.sh -= s; S.me.hp -= n - s
  ev.push({ t: 'hurt', i: 0, n: n - s, sh: s, hp: S.me.hp })
}
// -> what is there afterwards: the foe, or the wreck it became
function hurtFoe(S, f, n, ev, x = 1) {
  if (n <= 0) return f
  f.hp -= n
  ev.push({ t: 'hurt', i: f.i, n, x, hp: Math.max(0, f.hp) })
  if (f.hp > 0) return f
  S.foes.splice(S.foes.indexOf(f), 1)
  const w = { i: f.i, c: f.c, k: f.k }
  ev.push({ t: 'die', i: f.i, c: f.c, gone: f.k === 'torpedo' ? 1 : 0 })
  if (f.k === 'torpedo') { w.c = -9; return w }
  S.wr.push(w)
  if (has(S, 'hold')) { S.en++; S.owed++ }
  return w
}
const dropWreck = (S, w, ev) => { const k = S.wr.indexOf(w); if (k >= 0) { S.wr.splice(k, 1); ev.push({ t: 'break', i: w.i, c: w.c }) } }
const swallow = (S, n) => { if (S.pow.buttress && n > 0) S.press += 3 * n * S.pow.buttress }

function slide(S, o, d, n, ev, bounced = 0, soft = 0) {
  if (n <= 0 || o.c < 0) return
  const me = o === S.me
  if (me && S.anchor) { swallow(S, n); return }
  let path = [], left = n, hit = null
  while (left > 0) {
    const t = NB[o.c * 6 + d]
    if ((hit = who(S, t))) break
    o.c = t; left--; path.push(t)
    if (me) {
      S.slid++
      if (S.pow.sides) for (let k = 0; k < 6; k++) {
        const w = who(S, NB[t * 6 + k])
        if (w && w.hp > 0 && w !== S.me) { if (path.length) ev.push({ t: 'slide', i: 0, d, path }); path = []; ev.push({ t: 'side', c: t, i: w.i, d: k }); hurtFoe(S, w, 2 * S.pow.sides, ev) }
      }
    }
  }
  if (path.length) ev.push({ t: 'slide', i: o.i, d, path })
  if (!hit || soft) return
  // the crash: what is left of the push hurts both, and goes on into what was hit
  const wreckly = (o.k !== undefined && o.hp === undefined) && has(S, 'tank') ? 2 : 1
  const hard = (CRASH + S.cb) * left
  ev.push({ t: 'crash', i: o.i, j: hit === ROCK ? -1 : hit.i, c: o.c, d, n: left })
  if (S.pow.toll) S.cb += S.pow.toll
  if (me) { if (S.pow.buttress) swallow(S, left); else if (!S.pow.stern && !has(S, 'fenders')) hurtMe(S, hard, ev) }
  else if (o.hp > 0) hurtFoe(S, o, hard, ev)
  else dropWreck(S, o, ev)
  if (hit !== ROCK) {
    const h = hard * (me && S.pow.stern ? 2 : 1) * wreckly
    if (hit === S.me) { if (!S.pow.stern && !S.pow.buttress && !has(S, 'fenders')) hurtMe(S, h, ev); slide(S, hit, d, left, ev) }
    else if (hit.hp > 0) slide(S, hurtFoe(S, hit, h, ev), d, left, ev)
    else dropWreck(S, hit, ev)
  }
  if (me && has(S, 'fenders') && bounced < 6) slide(S, o, opp(d), left - (path.length || bounced === 0 ? 0 : 1), ev, bounced + 1)
}
const flies = (S, o, n) => o.hp === undefined ? n + 1 + (has(S, 'tank') ? 3 : 0) : o === S.me ? n : Math.max(0, n + FOES[o.k].weight)

// ---------- your guns ----------
function fire(S, g, d, grown, ev, held) {
  const kick = g.kick + S.pow.powder, back = g.pull ? d : opp(d)
  ev.push({ t: 'turn', i: 0, d }); S.me.h = d
  let hooked = !g.pull
  if (g.scrap) {
    const t = NB[S.me.c * 6 + d], w = who(S, t)
    const wreck = { i: S.ids++, c: S.me.c, k: 'scrap' }
    ev.push({ t: 'shot', i: 0, c: S.me.c, d, to: t < 0 ? S.me.c : t, hit: -1, blank: 1 })
    if (!w) { wreck.c = t; S.wr.push(wreck); ev.push({ t: 'make', i: wreck.i, c: t }); slide(S, wreck, d, g.scrap + S.pow.powder - 1 + (has(S, 'tank') ? 3 : 0), ev) }
    else { // no room: the wreck goes straight into what is there
      const n = g.scrap + S.pow.powder + (has(S, 'tank') ? 3 : 0), h = (CRASH + S.cb) * n * (has(S, 'tank') ? 2 : 1)
      ev.push({ t: 'crash', i: 0, j: w.i, c: S.me.c, d, n }); if (S.pow.toll) S.cb += S.pow.toll
      if (w.hp > 0) slide(S, hurtFoe(S, w, h, ev), d, n, ev); else if (w !== ROCK) dropWreck(S, w, ev)
    }
  } else if (g.blank) ev.push({ t: 'shot', i: 0, c: S.me.c, d, to: S.me.c, hit: -1, blank: 1 })
  else {
    const dmg = g.dmg + grown + S.press + S.slid * S.pow.way
    S.press = 0
    const from = S.me.c
    for (const l of linesOf(from, d, { dirs: [0], wide: g.wide })) {
      const dd = d
      const got = []
      if (g.pierce) { let c = from; for (;;) { c = NB[c * 6 + dd]; if (c < 0 || S.rocks.includes(c)) break; const w = who(S, c); if (w) got.push(w) } ev.push({ t: 'shot', i: 0, c: from, d: dd, to: c < 0 ? -1 : c, hit: got.length ? got[0].i : -1, pierce: 1 }); got.reverse() }
      else { const r = first(S, l, g.reach); ev.push({ t: 'shot', i: 0, c: l[0], d: dd, ab: l[2] || 0, to: r.c < 0 ? r.last : r.c, hit: r.hit ? r.hit.i : -1, pull: g.pull }); if (r.hit === ROCK) hooked = true; else if (r.hit) { got.push(r.hit); hooked = true } }
      for (let w of got) {
        if (w.hp > 0) {
          const open = aimsAtMe(S, w), x = open ? (has(S, 'scope') ? 3 : 2) : 1
          if (open && S.pow.nerve) { S.en += S.pow.nerve; ev.push({ t: 'energy', n: S.pow.nerve }) }
          w = hurtFoe(S, w, dmg * x, ev, x)
          if (g.spin && w.hp > 0) { w.h = opp(w.h); if (w.a >= 0) { const t = S.foes.find((f) => f !== w); w.a = t ? w.c : w.a } ev.push({ t: 'turn', i: w.i, d: w.h }) }
        }
        slide(S, w, g.pull ? opp(dd) : dd, flies(S, w, (g.push ?? g.kick) + S.pow.powder), ev, 0, g.pull)
      }
    }
  }
  if (!hooked) return
  if (held) swallow(S, kick); else slide(S, S.me, back, kick, ev, 0, g.pull)
}

// ---------- their guns ----------
function foeFires(S, f, ev) {
  const g = gunOf(f), d = f.h = pointsNow(S, f)
  f.spent = 1
  if (g.how === 'launch') {
    let n = 0
    for (let k = 0; k < 6 && n < g.n && S.foes.length < 7; k++) { const t = NB[f.c * 6 + (d + [0, 1, 5, 2, 4, 3][k]) % 6]; if (!who(S, t)) { S.foes.push({ i: S.ids, k: 'torpedo', c: t, h: d, hp: FOES.torpedo.hp, m: FOES.torpedo.hp, a: -1, n: 0, spent: 1 }); ev.push({ t: 'launch', i: S.ids, c: t, from: f.i, k: 'torpedo', d }); S.ids++; n++ } }
    return
  }
  if (g.how === 'lob') {
    ev.push({ t: 'lob', i: f.i, c: f.c, to: f.a })
    const w = who(S, f.a), round = [0, 1, 2, 3, 4, 5].map((k) => who(S, NB[f.a * 6 + k]))
    if (w === S.me) hurtMe(S, g.dmg, ev); else if (w && w.hp > 0) hurtFoe(S, w, g.dmg, ev)
    round.forEach((o, k) => { if (!o || o === ROCK) return; if (o === S.me) hurtMe(S, g.dmg, ev); else if (o.hp > 0) o = hurtFoe(S, o, g.dmg, ev); slide(S, o, k, flies(S, o, g.kick), ev) })
    return
  }
  if (g.how === 'chase') {
    const r = chase(S, f)
    if (r.path.length) { f.c = r.path[r.path.length - 1]; ev.push({ t: 'sail', i: f.i, path: r.path, d: r.d, fast: 1 }) }
    f.h = r.d
    if (r.got) { S.foes.splice(S.foes.indexOf(f), 1); ev.push({ t: 'boom', i: f.i, c: f.c, d: r.d }); hurtMe(S, g.dmg, ev); slide(S, S.me, r.d, g.kick, ev) }
    return
  }
  if (g.how === 'charge') {
    const r = trace(S, f.c, d, g.reach), go = r.hit ? r.n - 1 : g.reach
    ev.push({ t: 'charge', i: f.i, d })
    const path = []; let c = f.c; for (let k = 0; k < go; k++) { c = NB[c * 6 + d]; path.push(c) }
    if (path.length) { f.c = c; ev.push({ t: 'slide', i: f.i, d, path, fast: 1 }) }
    if (!r.hit) return
    ev.push({ t: 'crash', i: f.i, j: r.hit === ROCK ? -1 : r.hit.i, c: f.c, d, n: 2 })
    if (r.hit === ROCK) hurtFoe(S, f, g.dmg, ev)
    else if (r.hit === S.me) { hurtMe(S, g.dmg, ev); slide(S, S.me, d, g.kick, ev) }
    else if (r.hit.hp > 0) { const w = hurtFoe(S, r.hit, g.dmg, ev); slide(S, w, d, flies(S, w, g.kick), ev) }
    else slide(S, r.hit, d, flies(S, r.hit, g.kick), ev)
    return
  }
  let hooked = g.how !== 'pull'
  for (const l of linesOf(f.c, d, g)) {
    const dd = l[1], r = first(S, l, g.reach), way = g.how === 'pull' ? opp(dd) : dd
    ev.push({ t: 'shot', i: f.i, c: l[0], d: dd, ab: l[2] || 0, to: r.c < 0 ? r.last : r.c, hit: r.hit ? r.hit.i : -1, pull: g.how === 'pull' ? 1 : 0, big: g.dmg > 12 ? 1 : 0 })
    if (!r.hit || r.hit === ROCK) continue
    hooked = true
    if (r.hit === S.me) { hurtMe(S, g.dmg, ev); slide(S, S.me, way, g.kick, ev, 0, way !== dd) }
    else { const w = r.hit.hp > 0 ? hurtFoe(S, r.hit, g.dmg, ev) : r.hit; slide(S, w, way, flies(S, w, g.kick), ev, 0, way !== dd) }
  }
  if (hooked && f.hp > 0 && g.dirs.length === 1) slide(S, f, g.how === 'pull' ? d : opp(d), Math.max(0, g.kick + FOES[f.k].weight), ev, 0, g.how === 'pull')
}

// Where a foe goes and what it aims at: a rule, no dice. It looks only one move ahead.
const seenAt = new Int8Array(N), full = new Uint8Array(N)       // full: 0 open, 1 rock, 2 you, 3 a foe, 4 a wreck
const LINES = {}                                               // the lines of a gun from every cell in every direction, worked out once
const linesFrom = (c, h, g) => { const k = g.dirs.join() + (g.wide ? 'w' : ''); return (LINES[k] ??= [])[c * 6 + h] ??= linesOf(c, h, g) }
function meets(l, reach) {                                     // what a line meets first, by the table
  let c = l[0], n = 1
  if (l[2]) { if (full[c]) return full[c] } else n = 0
  for (; n < reach; n++) { c = NB[c * 6 + l[1]]; if (c < 0) return 1; if (full[c]) return full[c] }
  return 0
}
function foeMoves(S, f, lanes, ev) {
  if (f.k === 'torpedo') { f.spent = 0; return }
  const k = FOES[f.k], g = gunOf(f), me = S.me.c, home = f.c
  full.fill(0); for (const c of S.rocks) full[c] = 1; for (const o of S.foes) full[o.c] = 3; for (const o of S.wr) full[o.c] = 4; full[me] = 2; full[home] = 0
  seenAt.fill(-1); seenAt[home] = 0
  const list = [home]
  for (let q = 0; q < list.length; q++) { const c = list[q]; for (let d = 0; d < 6; d++) { const t = NB[c * 6 + d]; if (t >= 0 && seenAt[t] < 0 && !full[t]) { seenAt[t] = seenAt[c] + 1; list.push(t) } } }
  let best = -1e9, bc = home, bh = f.h, bhit = false
  for (const c of list) {
    const late = seenAt[c] > k.move                            // too far for one move: only if nothing nearer brings its gun to bear
    if (late && (bhit || g.how === 'lob')) break
    const far = DIST[c * N + me]
    let base = -1.5 * Math.abs(far - k.near) - (c === home ? 2 : 0) - 0.01 * seenAt[c] - ((c * 7919) % 97) * 0.0005
    if (lanes.cells[c]) base -= 5
    if (g.how === 'lob') {
      let lined = 0; for (let d = 0; d < 6 && !lined; d++) lined = meets([c, d], 11) === 2 ? 1 : 0
      const v = base - 4 * lined
      if (v > best) { best = v; bc = c; let m = 99; for (let d = 0; d < 6; d++) { const t = NB[c * 6 + d]; if (t >= 0 && DIST[t * N + me] < m) { m = DIST[t * N + me]; bh = d } } }
      continue
    }
    for (let h = 0; h < 6; h++) {
      let v = base, hits = false
      const ahead = NB[c * 6 + h], turned = ahead < 0 ? 9 : DIST[ahead * N + me]
      if (!g.dirs.length) v -= turned
      for (const l of linesFrom(c, h, g)) { const w = meets(l, g.reach); if (w === 2) { hits = true; v += 20 - (lanes.axis[l[1] % 3] ? k.spread : 0) + (l[2] ? 0 : 2) } else if (w === 3) v -= 12 }
      if (hits && g.kick && g.how === 'line' && meets([c, opp(h)], g.kick + k.weight)) v -= 7                    // it keeps open water behind its gun
      if (!hits) v -= 1.5 * turned
      if (late) v -= hits ? 15 + 0.5 * seenAt[c] : 99
      if (v > best) { best = v; bc = c; bh = h; bhit = hits }
    }
  }
  const cap = seenAt[bc] > k.move ? 2 * k.move : k.move
  while (seenAt[bc] > cap) for (let d = 0; d < 6; d++) { const t = NB[bc * 6 + d]; if (t >= 0 && seenAt[t] === seenAt[bc] - 1) { bc = t; break } }
  if (bc !== home) { const path = [bc]; let c = bc; while (seenAt[c] > 1) { for (let d = 0; d < 6; d++) { const t = NB[c * 6 + d]; if (t >= 0 && seenAt[t] === seenAt[c] - 1) { c = t; path.unshift(t); break } } } f.c = bc; ev.push({ t: 'sail', i: f.i, path, d: bh }) } else ev.push({ t: 'turn', i: f.i, d: bh })
  f.h = bh; f.spent = 0
  if (g.how === 'lob') { f.a = me; ev.push({ t: 'mark', i: f.i, c: me }) }
  else for (const l of linesFrom(f.c, bh, g)) { const dd = l[1]; let c = l[0]; for (let n = l[2] ? 1 : 0; n < g.reach; n++) { if (n || !l[2]) c = NB[c * 6 + dd]; if (c < 0 || c === me || full[c] === 1) break; lanes.cells[c] = 1 } if (bhit) lanes.axis[dd % 3] = 1 }
}
function foesMove(S, ev) { const lanes = { cells: new Uint8Array(N), axis: [0, 0, 0] }; for (const f of S.foes.slice()) foeMoves(S, f, lanes, ev) }

// ---------- cards in the hand ----------
function draw(S, n, ev) {
  for (; n > 0 && S.hand.length < 10; n--) {
    if (!S.draw.length) { if (!S.gone.length) return; S.draw = shuffle(S, S.gone); S.gone = [] }
    const c = S.draw.pop(); S.hand.push(c); ev.push({ t: 'draw', c })
  }
}
function finish(S, ev) {
  if (S.me.hp <= 0) { S.me.hp = 0; S.end = 'lost' } else if (!S.later.length && S.foes.every((f) => f.k === 'torpedo')) S.end = 'won'     // the last ship gone, her torpedoes go dead
  if (S.end) ev.push({ t: 'over', end: S.end })
  return S.end
}

// ---------- the interface ----------
export function start({ seed = 1, fight = 'first', deck = DECKS.starter, health = HEALTH }) {
  const F = FIGHTS.find((f) => f.id === fight), cards = Array.isArray(deck) ? deck : deck.cards, art = Array.isArray(deck) ? [] : deck.artifacts || []
  const S = { rng: (seed * 2654435761) | 0, turn: 1, fight, me: { i: 0, c: at[3][2], h: 0, hp: health, m: health, sh: 0 }, en: ENERGY, nudge: art.includes('gyro') ? 2 : 1, slid: 0, press: 0, cb: 0, brace: 0, anchor: 0, tri: 0, owed: 0, ids: 1, end: null,
    pow: { way: 0, sides: 0, toll: 0, stern: 0, nerve: 0, buttress: 0, powder: 0 }, art: art.slice(), later: [], foes: [], wr: [], rocks: [], hand: [], draw: [], gone: [] }
  const free = (gap) => { for (let k = 0; k < 400; k++) { const c = Math.floor(rnd(S) * N); if (who(S, c) || DIST[c * N + S.me.c] < 2) continue; if (gap && S.rocks.some((r) => DIST[r * N + c] < gap)) continue; if (gap && (CELLS[c].row === 0 || CELLS[c].row === ROWS - 1 || CELLS[c].col === 0)) continue; return c } return at[0][0] }
  for (let k = 0; k < F.rocks; k++) S.rocks.push(free(2))
  for (let k = 0; k < F.wrecks; k++) S.wr.push({ i: S.ids++, c: free(0), k: 'old' })
  for (const k of F.foes) { let c; for (let t = 0; t < 300; t++) { c = free(0); const d = DIST[c * N + S.me.c]; if (d >= 4 && d <= 7 && CELLS[c].col >= 4 && !S.foes.some((f) => DIST[f.c * N + c] < 2)) break } S.foes.push({ i: S.ids++, k, c, h: 3, hp: FOES[k].hp, m: FOES[k].hp, a: -1, n: 0, spent: 0 }) }
  for (const [turn, k] of F.later || []) { let c; for (let t = 0; t < 300; t++) { c = at[Math.floor(rnd(S) * ROWS)][0] + WIDE - 1; c = Math.min(N - 1, c); if (CELLS[c].col < 9) c--; if (!who(S, c) && !S.later.some((l) => l.c === c)) break } S.later.push({ i: S.ids++, turn, k, c }) }
  foesMove(S, [])
  S.draw = shuffle(S, cards.slice())
  draw(S, HAND, [])
  return S
}

export const over = (S) => S.end
export function legal(S) {
  if (S.end) return []
  const out = [{ key: 'end', kind: 'end', moves: false, text: 'End turn' }]
  const open = [0, 0, 0, 0, 0, 0]                       // can she slide that way at all?
  for (let d = 0; d < 6; d++) open[d] = who(S, NB[S.me.c * 6 + d]) ? 0 : 1
  if (S.nudge > 0 && !S.anchor) for (let d = 0; d < 6; d++) if (open[d]) out.push({ key: 'n' + d, kind: 'move', moves: true, d, text: 'Nudge' })
  const seen = []
  for (const c of S.hand) {
    if (seen.includes(c)) continue; seen.push(c)
    const id = cardId(c), C = CARDS[id]
    if (C.cost > S.en) continue
    if (C.gun) for (let d = 0; d < 6; d++) {
      const back = C.gun.pull ? d : opp(d)
      out.push({ key: c + '>' + d, kind: 'card', card: id, c, d, moves: !S.brace && !S.anchor && (open[back] === 1 || !!C.gun.pull || has(S, 'fenders')), text: C.name })
    } else if (C.aim) { for (let d = 0; d < 6; d++) { const h = trace(S, S.me.c, d, 11).hit; if (h && h.hp > 0 && h !== S.me && !h.spent) out.push({ key: c + '>' + d, kind: 'card', card: id, c, d, moves: aimsAtMe(S, h), text: C.name }) } }
    else out.push({ key: c, kind: 'card', card: id, c, moves: false, text: C.name })
  }
  return out
}

export function step(S0, a) {
  const S = clone(S0), ev = []
  if (S.end) return { state: S, events: ev }
  if (a.kind === 'move') { S.nudge--; slide(S, S.me, a.d, 1, ev) }
  else if (a.kind === 'card') {
    const C = CARDS[a.card], k = S.hand.indexOf(a.c)
    S.hand.splice(k, 1); S.en -= C.cost
    ev.push({ t: 'play', c: a.c, d: a.d })
    if (C.gun) {
      const held = S.brace > 0, rattle = S.tri > 0, grown = cardGrown(a.c)
      if (held) S.brace--
      if (rattle) S.tri--
      fire(S, C.gun, a.d, grown, ev, held)
      if (rattle) for (let k = 0; k < 2 && S.me.hp > 0; k++) fire(S, C.gun, a.d, grown, ev, held)
    }
    if (C.power) { S.pow[C.power]++; ev.push({ t: 'power', p: C.power }) }
    if (a.card === 'brace') { S.me.sh += 6; S.brace++; ev.push({ t: 'shield', n: 6 }) }
    if (a.card === 'anchor') { S.me.sh += 4; S.anchor = 1; ev.push({ t: 'shield', n: 4 }) }
    if (a.card === 'triple') S.tri++
    if (a.card === 'burst') { ev.push({ t: 'burst', c: S.me.c }); for (let d = 0; d < 6; d++) { const o = who(S, NB[S.me.c * 6 + d]); if (o && o !== ROCK) slide(S, o, d, flies(S, o, 3 + S.pow.powder), ev) } }
    if (a.card === 'taunt') { const f = trace(S, S.me.c, a.d, 11).hit; if (f && f.hp > 0) foeFires(S, f, ev) }
    if (!C.power) S.gone.push(a.card)
    if (a.card === 'wind') draw(S, S.slid >> 1, ev)
    if (a.card === 'stare') draw(S, S.foes.filter((f) => aimsAtMe(S, f)).length, ev)
    if (C.draw) draw(S, C.draw, ev)
    if (S.owed) { const n = S.owed; S.owed = 0; draw(S, n, ev) }
    finish(S, ev)
  } else {
    ev.push({ t: 'theirs' })
    for (const f of S.foes.slice()) { if (S.me.hp <= 0) break; if (f.hp > 0 && !f.spent) foeFires(S, f, ev) }
    if (finish(S, ev)) return { state: S, events: ev }
    for (const f of S.foes) f.n++
    const soon = S.foes.some((f) => f.k !== 'torpedo') ? S.turn + 1 : Math.min(...S.later.map((l) => l.turn))   // an empty board brings the next ones at once
    for (const l of S.later.slice()) if (l.turn <= soon) {
      let c = l.c; if (who(S, c)) { for (let q = 1; q < 5 && who(S, c); q++) for (let t = 0; t < N; t++) if (DIST[t * N + l.c] === q && !who(S, t)) { c = t; break } }
      S.later.splice(S.later.indexOf(l), 1); S.foes.push({ i: l.i, k: l.k, c, h: 3, hp: FOES[l.k].hp, m: FOES[l.k].hp, a: -1, n: 0, spent: 0 }); ev.push({ t: 'arrive', i: l.i, k: l.k, c })
    }
    foesMove(S, ev)
    S.turn++; S.en = ENERGY; S.nudge = has(S, 'gyro') ? 2 : 1; S.slid = 0; S.brace = 0; S.anchor = 0; S.tri = 0; S.me.sh = 0; S.owed = 0
    const kept = []
    for (const c of S.hand) { const id = cardId(c); if (CARDS[id].keep) kept.push(id + ':' + (cardGrown(c) + CARDS[id].keep)); else S.gone.push(id) }
    S.hand = kept
    ev.push({ t: 'mine' })
    draw(S, HAND, ev)
  }
  return { state: S, events: ev }
}

const END = { key: 'end', kind: 'end' }
export function forecast(S) {
  if (S.end) return { health: S.me.hp, end: S.end, foes: [], events: [] }
  const r = step(S, END), T = r.state
  return { health: T.me.hp, end: T.end, x: CELLS[T.me.c].x, y: CELLS[T.me.c].y, foes: T.foes.map((f) => ({ id: f.i, health: f.hp, x: CELLS[f.c].x, y: CELLS[f.c].y, heading: f.h })), wrecks: T.wr.length, events: r.events }
}
export function health(S) {
  let foes = 0, foesMax = 0
  for (const f of S.foes) { foes += f.hp; foesMax += f.m }
  for (const l of S.later) { foes += FOES[l.k].hp; foesMax += FOES[l.k].hp }
  return { you: S.me.hp, youMax: S.me.m, foes, foesMax }
}
const WORTH = { way: 9, sides: 8, toll: 7, stern: 7, nerve: 10, buttress: 7, powder: 6 }
export function value(S) {
  let v = S.me.hp, left = 0, axes = [0, 0, 0]
  for (const f of S.foes) {
    left += f.hp
    v -= 0.6 * f.hp + 4
    if (aimsAtMe(S, f)) { const g = gunOf(f); v -= 0.12 * g.dmg; if (g.how !== 'lob') axes[f.h % 3] = 1 }
  }
  if (S.foes.length) { let m = 99; for (const f of S.foes) m = Math.min(m, DIST[f.c * N + S.me.c]); v -= 0.5 * Math.max(0, m - 3) }
  for (const l of S.later) v -= 0.6 * FOES[l.k].hp + 4
  v -= axes[0] + axes[1] + axes[2]                       // more lines, fewer ways out
  const long = Math.min(1, left / 50)
  for (const k in WORTH) if (S.pow[k]) v += WORTH[k] * long * (1 + 0.6 * (S.pow[k] - 1))
  v += long * (1.2 * Math.min(12, S.cb) + 0.5 * Math.min(40, S.press))
  for (const c of S.hand) v += 0.35 * long * cardGrown(c)
  return v
}
export function guess(S, seed) { const T = clone(S); T.rng = (seed * 48271 + 11) | 0; const all = T.draw.concat(T.hand.filter((c) => cardGrown(c) === 0)); const kept = T.hand.filter((c) => cardGrown(c) > 0); const n = T.hand.length - kept.length; shuffle(T, all); T.hand = kept.concat(all.splice(0, n)); T.draw = all; return T }

// The plan in a player's words: where she goes, whom she hits, and how it hurts them.
export function shape(S, line) {
  let T = S, dbl = 0, sh = 0, pow = 0
  const hit = new Set(), how = new Set()
  const near = (Q, c) => Q.foes.length ? Math.min(...Q.foes.map((f) => DIST[f.c * N + c])) : 0
  const from = S.me.c
  for (const a of line) {
    if (a.kind === 'end') { for (const e of step(T, a).events) if (e.t === 'mine') break; else if (e.t === 'hurt' && e.i > 0) { how.add('they hit each other'); break } break }
    const r = step(T, a); let cr = 0
    for (const e of r.events) { if (e.t === 'crash') cr = 1; if (e.t === 'hurt' && e.i > 0) { const f = S.foes.find((x) => x.i === e.i); if (f) hit.add(f.k); if (e.x > 1) dbl++; if (cr) how.add('crash') } if (e.t === 'shield') sh = 1; if (e.t === 'power') pow = 1 }
    T = r.state
  }
  const gone = DIST[from * N + T.me.c], n0 = near(S, from), n1 = near(S, T.me.c)
  const where = gone === 0 ? 'hold' : (gone < 3 ? 'edge ' : 'run ') + (n1 < n0 ? 'in' : n1 > n0 ? 'out' : 'across')
  return where + (hit.size ? ', hit ' + [...hit].sort().join('+') : '') + (dbl ? ' down the barrel' : '') + (how.size ? ', ' + [...how].sort().join(', ') : '') + (sh ? ', shield' : '') + (pow ? ', power' : '')
}
