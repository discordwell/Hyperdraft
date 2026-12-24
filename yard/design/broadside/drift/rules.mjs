// Drift is a small deterministic physics toy.  It intentionally keeps all state JSON-safe.
export const meta = { id: 'drift', title: 'Drift', heart: 'Nothing stops: every hull, shot, mine and rock keeps its velocity until a card or the well changes it.' }
export const FIGHTS = [
  { id: 'first', name: 'Crossing', what: 'Two Darts and a Looper make the centre a moving lane.' },
  { id: 'hard', name: 'Three currents', what: 'Four different movers, with two Darts joining the current.' },
  { id: 'boss', name: 'The Anchor', what: 'A Core and two escorts hold a rock while the well bends every path.' },
]

export const CARDS = {
  thrust: { name: 'Thrust', cost: 1, text: 'Add 1 velocity along your bow.', build: 'starter', job: 'the basic forward impulse' },
  brake: { name: 'Brake', cost: 1, text: 'Cut your velocity by half; gain 2 guard.', build: 'starter', job: 'trade speed for a safe angle' },
  sidefire: { name: 'Side Fire', cost: 1, text: 'Hit a foe in your broadside for 7 plus speed.', build: 'starter', job: 'aim a direct broadside' },
  torpedo: { name: 'Torpedo', cost: 1, text: 'Launch a 2.4-speed shot for 8 hull.', build: 'starter', job: 'put delayed damage on a route' },
  mine: { name: 'Mine', cost: 1, text: 'Drop a mine ahead. It bursts for 9 when crossed.', build: 'starter', job: 'claim a future place' },
  shove: { name: 'Shove', cost: 1, text: 'Push a foe away from you and deal 2.', build: 'starter', job: 'change an enemy course' },
  tether: { name: 'Tether', cost: 1, text: 'Pull a foe toward the well by 1.2.', build: 'starter', job: 'make the gravity well a weapon' },
  flare: { name: 'Flare', cost: 1, text: 'Gain 6 guard until the next enemy volley.', build: 'starter', job: 'survive one committed line' },
  pivot: { name: 'Pivot', cost: 1, text: 'Turn your velocity 90 degrees and keep its speed.', build: 'starter', job: 'bring a different side to bear' },
  wake_shot: { name: 'Wake Shot', cost: 1, text: 'Fire for 3 plus twice your speed, then gain Wake.', build: 'starter', job: 'turn carried speed into damage' },

  afterburn: { name: 'Afterburn', cost: 1, text: 'Add 2 forward velocity. Gain Wake.', build: 'wake', job: 'reach speed three quickly' },
  vector_burst: { name: 'Vector Burst', cost: 1, text: 'Add 1 sideways velocity and gain 2 guard.', build: 'wake', job: 'turn without throwing away momentum' },
  rake: { name: 'Rake', cost: 1, text: 'Crossing fire for 5 plus twice speed.', build: 'wake', job: 'reward sailing past a stern' },
  wake_echo: { name: 'Wake Echo', cost: 1, text: 'Launch a torpedo for 6 plus Wake.', build: 'wake', job: 'make old speed remain dangerous' },
  skim: { name: 'Skim', cost: 1, text: 'If speed is 1+, gain 4 guard and add 0.5 forward.', build: 'wake', job: 'make a fast pass survivable' },
  overrun: { name: 'Overrun', cost: 2, text: 'At range 3, hit for 8 and add 1 forward.', build: 'wake', job: 'bet the hull on a close pass' },
  tailwind: { name: 'Tailwind', cost: 1, text: 'Add 1 velocity to every friendly torpedo.', build: 'wake', job: 'change ordnance already in flight' },
  redline: { name: 'Redline', cost: 2, text: 'Set speed to 3, lose 2 hull, gain 3 Wake.', build: 'wake', job: 'buy a dangerous power spike' },

  cluster: { name: 'Cluster Mine', cost: 1, text: 'Drop two mines, each bursting for 7.', build: 'minefield', job: 'cover two exits at once' },
  anchor_mine: { name: 'Anchor Mine', cost: 1, text: 'Drop a mine that bursts for 10 and pulls its victim toward the well.', build: 'minefield', job: 'turn a hazard into a towline' },
  chain: { name: 'Chain Reaction', cost: 1, text: 'Your next mine bursts for +4 and throws a new mine.', build: 'minefield', job: 'make one good lane keep paying' },
  scour: { name: 'Scour', cost: 1, text: 'Detonate your nearest mine now for 6.', build: 'minefield', job: 'cash in a trap early' },
  shard: { name: 'Shard Push', cost: 1, text: 'Push a foe toward your nearest mine for 3.', build: 'minefield', job: 'place the target on the trigger' },
  reseed: { name: 'Reseed', cost: 1, text: 'Return your last spent mine with 2 extra damage.', build: 'minefield', job: 'rebuild a lane after it fires' },
  salt: { name: 'Salt the Wake', cost: 1, text: 'Foes near a mine take 4 and lose 0.8 velocity.', build: 'minefield', job: 'make every mine a present threat' },
  wake_mine: { name: 'Wake Mine', cost: 1, text: 'Drop a mine with your current velocity.', build: 'bridge', job: 'join speed and mine routes' },

  well_pulse: { name: 'Well Pulse', cost: 1, text: 'Strengthen the gravity well by 0.15 this turn.', build: 'wellrunner', job: 'make every course bend harder' },
  orbit_cut: { name: 'Orbit Cut', cost: 1, text: 'Turn your velocity 60 degrees around the well; hit a nearby foe for 3.', build: 'wellrunner', job: 'steal a new angle from gravity' },
  slingshot: { name: 'Slingshot', cost: 1, text: 'Pull a foe 1.5 toward the well and deal 3.', build: 'wellrunner', job: 'make the well move a target' },
  lens: { name: 'Lens', cost: 1, text: 'Your next automatic side gun deals double damage.', build: 'wellrunner', job: 'convert a bend into a big shot' },
  falling_arc: { name: 'Falling Arc', cost: 1, text: 'Launch a torpedo that gains 0.4 toward the well each turn.', build: 'wellrunner', job: 'curve an in-flight shot' },
  deep_well: { name: 'Deep Well', cost: 2, text: 'Add 0.3 permanent pull to the well.', build: 'wellrunner', job: 'grow the core engine without a cap' },
  gravity_lance: { name: 'Gravity Lance', cost: 1, text: 'Hit for 4 plus distance from the well, up to 9.', build: 'wellrunner', job: 'punish a foe that leaves the centre' },
  eddy_mine: { name: 'Eddy Mine', cost: 1, text: 'Drop a mine that drifts toward the well.', build: 'wellrunner', job: 'bridge hazards and gravity' },
  mine_skim: { name: 'Mine Skim', cost: 1, text: 'Pass through your nearest mine, move it 1, and gain 3 guard.', build: 'bridge', job: 'join a fast pass to a trap' },
  wellwake: { name: 'Wellwake', cost: 1, text: 'Add 1 forward velocity and pull the well harder this turn.', build: 'bridge', job: 'join speed and gravity' },
}

