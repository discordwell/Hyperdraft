// The rules of the game as the players use them: one object G with the names of small.mjs, over ../shadow/core.mjs. A plan is tried thousands of times a turn, so the keys are done here to a copy
// in place and not by `step` of rules.mjs, which copies the fight and tells every event. What a key does is core's own.
import * as C from '../shadow/core.mjs'
import { canSweep, swingsOut } from '../shadow/arms.mjs'
import { canWake, wakes } from '../shadow/asleep.mjs'
import { haulings } from './hauls.mjs'
import { send, recalled, things, tracks, ways, fits, inTube, partOf, sid } from '../shadow/ships.mjs'

const { CARDS, FOES } = C
/** What a ship does, in the words the search uses: works (a turn, to the foe it is with), once (loads), takes (turns to board), and the rest as in cards.mjs. */
const SHIPS = {}, shipOf = (card) => SHIPS[card] ??= (({ go, hull, hits = 0, loads = 0, fuel = 0, shoves = 0, boards = 0, upto = 99, holds = 0, fly = 0, clears = 0, lures = 0, guards = 0, mends = 0, pulls = 0, lays = 0, stays = 0, beside = 0, robs = 0, hauls = 0 }) => ({ go, hull, works: hits, once: loads, fuel, shoves, takes: boards, upto, holds, fly, clears, lures, guards, mends, pulls, lays, stays, beside, robs, hauls }))(CARDS[card])
/** Who `new` is: the ship that has just gone out; new2 the one before it, new3 the one before that. */
const newest = (s, a) => (a.startsWith('new') ? sid(s.ships.at(-(a[3] ?? 1)) ?? { id: -1 }) : a)
/** One key, done to s itself; false when it cannot be done. Beside the keys of the door: `weigh`, an end after which nobody draws or aims, and `new` for the ship that has just gone out. */
function act(s, key) {
  const [what, a, b, how] = key.split(':')
  switch (what) {
    case 'end': C.end(s); return true
    case 'weigh': C.end(s, true); return true
    case 'send': return send(s, newest(s, a), b, how)
    case 'card': { const i = s.hand.findIndex((c) => c.uid === a); return i >= 0 && (/^\d$/.test(b) ? C.lay(s, i, +b, undefined, +(how ?? 1)) : C.lay(s, i, -1, b)) }
    case 'fire': return C.fire(s)
    case 'arm': return swingsOut(s)
    case 'wake': return wakes(s, +a)
    case 'load': return C.reload(s, a[0] === 's' ? a : +a)
    case 'twice': return C.twice(s, a)
    case 'wheel': return C.wheel(s, +a)
    case 'tugs': return C.pull(s, +a)
    case 'ring': return C.ring(s, +a)
  }
  return false
}
/** The same keys as the door takes them: `new` by its name. */
function real(from, keys) { const s = C.clone(from), out = []; for (const k of keys) { const [, a] = k.split(':'), q = k.startsWith('send:new') ? k.replace(a, newest(s, a)) : k; if (!act(s, q)) { if (/^card:\d+\.s/.test(q)) break /* a card that Scramble drew: whoever looks ahead has mixed the deck, and there it was another one. What came before it holds */; throw new Error(`cannot ${q}`) } out.push(q) } return out }
const midway = (s, f) => (f.x - s.x) * -C.D[s.face][1] + (f.y - s.y) * C.D[s.face][0]
/** The guns that go out by these keys, each sent to one foe and set off there. */
function fires(s, keys) { const c = C.clone(s); if (!keys.every((k) => act(c, k))) return []; const n = c.ships.length - s.ships.length; return c.foes.flatMap((f) => { const d = C.clone(c), l = []; for (let i = 1; i <= n; i++) if (act(d, `send:new${i}:${C.fid(f)}`)) l.push(`send:new${i}:${C.fid(f)}`); return l.length ? [[...keys, ...l, ...(C.canFire(d) ? ['fire'] : [])]] : [] }) }
/** What a Hauler that this key sends out takes along at once, each a list of keys. While her bays are sealed it stays in its bay, and takes nothing. */
export function takes(M, s, key) { const d = C.clone(s); return act(d, key) && d.ships.length > s.ships.length ? haulings(M, d, d.ships.at(-1), { torps: d.torps.filter((t) => !t.mine && t.kind === 'torpedo') }).map((q) => [key, `send:new:${q.key}`]) : [] }
/** Every way card c of the hand can be played now, each a list of keys: a flight that leaves at once is sent on in the same breath. */
function lays(s, c) {
  if (s.orders < C.costs(s, c)) return []
  const K = CARDS[c.id]; if (K.order) { const l = C.marksOf(s, c.id).map((m) => [`card:${c.uid}:${m}`]); return K.order === 'gun' ? l.flatMap((keys) => [keys, ...fires(s, keys)]) : l }
  const open = [0, 1, 2, 3, 4, 5].filter((b) => fits(s, c.id, b)); if (K.mine) return open.flatMap((b) => Array.from({ length: K.far }, (_, i) => [`card:${c.uid}:${b}:${i + 1}`])); if (K.at !== 'once') return [...open, ...(inTube(s, c.id) ? ['bow'] : [])].map((b) => [`card:${c.uid}:${b}`])
  const out = [], side = (o) => [1, 0, 2].map((i) => i + (o < 0 ? 0 : 3)).concat([1, 0, 2].map((i) => i + (o < 0 ? 3 : 0))).find((b) => open.includes(b))
  for (const [q, id] of [...s.foes.map((f) => [f, C.fid(f)]), ...(K.clears ? s.torps.filter((t) => !t.mine).map((t) => [t, sid(t)]) : [])]) { const b = side(midway(s, q)); if (b !== undefined) out.push([`card:${c.uid}:${b}`, `send:new:${id}`]) }
  for (const o of [-1, 1]) { const b = side(o); if (b === undefined) continue; const key = `card:${c.uid}:${b}`; out.push([key]); if (K.hauls && !s.him) out.push(...takes(G, s, key)) }
  return out
}
/** Every order to the wheel and the engines there is now. '' none. */
const helms = (s) => ['', ...[-1, 1].filter((by) => C.canWheel(s, by)).map((by) => `wheel:${by}`), ...[-1, 1].filter((by) => C.canPull(s, by)).map((by) => `tugs:${by}`), ...[1, -1].filter((by) => C.canRing(s, by)).map((by) => `ring:${by}`)]
/** The empty guns that can be loaded now, and the bays that can be woken, each a list of keys like lays(). */
const loads = (s) => [...[0, 1, 2, 3, 4, 5].filter((b) => canWake(s, b)).map((b) => [`wake:${b}`]), ...[0, 1, 2, 3, 4, 5, ...s.ships.flatMap((p) => (p.gun ? [sid(p)] : []))].filter((b) => C.canLoad(s, b)).map((b) => [`load:${b}`])]
/** The ships that can be told to work twice now, those that hit hardest first, each a list of keys. */
const arms = (s) => (canSweep(s) ? [['arm']] : []), twices = (s) => (s.orders < C.RULES.twice || s.again ? arms(s) : [...s.ships.filter((p) => C.canTwice(s, p)).sort((a, b) => force(b) - force(a)).slice(0, 3).map((p) => [`twice:${sid(p)}`]), ...arms(s)]), force = (p) => { const K = shipOf(p.card); return K.takes ? 2.5 : K.works || K.once || K.shoves * 0.5 }
export const G = { ...C, loads, twices, WHERE: [], /* nobody lies on the other side: chairs.mjs says where, for a match */ act, real, lays, helms, shipOf, ways, recalled, things, tracks, partOf, gunOf: (id) => CARDS[id]?.brings ?? 0, isShip: (id) => !!CARDS[id]?.ship, isOrder: (id) => !!CARDS[id]?.order, shows: (id) => C.plain(id) === 'scramble', plain: C.plain, CARDS, FOES }
