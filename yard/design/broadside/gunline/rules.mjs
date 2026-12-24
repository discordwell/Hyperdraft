// GUNLINE: load, then sail. All of the rules; no page here. What is true and why is in RULES.md.
// Places are in lengths (the great ship is 2.2 long). Headings are degrees, 0 along +x, growing toward +y; port is the -y side of a
// ship that sails along +x. A turn is: load and steer, 'end', she sails and fires at what she passes, then each foe does the same.

export const meta = { id: 'gunline', title: 'Gunline', heart: 'Load the sides of one great ship, then draw the course she sails: each side fires at everything she passes.' }

export const FIGHTS = [
  { id: 'first', name: 'The gate', what: 'soft: learn to pass between; one more comes late' },
  { id: 'hard', name: 'The picket', what: 'five ships that move in five ways' },
  { id: 'boss', name: 'The Chain', what: 'one long ship in six hulls, that curls round you' },
]

// ---------------------------------------------------------------------------------------------------------------- numbers
export const K = {
  A: 12, B: 6.8,              // the rim: an ellipse; whoever reaches it is swept along it
  HEALTH: 40, HAND: 5,
  REACH: 4, CLOSE: 1.3,      // from the middle of the hull to the edge of what is passed
  HALF: 0.9,                    // guns stand this far fore and aft of her middle
  ME: 0.5,                      // her half width, for touching
  BODY: 0.7,                    // her size, for being hit
  BOW: 8, SMALL: 2,
  SLOW: 4, TOP: 8, CHANGE: 2,   // shortest run, longest run, how much a run may differ from the last
  THRUST: 2, TURN: 35, HELM: 90,          // what a card gives at the helm
  RECOIL: 4, LONG: 10,          // ramming hurts her; from this turn foes hit harder each turn
}
export const SIDES = ['port', 'starboard', 'bow', 'stern']
const ROOM = { port: 2, starboard: 2, bow: 1, stern: 1 }

// ---------------------------------------------------------------------------------------------------------------- cards
// hit: damage of one shot. times: shots. burn, push, stop, mute, tow: what else it does to whoever it reaches.
// stays: it is a fitting, it keeps its port. sides: where it may be loaded, when not everywhere. helm: what it gives when it is steered with.
export const CARDS = {
  gun: { name: 'Gun', cost: 1, build: 'starter', helm: 'turn', hit: 4, text: 'Hits 4.', job: 'the plain shot that everything else is measured by' },
  blast: { name: 'Blast', cost: 1, build: 'starter', helm: 'turn', hit: 1, push: 3, text: 'Hits 1, pushes 3 away. Ships that collide take 6.', job: 'moves a foe, and with her the guns she aims' },
  plate: { name: 'Plate', cost: 1, build: 'starter', helm: 'thrust', stays: true, guard: 6, text: 'Stops 6 from this side. Stays until broken.', job: 'the only thing that takes a hit for her, and it fills a port' },
  pot: { name: 'Fire Pot', cost: 1, build: 'wake', helm: 'thrust', burn: 4, text: 'Burns 4.', job: 'sets burning: damage that comes later and without her' },

  twin: { name: 'Twin Gun', cost: 1, build: 'gunline', helm: 'turn', hit: 3, times: 2, text: 'Hits 3, twice.', job: 'many small shots: gains twice from everything that lifts a gun' },
  tally: { name: 'Tally', cost: 1, build: 'gunline', helm: 'turn', hit: 2, tally: 4, text: 'Hits 2, and 4 more for each ship already passed.', job: 'pays for the length of the line of foes, last one most' },
  drill: { name: 'Gun Drill', cost: 1, build: 'gunline', helm: 'thrust', hit: 2, drill: 1, text: 'Hits 2. Each hit: all guns +1 this fight.', job: 'grows every gun for good, by hits' },
  cross: { name: 'Crossfire', cost: 1, build: 'gunline', helm: 'turn', hit: 5, cross: true, text: 'Hits 5. If both sides hit this run, fires again.', job: 'pays for threading between two' },
  loader: { name: 'Loader', cost: 1, build: 'gunline', helm: 'thrust', stays: true, loader: true, text: 'Stays. What fires on this side is loaded again.', job: 'gives up a port to keep the other one full' },
  wait: { name: 'Slow Match', cost: 1, build: 'gunline', helm: 'thrust', hit: 3, wait: 4, text: 'Hits 3, and 4 more for each turn it waited loaded.', job: 'pays for holding fire' },
  long: { name: 'Long Gun', cost: 2, build: 'gunline', helm: 'turn', hit: 6, far: 2, text: 'Hits 6. This side reaches twice as far.', job: 'reach: makes a side bear where nothing else would' },

  mines: { name: 'Mines', cost: 1, build: 'wake', helm: 'thrust', sides: ['stern'], mines: 8, text: 'Drops a mine every 2 she runs. A mine hits 8.', job: 'fills the board; more for a longer run, and they wait' },
  tar: { name: 'Tar', cost: 1, build: 'wake', helm: 'turn', stop: true, text: 'Stops her. Your next run hits her double.', job: 'pins a foe now to break her next turn' },
  bellows: { name: 'Bellows', cost: 1, build: 'wake', helm: 'thrust', bellows: 2, text: 'Doubles her fire.', job: 'multiplies fire' },
  slow: { name: 'Slow Wake', cost: 1, build: 'wake', helm: 'turn', stays: true, keep: true, text: 'Stays. Your wakes do not fade.', job: 'turns each run into a wall for the rest of the fight' },
  flash: { name: 'Flash', cost: 1, build: 'wake', helm: 'turn', flash: true, text: 'Hits for all the fire on her.', job: 'turns fire into damage now' },
  smoke: { name: 'Smoke', cost: 1, build: 'wake', helm: 'turn', sides: ['stern'], smoke: true, text: 'No shot crosses it. A ship that touches it does not fire.', job: 'the course becomes a wall to hide behind' },

  prow: { name: 'Iron Prow', cost: 1, build: 'way', helm: 'thrust', sides: ['bow'], stays: true, prow: true, text: 'Stays. Ramming hits double and costs you nothing.', job: 'makes ramming a weapon' },
  sail: { name: 'More Sail', cost: 1, build: 'way', helm: 'thrust', top: 2, sides: [], once: true, text: 'At the helm: top speed +2 this fight. Used up.', job: 'raises the ceiling on every run' },
  wheel: { name: 'Flywheel', cost: 1, build: 'way', helm: 'thrust', run: 1, text: 'Hits for as far as she has run.', job: 'pays for meeting them late in a long run' },
  spill: { name: 'Hard Over', cost: 1, build: 'way', helm: 'turn', hit: 2, spill: 3, text: 'Hits 2, and 3 more for each card at the helm.', job: 'turns steering into gunfire' },
  skid: { name: 'Skid', cost: 1, build: 'way', helm: 'turn', sides: [], skid: true, text: 'At the helm: point her anywhere when the run ends.', job: 'parts where she points from where she goes' },
  back: { name: 'There and Back', cost: 1, build: 'way', helm: 'turn', sides: [], back: true, text: 'At the helm: sails her course, then back.', job: 'every foe is passed twice, once on each side' },

  hook: { name: 'Grapple', cost: 1, build: 'bridge', helm: 'thrust', tow: true, text: 'Hooks the first ship passed and tows her to the end.', job: 'puts a foe where you end: into fire, or before her friends\' guns' },
  chain: { name: 'Chain Shot', cost: 1, build: 'bridge', helm: 'turn', hit: 2, mute: true, text: 'Hits 2. The side struck does not fire this turn.', job: 'silences guns by where they are struck' },
  answer: { name: 'Answer', cost: 1, build: 'bridge', helm: 'thrust', stays: true, answer: true, text: 'Stays. When this side is hit, it fires back.', job: 'makes being hit a way to shoot' },
  lookout: { name: 'Lookout', cost: 1, build: 'bridge', helm: 'turn', sides: [], draw: 2, text: 'At the helm: draw 2.', job: 'cards for a card, and still a turn of the wheel' },
}
export const ARTIFACTS = {
  third: { name: 'Third Port', text: 'Both sides hold 3.' },
  hot: { name: 'Hot Shot', text: 'Loaded guns also burn 1.' },
  keel: { name: 'Deep Keel', text: 'She turns as well fast as slow.' },
  hold: { name: 'Long Stern', text: 'The stern holds 3.' },
  spark: { name: 'Powder Trail', text: 'A burning ship that dies throws her fire on all within 4.' },
  horn: { name: 'Horn', text: 'Pass 3 ships in one run: draw 2 more next turn.' },
  bell: { name: 'Helm Bell', text: 'The first card at the helm each turn draws a card.' },
}
export const DECKS = {
  starter: ['gun', 'gun', 'gun', 'gun', 'gun', 'blast', 'plate', 'plate', 'plate', 'pot'],
  gunline: { cards: ['gun', 'gun', 'plate', 'plate', 'blast', 'twin', 'twin', 'tally', 'drill', 'cross', 'loader', 'wait', 'long', 'lookout'], artifacts: ['third'] },
  wake: { cards: ['gun', 'gun', 'plate', 'plate', 'pot', 'pot', 'pot', 'mines', 'tar', 'bellows', 'slow', 'flash', 'hook', 'smoke'], artifacts: ['hold', 'spark'] },
  way: { cards: ['gun', 'gun', 'plate', 'plate', 'prow', 'sail', 'sail', 'wheel', 'wheel', 'spill', 'back', 'skid', 'chain', 'lookout'], artifacts: ['keel'] },
}

