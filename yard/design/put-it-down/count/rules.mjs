// COUNT: all the rules. A turn is a bar of four beats with two rows, ABOVE (0) and BELOW (1). Plain JSON in, plain JSON out.
//
// A cell of a card says what one person does on one beat:
//   h heave   s say   p push (his act on this beat does not happen)   r breathe   b brace   back let go
//   off: his hands are off the piano. Without it they are on. A bare cell is a wind-up: hands on, nothing done.
export const ABOVE = 0, BELOW = 1, BEATS = 4, HAND = 5
export const ROW = ['Above', 'Below']

export const CARDS = {
  heave: { name: 'Heave', cells: [{}, { h: 2 }] },
  up: { name: 'Up', cells: [{ h: 1 }] },
  no: { name: 'Say no', cells: [{ s: 2 }] },
  push: { name: 'Push', cells: [{ p: 3, off: 1 }] },
  breathe: { name: 'Breathe', cells: [{ r: 3, off: 1 }, { r: 3, off: 1 }] },
  brace: { name: 'Brace', cells: [{ b: 1 }, { b: 1 }] },
  // in step
  both: { name: 'Both heave', both: 1, cells: [{ h: 2 }] },
  runup: { name: 'Run-up', cells: [{}, {}, { h: 5 }] },
  swing: { name: 'Swing', stays: 1, grows: 'step', cells: [{ h: 1 }] },
  // words
  chorus: { name: 'Chorus', both: 1, cells: [{ s: 1 }] },
  refrain: { name: 'Refrain', stays: 1, grows: 'heard', cells: [{ s: 1 }] },
  swear: { name: 'Swear', cells: [{ h: 1, s: 2 }] },
  // alone
  stubborn: { name: 'Stubborn', stays: 1, grows: 'alone', cells: [{ h: 1 }] },
  strap: { name: 'Strap', stays: 1, cells: [{ b: 1 }, { b: 1 }] },
  letgo: { name: 'Let go', cells: [{ back: 1, off: 1 }] },
  digin: { name: 'Dig in', cells: [{}, { h: 1, dig: 2 }] },
  // always there, whatever was drawn
  lift: { name: 'LIFT', both: 1, always: 1, cells: [{ lift: 1 }] },
  off: { name: 'Hands off', always: 1, cells: [{ off: 1 }] },
}

export const DECKS = {
  plain: ['heave', 'heave', 'heave', 'heave', 'up', 'no', 'no', 'push', 'push', 'breathe', 'brace'],
  step: ['heave', 'heave', 'both', 'both', 'swing', 'swing', 'runup', 'no', 'push', 'push', 'breathe'],
  words: ['heave', 'heave', 'no', 'chorus', 'chorus', 'refrain', 'refrain', 'swear', 'swear', 'push', 'breathe'],
  alone: ['heave', 'heave', 'stubborn', 'stubborn', 'strap', 'digin', 'digin', 'letgo', 'letgo', 'push', 'breathe'],
}

// The people of the floor. `plan` gives the beats of a bar from the number of the bar, so the next bar can be seen as well.
export const PEOPLE = {
  sitter: { name: 'Sitter', will: 18, n: 2, plan: (f, t) => [{ kind: 'sit', beat: [2, 0, 1][(t + f.at) % 3], len: 2 }] },
  grabber: { name: 'Grabber', will: 20, n: 5, plan: (f, t) => (f.twice ? [0, 2] : [0]).map((k) => ({ kind: 'grab', beat: (f.at + t + k) % 4, len: 1, row: (f.at + t + 1 + k / 2) % 2 })) },
  puller: { name: 'Puller', will: 28, n: 9, plan: (f, t) => [{ kind: 'pull', beat: (f.at + 3 * t) % 4, len: 1 }] },
  watcher: { name: 'Watcher', will: 28, n: 6, plan: (f, t) => [0, 2].map((b) => ({ kind: 'look', beat: b + (f.at + t) % 2, len: 1 })) },
  keeper: {
    name: 'Keeper', will: 85, n: 6, plan: (f, t, last) => [
      ...last.map((beat) => ({ kind: 'sit', beat, len: 1, n: 1 })),
      { kind: 'grab', beat: (f.at + t) % 4, len: 1, row: t % 2 },
      { kind: 'pull', beat: (f.at + t + 2) % 4, len: 1, n: 9 },
    ],
  },
}

