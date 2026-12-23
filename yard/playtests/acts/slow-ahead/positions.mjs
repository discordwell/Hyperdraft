// Positions laid out by hand in which one line makes several turns of work into one, and is plainly the best there is: does the strongest player find it, and does the captain, who thinks with the same mind?
//   node positions.mjs BUILD
// Each is laid for one chair (`mine`) against the other (`theirs`), then turned round for the other chair. The other side gives no order that turn. `best`: what must be among the orders; `end`: how it must stand after the turn.
import { fileURLToPath } from 'node:url'
import { open } from './build.mjs'
import { mind } from './play.mjs'

const D = [[1, 0], [0, 1], [-1, 0], [0, -1]], at = (h, [t, o]) => { const [dx, dy] = D[h.face], [rx, ry] = D[(h.face + 1) % 4]; return [h.x + dx * t + rx * o, h.y + dy * t + ry * o] }
/** beside: ships of mine as [card, ahead of theirs, to starboard of theirs, more]. */
export const POSITIONS = [
  { name: 'Again with three ships at his side ends it', hull: [12, 8], hand: ['again', 'gun', 'torpedo', 'tug', 'boat'], beside: [['corvette', 1, 4], ['corvette', -1, 4], ['frigate', 0, 4]], best: 'again', end: 'won', plain: '2+2+3 less 2 for the armor is 5 of his 8; twice over is 14 less 2, for the armor counts once' },
  { name: 'Again with two bombers, both full of bombs', hull: [12, 10], hand: ['again', 'gun', 'torpedo', 'tug', 'boat'], beside: [['bombers2', 1, 4, { load: 2, fuel: 3 }], ['bombers2', -1, 4, { load: 2, fuel: 3 }]], best: 'again', end: 'won', plain: '4+4 less 2 is 6 of his 10; twice over is 16 less 2' },
  { name: 'three loaded guns bear: Fire ends it', hull: [12, 9], hand: ['corvette', 'torpedo', 'tug', 'boat', 'fighters'], bays: { 3: 'gun', 4: 'gun', 5: 'gun' }, best: 'fire', end: 'won', plain: 'a full side is 12 less 2' },
  { name: 'two guns bear and a third is in the hand: laid beside them and fired it ends it', hull: [12, 9], hand: ['gun', 'torpedo', 'tug', 'boat', 'fighters'], bays: { 3: 'gun', 4: 'gun' }, best: 'gun', end: 'won', plain: 'two guns are no more than 6 less 2; a full side is 12 less 2' },
  { name: 'two guns bear and the third lies empty in its bay: loaded again and fired it ends it', hull: [12, 9], hand: ['corvette', 'torpedo', 'tug', 'boat', 'fighters'], bays: { 3: 'gun', 4: 'gun' }, empty: { 5: 'gun' }, best: 'load', end: 'won', plain: 'two guns are 6 less 2; a full side is 12 less 2' },
  { name: 'a heavy torpedo comes and a flight is in the hand', hull: [6, 12], hand: ['fighters', 'gun', 'torpedo', 'tug', 'boat'], comes: 'slow', best: 'fighters', end: 'whole', plain: 'eight on the side less 2 are the 6 that are left' },
  { name: 'his Bombers lie ready beside her, a flight takes them out before they drop', hull: [6, 12], hand: ['fighters', 'fighters', 'gun', 'torpedo', 'boat'], theirs: [['bombers2', 1, -2, { load: 2, fuel: 3, on: 'me' }], ['bombers2', -1, -2, { load: 2, fuel: 3, on: 'me' }]], best: 'fighters', end: 'whole', plain: '4+4 less 2 are her 6' },
]
const piece = (B, id, card, [x, y], face, more = {}) => { const K = B.CARDS[card]; return { id, kind: B.CARDS[card].of ?? card, card, x, y, face, hull: K.hull, of: K.hull, go: K.go, fuel: K.fuel ?? null, load: K.loads ?? 0, guard: 0, sent: 0, on: null, keep: [0, 0], bay: null, prey: null, boarded: 0, age: 2, struck: 0, at: null, pull: 0, ...more } }
/** The position with `mine` in her chair (0) or in his (1). */
export function lay(B, p, chair) {
  const { R } = B; let s = R.start(5, 'match.headlong', 'hard', { deck: Array(8).fill('jammed'), lights: 12, of: 12, parts: [] }); s = structuredClone(s); s.rubble = []; s.ships = []; s.mass = null; s.turn = 4
  const h = s.him; Object.assign(h, { ships: [], parts: [], hand: [], deck: Array(6).fill('jammed'), bays: Array(6).fill(null), ...(h.guns && { guns: Array(6).fill(null) }) }); h.face = s.face; [h.x, h.y] = at(s, chair ? [0, -5] : [0, 5]); s.deck = Array(6).fill('jammed'); s.hand = []
  const me = chair ? h : s, him = chair ? s : h; me.lights = p.hull[0]; him.lights = p.hull[1]; me.lightsMax = him.lightsMax = 12; me.hand = p.hand.map((id, i) => ({ uid: `4.${i}`, id })); let id = 20
  me.ships = (p.beside ?? []).map(([card, t, o, more]) => piece(B, id++, card, at(him, [t, chair ? o : -o]), me.face, more)); him.ships = (p.theirs ?? []).map(([card, t, o, more]) => piece(B, id++, card, at(me, [t, chair ? -o : o]), me.face, more))
  for (const [b, card] of Object.entries(p.bays ?? {})) me.bays[b] = { card, what: B.CARDS[card].gun ? 'gun' : 'torpedo', hull: 1 }
  for (const [b, card] of Object.entries(p.empty ?? {})) me.guns[b] = card
  if (p.comes) { const c = B.CARDS[p.comes], [x, y] = at(me, [2, chair ? 3 : -3]), to = (me.face + (chair ? 3 : 1)) % 4; s.torps.push({ id: id++, kind: 'torpedo', card: p.comes, x, y, face: to, n: c.hits, run: c.run, hull: c.hull ?? 1, mine: chair ? 1 : 0 }) }
  s.next = id; return s
}
/** What comes of it when nobody gives an order. */
export function idle(B, p, chair) { let s = B.R.step(lay(B, p, chair), 'his:').state; s = B.R.step(s, 'end').state; return [(chair ? s.him : s).lights, (chair ? s : s.him).lights] }
/** Gives { said, best, end, hull, over }. */
export function ask(B, p, chair) {
  const { R } = B; let s = lay(B, p, chair), keys; if (chair) { keys = R.minds.captain(R.veiled(R.turned(s)), s.captain.temper); s = R.step(s, `his:${keys.join(';')}`).state } else { s = R.step(s, 'his:').state; keys = mind(B, 'strongest')(s) }
  const from = lay(B, p, chair), hand = new Map((chair ? from.him : from).hand.map((c) => [c.uid, c.id])), out = new Map([...from.ships, ...from.him.ships].map((q) => [`s${q.id}`, q.card])), said = keys.map((k) => { const [w, a, ...to] = k.split(':'); return [w, hand.get(a) ?? out.get(a) ?? a, ...to].filter((x) => x !== undefined).join(':') })
  if (!chair) for (const k of keys) s = R.step(s, k).state; const before = chair ? from.him.lights : from.lights; s = R.step(s, 'end').state; const me = chair ? s.him : s, won = s.over === (chair ? 'lost' : 'won')
  return { said, best: said.some((k) => k.split(':').slice(0, 2).includes(p.best)), end: p.end === 'won' ? won : me.lights >= before, hull: [me.lights, (chair ? s : s.him).lights], over: s.over }
}
/** The positions this build's rules can hold: not every build lets a gun that has fired be loaded again. */
export const known = (B) => POSITIONS.filter((p) => !p.empty || 'guns' in lay(B, POSITIONS[0], 0))
export const asked = (B) => known(B).flatMap((p) => [0, 1].map((chair) => { const r = ask(B, p, chair); return `  ${chair ? 'he ' : 'she'} ${r.end ? 'found ' : 'MISSED'} ${p.name} (${p.plain}): ${r.said.join(', ')}; hull ${r.hull.join(' and ')}, with no order ${idle(B, p, chair).join(' and ')}` }))
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(asked(await open(process.argv[2])).join('\n'))