// ---------------------------------------------------------------------------------------------------------------- foes
// run: shortest and longest; turn: most degrees in one run. wish: how she picks her course; guns: what she has.
export const KINDS = {
  skiff: { name: 'Skiff', hp: 14, r: 0.6, run: [4, 7.5], turn: 70, wish: 'point', want: 2.6, says: 'Dashes in and fires ahead.', guns: [{ side: 'bow', reach: 5, hit: 8 }] },
  brig: { name: 'Brig', hp: 30, r: 0.8, run: [2.5, 5], turn: 40, wish: 'pass', want: 2.6, says: 'Sails alongside and fires both sides.', guns: [{ side: 'port', reach: 3, hit: 10 }, { side: 'starboard', reach: 3, hit: 10 }] },
  needle: { name: 'Needle', hp: 20, r: 0.7, run: [2, 3.5], turn: 35, wish: 'point', want: 8, says: 'Stands off and fires far ahead.', guns: [{ side: 'bow', reach: 13, hit: 13 }] },
  sower: { name: 'Sower', hp: 18, r: 0.7, run: [4, 6], turn: 50, wish: 'cut', says: 'Crosses ahead of you and drops mines.', guns: [], mines: 7 },
  ram: { name: 'Ram', hp: 26, r: 0.75, run: [4, 9], turn: 30, wish: 'hit', says: 'Runs you down.', guns: [{ side: 'touch', hit: 15 }] },
  head: { name: 'Head', hp: 42, r: 0.95, run: [4, 6.5], turn: 65, wish: 'curl', chain: true, says: 'Curls round you. Too heavy to push.', guns: [{ side: 'bow', reach: 4.5, hit: 8 }] },
  link: { name: 'Hull', hp: 26, r: 0.8, run: [0, 0], turn: 0, wish: 'follow', chain: true, says: 'Follows the head. Too heavy to push.', guns: [{ side: 'port', reach: 2.6, hit: 5 }, { side: 'starboard', reach: 2.6, hit: 5 }] },
}
const LINK = 2.15 // from one hull of the Chain to the next

// kind, place, heading, and for a late one the turn she comes in
const LINEUP = {
  first: (r) => { const s = r() < 0.5 ? -1 : 1; return [['skiff', -1 + r(), s * (2 + r()), 180 + s * 15], ['brig', 0.6 + r(), -s * (2.4 + r() * 0.8), 180 - s * 10], ['skiff', 6.5, r() * 3 - 1.5, 180], ['brig', 11.4, r() * 3 - 1.5, 180, 3]] },
  hard: (r) => { const s = r() < 0.5 ? -1 : 1; return [['brig', 0.2 + r(), s * (2.4 + r()), 180 + s * 10], ['skiff', 0.6 + r(), -s * (1.8 + r()), 180 - s * 10], ['sower', 3 + r() * 2, -s * (4 - r()), 200], ['needle', 8.5, s * (1 + r() * 2), 180], ['ram', 0, -s * 6.4, s * 90, 2], ['brig', 11.4, r() * 3 - 1.5, 180, 3]] },
  boss: (r) => { const s = r() < 0.5 ? -1 : 1; return [['head', 0, s * 3.6, 180], ...[1, 2, 3, 4, 5].map((i) => ['link', i * LINK, s * (3.6 - i * 0.6), 180])] },
}

// ---------------------------------------------------------------------------------------------------------------- geometry
const RAD = Math.PI / 180
const r3 = (v) => Math.round(v * 1000) / 1000
const norm = (h) => { h %= 360; return h > 180 ? h - 360 : h <= -180 ? h + 360 : h }
const MAXN = 128
const buffer = () => ({ n: 0, ds: 0, x: new Float64Array(MAXN), y: new Float64Array(MAXN), h: new Float64Array(MAXN), c: new Float64Array(MAXN), s: new Float64Array(MAXN) })
const MINE = buffer(), HERS = buffer(), TRY = buffer(), LINKS = Array.from({ length: 8 }, buffer)

// A run: the hull turns evenly along it. At the rim she is swept along it. h is in radians in the buffer.
function sail(b, x, y, hd, len, turn, back) {
  const n = Math.max(4, Math.ceil(len / 0.45)), ds = len / n, half = turn * RAD / n / 2, rc = Math.cos(half), rs = Math.sin(half), A2 = K.A * K.A, B2 = K.B * K.B
  let h = hd * RAD, c = Math.cos(h), q = Math.sin(h), t
  b.x[0] = x; b.y[0] = y; b.h[0] = h; b.c[0] = c; b.s[0] = q
  for (let i = 1; i <= n; i++) {
    t = c * rc - q * rs; q = q * rc + c * rs; c = t
    x += c * ds; y += q * ds
    t = c * rc - q * rs; q = q * rc + c * rs; c = t
    h += 2 * half
    const e = (x * x) / A2 + (y * y) / B2
    if (e > 1) {
      const k = 1 / Math.sqrt(e); x *= k; y *= k
      let tx = -y / B2, ty = x / A2
      if (tx * c + ty * q < 0) { tx = -tx; ty = -ty }
      const m = Math.hypot(tx, ty); c = tx / m; q = ty / m; h = Math.atan2(q, c)
    }
    b.x[i] = x; b.y[i] = y; b.h[i] = h; b.c[i] = c; b.s[i] = q
  }
  b.n = n; b.ds = ds
  if (back) {
    for (let i = 1; i <= n && n + i < MAXN; i++) { b.x[n + i] = b.x[n - i]; b.y[n + i] = b.y[n - i]; b.h[n + i] = b.h[n - i] + Math.PI; b.c[n + i] = -b.c[n - i]; b.s[n + i] = -b.s[n - i]; b.n = n + i }
  }
  return b
}
export function track(x, y, h, len, turn, back) { sail(TRY, x, y, h, len, turn, back); const p = []; for (let i = 0; i <= TRY.n; i++) p.push([TRY.x[i], TRY.y[i], TRY.h[i] / RAD]); return p }

// Where a run would end; for the hand that drags her there.
export function endOf(s, len, turn) { sail(TRY, s.me.x, s.me.y, s.me.h, len, turn); return { x: TRY.x[TRY.n], y: TRY.y[TRY.n], h: TRY.h[TRY.n] / RAD } }

// When a ship on course b comes abeam of a place: the step, and in aSide / aGap the side it is on and how far from her middle.
let aSide = 0, aGap = 0
function abeam(b, x, y, upto) {
  const last = upto ?? b.n
  for (let k = 0; k <= last; k++) {
    const c = b.c[k], s = b.s[k], dx = x - b.x[k], dy = y - b.y[k], along = dx * c + dy * s
    if ((along <= 0 && along >= -K.HALF) || (k === last && along > 0 && along <= K.HALF)) { const across = dy * c - dx * s; aSide = across < 0 ? 0 : 1; aGap = Math.abs(across); return k }
  }
  return -1
}
function ahead(x, y, h, tx, ty, tr, reach) { const c = Math.cos(h), s = Math.sin(h), dx = tx - x, dy = ty - y, along = dx * c + dy * s; return along > 0 && along - tr <= reach && Math.abs(dy * c - dx * s) <= 0.25 + tr ? along : -1 }