export const DECKS = {
  starter: ['thrust', 'brake', 'sidefire', 'torpedo', 'mine', 'shove', 'tether', 'flare', 'pivot', 'wake_shot'],
  wake: { cards: ['thrust', 'sidefire', 'torpedo', 'pivot', 'wake_shot', 'afterburn', 'mine_skim', 'vector_burst', 'rake', 'wake_echo', 'skim', 'overrun', 'tailwind', 'redline'], artifacts: ['coil', 'echo'] },
  minefield: { cards: ['brake', 'sidefire', 'mine', 'mine', 'shove', 'tether', 'flare', 'cluster', 'anchor_mine', 'chain', 'scour', 'shard', 'salt', 'wake_mine', 'wake_shot'], artifacts: ['seed', 'keel'] },
  wellrunner: { cards: ['thrust', 'sidefire', 'torpedo', 'tether', 'pivot', 'wake_shot', 'well_pulse', 'orbit_cut', 'slingshot', 'lens', 'falling_arc', 'deep_well', 'gravity_lance', 'eddy_mine'], artifacts: ['lens', 'echo'] },
}
export const ARTIFACTS = {
  coil: { name: 'Wake Coil', text: 'The first side gun at speed 2+ gets +2 damage.' },
  keel: { name: 'Heavy Keel', text: 'Start each turn with 2 guard.' },
  seed: { name: 'Seed Vault', text: 'Your mines deal +3 damage.' },
  lens: { name: 'Well Lens', text: 'Gravity pull is 35% stronger.' },
  echo: { name: 'Echo Chamber', text: 'Your launched torpedoes deal +2 damage.' },
}

const TAU = Math.PI * 2
const clamp = (n, a, b) => Math.max(a, Math.min(b, n))
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const mag = (x, y) => Math.hypot(x, y)
const capVec = (x, y, max) => { const m = mag(x, y); return m > max ? { x: x * max / m, y: y * max / m } : { x, y } }
const unit = (x, y) => { const m = mag(x, y); return m < 1e-9 ? { x: 0, y: 0 } : { x: x / m, y: y / m } }
const angle = (x, y, fallback = 0) => mag(x, y) < .08 ? fallback : Math.atan2(y, x)
const turnAngle = (a, d) => { let x = a + d; while (x < -Math.PI) x += TAU; while (x > Math.PI) x -= TAU; return x }
const rounded = (n) => Math.round(n * 1000) / 1000
const clone = (x) => structuredClone(x)

