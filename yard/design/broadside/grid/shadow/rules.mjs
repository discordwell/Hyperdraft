// Her Shadow on the shared table: core.mjs in the words of ../players/README.md and ../board/README.md.
import { FIGHTS, NOTES, WORDS } from './words.mjs'
import { B, CARDS, FOES, ROWS, RULES, W, asNow, bodyOf, canFire, canLay, cell, cellsOf, clone, count, course, end, fid, fire, fullSide, grid, inWake, lay, lineOf, listen, marksOf, newFight, shuffle, smallOf, tugOf, wheel } from './core.mjs'

export const GRID = 'square'
const n = (k, card) => Array(k).fill(card)
export const OPEN = [8, 5.8, 0.76]
export const FOES_OF = {
  morning: [[0, 'toll', 10, 3, 1], [0, 'freighter', 12, 8, 2], [2, 'chaser', -7, -4, 0], [3, 'toll', 9, 0, 2]],
  ferries: [[0, 'ferry', 14, 2, 2], [0, 'chaser', 8, 0, 1], [0, 'freighter', 9, 9, 3], [3, 'ferry', 9, 7, 3], [4, 'toll', 9, 0, 2], [5, 'toll', 7, -4, 2]],
  depot: [[0, 'depot', 8, 13, 2], [0, 'freighter', 11, 2, 2], [2, 'toll', 9, 0, 2], [3, 'chaser', -7, -5, 0], [4, 'freighter', 9, -5, 2], [5, 'toll', 7, 5, 3], [6, 'toll', 7, -5, 1]],
}
export const LINEUPS = Object.keys(FIGHTS).map((id) => ({ id, name: FIGHTS[id].name, about: FIGHTS[id].asks }))
export const DECKS = {
  first: [...n(4, 'charge'), 'double', 'shutter', 'shutter', 'gust', 'hook', 'tug', 'fighters', 'torpedo'],
  side: [...n(2, 'charge'), ...n(3, 'double'), ...n(2, 'breath'), 'hands', 'echo', 'shutter', 'tug'],
  under: [...n(3, 'double'), ...n(4, 'hook'), ...n(2, 'gust'), 'shutter', 'tug'],
  weight: [...n(2, 'anchor'), ...n(3, 'winch'), 'shutter', ...n(2, 'torpedo'), ...n(2, 'bombers')],
}
export const NAMES = Object.fromEntries(Object.entries(WORDS.cards).map(([id, c]) => [id, c.name]))
const LIGHTS = { hard: RULES.lights, regular: 18 }, BAYS = ['port bow', 'port middle', 'port stern', 'starboard bow', 'starboard middle', 'starboard stern']

export const start = (seed, lineup, difficulty = 'hard', deck = 'first') => newFight(seed, FOES_OF[lineup], { deck: DECKS[deck], lights: LIGHTS[difficulty] })
export const over = (s) => s.over
export const now = (s) => ({ ...clone(s), delay: 1 })
export const guess = (from, seed) => { const s = clone(from); s.seed = Math.imul(seed, 2654435761) >>> 0; s.deck = shuffle(s, s.deck.sort()); return s }

/** Every place told out of the window (core.mjs) as a place on the board, wherever it stands in v. */
const PLACES = new Set(['at', 'cell', 'cells', 'from', 'line', 'shadow', 'wake', 'own'])
const told = (s, v, place = false) => (Array.isArray(v) ? (place && typeof v[0] === 'number' ? [v[0] + s.ox, v[1] + s.oy] : v.map((q) => told(s, q, place))) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, q]) => [k, told(s, q, PLACES.has(k))])) : v)
const outer = (s, b) => ROWS[b % 3].map((t) => cell(s, t, b < 3 ? -1 : 1))
export function legal(s) {
  const keys = [{ key: 'end', kind: 'end', text: 'End turn' }]
  if (s.over || s.orders < 1) return keys
  if (!s.helm) keys.push({ key: 'wheel:-1', kind: 'helm', text: 'Wheel to port', to: { wheel: -1 } }, { key: 'wheel:1', kind: 'helm', text: 'Wheel to starboard', to: { wheel: 1 } })
  if (canFire(s)) keys.push({ key: 'fire', kind: 'fire', text: 'Fire', hot: 'F' })
  const g = grid(s)
  for (const c of s.hand) {
    const id = asNow(s, c.id), add = (k, to, where) => keys.push({ key: `card:${c.uid}:${k}`, kind: 'card', text: NAMES[id], card: c.uid, to, undo: `${NAMES[c.id]}${id === c.id ? '' : ' as a Tug'}, ${where}` })
    for (const at of marksOf(s, c.id)) at[0] === 'w' ? add(at, { own: [0, 1, 2].flatMap((i) => outer(s, i + (at === 'w1' ? 3 : 0))) }, at === 'w1' ? 'to starboard' : 'to port') : add(at, { id: at }, at[0] === 's' ? 'their torpedo' : WORDS.kinds[s.foes.find((f) => fid(f) === at).kind].name)
    for (let b = 0; b < 6; b++) if (canLay(s, c.id, b, g)) add(b, { own: outer(s, b) }, BAYS[b])
  }
  return told(s, keys)
}
export function step(from, key) {
  const s = clone(from), events = [], [what, a, b] = key.split(':'), i = what === 'card' ? s.hand.findIndex((c) => c.uid === a) : -1
  listen(events)
  const done = what === 'end' ? end(s) : what === 'fire' ? fire(s) : what === 'wheel' ? wheel(s, Number(a)) : i >= 0 && (/^[fsw]/.test(b) ? lay(s, i, 0, b) : lay(s, i, Number(b)))
  listen(null)
  if (!done) throw new Error(`cannot ${key}`)
  return { state: s, events: told(from, events) }
}