// ---------------------------------------------------------------------------------------------------------------- state
const rand = (s) => { s.rng = (s.rng + 0x6d2b79f5) | 0; let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const shuffle = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand(s) * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t } return a }

export function start({ seed = 1, fight = 'first', deck = DECKS.starter, health } = {}) {
  const cards = Array.isArray(deck) ? deck : deck.cards, arts = Array.isArray(deck) ? [] : [...(deck.artifacts || [])]
  const s = {
    fight, turn: 1, rng: (Math.imul(seed, 2654435761) ^ 0x51ed27) | 0, hp: health ?? K.HEALTH, max: K.HEALTH,
    me: { x: -7, y: 0, h: 0, len: 5 }, plan: { len: 5, turn: 0, swing: 0 }, helm: { turn: 0, thrust: 0, n: 0, skid: 0, back: 0 },
    ports: { port: [], starboard: [], bow: [], stern: [] }, drill: 0, top: K.TOP, more: 0,
    draw: [], hand: [], gone: [], out: [], arts, foes: [], due: [], wakes: [], mines: [], n: 0,
  }
  LINEUP[fight](() => rand(s)).forEach(([kind, x, y, h, turn]) => { const k = KINDS[kind]; (turn ? s.due : s.foes).push({ ...(turn ? { turn } : {}), id: 'f' + s.n++, kind, x: r3(x), y: r3(y), h, len: k.chain ? 4.5 : k.run[0] + 1, hp: k.hp, max: k.hp, burn: 0, plan: null, mute: 0, open: 1 }) })
  s.foesMax = [...s.foes, ...s.due].reduce((a, f) => a + f.max, 0)
  s.draw = shuffle(s, [...cards])
  plot(s); deal(s, K.HAND)
  return s
}
const copyLoads = (a) => a.map((l) => ({ ...l }))
function copy(s) {
  return {
    ...s, me: { ...s.me }, plan: { ...s.plan }, helm: { ...s.helm },
    ports: { port: copyLoads(s.ports.port), starboard: copyLoads(s.ports.starboard), bow: copyLoads(s.ports.bow), stern: copyLoads(s.ports.stern) },
    draw: s.draw.slice(), hand: s.hand.slice(), gone: s.gone.slice(), out: s.out.slice(), arts: s.arts,
    foes: s.foes.map((f) => ({ ...f, plan: { ...f.plan } })), wakes: s.wakes.slice(), mines: s.mines.slice(),
  }
}
const has = (s, a) => s.arts.includes(a)
export const room = (s, side) => ROOM[side] + (has(s, 'third') && (side === 'port' || side === 'starboard') ? 1 : 0) + (has(s, 'hold') && side === 'stern' ? 2 : 0)
export const used = (s, side) => s.ports[side].reduce((a, l) => a + CARDS[l.c].cost, 0)
export const fits = (s, card, side) => { const c = CARDS[card]; return (!c.sides || c.sides.includes(side)) && used(s, side) + c.cost <= room(s, side) }
function deal(s, n) { for (let i = 0; i < n; i++) { if (!s.draw.length) { s.draw = shuffle(s, s.gone); s.gone = [] } if (!s.draw.length) return; s.hand.push(s.draw.pop()) } }

// Where the helm lets her go: the length of the run, and for a length how far she may turn.
export function reach(s) { const h = s.helm, l = s.me.len; return { lo: Math.max(K.SLOW, l - K.CHANGE - K.THRUST * h.thrust), hi: Math.max(l, Math.min(l + K.CHANGE, s.top)) + K.THRUST * h.thrust } }
export function most(s, len) { return Math.round(Math.max(has(s, 'keel') ? 50 : 20, K.HELM - 5 * len) / 5) * 5 + K.TURN * s.helm.turn }
export function clamp(s, len, turn) { const r = reach(s); len = Math.max(r.lo, Math.min(r.hi, Math.round(len * 2) / 2)); const m = Math.min(270, most(s, len)); return { len, turn: Math.max(-m, Math.min(m, Math.round(turn / 5) * 5)) } }