function rngNext(s) { s.rng = (s.rng * 1664525 + 1013904223) >>> 0; return s.rng / 4294967296 }
function shuffle(s, arr) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rngNext(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
function deal(s) {
  while (s.hand.length < 5) {
    if (!s.draw.length) { s.draw = shuffle(s, s.discard); s.discard = [] }
    if (!s.draw.length) break
    s.hand.push(s.draw.pop())
  }
}
function addEvent(events, type, text, extra = {}) { events.push({ type, text, ...extra }) }
function foeAlive(f) { return f.hp > 0 }
function foeById(s, id) { return s.foes.find((f) => f.id === id && foeAlive(f)) }
function playerSpeed(s) { return mag(s.player.vx, s.player.vy) }
function headingOf(o) { return angle(o.vx, o.vy, o.heading || 0) }
function sideBearing(a, b) {
  const r = unit(b.x - a.x, b.y - a.y), h = { x: Math.cos(headingOf(a)), y: Math.sin(headingOf(a)) }
  return Math.abs(h.x * r.x + h.y * r.y)
}
function inBroadside(a, b, range = 6) { return dist(a, b) <= range && sideBearing(a, b) <= .68 }
function inBow(a, b, range = 7) {
  if (dist(a, b) > range) return false
  const r = unit(b.x - a.x, b.y - a.y), h = { x: Math.cos(headingOf(a)), y: Math.sin(headingOf(a)) }
  return h.x * r.x + h.y * r.y >= .45
}
function moveName(dx, dy) {
  if (!dx && !dy) return 'hold course'
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'come right' : 'come left'
  if (Math.abs(dy) > Math.abs(dx)) return dy > 0 ? 'rise' : 'fall'
  return dx * dy > 0 ? 'right-up' : 'left-up'
}
function intentFor(s, f, player = s.player) {
  const to = unit(player.x - f.x, player.y - f.y), fromWell = unit(f.x - s.well.x, f.y - s.well.y)
  let ix = 0, iy = 0, label = ''
  if (f.type === 'dart') { ix = to.x * .55; iy = to.y * .55; label = 'closes' }
  else if (f.type === 'looper') { const sign = f.orbitSign || 1; ix = -fromWell.y * .65 * sign; iy = fromWell.x * .65 * sign; label = sign > 0 ? 'orbits clockwise' : 'orbits counterclockwise' }
  else if (f.type === 'lancer') { label = 'keeps course'; if (s.turn % 2 === 0) { ix = 0; iy = 0 } }
  else if (f.type === 'core') { ix = to.x * .35; iy = to.y * .35; label = 'draws inward' }
  return { x: rounded(ix), y: rounded(iy), label }
}
function setHeading(o) { o.heading = rounded(headingOf(o)); }
function pullVelocity(s, o, strength) {
  const to = unit(s.well.x - o.x, s.well.y - o.y)
  const p = capVec(o.vx + to.x * strength, o.vy + to.y * strength, o.kind === 'torpedo' ? 4 : 3)
  o.vx = rounded(p.x); o.vy = rounded(p.y); setHeading(o)
}
function keepBoard(o) {
  if (o.x < -8.6 || o.x > 8.6) { o.x = clamp(o.x, -8.6, 8.6); o.vx = rounded(-o.vx * .55) }
  if (o.y < -5.6 || o.y > 5.6) { o.y = clamp(o.y, -5.6, 5.6); o.vy = rounded(-o.vy * .55) }
}
function damageFoe(s, f, n, events, reason) {
  if (!f || !foeAlive(f) || n <= 0) return
  f.hp = rounded(Math.max(0, f.hp - n)); addEvent(events, 'hit', `${reason} hits ${f.id} for ${rounded(n)}.`, { target: f.id, amount: rounded(n) })
}
function damagePlayer(s, n, events, reason) {
  const guard = Math.max(0, s.player.guard || 0), blocked = Math.min(guard, n)
  s.player.guard = rounded(guard - blocked); const hit = Math.max(0, n - blocked); s.player.hp = rounded(Math.max(0, s.player.hp - hit))
  addEvent(events, hit ? 'hit' : 'block', `${reason}: ${rounded(hit)} hull${blocked ? `, ${rounded(blocked)} blocked` : ''}.`, { amount: rounded(hit) })
}
function nearestMine(s, p = s.player) { return s.ordnance.filter((o) => o.kind === 'mine').sort((a, b) => dist(a, p) - dist(b, p))[0] }
function nearestFoe(s, p = s.player) { return s.foes.filter(foeAlive).sort((a, b) => dist(a, p) - dist(b, p))[0] }
function validTarget(s, id) { return foeById(s, id) }

function spawnFoe(id, type, x, y, hp, vx, vy, extra = {}) {
  const f = { id, type, x, y, hp, maxHp: hp, vx, vy, heading: angle(vx, vy), orbitSign: extra.orbitSign || 1, spawned: extra.spawned || 0, intent: '' }
  return f
}
function fightFoes(fight) {
  if (fight === 'first') return [spawnFoe('dart-a', 'dart', 6, -3, 16, -.25, .05), spawnFoe('dart-b', 'dart', 6, 3, 16, -.25, -.05), spawnFoe('looper', 'looper', 7, 0, 18, -.35, .2, { orbitSign: 1 })]
  if (fight === 'hard') return [spawnFoe('dart-a', 'dart', 6, -4, 8, -.2, .1), spawnFoe('looper', 'looper', 7, 3.2, 10, -.25, .1, { orbitSign: 1 }), spawnFoe('lancer', 'lancer', 8, .5, 12, -.45, 0), spawnFoe('dart-b', 'dart', 7, -1.3, 8, -.2, -.05, { spawned: 0 })]
  return [spawnFoe('core', 'core', 7, 0, 28, -.18, 0), spawnFoe('dart-a', 'dart', 6, -3.4, 8, -.2, .1), spawnFoe('dart-b', 'dart', 6, 3.4, 8, -.2, -.1)]
}
function fightRocks(fight) { return fight === 'boss' ? [{ id: 'rock', x: 1.5, y: -1.2, vx: 0, vy: 0, heading: 0 }] : [] }

function makeState({ seed = 1, fight = 'first', deck = DECKS.starter, health: hp = 36 } = {}) {
  const cards = Array.isArray(deck) ? deck : deck?.cards || DECKS.starter
  const build = cards.includes('chain') ? 'minefield' : cards.includes('afterburn') ? 'wake' : cards.includes('well_pulse') ? 'wellrunner' : 'starter'
  const s = {
    id: 'drift', build, seed, rng: (seed >>> 0) || 1, fight, turn: 1, ap: 3, maxAp: 3, maxTurns: fight === 'first' ? 8 : fight === 'hard' ? 8 : 8,
    player: { id: 'you', x: -6.5, y: 0, vx: .35, vy: 0, heading: 0, hp: hp, maxHp: hp, guard: 0, wake: 0, lens: 0 },
    foes: fightFoes(fight), ordnance: [], rocks: fightRocks(fight), well: { x: 0, y: 0, strength: .20 },
    hand: [], draw: shuffle({ rng: (seed >>> 0) || 1 }, cards), discard: [], deck: [...cards], artifacts: Array.isArray(deck?.artifacts) ? [...deck.artifacts] : [],
    effects: { wake: 0, mineBonus: 0, chain: 0, wellBoost: 0, nextGunDouble: 0, lastMineDamage: 7 }, events: [], over: null, nextId: 1,
  }
  // The helper shuffle needs mutable rng, so shuffle once more with the real state.
  s.draw = shuffle(s, cards); deal(s)
  for (const f of s.foes) f.intent = intentFor(s, f).label
  return s
}

export function start(opts = {}) { return makeState(opts) }

function cardTargets(s, id) {
  const c = CARDS[id]
  if (!c) return []
  const needs = ['sidefire', 'shove', 'tether', 'wake_shot', 'rake', 'overrun', 'shard', 'salt', 'slingshot', 'gravity_lance', 'orbit_cut'].includes(id)
  if (!needs) return [null]
  const out = s.foes.filter(foeAlive).filter((f) => {
    if (id === 'sidefire' || id === 'wake_shot' || id === 'rake') return inBroadside(s.player, f, 6.5)
    if (id === 'overrun') return dist(s.player, f) <= 3.2
    if (id === 'gravity_lance') return dist(s.player, f) <= 9
    if (id === 'orbit_cut') return dist(s.player, f) <= 4
    return dist(s.player, f) <= 8
  }).map((f) => f.id)
  return out.length ? out : [null]
}
function cardMoves(id) { return ['thrust','brake','torpedo','mine','shove','tether','pivot','afterburn','vector_burst','wake_echo','skim','overrun','tailwind','redline','cluster','anchor_mine','chain','shard','reseed','wake_mine','well_pulse','orbit_cut','slingshot','falling_arc','deep_well','gravity_lance','eddy_mine','mine_skim','wellwake'].includes(id) }
function cardAction(s, id, target) {
  const c = CARDS[id]; if (!c || s.ap < c.cost) return null
  const suffix = target ? `:${target}` : ''
  return { key: `card:${id}${suffix}`, kind: 'card', card: id, target: target || null, moves: cardMoves(id), cost: c.cost, text: c.text }
}

export function legal(s) {
  if (over(s)) return []
  const a = [{ key: 'end', kind: 'end', moves: false, text: 'End turn — show forecast' }]
  if (s.ap > 0) {
    const impulses = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]
    for (const [dx, dy] of impulses) a.push({ key: `helm:${dx},${dy}`, kind: 'move', moves: !!(dx || dy), dx, dy, cost: 1, text: dx || dy ? `Add ${moveName(dx, dy)} velocity` : 'Hold course' })
    for (const id of s.hand) {
      const c = CARDS[id]; if (!c || c.cost > s.ap) continue
      for (const target of cardTargets(s, id)) { const x = cardAction(s, id, target); if (x) a.push(x) }
    }
  }
  return a.slice(0, 78)
}

