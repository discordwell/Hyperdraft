// Up or down: all the rules. Plain state in, plain state out; the only chance is the order of the deck.
// In the air a thing is paid for with ARMS, on the floor with HANDS.

export const REACH = 2          // beside: at most this far from the middle of the piano
export const HOLD = { ida: 1, bo: 2 }  // arms, at the end of a turn in the air
export const LIFT = 2           // arms of each, to take it up
export const LET_GO = 1         // arms, for one hand off the piano while it is up
export const DROP = 8           // nerve, when an arm gives out
export const SEAL = 4           // nerve, for each seal torn by lifting
export const REST = 3           // arms back at the end of a turn standing, for each hand that did nothing
export const STAND = 4          // nerve, for every turn in a row it stands after the first: 4, 8, 12
export const WALK = 2           // arms of each, for one step without a card
export const HANDSIZE = 5
export const MOVERS = ['ida', 'bo']

// cost: hands of each. A card with `arms` instead is a carrying card: only in the air. `on`: who it is aimed at.
export const CARDS = {
  stride: { name: 'Stride', arms: { ida: 2, bo: 2 }, steps: 3, text: 'Walk 3.' },
  heave: { name: 'Heave', arms: { ida: 0, bo: 5 }, steps: 4, text: 'Walk 4. Bo bears it alone.' },
  no: { name: 'Say no', hands: { ida: 1 }, on: 'any', want: 4, text: 'Want -4, however far off.' },
  shoulder: { name: 'Shoulder', hands: { bo: 1 }, on: 'beside', want: 3, push: 4, text: 'One beside: want -3, and back 4.' },
  hum: { name: 'Hum', hands: { ida: 1 }, calm: 6, text: 'Calm 6.' },
  spit: { name: 'Breather', hands: { bo: 1 }, floor: true, rest: { ida: 2, bo: 4 }, text: 'Standing only. Arms: Bo +4, Ida +2.' },
  // keep it up
  instep: { name: 'In step', arms: { ida: 1, bo: 1 }, stay: 'instep', big: '▶ +2', text: 'Until it is set down, every walking card goes 2 further.' },
  wind: { name: 'Second wind', arms: { ida: 0, bo: 0 }, steps: 1, wind: 3, text: 'Walk 1. If you walked 5 this turn: arms +3 each.' },
  straps: { name: 'Straps', hands: { ida: 1, bo: 1 }, stay: 'straps', big: 'hold −1', text: 'Stays. Holding costs each 1 arm less.' },
  // leave it standing
  tea: { name: 'Tea', hands: { ida: 1 }, floor: true, stay: 'tea', big: '−3 all', text: 'Stays. Each turn it ends standing.' },
  ask: { name: 'Ask help', hands: { ida: 1 }, on: 'beside', want: 3, help: true, text: 'One beside: want -3. If that ends it, he helps: Ida has a hand more.' },
  round: { name: 'Talk round', hands: { ida: 2 }, floor: true, all: 4, text: 'Standing only. All beside: want -4.' },
  // up and down
  letgo: { name: 'Let go', arms: { ida: 0, bo: 0 }, slam: 4, text: 'Set it down hard: all beside want -4, back 2.' },
  andup: { name: 'And up', hands: {}, floor: true, lift: true, draw: 1, text: 'Lift it, no hands needed. Draw 1.' },
  louder: { name: 'Louder', hands: { bo: 1 }, stay: 'louder', big: '−2 all', text: 'Stays. Each time it goes up or down.' },
  // between two
  three: { name: 'On three', hands: { ida: 1, bo: 1 }, floor: true, lift: true, steps: 4, text: 'Lift it and walk 4.' },
  lid: { name: 'Bang the lid', hands: { bo: 1 }, floor: true, all: 3, text: 'Standing only. All beside: want -3.' },
}

export const KINDS = {
  aunt: { name: 'Aunt', why: 'wants a sideboard', want: 18, pace: 4 },
  pupil: { name: 'Pupil', why: 'wants to play it', want: 12, pace: 6 },
  bailiff: { name: 'Bailiff', why: 'wants to keep it', want: 15, pace: 4 },
  sleeper: { name: 'Sleeper', why: 'wants quiet', want: 12, pace: 0 },
  sitter: { name: 'Sitter', why: 'wants a seat', want: 10, pace: 5 },
  porter: { name: 'Porter', why: 'wants to be obeyed', want: 22, pace: 0 },
}
export const GETS = 3           // want, for each time he gets what he wants (only the pupil is content in the end)
export const VERSES = 3
export const SOFT = 3, LOUD = 2                // the sleeper hears each step after the third in one turn: 2 nerve
const ORDERS = ['up', 'down', 'down', 'up', 'down', 'up', 'up']
export const DISOBEY = 6