// ---------------------------------------------------------------------------------------------------------------- foes choose
// Foes spread their guns over the places her way can take her without a card, the straight one first. They never know what she will steer.
export function drift(s) { sail(TRY, s.me.x, s.me.y, s.me.h, s.me.len, 0); return { x: TRY.x[TRY.n], y: TRY.y[TRY.n], h: TRY.h[TRY.n] / RAD } }
const TURNS = [0, 0.35, -0.35, 0.7, -0.7, 1, -1]
const FAN = [[1, 0, 2], [1, 0.55, 1], [1, -0.55, 1], [1, 1, 1], [1, -1, 1], [2, 0, 1], [2, 0.6, 0.8], [2, -0.6, 0.8], [2, 1, 0.6], [2, -1, 0.6], [0, 0, 1], [0, 0.7, 0.8], [0, -0.7, 0.8]]
const GX = new Float64Array(FAN.length), GY = new Float64Array(FAN.length), GW = new Float64Array(FAN.length), SEEN = new Uint8Array(FAN.length)
const covers = (b, u, i) => {
  const ex = GX[i] - b.x[0], ey = GY[i] - b.y[0], w = b.n * b.ds + u.reach + 1.5
  if (ex * ex + ey * ey > w * w) return false
  if (u.side === 'bow') return ahead(b.x[b.n], b.y[b.n], b.h[b.n], GX[i], GY[i], K.BODY, u.reach) > 0
  if (u.side === 'touch') return false
  return abeam(b, GX[i], GY[i]) >= 0 && aSide === (u.side === 'port' ? 0 : 1) && aGap - K.BODY <= u.reach
}
function plot(s) {
  const g = drift(s), gh = g.h * RAD, gc = Math.cos(gh), gs = Math.sin(gh), done = [], chain = s.foes.filter((f) => KINDS[f.kind].chain), r = reach(s)
  FAN.forEach(([l, q, w], i) => { const len = l === 0 ? r.lo : l === 1 ? s.me.len : r.hi, b = sail(TRY, s.me.x, s.me.y, s.me.h, len, q * most(s, len)); GX[i] = b.x[b.n]; GY[i] = b.y[b.n]; GW[i] = w })
  const now = new Uint8Array(FAN.length)
  chain.forEach((f, i) => { f.kind = i ? 'link' : f.kind === 'link' ? 'link' : 'head'; f.open = i === 0 || (i + s.turn) % 2 === 0 ? 1 : 0 })
  for (const f of s.foes) {
    const k = KINDS[f.kind]
    f.mute = 0
    if (k.chain && f !== chain[0]) { f.plan = { len: 0, turn: 0 }; continue }
    const lead = k.chain, run = lead ? [4 + 0.4 * (6 - chain.length), 6.5 + 0.5 * (6 - chain.length)] : k.run, far = lead ? 65 : k.turn
    const hi0 = run[1], lo = Math.max(run[0], f.len - 2), hi = Math.max(lo, Math.min(run[1], f.len + 2))
    let best = -1e9, bl = lo, bt = 0
    for (let li = 0; li < 3; li++) {
      const len = r3(lo + (hi - lo) * li / 2)
      if (li && hi === lo) break
      const wide = far + (hi0 - len) * 14
      for (const q of TURNS) {
        const turn = Math.round(q * wide), b = sail(HERS, f.x, f.y, f.h, len, turn), ex = b.x[b.n], ey = b.y[b.n], eh = b.h[b.n]
        const dx = g.x - ex, dy = g.y - ey, d = Math.hypot(dx, dy) || 1, facing = (dx * Math.cos(eh) + dy * Math.sin(eh)) / d
        let v = -Math.abs(q) * 0.3
        const rim = (ex * ex) / (K.A * K.A) + (ey * ey) / (K.B * K.B); if (rim > 0.85) v -= (rim - 0.85) * 25
        if (lead) tow(b, chain)
        if (k.wish !== 'cut' && k.wish !== 'hit') for (let i = 0; i < FAN.length; i++) {
          let hit = false
          if (lead) { for (let c = 0; c < chain.length && !hit; c++) if (chain[c].open) for (const u of KINDS[chain[c].kind].guns) if (covers(LINKS[c], u, i)) { hit = true; break } } else for (const u of k.guns) if (covers(b, u, i)) { hit = true; break }
          if (hit) v += GW[i] * (SEEN[i] ? 0.6 : 3)
        }
        if (k.wish === 'point') v += 4 * facing - Math.abs(d - k.want) * (k.want > 5 ? 0.5 : 0.9)
        else if (k.wish === 'pass') v += (d > 5 ? 3 * facing : 0) + -Math.abs(d - k.want) * 0.9 + 1.5 * Math.abs(gc * Math.cos(eh) + gs * Math.sin(eh))
        else if (k.wish === 'cut') {
          const px = g.x + gc * 2.5, py = g.y + gs * 2.5; let m = 99
          for (let i = 2; i <= b.n; i++) { const e = Math.hypot(b.x[i] - px, b.y[i] - py); if (e < m) m = e }
          v += 8 - m * 1.6; if (d < 2.2) v -= 4
        } else if (k.wish === 'hit') {
          let m = 99; for (let i = 0; i <= b.n; i++) { const e = Math.hypot(b.x[i] - g.x, b.y[i] - g.y); if (e < m) m = e }
          v += m < k.r + K.BODY ? 12 : -m * 1.2 + 2 * facing
        } else if (k.wish === 'curl') v += -Math.abs(d - 3) * 0.8 - (d < 1.8 ? 6 : 0)
        if (d < k.r + K.BODY + 0.3 && k.wish !== 'hit') v -= 8
        for (const o of s.foes) {
          if (o === f || (lead && KINDS[o.kind].chain)) continue
          const p = done.find((e) => e.id === o.id), ox = p ? p.x : o.x, oy = p ? p.y : o.y
          if (Math.hypot(ox - ex, oy - ey) < k.r + KINDS[o.kind].r + 0.5) v -= 9
          for (const u of k.guns) {
            if (u.side === 'bow') { if (ahead(ex, ey, eh, ox, oy, KINDS[o.kind].r, u.reach) > 0) v -= 6 }
            else if (u.side === 'touch') { for (let i = 1; i <= b.n; i++) if (Math.hypot(b.x[i] - ox, b.y[i] - oy) < k.r + KINDS[o.kind].r) { v -= 8; break } }
            else { const at = abeam(b, ox, oy); if (at >= 0 && aSide === (u.side === 'port' ? 0 : 1) && aGap - KINDS[o.kind].r <= u.reach) v -= 6 }
          }
        }
        for (const m of s.mines) if (!m.mine) for (let i = 1; i <= b.n; i++) if (Math.hypot(b.x[i] - m.x, b.y[i] - m.y) < k.r + 0.35) { v -= 5; break }
        for (const w of s.wakes) for (let i = 1; i <= b.n; i += 2) if (inWake(w, b.x[i], b.y[i], k.r)) { v -= 2; break }
        if (v > best + 1e-6) { best = v; bl = len; bt = turn }
      }
    }
    f.plan = { len: bl, turn: bt }
    const b = sail(HERS, f.x, f.y, f.h, bl, bt)
    done.push({ id: f.id, x: b.x[b.n], y: b.y[b.n] })
    if (lead) tow(b, chain)
    for (let i = 0; i < FAN.length; i++) if (!now[i]) { if (lead) { for (let c = 0; c < chain.length; c++) if (chain[c].open) for (const u of KINDS[chain[c].kind].guns) if (covers(LINKS[c], u, i)) now[i] = 1 } else for (const u of k.guns) if (covers(b, u, i)) now[i] = 1 }
    SEEN.set(now)
  }
  SEEN.fill(0)
}
// The hulls of the Chain are drawn after its head, each held at one link's length.
function tow(b, chain) {
  let lead = b
  const h0 = LINKS[0]; h0.n = b.n; h0.ds = b.ds; for (let k = 0; k <= b.n; k++) { h0.x[k] = b.x[k]; h0.y[k] = b.y[k]; h0.h[k] = b.h[k]; h0.c[k] = b.c[k]; h0.s[k] = b.s[k] }
  lead = h0
  for (let i = 1; i < chain.length; i++) {
    const p = LINKS[i], f = chain[i]
    let x = f.x, y = f.y, h = f.h * RAD
    p.n = b.n; p.ds = b.ds; p.x[0] = x; p.y[0] = y; p.h[0] = h; p.c[0] = Math.cos(h); p.s[0] = Math.sin(h)
    for (let k = 1; k <= b.n; k++) {
      const dx = lead.x[k] - x, dy = lead.y[k] - y, d = Math.hypot(dx, dy) || 1, go = Math.min(Math.max(0, d - LINK), b.ds * 2)
      x += dx / d * go; y += dy / d * go; h = Math.atan2(dy, dx)
      p.x[k] = x; p.y[k] = y; p.h[k] = h; p.c[k] = dx / d; p.s[k] = dy / d
    }
    lead = p
  }
}
const inWake = (w, x, y, r) => { const p = w.p; for (let i = 0; i < p.length; i += 2) { const dx = p[i] - x, dy = p[i + 1] - y; if (dx * dx + dy * dy < (r + 0.7) * (r + 0.7)) return i >> 1 || 1 } return 0 }

// ---------------------------------------------------------------------------------------------------------------- hurting
function hurtFoe(s, f, dmg, ev, e) {
  if (dmg <= 0 || f.hp <= 0) return
  f.hp = Math.max(0, f.hp - dmg)
  ev.push({ ...e, t: 'hit', to: f.id, dmg, hp: f.hp })
  if (f.hp <= 0) died(s, f, ev, e)
}
function died(s, f, ev, e) {
  ev.push({ t: 'dies', to: f.id, at: e.at, by: e.by, x: f.x, y: f.y })
  if (f.burn && has(s, 'spark')) { const b = f.burn; f.burn = 0; for (const o of s.foes) if (o !== f && o.hp > 0 && Math.hypot(o.x - f.x, o.y - f.y) <= 4) { o.burn += b; ev.push({ t: 'burn', to: o.id, n: b, burn: o.burn, at: e.at, by: e.by, from: f.id }) } }
}
export function sideOf(x, y, hDeg, fx, fy) { const h = hDeg * RAD, dx = fx - x, dy = fy - y, along = dx * Math.cos(h) + dy * Math.sin(h), across = dy * Math.cos(h) - dx * Math.sin(h); return Math.abs(across) >= Math.abs(along) ? (across < 0 ? 'port' : 'starboard') : along > 0 ? 'bow' : 'stern' }
function hurtMe(s, dmg, fx, fy, ev, e, foe) {
  if (dmg <= 0) return
  const side = sideOf(s.me.x, s.me.y, s.me.h, fx, fy), a = s.ports[side]
  let left = dmg, stopped = 0
  for (const l of a) if (l.g > 0 && left > 0) { const g = Math.min(l.g, left); l.g -= g; left -= g; stopped += g }
  s.ports[side] = a.filter((l) => { if (CARDS[l.c].guard && l.g <= 0) { s.gone.push(l.c); return false } return true })
  s.hp = Math.max(0, s.hp - left)
  ev.push({ ...e, t: 'hurt', side, dmg: left, stopped, hp: s.hp, from: foe && foe.id })
  if (foe && foe.hp > 0 && s.ports[side].some((l) => CARDS[l.c].answer)) {
    const d = Math.hypot(foe.x - s.me.x, foe.y - s.me.y), k = KINDS[foe.kind]
    fireSide(s, side, foe, { gap: d - k.r, close: d - k.r <= K.CLOSE, run: 0, count: 0, helm: 0, bx: s.me.x, by: s.me.y }, ev, { at: e.at, by: 'me', answer: true, act: e.act })
    unload(s, side)
  }
}