function applyCard(s, a, events) {
  const id = a.card, p = s.player, f = validTarget(s, a.target), c = CARDS[id]
  if (!c || s.ap < c.cost) return false
  const ix = s.hand.indexOf(id); if (ix < 0) return false
  s.ap -= c.cost; s.hand.splice(ix, 1); s.discard.push(id)
  const h = headingOf(p), fx = Math.cos(h), fy = Math.sin(h), px = -fy, py = fx
  const wake = s.effects.wake + (p.wake || 0)
  const hitSide = (base, mult = 1, reason = c.name) => { if (f) damageFoe(s, f, rounded(base * mult), events, reason) }
  if (id === 'thrust') { p.vx += fx; p.vy += fy; p.wake = (p.wake || 0) + 1; addEvent(events, 'card', 'Thrust adds forward velocity.') }
  else if (id === 'brake') { p.vx = rounded(p.vx * .5); p.vy = rounded(p.vy * .5); p.guard = rounded((p.guard || 0) + 2); addEvent(events, 'card', 'Brake cuts speed and adds guard.') }
  else if (id === 'sidefire') hitSide(7 + Math.floor(playerSpeed(s)), 1, 'Side Fire')
  else if (id === 'torpedo') { s.ordnance.push({ id: `torp-${s.nextId++}`, kind: 'torpedo', x: rounded(p.x + fx * .45), y: rounded(p.y + fy * .45), vx: rounded(fx * 2.4), vy: rounded(fy * 2.4), heading: h, damage: 8 + (s.artifacts.includes('echo') ? 2 : 0), life: 5, owner: 'you' }); addEvent(events, 'launch', 'Torpedo is in the water.') }
  else if (id === 'mine') { s.ordnance.push({ id: `mine-${s.nextId++}`, kind: 'mine', x: rounded(p.x + p.vx), y: rounded(p.y + p.vy), vx: 0, vy: 0, heading: 0, damage: 9 + (s.artifacts.includes('seed') ? 3 : 0), life: 8, owner: 'you' }); s.effects.lastMineDamage = 9; addEvent(events, 'launch', 'Mine marks the projected route.') }
  else if (id === 'shove') { if (f) { const u = unit(f.x - p.x, f.y - p.y); f.vx = rounded(f.vx + u.x * 1.2); f.vy = rounded(f.vy + u.y * 1.2); hitSide(2, 1, 'Shove') } }
  else if (id === 'tether') { if (f) { const u = unit(s.well.x - f.x, s.well.y - f.y); f.vx = rounded(f.vx + u.x * 1.2); f.vy = rounded(f.vy + u.y * 1.2); addEvent(events, 'card', 'Tether bends a foe toward the well.') } }
  else if (id === 'flare') { p.guard = rounded((p.guard || 0) + 6); addEvent(events, 'card', 'Flare raises guard.') }
  else if (id === 'pivot') { const sp = playerSpeed(s), q = h + Math.PI / 2; p.vx = rounded(Math.cos(q) * sp); p.vy = rounded(Math.sin(q) * sp); p.heading = rounded(q); addEvent(events, 'card', 'Pivot turns the hull.') }
  else if (id === 'wake_shot') { hitSide(3 + Math.floor(playerSpeed(s)) * 2, 1, 'Wake Shot'); s.effects.wake += 1; p.wake = (p.wake || 0) + 1 }
  else if (id === 'afterburn') { p.vx += fx * 2; p.vy += fy * 2; s.effects.wake += 1; p.wake = (p.wake || 0) + 1; addEvent(events, 'card', 'Afterburn drives the wake.') }
  else if (id === 'vector_burst') { p.vx += px; p.vy += py; p.guard = rounded((p.guard || 0) + 2); addEvent(events, 'card', 'Vector Burst throws the hull sideways.') }
  else if (id === 'rake') { hitSide(5 + Math.floor(playerSpeed(s)) * 2, 1, 'Rake'); s.effects.wake += 1 }
  else if (id === 'wake_echo') { s.ordnance.push({ id: `torp-${s.nextId++}`, kind: 'torpedo', x: rounded(p.x + fx * .45), y: rounded(p.y + fy * .45), vx: rounded(fx * 2.2), vy: rounded(fy * 2.2), heading: h, damage: 6 + s.effects.wake + (s.artifacts.includes('echo') ? 2 : 0), life: 6, owner: 'you' }); addEvent(events, 'launch', 'Wake Echo leaves a hot torpedo.') }
  else if (id === 'skim') { if (playerSpeed(s) >= 1) { p.guard = rounded((p.guard || 0) + 4); p.vx += fx * .5; p.vy += fy * .5 } addEvent(events, 'card', 'Skim rides the current.') }
  else if (id === 'overrun') { if (f && dist(p, f) <= 3.2) { hitSide(8, 1, 'Overrun'); p.vx += fx; p.vy += fy } }
  else if (id === 'tailwind') { for (const o of s.ordnance) if (o.kind === 'torpedo') { o.vx += fx; o.vy += fy } addEvent(events, 'card', 'Tailwind catches every torpedo.') }
  else if (id === 'redline') { const u = unit(p.vx, p.vy); p.vx = rounded(u.x * 3); p.vy = rounded(u.y * 3); p.hp = rounded(Math.max(0, p.hp - 2)); s.effects.wake += 3; p.wake = (p.wake || 0) + 3; addEvent(events, 'card', 'Redline burns two hull for speed.') }
  else if (id === 'cluster') { for (let k = -1; k <= 1; k += 2) s.ordnance.push({ id: `mine-${s.nextId++}`, kind: 'mine', x: rounded(p.x + p.vx + px * k * .8), y: rounded(p.y + p.vy + py * k * .8), vx: 0, vy: 0, heading: 0, damage: 7 + (s.artifacts.includes('seed') ? 3 : 0), life: 8, owner: 'you' }); addEvent(events, 'launch', 'Cluster Mine covers two lines.') }
  else if (id === 'anchor_mine') { s.ordnance.push({ id: `mine-${s.nextId++}`, kind: 'anchor', x: rounded(p.x + p.vx), y: rounded(p.y + p.vy), vx: 0, vy: 0, heading: 0, damage: 10 + (s.artifacts.includes('seed') ? 3 : 0), life: 8, owner: 'you' }); addEvent(events, 'launch', 'Anchor Mine waits with a tow.') }
  else if (id === 'chain') { s.effects.chain += 1; s.effects.mineBonus += 4; addEvent(events, 'card', 'The next mine is chained.') }
  else if (id === 'scour') { const m = nearestMine(s); if (m) { m.life = 0; for (const foe of s.foes.filter(foeAlive)) if (dist(m, foe) <= 1.7) damageFoe(s, foe, 6, events, 'Scour') } }
  else if (id === 'shard') { if (f) { const m = nearestMine(s); const u = m ? unit(m.x - f.x, m.y - f.y) : unit(s.well.x - f.x, s.well.y - f.y); f.vx = rounded(f.vx + u.x * 1.4); f.vy = rounded(f.vy + u.y * 1.4); hitSide(3, 1, 'Shard Push') } }
  else if (id === 'reseed') { const m = s.ordnance.find((o) => o.kind === 'spentMine'); if (m) { m.kind = 'mine'; m.life = 6; m.damage += 2; addEvent(events, 'launch', 'Reseed returns a spent mine.') } }
  else if (id === 'salt') { for (const foe of s.foes.filter(foeAlive)) { const m = nearestMine(s, foe); if (m && dist(m, foe) <= 2.2) { damageFoe(s, foe, 4, events, 'Salt the Wake'); foe.vx = rounded(foe.vx * .6); foe.vy = rounded(foe.vy * .6) } } }
  else if (id === 'wake_mine') { s.ordnance.push({ id: `mine-${s.nextId++}`, kind: 'mine', x: rounded(p.x + p.vx), y: rounded(p.y + p.vy), vx: rounded(p.vx), vy: rounded(p.vy), heading: h, damage: 7 + s.effects.wake + (s.artifacts.includes('seed') ? 3 : 0), life: 7, owner: 'you' }); addEvent(events, 'launch', 'Wake Mine keeps your speed.') }
  else if (id === 'well_pulse') { s.effects.wellBoost += .15; addEvent(events, 'card', 'Well Pulse deepens the bend.') }
  else if (id === 'orbit_cut') { const sp = playerSpeed(s), q = h + Math.PI / 3; p.vx = rounded(Math.cos(q) * sp); p.vy = rounded(Math.sin(q) * sp); if (f) hitSide(3, 1, 'Orbit Cut') }
  else if (id === 'slingshot') { if (f) { const u = unit(s.well.x - f.x, s.well.y - f.y); f.vx = rounded(f.vx + u.x * 1.5); f.vy = rounded(f.vy + u.y * 1.5); hitSide(3, 1, 'Slingshot') } }
  else if (id === 'lens') { s.effects.nextGunDouble += 1; addEvent(events, 'card', 'Lens doubles the next side gun.') }
  else if (id === 'falling_arc') { s.ordnance.push({ id: `torp-${s.nextId++}`, kind: 'curve', x: rounded(p.x + fx * .45), y: rounded(p.y + fy * .45), vx: rounded(fx * 2), vy: rounded(fy * 2), heading: h, damage: 8 + (s.artifacts.includes('echo') ? 2 : 0), life: 6, owner: 'you' }); addEvent(events, 'launch', 'Falling Arc enters the well.') }
  else if (id === 'deep_well') { s.well.strength = rounded(s.well.strength + .3); addEvent(events, 'card', 'Deep Well permanently strengthens the pull.') }
  else if (id === 'gravity_lance') { if (f) hitSide(5 + Math.min(5, dist(f, s.well)), 1, 'Gravity Lance') }
  else if (id === 'eddy_mine') { const u = unit(s.well.x - p.x, s.well.y - p.y); s.ordnance.push({ id: `mine-${s.nextId++}`, kind: 'mine', x: rounded(p.x + p.vx), y: rounded(p.y + p.vy), vx: rounded(u.x * .5), vy: rounded(u.y * .5), heading: angle(u.x, u.y), damage: 10 + (s.artifacts.includes('seed') ? 3 : 0), life: 8, owner: 'you' }); addEvent(events, 'launch', 'Eddy Mine drifts toward the well.') }
  else if (id === 'mine_skim') { const m = nearestMine(s); if (m) { const u = unit(s.well.x - m.x, s.well.y - m.y); m.vx = rounded(m.vx + u.x); m.vy = rounded(m.vy + u.y) } p.guard = rounded((p.guard || 0) + 3) }
  else if (id === 'wellwake') { p.vx += fx; p.vy += fy; s.effects.wellBoost += .15; addEvent(events, 'card', 'Wellwake adds thrust to a stronger bend.') }
  p.vx = rounded(p.vx); p.vy = rounded(p.vy); setHeading(p); return true
}

