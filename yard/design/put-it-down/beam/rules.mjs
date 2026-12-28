// The piano as a beam, seen from the side: nine places, 0 beside the man (below), 8 beside the woman (above).
// h[0] is how high he holds his end, h[1] hers. An end that touches the floor is put down, and the fight is lost.
// Plain JSON in, plain JSON out; step() never changes its input.
export const PLACES = 9, MID = 4, TOP = 7, START = 4
export const STRENGTH = [4, 3], OWN = 2                 // OWN: what the piano itself weighs on each end
export const own = (s) => OWN + Math.floor((s.turn - 1) / TIRE)  // and it gets 1 heavier every TIRE turns: arms tire
const TIRE = 4
const other = (e) => 1 - e
const endPlace = (e) => (e ? PLACES - 1 : 0)
export const halfOf = (p) => (p < MID ? 0 : p > MID ? 1 : -1)

export const KINDS = {
  sitter: { name: 'Sitter', wants: 'wants to sit down', weight: 2, grip: 2, pat: 34 },
  piler: { name: 'Piler', wants: 'wants a shelf', weight: 2, grip: 2, pat: 28 },
  listener: { name: 'Listener', wants: 'wants to hear it', weight: 2, grip: 3, pat: 32 },
  child: { name: 'Child', wants: 'wants to jump on it', weight: 1, grip: 1, pat: 14 },
  keeper: { name: 'Keeper', wants: 'wants it on his planks', weight: 3, grip: 3, pat: 44 },
  box: { name: 'Box', weight: 1, grip: 1, pat: 0 },
}

// who pays: cost [his, hers]. `aim` asks for somebody on the piano. `stays`: it holds for the whole fight.
export const CARDS = {
  heave: { name: 'Heave', cost: [2, 0], text: 'His end up 3' },
  give: { name: 'Give way', cost: [0, 0], who: 0, text: 'His end down 2' },
  shove: { name: 'Shove', cost: [1, 0], text: 'The one nearest him goes 4 places up' },
  brace: { name: 'Brace', cost: [1, 0], text: 'He holds 4 more this turn' },
  hoist: { name: 'Hoist', cost: [0, 1], text: 'Her end up 2' },
  dip: { name: 'Dip', cost: [0, 0], who: 1, text: 'Her end down 1. Draw 1' },
  startle: { name: 'Startle', cost: [0, 1], aim: true, text: 'One lets go: slides at any slope' },
  stop: { name: 'Foot in', cost: [0, 1], text: 'Nothing falls off her end this turn' },
  shoulder: { name: 'Shoulder in', cost: [1, 0], text: 'Nothing falls off his end this turn' },
  seesaw: { name: 'Seesaw', cost: [1, 1], text: 'The two ends change heights' },
  rhythm: { name: 'Swing', cost: [0, 0], who: 1, stays: true, text: 'Each time it tips over: draw 1, he gets 1 strength' },
  wax: { name: 'Wax', cost: [0, 1], stays: true, text: 'Every slide counts 3 further' },
  crate: { name: 'Toolbox', cost: [0, 0], who: 0, text: 'Put a box on at his end' },
  round: { name: 'Round again', cost: [1, 0], stays: true, text: 'A box that falls off gets on again at the other end' },
  slam: { name: 'Slam', cost: [2, 0], text: 'Both ends down 1. All on it lose 2 for each box on it' },
  play: { name: 'Play', cost: [0, 1], text: 'All on it lose 2, or 5 while it is level' },
  level: { name: 'Level', cost: [0, 1], text: 'Both ends go to the height between' },
  straps: { name: 'Straps', cost: [1, 0], stays: true, text: 'Both hold 1 more, every turn' },
  tune: { name: 'Tune', cost: [0, 1], stays: true, text: 'A turn that ends level: all on it lose 2, then 1 more each time' },
}
for (const c of Object.values(CARDS)) c.who ??= c.cost[0] && c.cost[1] ? 2 : c.cost[0] ? 0 : 1

export const DECKS = {
  plain: ['heave', 'heave', 'give', 'shove', 'brace', 'hoist', 'hoist', 'dip', 'startle', 'stop'],
  swing: ['heave', 'give', 'shove', 'hoist', 'hoist', 'dip', 'stop', 'shoulder', 'seesaw', 'seesaw', 'rhythm', 'wax'],
  boxes: ['heave', 'give', 'brace', 'hoist', 'hoist', 'dip', 'stop', 'crate', 'crate', 'round', 'slam', 'straps', 'heave'],
  music: ['heave', 'brace', 'brace', 'hoist', 'hoist', 'dip', 'startle', 'level', 'play', 'play', 'straps', 'tune'],
}
export const FIGHTS = {
  first: [['sitter', 0, 26], ['piler', 1, 22]],
  hard: [['sitter', 1], ['listener', 0], ['piler', 0]],
  boss: [['keeper', 0], ['child', 1, 18], ['piler', 1, 20]],
}