export const FIGHTS = {
  first: { goal: 40, people: ['sitter', 'grabber'] },
  hard: { goal: 72, people: ['puller', 'watcher', 'grabber'] },
  boss: { goal: 72, people: ['keeper'] },
}
export const HEALTH = 30, FALL = 6, SLIP = 3, ALONE = [2, 1], GOOD = { h: [0, 1], s: [1, 0], p: [1, 0] }

const roll = (s) => { s.rng = (s.rng + 0x6D2B79F5) | 0; let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const shuffle = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(roll(s) * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a }

export function start({ seed = 1, fight = 'first', deck = 'plain', health = HEALTH } = {}) {
  const f = FIGHTS[fight], s = { rng: seed | 0, fight, turn: 0, health, max: Math.max(HEALTH, health), pos: 0, goal: f.goal, last: [3], quiet: 0, alone: [0, 0], over: null, lays: [], stays: [], hand: [], drop: [] }
  s.pile = shuffle(s, (Array.isArray(deck) ? deck : DECKS[deck]).map((card, id) => ({ id, card })))
  s.people = f.people.map((kind) => ({ kind, will: PEOPLE[kind].will, n: PEOPLE[kind].n, at: Math.floor(roll(s) * 12) }))
  if (fight === 'first') { s.people[0].at = 0; s.people[1].at = 1 } else for (const f of s.people) { f.twice = 1; if (f.kind === 'grabber') f.n = 8 }
  s.marks = marks(s); deal(s)
  return s
}
function marks(s, turn = s.turn, last = s.last) {
  return s.people.flatMap((f, who) => f.will > 0 ? PEOPLE[f.kind].plan(f, turn, last).map((m) => ({ who, n: f.n, ...m })) : [])
}
function deal(s) { while (s.hand.length < HAND) { if (!s.pile.length) { if (!s.drop.length) return; s.pile = shuffle(s, s.drop); s.drop = [] } s.hand.push(s.pile.pop()) } }

export const over = (s) => s.over
const spots = (card, row) => card.both ? [0, 1] : [row]
const free = (s, card, row, beat) => !s.lays.some((l) => { const c = CARDS[l.card]; return l.beat < beat + card.cells.length && beat < l.beat + c.cells.length && (c.both || card.both || l.row === row) })

// Keys: `<id>@<row><beat>` lays a card of the hand, `lift@<beat>` and `off@<row><beat>` what is always there, `end` plays the bar.
export function legal(s) {
  if (s.over) return []
  const out = []
  const put = (id, name) => {
    const card = CARDS[name]
    for (const row of card.both ? [0] : [0, 1]) for (let beat = 0; beat + card.cells.length <= BEATS; beat++)
      if (free(s, card, row, beat)) out.push({ key: id + '@' + row + beat, kind: name === 'off' ? 'off' : name === 'lift' ? 'lift' : 'card', text: `${card.name}, ${card.both ? 'both' : ROW[row]}, on ${beat + 1}` })
  }
  for (const c of s.hand) put(c.id, c.card)
  if (!s.lays.some((l) => l.card === 'lift')) put('lift', 'lift')
  put('off', 'off')
  out.push({ key: 'end', kind: 'end', text: 'Play the bar' })
  return out
}

export function step(s, key) {
  if (s.over) return { state: s, events: [] }
  if (key === 'end') return end(s)
  const [id, at] = key.split('@'), row = +at[0], beat = +at[1]
  if (id === 'lift' || id === 'off') return { state: { ...s, lays: [...s.lays, { card: id, row, beat }] }, events: [] }
  const c = s.hand.find((h) => h.id === +id)
  if (!c || !free(s, CARDS[c.card], row, beat)) throw new Error('not allowed: ' + key)
  return { state: { ...s, hand: s.hand.filter((h) => h !== c), lays: [...s.lays, { id: c.id, card: c.card, row, beat }] }, events: [] }
}
// Take back what was laid as number i of the bar.
export function take(s, i) {
  const l = s.lays[i], lays = s.lays.filter((_, k) => k !== i)
  return { ...s, lays, hand: l.id === undefined ? s.hand : [...s.hand, { id: l.id, card: l.card }] }
}

// Who does what on which beat: a card laid now covers what stays there.
export function grid(s) {
  const g = [[null, null, null, null], [null, null, null, null]]
  for (const from of [s.stays, s.lays]) for (const l of from) { const c = CARDS[l.card]; for (const row of spots(c, l.row)) c.cells.forEach((cell, k) => { g[row][l.beat + k] = { cell, plus: l.plus || 0, from: l } }) }
  return g
}

// The bar, beat by beat; what was counted, and who held it alone, goes on over the bar line.
// First they speak and push, then they heave, then the people act, then the weight is felt.
export function bar(s) {
  const g = grid(s), will = s.people.map((f) => f.will), off = new Set(), beats = [], alone = [...s.alone], held = [0, 0], grown = new Map(), heaved = []
  let health = s.health, pos = s.pos, quiet = s.quiet, won = false
  for (let b = 0; b < BEATS && !won && health > 0; b++) {
    const two = [g[0][b], g[1][b]], on = two.map((c) => !c?.cell.off), e = { b, on, up: 0, h: [0, 0], said: [0, 0], pushed: [0, 0], hurt: [], acts: [], gone: [], reached: [] }
    const here = s.marks.filter((m) => m.beat <= b && b < m.beat + m.len && will[m.who] > 0 && !off.has(m))
    // speak, push, let go
    for (const row of [0, 1]) { const c = two[row]; if (!c) continue; if (c.cell.s) e.said[row] = c.cell.s + c.plus + GOOD.s[row]; if (c.cell.p) e.pushed[row] = c.cell.p + GOOD.p[row] }
    const word = (e.said[0] + e.said[1]) * (e.said[0] && e.said[1] ? 2 : 1), push = (e.pushed[0] + e.pushed[1]) * (e.pushed[0] && e.pushed[1] ? 2 : 1)
    const back = two.some((c) => c?.cell.back)
    e.twice = !!(e.said[0] && e.said[1])
    for (const who of new Set(here.map((m) => m.who))) {
      const mine = here.filter((m) => m.who === who), n = word + push + (back ? mine[0].n : 0)
      if (n) { will[who] = Math.max(0, will[who] - n); e.reached.push({ who, n }) }
      if (will[who] <= 0) e.gone.push(who)
      if (push || back) for (const m of mine) { off.add(m); e.acts.push({ who, kind: m.kind, n: 0, missed: 1 }) }
    }
    if (e.reached.length) for (const c of two) if (c && CARDS[c.from.card].grows === 'heard') grown.set(c.from, (grown.get(c.from) || 0) + 1)
    const now = here.filter((m) => will[m.who] > 0 && !off.has(m))
    // heave
    for (const row of [0, 1]) { const c = two[row]?.cell; const n = !c ? 0 : c.lift ? quiet : c.h ? c.h + two[row].plus + (c.dig ? c.dig * held[row] : 0) : 0; if (n) e.h[row] = n + GOOD.h[row] }
    e.step = !!(e.h[0] && e.h[1])
    const sits = now.find((m) => m.kind === 'sit'), heave = (e.h[0] + e.h[1]) * (e.step ? 2 : 1)
    if (heave && sits) { e.stopped = heave; e.acts.push({ who: sits.who, kind: 'sit', n: sits.n }) }
    else if (heave) { e.up = heave; pos = Math.min(s.goal, pos + heave); if (e.step) for (const c of two) if (CARDS[c.from.card].grows === 'step') grown.set(c.from, (grown.get(c.from) || 0) + 1) }
    if (heave) heaved.push(b)
    won = pos >= s.goal || will.every((w) => w <= 0)
    if (!won) {
      for (const m of now) {
        if (m.kind === 'look' && e.up) { health -= m.n; e.hurt.push({ n: m.n, why: 'look' }); e.acts.push({ who: m.who, kind: 'look', n: m.n }) }
        if (m.kind === 'grab') { const hit = on[m.row] && !two[m.row]?.cell.b; if (hit) { health -= m.n; e.hurt.push({ n: m.n, why: 'grab', row: m.row }) } e.acts.push({ who: m.who, kind: 'grab', row: m.row, n: hit ? m.n : 0 }) }
        if (m.kind === 'pull') { const hit = !(on[0] && on[1]), n = hit ? Math.min(pos, m.n) : 0; pos -= n; e.down = n; e.acts.push({ who: m.who, kind: 'pull', n }) }
      }
      // the weight
      if (!on[0] && !on[1]) { e.fall = 1; health -= FALL; e.hurt.push({ n: FALL, why: 'fall' }); pos = Math.max(0, pos - SLIP) }
      for (const row of [0, 1]) {
        if (!on[row] || on[1 - row]) { alone[row] = 0; continue }
        held[row]++
        if (two[row]?.cell.b) continue
        const n = ALONE[row] * 2 ** alone[row]++ + (sits ? sits.n : 0); health -= n; e.hurt.push({ n, why: 'alone', row })
      }
      for (const c of two) if (c?.cell.r && health > 0) { const n = Math.min(s.max - health, c.cell.r); health += n; e.rest = (e.rest || 0) + n }
    }
    quiet = e.quiet = two[0] || two[1] ? 0 : quiet + 1
    health = Math.max(0, health)
    beats.push(Object.assign(e, { health, pos, will: [...will] }))
  }
  // the piano is heavy: each bar takes one more of their strength than the bar before
  let weight = 0
  if (!won && health > 0) { weight = Math.min(health, s.turn); health -= weight }
  for (const l of [...s.stays, ...s.lays]) if (CARDS[l.card].grows === 'alone' && held[l.row]) grown.set(l, held[l.row])
  return { health, pos, will, beats, heaved, grown, weight, quiet, alone, over: won ? 'won' : health <= 0 ? 'lost' : null }
}

function end(s) {
  const r = bar(s), n = { ...s, health: r.health, pos: r.pos, people: s.people.map((f, i) => ({ ...f, will: r.will[i] })), over: r.over, lays: [] }
  const grow = (l) => r.grown.has(l) ? { ...l, plus: (l.plus || 0) + r.grown.get(l) } : l
  if (r.over) { n.stays = s.stays.map(grow); return { state: n, events: r.beats } }
  const kept = s.lays.filter((l) => CARDS[l.card].stays), under = (o) => kept.some((l) => l.row === o.row && l.beat < o.beat + CARDS[o.card].cells.length && o.beat < l.beat + CARDS[l.card].cells.length)
  const card = (l) => ({ id: l.id, card: l.card })
  n.drop = [...s.drop, ...s.hand, ...s.lays.filter((l) => l.id !== undefined && !CARDS[l.card].stays).map(card), ...s.stays.filter(under).map(card)]
  n.stays = [...s.stays.filter((o) => !under(o)), ...kept].map(grow)
  n.hand = []; n.pile = [...s.pile]; n.turn++; n.last = r.heaved; n.quiet = r.quiet; n.alone = r.alone
  n.marks = marks(n); deal(n)
  return { state: n, events: r.beats }
}

// What 'end' would do now: the same bar, and the beats the people have next time.
export function forecast(s) {
  const r = bar(s)
  const next = r.over ? [] : marks({ ...s, people: s.people.map((f, i) => ({ ...f, will: r.will[i] })) }, s.turn + 1, r.heaved)
  return { health: r.health, pos: r.pos, will: r.will, beats: r.beats, weight: r.weight, quiet: r.quiet, over: r.over, next }
}