function pathNear(a, b, p, radius) {
  const vx = b.x - a.x, vy = b.y - a.y, wx = p.x - a.x, wy = p.y - a.y, l = vx * vx + vy * vy
  const t = l ? clamp((wx * vx + wy * vy) / l, 0, 1) : 0, qx = a.x + vx * t, qy = a.y + vy * t
  return Math.hypot(p.x - qx, p.y - qy) <= radius
}
function resolveTurn(s) {
  const events = [], beforePlayer = clone(s.player), beforeFoes = s.foes.map(clone)
  // Enemy intent is based on the final player position after all cards, so the forecast is honest.
  for (const f of s.foes.filter(foeAlive)) {
    const i = intentFor(s, f); f.intent = i.label; f.vx = rounded(f.vx + i.x); f.vy = rounded(f.vy + i.y); setHeading(f)
  }
  const pull = s.well.strength + s.effects.wellBoost + (s.artifacts.includes('lens') ? .07 : 0)
  pullVelocity(s, s.player, pull); for (const f of s.foes.filter(foeAlive)) pullVelocity(s, f, pull)
  for (const o of s.ordnance) {
    if (o.kind === 'curve') { const u = unit(s.well.x - o.x, s.well.y - o.y); o.vx += u.x * .4; o.vy += u.y * .4 }
    if (o.kind === 'anchor') { const u = unit(s.well.x - o.x, s.well.y - o.y); o.vx += u.x * .05; o.vy += u.y * .05 }
    pullVelocity(s, o, o.kind === 'mine' || o.kind === 'anchor' ? pull * .35 : pull * .45)
  }
  s.player.x = rounded(s.player.x + s.player.vx); s.player.y = rounded(s.player.y + s.player.vy); keepBoard(s.player)
  for (const f of s.foes.filter(foeAlive)) { f.x = rounded(f.x + f.vx); f.y = rounded(f.y + f.vy); keepBoard(f) }
  for (const o of s.ordnance) { o.x = rounded(o.x + o.vx); o.y = rounded(o.y + o.vy); o.life--; keepBoard(o) }

  // A close pass is a positional reward, independent of the endpoint.
  for (const f of s.foes.filter(foeAlive)) if (pathNear(beforePlayer, s.player, f, 1.1)) damageFoe(s, f, 1 + Math.floor(playerSpeed(s)), events, 'Passing wake')
  // Automatic side gun, one clear target, with a lens and the Wake Coil artifact.
  const candidates = s.foes.filter((f) => foeAlive(f) && inBroadside(s.player, f, 6.2)).sort((a, b) => dist(s.player, a) - dist(s.player, b))
  if (candidates.length) {
    let n = 2 + Math.floor(playerSpeed(s)) + Math.min(2, Math.floor((s.player.wake || 0) / 2))
    if (s.artifacts.includes('coil') && playerSpeed(s) >= 2) n += 2
    if (s.build === 'wake' && playerSpeed(s) >= 1) n += 1
    if (s.build === 'wellrunner' && dist(s.player, s.well) <= 4) n += 1
    if (s.effects.nextGunDouble) { n *= 2; s.effects.nextGunDouble--; }
    damageFoe(s, candidates[0], n, events, 'Side gun')
  }
  // Loose ordnance resolves after movement, with exact nearest-hit behavior.
  for (const o of s.ordnance) {
    if (o.life <= 0) continue
    if (o.kind === 'torpedo' || o.kind === 'curve') {
      const hit = s.foes.filter(foeAlive).sort((a, b) => dist(o, a) - dist(o, b))[0]
      if (hit && dist(o, hit) <= 1.15) { damageFoe(s, hit, o.damage, events, 'Torpedo'); o.life = 0 }
    } else if (o.kind === 'mine' || o.kind === 'anchor') {
      const hit = s.foes.filter(foeAlive).sort((a, b) => dist(o, a) - dist(o, b))[0]
      if (hit && dist(o, hit) <= (s.build === 'minefield' ? 2.2 : 1.85)) {
        let n = o.damage + s.effects.mineBonus
                damageFoe(s, hit, n, events, 'Mine')
        if (o.kind === 'anchor') { const u = unit(s.well.x - hit.x, s.well.y - hit.y); hit.vx = rounded(hit.vx + u.x * 1.5); hit.vy = rounded(hit.vy + u.y * 1.5) }
        if (s.effects.chain) { s.ordnance.push({ id: `mine-${s.nextId++}`, kind: 'mine', x: o.x, y: o.y, vx: .4, vy: 0, heading: 0, damage: 5 + (s.artifacts.includes('seed') ? 3 : 0), life: 5, owner: 'you' }); s.effects.chain--; }
        o.kind = 'spentMine'; o.life = 0; s.effects.lastMineDamage = n
      }
    }
  }
  // Enemy volleys are printed on their hulls. A stopped player loses guard.
  for (const f of s.foes.filter(foeAlive)) {
    let n = 0
    if (f.type === 'lancer') { if (inBow(f, s.player, 7)) n = 6; if (s.turn % 2 === 0) { const h = headingOf(f); s.ordnance.push({ id: `enemy-torp-${s.nextId++}`, kind: 'enemyTorpedo', x: f.x, y: f.y, vx: Math.cos(h), vy: Math.sin(h), heading: h, damage: 5, life: 6, owner: f.id }); addEvent(events, 'launch', 'Lancer launches a torpedo.') } }
    else if (f.type === 'core') { if (inBroadside(f, s.player, 7)) n = 7; }
    else if (inBroadside(f, s.player, 5.8)) n = f.type === 'looper' ? 4 : 5
    if (n) { if (playerSpeed(s) < .1) n += 2; damagePlayer(s, n, events, `${f.id} volley`) }
  }
  for (const o of s.ordnance.filter((x) => x.kind === 'enemyTorpedo' && x.life > 0)) {
    if (dist(o, s.player) <= 1.05) { damagePlayer(s, o.damage, events, 'Enemy torpedo'); o.life = 0 }
  }
  s.ordnance = s.ordnance.filter((o) => o.life > 0)
  if (s.turn >= 12 && playerSpeed(s) < .1) damagePlayer(s, 2, events, 'Well surge')
  // Spawn a new question in hard and a second wave in the boss.
  if (s.fight === 'boss' && s.turn === 3 && !s.foes.some((f) => f.id === 'anchor-dart')) { s.foes.push(spawnFoe('anchor-dart', 'dart', 8, -5, 6, -.2, .1)); addEvent(events, 'spawn', 'The Anchor releases a Dart.') }
  s.player.guard = s.artifacts.includes('keel') ? 2 : 0
  s.discard.push(...s.hand); s.hand = []; s.ap = s.maxAp; s.turn++
  deal(s)
  s.effects.wellBoost = 0; s.effects.mineBonus = 0
  for (const f of s.foes.filter(foeAlive)) f.intent = intentFor(s, f).label
  s.events = events
  return events
}