const cellsIn = (set) => { const out = []; for (let i = 0; i < set.length; i++) if (set[i]) out.push([i % W, Math.floor(i / W)]); return out }
export function see(s) {
  const me = { shape: 'her', at: [s.x, s.y], face: s.face }, orders = [], g = grid(s), go = course(s)
  if (s.helm) orders.push({ text: `she swings to ${s.helm.by < 0 ? 'port' : 'starboard'}`, in: s.helm.in })
  if (s.fire) orders.push({ text: 'every loaded bay fires', in: 1 })
  const ready = (q) => !!s.fire && [0, 1, 2].some((i) => count(s, q + i) > 0)
  return told(s, {
    turn: s.turn, crew: [s.orders, RULES.orders], hand: s.hand.map((c) => (asNow(s, c.id) === c.id ? c : { ...c, as: { text: NOTES.asTug, goes: WORDS.cards.tug.goes } })), note: s.steam ? NOTES.steam : s.warned === s.turn ? NOTES.wake : undefined, piles: { draw: s.deck.length, spent: s.pile.length }, steam: !!s.steam,
    me: {
      id: 'me', kind: 'her', n: 0, at: [s.x, s.y], face: s.face, facing: [...B.dirs[s.face]], cells: B.cells(me).map((c) => [...c]), hull: Math.max(0, s.lights), hullMax: s.lightsMax, shields: { bow: 0, port: 0, starboard: 0, stern: 0 },
      ready: { port: ready(0), starboard: ready(3) }, orders, fires: !!s.fire, full: { port: fullSide(s, 0), starboard: fullSide(s, 3) }, shadow: over(s) ? [] : cellsIn(go.swept), wake: s.wake.map((i) => [i % W, Math.floor(i / W)]),
      bays: s.bays.map((c, b) => ({ bay: b, side: b < 3 ? 'port' : 'starboard', cells: outer(s, b), at: cell(s, ROWS[b % 3].reduce((x, y) => x + y) / ROWS[b % 3].length, b < 3 ? -1 : 1), id: c?.card ?? null, n: c && CARDS[c.card].count ? count(s, b) : null, takes: c?.takes ?? 0, tug: s.tugs[b]?.holds ?? 0 })),
      guns: { port: [0, 1, 2].map((b) => look(s, b)), starboard: [3, 4, 5].map((b) => look(s, b)) },
    },
    foes: s.foes.map((f) => ({ ...bodyOf(f), aims: !!f.aims, held: f.held || f.pulled, wake: inWake(s, f), line: lineOf(f, g).map((l) => l.cells), fires: FOES[f.kind].every === 1 ? 1 : ((1 - f.count + FOES[f.kind].every) % (FOES[f.kind].sends ? 2 : FOES[f.kind].every)) + 1 })),
    small: [...s.boats.map(smallOf), ...s.torps.map(smallOf), ...s.tugs.map((q, b) => q && tugOf(s, b)).filter(Boolean)],
    comes: s.late.filter((q) => !q.from).map((q) => ({ kind: q.kind, in: Math.max(1, q.t - s.turn + 1), cells: cellsOf(q), size: FOES[q.kind].size })),
  })
}
/** What her bays bring once the cards on `lost` are shot out: they fire before she does. */
export function left(s, lost) { const c = clone(s); for (const b of lost) c.bays[b] = null; return { n: c.bays.map((q, b) => (q && CARDS[q.card].count && !c.tugs[b] ? count(c, b) : 0)), full: { port: fullSide(c, 0), starboard: fullSide(c, 3) } } }
/** Which side of her everybody lies on: the rows beside the wheel. */
export const before = (s) => Object.fromEntries(s.foes.map((f) => { const [dx, dy] = B.dirs[s.face], { at: [x, y] } = bodyOf(f), t = (x - s.x) * dx + (y - s.y) * dy, o = (y - s.y) * dx - (x - s.x) * dy; return [fid(f), [Math.abs(t) < 4 ? (o < 0 ? 'port' : 'starboard') : t > 0 ? 'bow' : 'stern']] }))
const look = (s, b) => (s.steam ? 'shut' : !s.bays[b] ? 'open' : s.fire ? 'ready' : 'loaded')