// Everything loaded on one side, at one ship. Small guns first, then the loads in the order they were loaded.
function fireSide(s, side, f, c, ev, e) {
  const k = KINDS[f.kind], loads = s.ports[side], w = side === 'port' || side === 'starboard'
  const ang = Math.atan2(f.y - c.by, f.x - c.bx) - f.h * RAD, rake = Math.abs(Math.cos(ang)) > 0.8, tar = side !== undefined && f.tar === s.turn, m = (c.close ? 2 : 1) * (rake ? 2 : 1) * (tar ? 2 : 1)
  const z = { ...e, side, close: c.close, rake, m, act: e.act, ...(tar ? { tar } : {}) }
  if (w && c.gap <= K.REACH && !c.again) hurtFoe(s, f, (K.SMALL + s.drill) * m, ev, { ...z, card: 'small' })
  let fired = false, push = 0, tow = false
  for (const l of loads) {
    const d = CARDS[l.c]
    if (d.stays) continue
    if (c.again && !d.cross) continue
    if (w && c.gap > c.reach) continue
    l.f = 1; fired = true
    shoot(s, l, d, f, c, m, ev, { ...z, card: l.c })
    if (d.push) push += d.push
    if (d.tow && !l.tow) { l.tow = 1; tow = true }
    if (d.mute && f.hp > 0) { const st = sideOf(f.x, f.y, f.h, c.bx, c.by); f.mute |= 1 << SIDES.indexOf(st); ev.push({ ...z, t: 'mute', to: f.id, side: st }) }
  }
  if (push && f.hp > 0) shove(s, f, Math.atan2(f.y - c.by, f.x - c.bx), push, ev, z)
  if (tow && f.hp > 0 && !k.chain) { f.towed = side; ev.push({ ...z, t: 'hook', to: f.id }) }
  return fired
}
function shoot(s, l, d, f, c, m, ev, z) {
  if (f.hp <= 0) return
  const lift = s.drill
  let hit = -1
  if (d.hit) hit = d.hit + lift + (d.tally || 0) * c.count + (d.wait || 0) * (l.w || 0) + (d.spill || 0) * c.helm
  if (d.run) hit = Math.floor(c.run) + lift
  if (d.flash) hit = f.burn
  for (let i = 0; i < (d.times || 1) && hit >= 0 && f.hp > 0; i++) { hurtFoe(s, f, hit * m, ev, { ...z, n: i }); if (d.drill) { s.drill += d.drill; ev.push({ ...z, t: 'drill', n: s.drill }) } }
  if (f.hp <= 0) return
  const burn = (d.burn || 0) + (has(s, 'hot') && d.hit ? 1 : 0)
  if (burn) { f.burn += burn; ev.push({ ...z, t: 'burn', to: f.id, n: burn, burn: f.burn }) }
  if (d.bellows && f.burn) { const b = f.burn * (d.bellows - 1); f.burn += b; ev.push({ ...z, t: 'burn', to: f.id, n: b, burn: f.burn }) }
  if (d.stop) { halt(f, ev, z); f.tar = s.turn + 1 }
}
function halt(f, ev, z) { if (KINDS[f.kind].chain) f.plan.len = f.kind === 'link' ? 0 : r3(f.plan.len / 2); else { f.plan.len = 1; f.plan.turn = 0 } ev.push({ ...z, t: 'stop', to: f.id }) }
function shove(s, f, dir, by, ev, z) {
  if (KINDS[f.kind].chain) return
  const steps = Math.ceil(by / 0.3), r = KINDS[f.kind].r
  let x = f.x, y = f.y, met = null
  for (let i = 0; i < steps && !met; i++) {
    const nx = x + Math.cos(dir) * by / steps, ny = y + Math.sin(dir) * by / steps
    if ((nx * nx) / (K.A * K.A) + (ny * ny) / (K.B * K.B) > 1) break
    for (const o of s.foes) if (o !== f && o.hp > 0 && Math.hypot(o.x - nx, o.y - ny) < r + KINDS[o.kind].r) met = o
    if (!met) { x = nx; y = ny }
  }
  f.x = r3(x); f.y = r3(y)
  ev.push({ ...z, t: 'push', to: f.id, x: f.x, y: f.y })
  if (met) { hurtFoe(s, f, 6, ev, { ...z, card: 'crash' }); hurtFoe(s, met, 6, ev, { ...z, card: 'crash' }) }
  for (const q of s.mines) if (!q.dead && f.hp > 0 && Math.hypot(q.x - f.x, q.y - f.y) < r + 0.35) boom(s, q, f, ev, z)
}
function boom(s, q, f, ev, z) { q = s.mines[s.mines.indexOf(q)] = { ...q, dead: 1 }; ev.push({ ...z, t: 'boom', x: q.x, y: q.y }); if (f) hurtFoe(s, f, q.hit, ev, { ...z, card: 'mine' }) }
function unload(s, side) {
  const a = s.ports[side], keep = a.some((l) => CARDS[l.c].loader)
  s.ports[side] = a.filter((l) => { if (!l.f) return true; delete l.f; delete l.tow; if (keep) { l.w = 0; return true } s.gone.push(l.c); return false })
}

// ---------------------------------------------------------------------------------------------------------------- the end of a turn
const pathOf = (b, upto) => { const p = [], n = upto ?? b.n; for (let i = 0; i <= n; i++) p.push(r3(b.x[i]), r3(b.y[i]), r3(b.h[i] / RAD)); return p }