export function step(s0, action) {
  const s = clone(s0), events = []
  if (over(s)) return { state: s, events }
  if (action.kind === 'move') {
    if (s.ap > 0) { s.ap--; s.player.vx = rounded(s.player.vx + (action.dx || 0)); s.player.vy = rounded(s.player.vy + (action.dy || 0)); const v = capVec(s.player.vx, s.player.vy, 3); s.player.vx = rounded(v.x); s.player.vy = rounded(v.y); if (action.dx || action.dy) setHeading(s.player); addEvent(events, 'helm', action.text || 'Helm impulse.') }
  } else if (action.kind === 'card') applyCard(s, action, events)
  else if (action.kind === 'end') resolveTurn(s)
  s.over = over(s)
  if (action.kind !== 'end') s.events = events
  return { state: s, events }
}

export function forecast(s) {
  if (over(s)) return { health: s.player.hp, foes: s.foes.map((f) => ({ id: f.id, health: f.hp, x: f.x, y: f.y, heading: f.heading })), player: { x: s.player.x, y: s.player.y, health: s.player.hp }, ordnance: s.ordnance.map((o) => ({ id: o.id, kind: o.kind, x: o.x, y: o.y })) }
  const r = step(s, { kind: 'end' }).state
  return {
    health: r.player.hp, player: { x: r.player.x, y: r.player.y, vx: r.player.vx, vy: r.player.vy, health: r.player.hp, guard: r.player.guard },
    foes: r.foes.filter(foeAlive).map((f) => ({ id: f.id, health: f.hp, x: f.x, y: f.y, heading: f.heading, intent: f.intent })),
    ordnance: r.ordnance.map((o) => ({ id: o.id, kind: o.kind, x: o.x, y: o.y, vx: o.vx, vy: o.vy, life: o.life })),
    events: r.events || [], turn: s.turn,
  }
}