export const DECKS = {
  plain: ['stride', 'stride', 'stride', 'heave', 'no', 'no', 'shoulder', 'shoulder', 'hum', 'spit'],
  keepup: ['stride', 'stride', 'stride', 'heave', 'no', 'shoulder', 'hum', 'instep', 'wind', 'straps', 'three'],
  leaveit: ['stride', 'stride', 'heave', 'no', 'shoulder', 'spit', 'tea', 'ask', 'round', 'ask', 'lid'],
  updown: ['stride', 'stride', 'heave', 'no', 'shoulder', 'letgo', 'andup', 'louder', 'three', 'letgo', 'lid'],
}
export const DECKNAMES = { plain: 'Plain', keepup: 'Keep it up', leaveit: 'Leave it standing', updown: 'Up and down' }

export const FIGHTS = {
  first: { len: 18, people: [['aunt', 6], ['pupil', 10]] },
  hard: { len: 18, people: [['sleeper', 5], ['bailiff', 9], ['sitter', 14]] },
  boss: { len: 13, people: [['aunt', 6], ['porter', 14]] },
}
export const FIGHTNAMES = { first: 'First', hard: 'Hard', boss: 'Boss' }

const both = (n) => ({ ida: n, bo: n })
const rnd = (s) => { s.rng = (s.rng + 0x6D2B79F5) | 0; let t = Math.imul(s.rng ^ s.rng >>> 15, 1 | s.rng); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
const shuffle = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

export function start({ seed = 1, fight = 'first', deck = 'plain', health = 30 } = {}) {
  const f = FIGHTS[fight]
  const s = {
    seed, fight, deck, rng: seed * 7919 | 0, turn: 1, len: f.len, pos: 0, up: true, stood: 0, steps: 0,
    nerve: health, nerveMax: health, calm: 0, arms: { ida: 7, bo: 9 }, armsMax: { ida: 9, bo: 12 }, hands: both(2), handsMax: both(2), off: both(0),
    things: 0, seals: 0, sitting: null, stays: { instep: 0, straps: 0, tea: 0, louder: 0 },
    people: f.people.map(([kind, x], i) => ({ id: 'p' + i, kind, x, want: KINDS[kind].want, wantMax: KINDS[kind].want, n: 0, did: 0 })),
    draw: [], hand: [], discard: [], over: null,
  }
  s.draw = shuffle(s, (Array.isArray(deck) ? deck : DECKS[deck]).map((card, i) => ({ id: 'c' + i, card })))
  deal(s, HANDSIZE, [])
  return s
}

const clone = (s) => ({
  ...s, arms: { ...s.arms }, armsMax: { ...s.armsMax }, hands: { ...s.hands }, handsMax: { ...s.handsMax }, off: { ...s.off }, stays: { ...s.stays },
  people: s.people.map((p) => ({ ...p })), draw: s.draw.slice(), hand: s.hand.slice(), discard: s.discard.slice(),
})

function deal(s, n, ev) {
  for (let i = 0; i < n; i++) {
    if (!s.draw.length) { if (!s.discard.length) return; s.draw = shuffle(s, s.discard); s.discard = [] }
    s.hand.push(s.draw.pop())
  }
  ev.push({ t: 'deal', n })
}

export const over = (s) => s.over
export const beside = (s, p) => Math.abs(p.x - s.pos) <= REACH
export const holdCost = (s, m) => Math.max(0, HOLD[m] + s.things - s.stays.straps)
export const liftCost = (s) => LIFT + s.things
export const porterHere = (s) => s.people.some((p) => p.kind === 'porter')
export const orderOf = (p, k = 0) => ORDERS[(p.n + k) % ORDERS.length]
export const wouldStand = (s) => STAND * s.stood

// What one of them does next, for either state; k turns further on, as far as it is known. n: how much.
const AUNT = [1, 4, 0], PUPIL = [1, 0], BAILIFF = [2, 7, 4], LAYS = [1, 2]
export function plan(s, p, k = 0) {
  const n = p.n + k, order = orderOf(p, k), obey = (w) => order === w ? { do: 'pleased', n: GETS } : { do: 'shout', n: DISOBEY }
  switch (p.kind) {
    case 'aunt': return { up: { do: 'shout', n: AUNT[n % 3] }, down: { do: 'thing', n: LAYS[n % 2] } }
    case 'pupil': return { up: { do: 'shout', n: PUPIL[n % 2] }, down: { do: 'play', n: p.did + 1 + k } }
    case 'bailiff': return { up: { do: 'shout', n: BAILIFF[n % 3] }, down: { do: 'seal', n: 1 } }
    case 'sleeper': { const d = k ? 0 : LOUD * Math.max(0, s.steps - SOFT); return { up: { do: 'stamp', n: d }, down: d ? { do: 'stamp', n: d } : { do: 'sleep', n: GETS } } }
    case 'sitter': return { up: { do: 'hang', n: 2 }, down: { do: 'sit', n: 0 } }
    case 'porter': return { up: obey('up'), down: obey('down') }
  }
}

const can = (s, hands) => {
  for (const m of MOVERS) {
    const n = hands[m] ?? 0; if (!n) continue
    if (s.hands[m] < n) return false
    if (s.up && (n > 1 || s.off[m] > 0 || s.arms[m] < LET_GO)) return false
  }
  return true
}
const canLift = (s) => !s.up && !s.sitting && s.arms.ida >= liftCost(s) && s.arms.bo >= liftCost(s)

function playable(s, c) {
  if (c.arms) return s.up && s.arms.ida >= c.arms.ida && s.arms.bo >= c.arms.bo
  if (c.floor && s.up) return false
  if (c.lift && !canLift(s)) return false
  return can(s, c.hands)
}

export function legal(s) {
  if (s.over) return []
  const out = []
  if (s.up) {
    out.push({ key: 'down', kind: 'state', text: 'Set it down' })
    if (s.arms.ida >= WALK && s.arms.bo >= WALK) out.push({ key: 'walk', kind: 'walk', text: 'Walk 1' })
  } else if (canLift(s) && can(s, both(1))) out.push({ key: 'lift', kind: 'state', text: 'Lift it' })
  if (can(s, { ida: 1 })) {
    if (s.things) out.push({ key: 'clear:thing', kind: 'hand', text: 'Ida takes a thing off' })
    if (s.seals) out.push({ key: 'clear:seal', kind: 'hand', text: 'Ida peels a seal off' })
  }
  if (can(s, { bo: 1 })) for (const p of s.people) if (p.kind !== 'porter' && beside(s, p)) out.push({ key: 'push:' + p.id, kind: 'hand', text: 'Bo pushes ' + KINDS[p.kind].name + ' back 3' })
  for (const h of s.hand) {
    const c = CARDS[h.card]; if (!playable(s, c)) continue
    if (!c.on) out.push({ key: 'play:' + h.id, kind: 'card', text: c.name })
    else for (const p of s.people) if (c.on === 'any' || beside(s, p)) out.push({ key: 'play:' + h.id + ':' + p.id, kind: 'card', text: c.name + ' to ' + KINDS[p.kind].name })
  }
  out.push({ key: 'end', kind: 'end', text: 'End turn' })
  return out
}

// ---- the pieces of a move; `note` writes an event, and with `look` a picture of the state behind it
let look = false
const note = (s, ev, e) => { if (look) e.s = JSON.parse(JSON.stringify(s)); ev.push(e) }

function hurt(s, ev, n, by) {
  if (n <= 0 || s.over) return
  const soaked = Math.min(s.calm, n); s.calm -= soaked; const left = Math.min(s.nerve, n - soaked); s.nerve -= left
  if (s.nerve <= 0) s.over = 'lost'
  note(s, ev, { t: 'nerve', n: left, soaked, by })
}
function want(s, ev, p, n, help) {
  if (n <= 0 || p.want <= 0 || s.over) return
  p.want = Math.max(0, p.want - n); note(s, ev, { t: 'want', who: p.id, n })
  if (p.want === 0) {
    if (s.sitting === p.id) s.sitting = null
    s.people = s.people.filter((q) => q !== p); note(s, ev, { t: 'gone', who: p.id, help })
    if (help) { s.handsMax.ida++; s.hands.ida++ }
    if (!s.people.length) { s.over = 'won'; note(s, ev, { t: 'won', by: 'nobody' }) }
  }
}
// Who gets what he wants, wants it more.
function gets(s, ev, p) { const n = Math.min(GETS, p.wantMax - p.want); if (n > 0) { p.want += n; note(s, ev, { t: 'pleased', who: p.id, n }) } }
const near = (s) => s.people.filter((p) => beside(s, p))
const noise = (s, ev) => { if (s.stays.louder) for (const p of near(s)) want(s, ev, p, 2 * s.stays.louder) }
function pushBack(s, ev, p, n) {
  if (p.kind === 'porter') return
  if (s.sitting === p.id) s.sitting = null
  const from = p.x, dir = p.x < s.pos ? -1 : 1
  p.x = Math.max(-4, Math.min(s.len + 3, s.pos + dir * (REACH + n)))
  note(s, ev, { t: 'pushed', who: p.id, from, to: p.x })
}
function walk(s, ev, n) {
  if (n <= 0 || s.over) return
  const from = s.pos, porter = s.people.find((p) => p.kind === 'porter')
  const stop = porter ? s.len - 1 : s.len
  const go = Math.min(n, stop - s.pos), shut = n - go
  s.pos += go; s.steps += n
  for (const p of s.people) if (p.kind !== 'porter' && p.x > from && Math.abs(p.x - s.pos) < REACH || p.x < s.pos && p.x > s.pos - REACH) p.x = s.pos - REACH
  note(s, ev, { t: 'walk', from, to: s.pos })
  if (porter && shut > 0) want(s, ev, porter, 2 * shut)
  if (!s.over && s.pos >= s.len) { s.over = 'won'; note(s, ev, { t: 'won', by: 'stair' }) }
}
function setDown(s, ev, how = 'down') { s.up = false; s.stays.instep = 0; note(s, ev, { t: how }); noise(s, ev) }
function lift(s, ev) {
  const c = liftCost(s); s.arms.ida -= c; s.arms.bo -= c; s.up = true
  const torn = s.seals; s.seals = 0
  note(s, ev, { t: 'lift' }); hurt(s, ev, torn * SEAL, 'seal'); noise(s, ev)
}
function pay(s, hands) {
  for (const m of MOVERS) { const n = hands[m] ?? 0; if (!n) continue; s.hands[m] -= n; if (s.up) { s.off[m] += n; s.arms[m] -= LET_GO * n } }
}
const rest = (s, m, n) => { s.arms[m] = Math.min(s.armsMax[m], s.arms[m] + n) }

export function step(state, key, watch = false) {
  const was = look; look = watch
  const s = clone(state), ev = [], [verb, a, b] = key.split(':')
  if (!s.over) {
    if (verb === 'end') endTurn(s, ev)
    else if (verb === 'down') setDown(s, ev)
    else if (verb === 'lift') { pay(s, both(1)); lift(s, ev) }
    else if (verb === 'walk') { s.arms.ida -= WALK; s.arms.bo -= WALK; walk(s, ev, 1) }
    else if (verb === 'clear') { pay(s, { ida: 1 }); if (a === 'thing') s.things--; else s.seals--; note(s, ev, { t: 'clear', what: a }) }
    else if (verb === 'push') { pay(s, { bo: 1 }); pushBack(s, ev, s.people.find((p) => p.id === a), 3) }
    else if (verb === 'play') playCard(s, ev, a, b)
  }
  look = was
  return { state: s, events: ev }
}

function playCard(s, ev, id, who) {
  const i = s.hand.findIndex((h) => h.id === id), h = s.hand[i], c = CARDS[h.card], p = who && s.people.find((q) => q.id === who)
  s.hand.splice(i, 1)
  if (c.arms) { s.arms.ida -= c.arms.ida; s.arms.bo -= c.arms.bo } else pay(s, c.hands)
  if (!c.stay) s.discard.push(h)                       // what stays is out of the deck for this fight
  else if (c.stay === 'instep') s.discard.push(h)      // but this one is only for one carry
  note(s, ev, { t: 'card', card: h.card, id })
  if (c.lift) lift(s, ev)
  if (c.steps) walk(s, ev, c.steps + 2 * s.stays.instep)
  if (c.stay) s.stays[c.stay]++
  if (c.wind && s.steps >= 5) { rest(s, 'ida', c.wind); rest(s, 'bo', c.wind) }
  if (c.calm) s.calm += c.calm
  if (c.rest) { rest(s, 'ida', c.rest.ida); rest(s, 'bo', c.rest.bo) }
  if (c.slam) { setDown(s, ev, 'slam'); for (const q of near(s)) { want(s, ev, q, c.slam); if (s.people.includes(q)) pushBack(s, ev, q, 2) } }
  if (c.all) for (const q of near(s)) want(s, ev, q, c.all)
  if (p) { want(s, ev, p, c.want, c.help); if (c.push && s.people.includes(p)) pushBack(s, ev, p, c.push) }
  if (c.draw && !s.over) deal(s, c.draw, ev)
  if (!s.over) note(s, ev, { t: 'done' })
}

function endTurn(s, ev) {
  const chose = !s.up
  if (s.up) {
    let gave = false
    for (const m of MOVERS) { s.arms[m] -= holdCost(s, m); if (s.arms[m] < 0) { s.arms[m] = 0; gave = true } }
    note(s, ev, { t: 'hold' })
    if (gave) { setDown(s, ev, 'drop'); hurt(s, ev, DROP, 'drop') }
  }
  // Whoever plays comes first: the others hear it and come 2 nearer.
  let music = 0
  const order = s.people.slice().sort((a, b) => (b.kind === 'pupil') - (a.kind === 'pupil'))
  for (const p of order) {
    if (s.over) break
    if (!s.people.includes(p)) continue
    const k = KINDS[p.kind], what = plan(s, p)[s.up ? 'up' : 'down'], from = p.x
    if (k.pace && !s.up) {                 // in the air they shout from where they are; on the floor they come
      const d = p.x - s.pos, pace = k.pace + music
      if (Math.abs(d) > REACH) { p.x -= Math.sign(d) * Math.min(pace, Math.abs(d) - REACH); note(s, ev, { t: 'comes', who: p.id, from, to: p.x }) }
    }
    if (what.do === 'shout') { if (what.n) note(s, ev, { t: 'shout', who: p.id, n: what.n }); hurt(s, ev, what.n, p.id) }
    else if (what.do === 'stamp') { if (what.n) { note(s, ev, { t: 'shout', who: p.id, n: what.n }); hurt(s, ev, what.n, p.id) } }
    else if (what.do === 'pleased' || what.do === 'sleep') gets(s, ev, p)
    else if (beside(s, p)) {
      if (what.do === 'hang') { s.arms.bo = Math.max(0, s.arms.bo - what.n); note(s, ev, { t: 'hang', who: p.id, n: what.n }) }
      if (what.do === 'thing') { s.things += what.n; p.did++; note(s, ev, { t: 'thing', who: p.id, n: what.n }); gets(s, ev, p) }
      if (what.do === 'seal') { s.seals++; p.did++; note(s, ev, { t: 'seal', who: p.id }); gets(s, ev, p) }
      if (what.do === 'sit') { if (!s.sitting) { s.sitting = p.id; note(s, ev, { t: 'sit', who: p.id }) } if (s.sitting === p.id) gets(s, ev, p) }
      if (what.do === 'play') {
        p.did++; music = 2; note(s, ev, { t: 'play', who: p.id, n: p.did })
        if (p.did >= VERSES) {
          s.people = s.people.filter((q) => q !== p); s.nerve = Math.min(s.nerveMax, s.nerve + 4); note(s, ev, { t: 'gone', who: p.id, happy: true })
          if (!s.people.length) { s.over = 'won'; note(s, ev, { t: 'won', by: 'nobody' }) }
        }
      }
    }
    p.n++
  }
  if (s.over) return
  if (!s.up) {
    if (s.stays.tea) for (const p of near(s)) want(s, ev, p, 3 * s.stays.tea)
    if (s.over) return
    hurt(s, ev, wouldStand(s), 'stand'); s.stood++
    if (s.over) return
    for (const m of MOVERS) rest(s, m, chose ? REST * s.hands[m] : 0)
    note(s, ev, { t: 'rest' })
  } else s.stood = 0
  s.turn++; s.calm = 0; s.steps = 0; s.hands = { ...s.handsMax }; s.off = both(0)
  s.discard.push(...s.hand); s.hand = []
  deal(s, HANDSIZE, ev); note(s, ev, { t: 'turn', n: s.turn })
}

// What 'end' would do now: it is the same step, on a copy.
export function forecast(state) {
  const { state: a, events } = step(state, 'end')
  return { nerve: a.nerve - state.nerve, arms: { ...a.arms }, dropped: events.some((e) => e.t === 'drop'), things: a.things - state.things, seals: a.seals - state.seals, over: a.over, events, after: a }
}