function sailMe(s, ev) {
  const me = s.me, p = s.plan, b = sail(MINE, me.x, me.y, me.h, p.len, p.turn, s.helm.back), half = s.helm.back ? b.n / 2 : b.n
  const prow = s.ports.bow.some((l) => CARDS[l.c].prow), z = (k) => ({ at: r3(k / b.n), by: 'me' })
  const far = (side) => s.ports[side].some((l) => CARDS[l.c].far) ? 2 : 1
  const reachOf = { port: K.REACH * far('port'), starboard: K.REACH * far('starboard') }
  let passed = {}, count = 0, last = b.n, stopped = false
  const both = { port: [], starboard: [] }, sail0 = { t: 'sail', id: 'me', path: null, at: 0 }
  ev.push(sail0)
  for (let k = 0; k <= last; k++) {
    if (s.helm.back && k === half + 1) passed = {}
    const x = b.x[k], y = b.y[k], h = b.h[k], c = Math.cos(h), sn = Math.sin(h)
    // what she runs into
    for (const f of s.foes) {
      if (f.hp <= 0 || f.towed) continue
      const r = KINDS[f.kind].r * 0.9 + K.ME, dx = f.x - x, dy = f.y - y
      if (dx * dx + dy * dy < r * r && dx * c + dy * sn > 0) {
        const run = Math.max(1, Math.round(k * b.ds))
        ev.push({ ...z(k), t: 'ram', to: f.id })
        hurtFoe(s, f, run * (prow ? 2 : 1), ev, { ...z(k), card: 'ram' })
        if (!prow) { me.x = x; me.y = y; me.h = h / RAD; hurtMe(s, K.RECOIL, f.x, f.y, ev, z(k)) }
        if (f.hp > 0) { shove(s, f, h, 2, ev, z(k)); stopped = true; last = Math.max(0, k - 1); break }
      }
    }
    if (stopped) break
    for (const q of s.mines) {
      if (q.dead || q.mine) continue
      const dx = q.x - x, dy = q.y - y, along = dx * c + dy * sn, d2 = dx * dx + dy * dy
      if (d2 < 0.72) { me.x = x; me.y = y; me.h = h / RAD; boom(s, q, null, ev, z(k)); hurtMe(s, q.hit, q.x, q.y, ev, { ...z(k), card: 'mine' }) }
      else if (along <= 0 && along > -K.HALF && Math.abs(dy * c - dx * sn) <= K.REACH) boom(s, q, null, ev, { ...z(k), swept: 1 })
    }
    for (const f of s.foes) {
      if (f.hp <= 0 || f.towed || passed[f.id]) continue
      const dx = f.x - x, dy = f.y - y, along = dx * c + dy * sn
      if (!((along <= 0 && along >= -K.HALF) || (k === last && along > 0 && along <= K.HALF))) continue
      const across = dy * c - dx * sn, side = across < 0 ? 'port' : 'starboard', gap = Math.abs(across) - KINDS[f.kind].r
      if (gap > reachOf[side]) continue
      passed[f.id] = 1
      const ox = f.x, oy = f.y
      const ctx = { gap, reach: reachOf[side], close: gap <= K.CLOSE, run: k * b.ds, count, helm: s.helm.n, bx: x, by: y }
      ev.push({ ...z(k), t: 'pass', to: f.id, side, gap: r3(gap) })
      fireSide(s, side, f, ctx, ev, z(k))
      both[side].push([f, ctx, k]); count++
      // passed close on a side where she has a gun, she answers with it, unless she was sunk or silenced first; it has then fired
      if (ctx.close && f.hp > 0 && f.open && !f.towed) {
        const hers = sideOf(ox, oy, f.h, x, y), bit = 1 << SIDES.indexOf(hers), u = KINDS[f.kind].guns.find((g) => g.side === hers)
        if (u && !(f.mute & bit)) { f.mute |= bit; me.x = x; me.y = y; me.h = h / RAD; hurtMe(s, u.hit + late(s), ox, oy, ev, { ...z(k), side: hers, by: f.id, answer: 1 }, f) }
      }
    }
    if (s.hp <= 0) { last = k; break }
  }
  // both sides spoke: crossfire speaks again
  if (both.port.length && both.starboard.length) for (const side of ['port', 'starboard']) if (s.ports[side].some((l) => CARDS[l.c].cross && l.f)) for (const [f, ctx, k] of both[side]) if (f.hp > 0) fireSide(s, side, f, { ...ctx, again: true }, ev, { ...z(last), again: 1 })
  me.x = r3(b.x[last]); me.y = r3(b.y[last]); me.h = r3(norm(b.h[last] / RAD + (stopped ? 0 : p.swing || 0)))
  me.len = stopped ? K.SLOW : Math.max(K.SLOW, p.len)
  sail0.path = pathOf(b, last); sail0.of = b.n; sail0.swing = stopped ? 0 : p.swing || 0
  // what she towed lies beside her now
  for (const f of s.foes) if (f.towed) {
    const q = f.towed === 'port' ? -1 : f.towed === 'starboard' ? 1 : 0, r = KINDS[f.kind].r + K.ME + 0.5, h = me.h * RAD, o = f.towed === 'stern' ? -1.2 : f.towed === 'bow' ? 1.6 : 0
    if (f.hp > 0) { f.x = r3(me.x - Math.sin(h) * q * r + Math.cos(h) * o * r); f.y = r3(me.y + Math.cos(h) * q * r + Math.sin(h) * o * r); f.h = me.h; ev.push({ ...z(b.n), t: 'towed', to: f.id, x: f.x, y: f.y, h: f.h }) }
    delete f.towed
  }
  // the bow speaks at the end of the run, at everything in line
  if (s.ports.bow.some((l) => !CARDS[l.c].stays)) {
    const h = me.h * RAD, line = []
    for (const f of s.foes) { if (f.hp <= 0) continue; const a = ahead(me.x, me.y, h, f.x, f.y, KINDS[f.kind].r, K.BOW * (s.ports.bow.some((l) => CARDS[l.c].far) ? 2 : 1)); if (a > 0) line.push([a, f]) }
    line.sort((p, q) => p[0] - q[0])
    ev.push({ ...z(b.n), t: 'bow', n: line.length })
    for (const [a, f] of line) { const gap = a - KINDS[f.kind].r; fireSide(s, 'bow', f, { gap, reach: 99, close: false, run: last * b.ds, count, helm: s.helm.n, bx: me.x, by: me.y }, ev, z(b.n)); count++ }
  }
  // the stern: what lay there is in the wake
  const st = s.ports.stern.filter((l) => !CARDS[l.c].stays)
  if (st.length) {
    const pts = []; for (let i = 0; i <= last; i++) pts.push(r3(b.x[i]), r3(b.y[i]))
    const lay = []
    for (const l of st) {
      const d = CARDS[l.c]; l.f = 1
      if (d.mines) { let o = 1; for (let i = 1; i <= last; i++) if (i * b.ds >= o - 1e-9) { s.mines.push({ x: r3(b.x[i]), y: r3(b.y[i]), hit: d.mines + s.drill, mine: 1 }); o += 2 } }
      else lay.push({ c: l.c, w: l.w || 0, n: s.helm.n, r: Math.round(last * b.ds) })
    }
    if (lay.length) { const w = { p: pts, lay, id: s.n++ }; s.wakes.push(w) }
    ev.push({ ...z(b.n), t: 'wake', cards: st.map((l) => l.c) })
  }
  for (const side of SIDES) unload(s, side)
  if (count >= 3 && has(s, 'horn')) s.more += 2
}

function touchWakes(s, f, b, ev, act) {
  // returns the step at which she is stopped or dies, or -1
  const r = KINDS[f.kind].r
  let end = -1
  const met = new Set()
  for (let k = 0; k <= b.n && f.hp > 0 && end < 0; k++) {
    for (const q of s.mines) if (!q.dead && f.hp > 0 && q.by !== f.id && Math.hypot(q.x - b.x[k], q.y - b.y[k]) < r + 0.35) boom(s, q, f, ev, { at: r3(k / b.n), by: q.mine ? 'me' : q.by, act })
    for (const w of s.wakes) {
      if (met.has(w.id) || f.hp <= 0 || !inWake(w, b.x[k], b.y[k], r)) continue
      met.add(w.id)
      for (const l of w.lay) {
        const d = CARDS[l.c]; if (d.smoke) { f.mute = 15; ev.push({ at: r3(k / b.n), by: 'me', card: l.c, wake: 1, act, t: 'mute', to: f.id, side: 'all' }); continue }
        const z = { at: r3(k / b.n), by: 'me', card: l.c, wake: 1, act }
        shoot(s, l, d, f, { count: 0, helm: l.n, run: l.r }, 1, ev, z)
        if (d.mute && f.hp > 0) { f.mute = 15; ev.push({ ...z, t: 'mute', to: f.id, side: 'all' }) }
        if (d.stop && !KINDS[f.kind].chain) end = k
      }
    }
    if (f.hp <= 0) end = k
  }
  return end
}
const crosses = (w, x1, y1, x2, y2) => { const p = w.p; for (let i = 0; i + 3 < p.length; i += 2) { const ax = p[i], ay = p[i + 1], bx = p[i + 2], by = p[i + 3], d1 = (x2 - x1) * (ay - y1) - (y2 - y1) * (ax - x1), d2 = (x2 - x1) * (by - y1) - (y2 - y1) * (bx - x1), d3 = (bx - ax) * (y1 - ay) - (by - ay) * (x1 - ax), d4 = (bx - ax) * (y2 - ay) - (by - ay) * (x2 - ax); if (d1 * d2 < 0 && d3 * d4 < 0) return true } return false }
const hidden = (s, x1, y1, x2, y2) => { for (const w of s.wakes) if (w.lay.some((l) => CARDS[l.c].smoke) && crosses(w, x1, y1, x2, y2)) return true; return false }