// ---- small helpers on a state that is ours to change
function clone(s) {
  const t = { ...s, h: [s.h[0], s.h[1]], floor: [s.floor[0], s.floor[1]], str: [s.str[0], s.str[1]], hold: [s.hold[0], s.hold[1]], stop: [s.stop[0], s.stop[1]], stay: { ...s.stay }, hand: s.hand.slice(), draw: s.draw.slice(), discard: s.discard.slice(), who: new Array(s.who.length) }
  for (let i = 0; i < s.who.length; i++) { const w = s.who[i]; t.who[i] = { ...w, plan: w.plan && { ...w.plan } } }
  return t
}
function rand(s, n) { let x = (s.rng = (s.rng + 0x6d2b79f5) | 0); x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) % n }
function shuffle(s, a) { for (let i = a.length - 1; i > 0; i--) { const j = rand(s, i + 1); [a[i], a[j]] = [a[j], a[i]] } return a }
export const slope = (s) => s.h[1] - s.h[0]              // above 0: it slopes down to him
export const at = (s, p) => s.who.find((w) => w.place === p)
export const people = (s) => s.who.filter((w) => w.kind !== 'box')

function firstFree(s, end, from = 0) {
  for (let i = from; i < PLACES; i++) { const p = end ? PLACES - 1 - i : i; if (!at(s, p)) return p }
  return -1
}
function lose(s, w, n, ev, why) {
  if (w.kind === 'box' || n <= 0 || w.pat <= 0) return
  w.pat = Math.max(0, w.pat - n)
  ev.push({ t: 'lose', id: w.id, n, why, left: w.pat })
}
function gone(s, ev) {
  for (const w of s.who) if (w.kind !== 'box' && w.pat <= 0) ev.push({ t: 'gone', id: w.id })
  s.who = s.who.filter((w) => w.kind === 'box' || w.pat > 0)
}
function draw(s, n, ev) {
  for (let i = 0; i < n && s.hand.length < 9; i++) {
    if (!s.draw.length) { if (!s.discard.length) return; s.draw = shuffle(s, s.discard); s.discard = [] }
    s.hand.push(s.draw.pop()); ev.push({ t: 'draw' })
  }
}
function putOn(s, w, p) { w.place = p; w.side = -1 }
function newBox(s) { const w = { id: s.next++, kind: 'box', place: -1, side: -1, weight: 1, grip: 1, pat: 0, max: 0, plan: null }; s.who.push(w); return w }