export function over(s) {
  if (s.foes.every((f) => !foeAlive(f))) return 'won'
  if (s.player.hp <= 0) return 'lost'
  if (s.turn > s.maxTurns) return s.foes.some(foeAlive) ? 'lost' : 'won'
  return null
}
export function health(s) { return { you: rounded(Math.max(0, s.player.hp)), youMax: s.player.maxHp, foes: rounded(s.foes.reduce((n, f) => n + Math.max(0, f.hp), 0)), foesMax: s.foes.reduce((n, f) => n + f.maxHp, 0) } }
function tactical(s) {
  let shot = 0, threat = 0
  for (const f of s.foes.filter(foeAlive)) {
    if (inBroadside(s.player, f, 6.2)) shot += 2 + Math.floor(playerSpeed(s))
    if (inBroadside(f, s.player, 6)) threat += f.type === 'core' ? 7 : f.type === 'looper' ? 4 : 5
    if (dist(f, s.well) < 2) threat -= 1
  }
  return shot * 2 - threat * 2 - dist(s.player, s.well) * .08 + s.ordnance.filter((o) => o.owner === 'you').length * .8
}
export function value(s) { const h = health(s); return s.player.hp * 12 - h.foes * 5 + tactical(s) + s.ap * .1 }
export function guess(s, seed) { const q = clone(s); q.rng = (seed >>> 0) || 1; q.hand = []; q.draw = shuffle(q, q.deck); q.discard = []; deal(q); return q }
export function shape(s, line) {
  const moves = line.filter((a) => a.kind === 'move' && a.moves), helm = moves.map((a) => moveName(a.dx, a.dy)), cards = line.filter((a) => a.kind === 'card').map((a) => CARDS[a.card]?.name || a.card)
  const side = playerSpeed(s) < .4 ? 'low drift' : playerSpeed(s) > 2 ? 'fast drift' : 'steady drift'
  return `${helm.length ? helm.join(' then ') : 'hold course'}, ${side}${cards.length ? `, ${cards.join(' + ')}` : ', side guns'}`
}