const late = (s) => Math.max(0, s.turn - K.LONG + 1)
// One foe runs her course and fires at whatever she passes: you, or her friends.
function runFoe(s, f, b, ev, act) {
  const k = KINDS[f.kind], extra = late(s), end = touchWakes(s, f, b, ev, act), last = end < 0 ? b.n : end
  ev.push({ t: 'sail', id: f.id, path: pathOf(b, last), of: b.n, act, at: 0 })
  f.x = r3(b.x[last]); f.y = r3(b.y[last]); f.h = r3(norm(b.h[last] / RAD))
  if (f.hp <= 0) return
  for (const u of k.guns) {
    if (!f.open) break
    const bit = 1 << SIDES.indexOf(u.side)
    if (f.mute & bit) continue
    const hit = u.hit + extra
    if (u.side === 'bow') {
      const h = b.h[last], z = { at: 1, by: f.id, side: 'bow', act }
      let shot = false
      if (ahead(f.x, f.y, h, s.me.x, s.me.y, K.BODY, u.reach) > 0) { if (hidden(s, f.x, f.y, s.me.x, s.me.y)) ev.push({ ...z, t: 'smoked' }); else { hurtMe(s, hit, f.x, f.y, ev, z, f); shot = true } }
      if (f.hp <= 0) return
      for (const o of s.foes) if (o !== f && o.hp > 0 && !(k.chain && KINDS[o.kind].chain) && ahead(f.x, f.y, h, o.x, o.y, KINDS[o.kind].r, u.reach) > 0 && !hidden(s, f.x, f.y, o.x, o.y)) { hurtFoe(s, o, hit, ev, z); shot = true }
      if (!shot) ev.push({ ...z, t: 'miss' })
    } else if (u.side === 'touch') {
      for (let i = 1; i <= last; i++) {
        const z = { at: r3(i / b.n), by: f.id, side: 'touch', act }
        if (Math.hypot(b.x[i] - s.me.x, b.y[i] - s.me.y) < k.r + K.BODY) { hurtMe(s, hit, b.x[i - 1], b.y[i - 1], ev, z, f); break }
      }
      for (const o of s.foes) if (o !== f && o.hp > 0) for (let i = 1; i <= last; i++) if (Math.hypot(b.x[i] - o.x, b.y[i] - o.y) < k.r + KINDS[o.kind].r) { hurtFoe(s, o, hit, ev, { at: r3(i / b.n), by: f.id, side: 'touch', act }); break }
    } else {
      const want = u.side === 'port' ? 0 : 1
      let at = abeam(b, s.me.x, s.me.y, last)
      if (at >= 0 && aSide === want && aGap - K.BODY <= u.reach) { const z = { at: r3(at / b.n), by: f.id, side: u.side, act }; if (hidden(s, b.x[at], b.y[at], s.me.x, s.me.y)) ev.push({ ...z, t: 'smoked' }); else hurtMe(s, hit, b.x[at], b.y[at], ev, z, f) }
      if (f.hp <= 0) return
      for (const o of s.foes) {
        if (o === f || o.hp <= 0 || (k.chain && KINDS[o.kind].chain)) continue
        at = abeam(b, o.x, o.y, last)
        if (at >= 0 && aSide === want && aGap - KINDS[o.kind].r <= u.reach && !hidden(s, b.x[at], b.y[at], o.x, o.y)) hurtFoe(s, o, hit, ev, { at: r3(at / b.n), by: f.id, side: u.side, act })
      }
    }
  }
  if (k.mines && last > 3) for (const q of [0.35, 0.8]) { const i = Math.round(q * last), x = r3(b.x[i]), y = r3(b.y[i]); if (Math.hypot(x - s.me.x, y - s.me.y) > 1.3) { s.mines.push({ x, y, hit: k.mines, by: f.id }); ev.push({ t: 'mine', x, y, by: f.id, at: q, act }) } }
}

// The last ship left gives up when two thirds of her are gone: the end of a fight is a pass, not a chase.
function yields(s, ev) { const f = s.foes[0]; if (s.hp > 0 && s.foes.length === 1 && !s.due.length && f.hp * 3 <= f.max) { ev.push({ t: 'yields', to: f.id, at: 1, by: 'me', act: ev.length ? ev[ev.length - 1].act : undefined }); s.foes = []; return true } return false }
function endTurn(s, ev) {
  sailMe(s, ev)
  s.foes = s.foes.filter((f) => f.hp > 0); s.mines = s.mines.filter((m) => !m.dead)
  if (yields(s, ev)) return
  if (over(s)) return
  let act = 0
  const chain = s.foes.filter((f) => KINDS[f.kind].chain)
  for (const f of s.foes) {
    if (f.hp <= 0 || s.hp <= 0) continue
    const isChain = KINDS[f.kind].chain
    if (!isChain || f === chain[0]) act++
    if (f.burn > 0) { const n = f.burn; hurtFoe(s, f, n, ev, { at: 0, by: 'fire', card: 'fire', act }); f.burn = n - 1 }
    if (isChain && f === chain[0]) tow(sail(HERS, f.x, f.y, f.h, f.plan.len, f.plan.turn), chain)
    if (f.hp <= 0) continue
    f.len = Math.max(KINDS[f.kind].run[0], f.plan.len)
    runFoe(s, f, isChain ? LINKS[chain.indexOf(f)] : sail(HERS, f.x, f.y, f.h, f.plan.len, f.plan.turn), ev, act)
  }
  s.foes = s.foes.filter((f) => f.hp > 0); s.mines = s.mines.filter((m) => !m.dead)
  if (yields(s, ev)) return
  if (over(s)) return
  // the next turn
  if (!SIDES.some((d) => s.ports[d].some((l) => CARDS[l.c].keep))) s.wakes = []
  for (const d of SIDES) for (const l of s.ports[d]) { l.old = 1; if (CARDS[l.c].wait) l.w = (l.w || 0) + 1 }
  s.turn++
  if (!s.foes.length && s.due.length) { const t = Math.min(...s.due.map((d) => d.turn)); s.due = s.due.map((d) => d.turn === t ? { ...d, turn: s.turn } : d) }
  for (const d of s.due) if (d.turn <= s.turn) { const { turn, ...f } = d; for (let i = 1; i < 24 && [s.me, ...s.foes].some((o) => Math.hypot(o.x - f.x, o.y - f.y) < 2.2); i++) { const a = Math.atan2(d.y / K.B, d.x / K.A) + (i & 1 ? 1 : -1) * i * 0.08; f.x = r3(Math.cos(a) * K.A * 0.96); f.y = r3(Math.sin(a) * K.B * 0.96) } s.foes.push({ ...f, plan: null }) }
  s.due = s.due.filter((d) => d.turn > s.turn)
  s.helm = { turn: 0, thrust: 0, n: 0, skid: 0, back: 0 }
  s.plan = { len: s.me.len, turn: 0, swing: 0 }
  s.gone.push(...s.hand); s.hand = []
  plot(s)
  deal(s, K.HAND + s.more); s.more = 0
}