// One runs `dir` (-1 to him, +1 to her) until something stops him. Whoever is run into loses as much as he came far,
// the runner too, and the one who was hit lets go.
function run(s, w, dir, most, ev, loose) {
  const from = w.place; let n = 0
  const end = dir < 0 ? 0 : 1
  while (n < most) {
    const p = w.place + dir
    if (p < 0 || p >= PLACES) {
      if (s.stop[end]) { const far = n ? n + s.stay.wax * 3 : 0; ev.push({ t: 'slide', id: w.id, from, to: w.place, stop: true }); lose(s, w, far, ev, 'stop'); return }
      n++; const far = n + s.stay.wax * 3
      ev.push({ t: 'slide', id: w.id, from, to: p, off: end }); w.place = -1; w.side = end
      for (const x of s.who) if (x !== w && x.side === end && x.place < 0 && x.kind !== 'box') { lose(s, x, far, ev, 'under'); if (x.kind === 'keeper' && s.floor[end] > 0) { s.floor[end]--; ev.push({ t: 'plank', end, n: -1 }) } if (x.kind === 'piler') x.round = true }
      if (w.kind === 'box') { s.who = s.who.filter((x) => x !== w); if (s.stay.round) s.back.push(other(end)) } else { lose(s, w, far, ev, 'fall'); w.plan = { do: w.kind === 'keeper' ? 'plank' : 'on', end }; w.weight = KINDS[w.kind].weight }
      return
    }
    const b = at(s, p)
    if (b) {
      ev.push({ t: 'slide', id: w.id, from, to: w.place, hit: n ? b.id : undefined })
      if (n) { const far = n + s.stay.wax * 3; lose(s, b, far, ev, 'hit'); lose(s, w, far, ev, 'hit'); loose.add(b.id) }
      return
    }
    w.place = p; n++
  }
  if (n) ev.push({ t: 'slide', id: w.id, from, to: w.place })
}
// Everything that cannot hold on at this slope goes, the lowest first, until nothing moves any more.
function slide(s, ev, loose = new Set()) {
  const k = slope(s); if (!k) return
  const dir = k > 0 ? -1 : 1, steep = Math.abs(k)
  for (let again = true, guard = 0; again && guard < 60; guard++) {
    again = false
    const row = s.who.filter((w) => w.place >= 0).sort((a, b) => (a.place - b.place) * -dir)
    for (const w of row) {
      if (w.grip > steep && !loose.has(w.id) && !w.loose) continue
      const p = w.place + dir, b = p >= 0 && p < PLACES && at(s, p)
      if (b || ((p < 0 || p >= PLACES) && s.stop[dir < 0 ? 0 : 1])) continue
      const had = loose.size
      run(s, w, dir, 99, ev, loose); again = true
      if (loose.size !== had) break
    }
  }
}
function tip(s, end, by, ev, before = slope(s)) {
  const h = Math.max(s.floor[end] + 1, Math.min(TOP, s.h[end] + by))
  if (h !== s.h[end]) { ev.push({ t: 'tip', end, from: s.h[end], to: h }); s.h[end] = h }
  tipped(s, before, ev)
}
function tipped(s, before, ev) {
  const now = slope(s)
  if (now && s.lean && Math.sign(now) !== s.lean && s.stay.rhythm) { draw(s, s.stay.rhythm, ev); s.str[0] += s.stay.rhythm; ev.push({ t: 'swing' }) }
  if (now) s.lean = Math.sign(now)
  slide(s, ev); gone(s, ev); done(s, ev)
}
function done(s, ev) { if (!s.end && !people(s).length) { s.end = 'won'; ev.push({ t: 'won' }) } }

// ---- what the people of the floor mean to do: shown before the player moves
function plan(s) {
  const k = slope(s), low = k > 0 ? 0 : k < 0 ? 1 : -1, steep = Math.abs(k)
  for (const w of s.who) {
    if (w.kind === 'box') continue
    const on = w.place >= 0
    if (w.kind === 'piler') {
      w.plan = { do: 'box', end: w.side, deep: rand(s, 2) }
    } else if (w.kind === 'keeper') {
      if (on) w.plan = { do: 'off', end: w.place > MID ? 0 : 1 }
      else { w.n = (w.n ?? 0) + 1; w.plan = w.n % 3 === 0 || !s.who.some((x) => x !== w && x.kind !== 'box') ? { do: 'on', end: w.side } : { do: 'plank', end: w.side } }
    } else if (!on) {
      w.plan = steep >= w.grip && low === w.side ? { do: 'pull', end: w.side } : { do: 'on', end: w.side }
    } else if (w.kind === 'sitter') w.plan = { do: 'settle' }
    else if (w.kind === 'listener') w.plan = { do: 'walk', end: k ? other(low) : w.place > MID ? 0 : 1 }
    else if (w.kind === 'child') { w.n = (w.n ?? 0) + 1; w.plan = w.n % 2 ? { do: 'jump' } : { do: 'run', end: w.place > MID ? 0 : 1 } }
  }
}
function act(s, w, ev, load) {
  const p = w.plan; if (!p) return
  if (p.do === 'on') { const q = firstFree(s, p.end); if (q >= 0) { putOn(s, w, q); ev.push({ t: 'on', id: w.id, place: q }) } }
  else if (p.do === 'pull') { load[p.end] += w.weight; ev.push({ t: 'pull', id: w.id, end: p.end }) }
  else if (p.do === 'box') { const q = firstFree(s, p.end, p.deep); if (q >= 0) { const b = newBox(s); b.place = q; ev.push({ t: 'box', id: w.id, box: b.id, place: q, end: p.end }) } w.side = other(p.end); ev.push({ t: 'round', id: w.id, end: w.side }) }
  else if (p.do === 'settle' && w.weight < 4) { w.weight++; ev.push({ t: 'settle', id: w.id, weight: w.weight }) }
  else if (p.do === 'walk' || p.do === 'run') {
    const dir = p.end ? 1 : -1; let q = w.place; const most = p.do === 'run' ? 8 : 3
    for (let i = 0; i < most; i++) { const r = q + dir; if (r < 0 || r >= PLACES || at(s, r)) break; q = r }
    ev.push({ t: 'walk', id: w.id, from: w.place, to: q }); w.place = q
  } else if (p.do === 'jump') { const e = halfOf(w.place); if (e >= 0) load[e] += 3; ev.push({ t: 'jump', id: w.id, end: e }) }
  else if (p.do === 'plank') { s.floor[p.end]++; ev.push({ t: 'plank', id: w.id, end: p.end, n: 1 }) }
  else if (p.do === 'off') { w.place = -1; w.side = p.end; ev.push({ t: 'off', id: w.id, end: p.end }) }
}
export function loadOf(s) { const l = [own(s), own(s)]; for (const w of s.who) if (w.place >= 0) { const e = halfOf(w.place); if (e >= 0) l[e] += w.weight } return l }

function endTurn(s, ev) {
  const load = [0, 0]
  for (const w of s.who.slice()) { ev.push({ t: 'turn', id: w.id }); act(s, w, ev, load) }
  const l = loadOf(s)
  for (const e of [0, 1]) {
    const heavy = l[e] + load[e], held = s.str[e] + s.hold[e] + s.stay.straps, d = Math.max(0, heavy - held)
    ev.push({ t: 'weigh', end: e, heavy, held, d })
    if (d || s.h[e] <= s.floor[e]) { const to = Math.max(s.floor[e], s.h[e] - d); ev.push({ t: 'tip', end: e, from: s.h[e], to, sink: true }); s.h[e] = to }
  }
  if (s.h[0] <= s.floor[0] || s.h[1] <= s.floor[1]) { s.end = 'lost'; ev.push({ t: 'lost', end: s.h[0] <= s.floor[0] ? 0 : 1 }); return }
  slide(s, ev); gone(s, ev)
  if (s.stay.tune && slope(s) === 0) { ev.push({ t: 'music' }); for (const w of s.who) if (w.place >= 0) lose(s, w, s.stay.tune * 2 + s.played, ev, 'music'); s.played++; gone(s, ev) }
  done(s, ev); if (s.end) return
  for (const e of s.back.splice(0)) { const q = firstFree(s, e); if (q >= 0) { const b = newBox(s); b.place = q; ev.push({ t: 'box', box: b.id, place: q, end: e }) } }
  for (const w of s.who) w.loose = false
  s.turn++; s.str = STRENGTH.slice(); s.hold = [0, 0]; s.stop = [false, false]
  s.discard.push(...s.hand); s.hand = []; draw(s, 5, ev); plan(s)
}

const DO = {
  heave: (s, ev) => tip(s, 0, 3, ev), give: (s, ev) => tip(s, 0, -2, ev), hoist: (s, ev) => tip(s, 1, 2, ev),
  dip: (s, ev) => { tip(s, 1, -1, ev); draw(s, 1, ev) },
  shove: (s, ev) => { const w = s.who.filter((x) => x.place >= 0).sort((a, b) => a.place - b.place)[0]; if (!w) return; const loose = new Set(); run(s, w, 1, 4, ev, loose); slide(s, ev, loose); gone(s, ev); done(s, ev) },
  brace: (s) => { s.hold[0] += 4 }, stop: (s) => { s.stop[1] = true }, shoulder: (s) => { s.stop[0] = true },
  startle: (s, ev, w) => { w.loose = true; ev.push({ t: 'loose', id: w.id }); slide(s, ev); gone(s, ev); done(s, ev) },
  seesaw: (s, ev) => { const [a, b] = s.h, k = slope(s); const na = Math.max(s.floor[0] + 1, b), nb = Math.max(s.floor[1] + 1, a); ev.push({ t: 'tip', end: 0, from: a, to: na }, { t: 'tip', end: 1, from: b, to: nb }); s.h = [na, nb]; tipped(s, k, ev) },
  level: (s, ev) => { const k = slope(s), m = Math.max(Math.ceil((s.h[0] + s.h[1]) / 2), s.floor[0] + 1, s.floor[1] + 1); ev.push({ t: 'tip', end: 0, from: s.h[0], to: m }, { t: 'tip', end: 1, from: s.h[1], to: m }); s.h = [m, m]; tipped(s, k, ev) },
  crate: (s, ev) => { const q = firstFree(s, 0); if (q >= 0) { const b = newBox(s); b.place = q; ev.push({ t: 'box', box: b.id, place: q, end: 0 }); slide(s, ev); gone(s, ev); done(s, ev) } },
  slam: (s, ev) => { const n = s.who.filter((w) => w.kind === 'box' && w.place >= 0).length; const k = slope(s); for (const e of [0, 1]) { const to = Math.max(s.floor[e] + 1, s.h[e] - 1); ev.push({ t: 'tip', end: e, from: s.h[e], to }); s.h[e] = to } ev.push({ t: 'slam' }); for (const w of s.who) if (w.place >= 0) lose(s, w, 2 * n, ev, 'slam'); gone(s, ev); tipped(s, k, ev) },
  play: (s, ev) => { const n = slope(s) === 0 ? 5 : 2; ev.push({ t: 'music' }); for (const w of s.who) if (w.place >= 0) lose(s, w, n, ev, 'music'); gone(s, ev); done(s, ev) },
}