// ---------------------------------------------------------------------------------------------------------------- the interface
export function legal(s) {
  if (over(s)) return []
  const out = [{ key: 'end', kind: 'end', moves: false, text: 'End the turn' }]
  const r = reach(s), lens = r.hi - r.lo > 5 ? [r.lo, r.lo + (r.hi - r.lo) / 3, r.lo + (r.hi - r.lo) * 2 / 3, r.hi] : r.hi > r.lo ? [r.lo, (r.lo + r.hi) / 2, r.hi] : [r.lo], seen = new Set()
  for (const l of lens) { const m = Math.min(270, most(s, l)); for (const q of m > 75 ? [0, 0.3, -0.3, 0.6, -0.6, 1, -1] : [0, 0.5, -0.5, 1, -1]) { const c = clamp(s, l, q * m), key = `sail:${c.len}:${c.turn}`; if (!seen.has(key) && !(c.len === s.plan.len && c.turn === s.plan.turn)) { seen.add(key); out.push({ key, kind: 'move', moves: true, len: c.len, turn: c.turn, text: `Run ${c.len}, turn ${c.turn}` }) } } }
  if (s.helm.skid) for (const w of [-135, -90, -45, 0, 45, 90, 135]) if (w !== s.plan.swing) out.push({ key: 'swing:' + w, kind: 'move', moves: true, swing: w, text: 'Point her ' + w })
  const did = new Set()
  s.hand.forEach((c, i) => {
    if (did.has(c)) return
    did.add(c)
    for (const side of SIDES) if (fits(s, c, side)) out.push({ key: `load:${c}:${side}`, kind: 'card', card: c, i, side, moves: false, text: `${CARDS[c].name} to ${side}` })
    out.push({ key: `helm:${c}`, kind: 'helm', card: c, i, moves: true, text: `${CARDS[c].name} to the helm` })
  })
  for (const side of SIDES) s.ports[side].forEach((l, i) => { if (l.old) out.push({ key: `unload:${side}:${i}`, kind: 'helm', card: l.c, from: side, i, moves: true, text: `${CARDS[l.c].name} from ${side} to the helm` }) })
  return out
}
const NONE = []
export function step(s0, a) {
  const s = copy(s0), ev = []
  if (a.kind === 'end') { endTurn(s, ev); return { state: s, events: ev } }
  if (a.kind === 'move') {
    if (a.swing !== undefined) s.plan.swing = s.helm.skid ? Math.max(-180, Math.min(180, Math.round(a.swing / 5) * 5)) : 0
    if (a.len !== undefined) { const c = clamp(s, a.len, a.turn); s.plan.len = c.len; s.plan.turn = c.turn }
    return { state: s, events: NONE }
  }
  // a card, from the hand or (from: side) out of a port
  let c
  if (a.from) { const l = s.ports[a.from][a.i]; if (!l || !l.old || a.kind !== 'helm') throw new Error('not to be taken from there'); c = l.c; s.ports[a.from].splice(a.i, 1) } else { const i = s.hand[a.i] === a.card ? a.i : s.hand.indexOf(a.card); if (i < 0) throw new Error('not in hand: ' + a.card); c = a.card; s.hand.splice(i, 1) }
  const d = CARDS[c]
  if (a.kind === 'card') { if (!fits(s, c, a.side)) throw new Error('no room'); s.ports[a.side].push(d.guard ? { c, g: d.guard } : { c }); return { state: s, events: NONE } }
  s.helm[d.helm]++; s.helm.n++
  if (d.top) s.top += d.top
  if (d.skid) s.helm.skid = 1
  if (d.back) s.helm.back = 1
  ;(d.once ? s.out : s.gone).push(c)
  const n = (d.draw || 0) + (has(s, 'bell') && s.helm.n === 1 ? 1 : 0)
  if (n) { deal(s, n); ev.push({ t: 'draw', n }) }
  return { state: s, events: ev }
}
export function over(s) { return s.hp <= 0 ? 'lost' : !s.foes.length && !s.due.length ? 'won' : null }
export function health(s) { let f = 0; for (const o of s.foes) f += o.hp; for (const o of s.due) f += o.hp; return { you: s.hp, youMax: s.max, foes: f, foesMax: s.foesMax } }
export function forecast(s) {
  const { state: e, events } = step(s, { kind: 'end' })
  return { health: e.hp, over: over(e), foes: s.foes.map((f) => { const g = e.foes.find((o) => o.id === f.id); return g ? { id: f.id, health: g.hp, x: g.x, y: g.y, heading: g.h } : { id: f.id, health: 0, ...(events.some((v) => v.t === 'yields' && v.to === f.id) ? { yields: true } : {}), x: f.x, y: f.y, heading: f.h } }), me: { ...e.me }, events, next: e }
}
export function guess(s, seed) { const q = copy(s); q.rng = (Math.imul(seed + 1, 2654435761) ^ 0x1234567) | 0; q.draw = shuffle(q, q.draw.slice().sort()); return q }

// How good this is, in points of her health. It looks one run ahead: what she could pass from here, and what would hit her there.
const W = (globalThis.process?.env?.GLW || '0.8,5,0.3,0.7,1.5').split(',').map(Number)
const PLOTS = Array.from({ length: 10 }, buffer)
export function value(s) {
  if (s.hp <= 0) return -1000
  if (over(s)) return 1000 + s.hp
  let v = s.hp, chain = null
  for (const f of s.due) v -= f.hp * W[0] + W[1]
  for (const f of s.foes) { let b = 0; for (let n = f.burn, h = f.hp, i = 0; n > 0 && h > 0 && i < 4; n--, i++) { const q = Math.min(h, n); b += q; h -= q } v -= (f.hp - b * 0.8) * W[0] + W[1] }
  for (const q of s.mines) if (q.mine) v += 1.2
  for (const w of s.wakes) v += w.lay.length * 1.5
  for (const f of s.foes) if (f.tar === s.turn) v += 4
  v += s.drill * 3 + (s.top - K.TOP) * 1.5
  for (const d of SIDES) for (const l of s.ports[d]) v += CARDS[l.c].guard ? l.g * 0.5 : CARDS[l.c].stays ? 5 : 1.5 + (l.w || 0) * 2
  // plots of the foes, once
  chain = s.foes.filter((f) => KINDS[f.kind].chain)
  if (chain.length) { const f = chain[0]; tow(sail(HERS, f.x, f.y, f.h, f.plan.len, f.plan.turn), chain) }
  s.foes.forEach((f, i) => { if (i < 10 && !KINDS[f.kind].chain) sail(PLOTS[i], f.x, f.y, f.h, f.plan.len, f.plan.turn) })
  const r = reach(s), power = K.SMALL + s.drill + 3
  let best = -1e9
  for (let li = 0; li < 3; li++) for (let ti = -1; ti <= 1; ti++) {
    const len = li === 0 ? r.lo : li === 1 ? (r.lo + r.hi) / 2 : r.hi, b = sail(TRY, s.me.x, s.me.y, s.me.h, len, ti * most(s, len)), ex = b.x[b.n], ey = b.y[b.n]
    let g = 0
    s.foes.forEach((f, i) => {
      const k = KINDS[f.kind], at = abeam(b, f.x, f.y)
      if (at >= 0 && aGap - k.r <= K.REACH) { const rake = Math.abs(Math.cos(Math.atan2(f.y - b.y[at], f.x - b.x[at]) - f.h * RAD)) > 0.8; g += Math.min(f.hp, power * (aGap - k.r <= K.CLOSE ? 2 : 1) * (rake ? 2 : 1)) * W[2] }
      const p = k.chain ? LINKS[chain.indexOf(f)] : PLOTS[i]
      if (!f.open || !p) return
      for (const u of k.guns) {
        if (u.side === 'bow') { if (ahead(p.x[p.n], p.y[p.n], p.h[p.n], ex, ey, K.BODY, u.reach) > 0) g -= u.hit * W[3] }
        else if (u.side === 'touch') { for (let q = 1; q <= p.n; q++) if (Math.hypot(p.x[q] - ex, p.y[q] - ey) < k.r + K.BODY) { g -= u.hit * W[3]; break } }
        else { const a2 = abeam(p, ex, ey); if (a2 >= 0 && aSide === (u.side === 'port' ? 0 : 1) && aGap - K.BODY <= u.reach) g -= u.hit * W[3] }
      }
    })
    for (const q of s.mines) if (!q.mine) for (let i = 1; i <= b.n; i++) if (Math.hypot(b.x[i] - q.x, b.y[i] - q.y) < 0.85) { g -= q.hit * 0.7; break }
    if (g > best) best = g
  }
  // how long until her guns bear again: far off or astern is time lost
  let soon = 99, sum = 0
  for (const f of s.foes) { const dx = f.x - s.me.x, dy = f.y - s.me.y, d = Math.hypot(dx, dy), t = Math.max(0, d - 4) / 5 + Math.max(0, 1 - (dx * Math.cos(s.me.h * RAD) + dy * Math.sin(s.me.h * RAD)) / (d || 1)) * 0.8; sum += t; if (t < soon) soon = t }
  if (s.foes.length) v -= (soon * 2 + sum / s.foes.length * 2) * W[4]
  return r3(v + best)
}

// The whole turn in a player's words.
export function shape(s, line) {
  let q = s
  for (const a of line) { if (a.kind === 'end') break; q = step(q, a).state }
  const ev = step(q, { kind: 'end' }).events, t = q.plan.turn, on = { port: new Set(), starboard: new Set() }, bow = new Set(), wake = new Set()
  let ram = false
  for (const e of ev) { if (e.t === 'pass') on[e.side].add(e.to); if (e.t === 'hit' && e.by === 'me' && e.side === 'bow') bow.add(e.to); if (e.wake) wake.add(e.to); if (e.t === 'ram') ram = true }
  const words = [q.helm.back ? 'there and back' : t > 65 ? 'hard to starboard' : t > 15 ? 'come to starboard' : t < -65 ? 'hard to port' : t < -15 ? 'come to port' : 'straight on']
  const p = on.port.size, b = on.starboard.size
  if (p && b) words.push(`both sides on ${p + b}`); else if (p) words.push(`port on ${p}`); else if (b) words.push(`starboard on ${b}`)
  if (bow.size) words.push('bow on ' + bow.size)
  if (wake.size) words.push('wake on ' + wake.size)
  if (ram) words.push('ram')
  if (words.length === 1) words.push(Object.values(q.ports).some((a) => a.length) ? 'hold fire' : 'nothing')
  return words.join(', ')
}