// ---- what the page and the players use
export function start({ seed = 1, fight = 'first', deck = 'plain', health = START } = {}) {
  const s = { seed, fight, deck, rng: (seed * 2654435761) | 0, turn: 1, h: [health, health], floor: [0, 0], str: STRENGTH.slice(), hold: [0, 0], stop: [false, false], lean: 0, played: 0, back: [], stay: { wax: 0, straps: 0, rhythm: 0, tune: 0, round: 0 }, who: [], hand: [], draw: [], discard: [], next: 1, end: null }
  for (const [kind, side, pat] of FIGHTS[fight]) { const k = KINDS[kind]; s.who.push({ id: s.next++, kind, place: -1, side, weight: k.weight, grip: k.grip, pat: pat ?? k.pat, max: pat ?? k.pat, plan: null, loose: false }) }
  s.draw = shuffle(s, DECKS[deck].map((c, i) => c + ':' + i)); draw(s, 5, []); plan(s)
  return s
}
export const cardOf = (c) => CARDS[c.slice(0, c.indexOf(':'))]
export const idOf = (c) => c.slice(0, c.indexOf(':'))
export function legal(s) {
  if (s.end) return []
  const out = []
  for (const e of [0, 1]) if (s.str[e] > 0) {
    if (s.h[e] < TOP) out.push({ key: (e ? 'w' : 'm') + '+', kind: 'lift', text: (e ? 'Her' : 'His') + ' end up 1' })
    if (s.h[e] - 1 > s.floor[e]) out.push({ key: (e ? 'w' : 'm') + '-', kind: 'lower', text: (e ? 'Her' : 'His') + ' end down 1' })
  }
  for (const c of s.hand) {
    const k = cardOf(c); if (k.cost[0] > s.str[0] || k.cost[1] > s.str[1] || (idOf(c) === 'shove' && !s.who.some((w) => w.place >= 0))) continue
    if (k.aim) { for (const w of s.who) if (w.place >= 0 && w.kind !== 'box') out.push({ key: c + '@' + w.id, kind: 'card', card: c, aim: w.id, text: k.text }) } else out.push({ key: c, kind: 'card', card: c, text: k.text })
  }
  out.push({ key: 'end', kind: 'end', text: 'End turn' })
  return out
}
export function step(state, key) {
  const s = clone(state), ev = []; s.back = state.back.slice()
  if (s.end) return { state: s, events: ev }
  if (key === 'end') { endTurn(s, ev); return { state: s, events: ev } }
  if (key.length === 2) {
    const e = key[0] === 'w' ? 1 : 0, by = key[1] === '+' ? 1 : -1
    if (s.str[e] < 1) throw new Error('not legal: ' + key)
    s.str[e]--; tip(s, e, by, ev); return { state: s, events: ev }
  }
  const [c, aim] = key.split('@'), i = s.hand.indexOf(c), k = i >= 0 && cardOf(c)
  if (!k || k.cost[0] > s.str[0] || k.cost[1] > s.str[1]) throw new Error('not legal: ' + key)
  s.str[0] -= k.cost[0]; s.str[1] -= k.cost[1]; s.hand.splice(i, 1)
  ev.push({ t: 'card', card: c })
  const name = idOf(c)
  if (k.stays) s.stay[name === 'straps' ? 'straps' : name]++; else s.discard.push(c)
  if (DO[name]) DO[name](s, ev, aim && s.who.find((w) => w.id === +aim))
  return { state: s, events: ev }
}
export const forecast = (s) => step(s, 'end')
export const over = (s) => s.end
