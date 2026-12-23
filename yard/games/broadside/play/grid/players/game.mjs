// The rules of the game as the players use them: one object G with the names of small.mjs, over ../shadow/core.mjs. A plan is tried thousands of times a turn, so the keys are done here to a copy
// in place and not by `step` of rules.mjs, which copies the fight and tells every event. What a key does is core's own; the coordinates in a key are the board's, those in the state the window's.
import * as C from '../shadow/core.mjs'
import * as R from '../shadow/rules.mjs'

const { CARDS, FOES, ROWS, W, H, B } = C, plain = (id) => CARDS[id]?.of ?? id
/** What a ship of a kind does, in the words the search uses: go, hull, works (a turn, to the foe it is with), once, fuel, shoves, takes (turns to board), holds. */
const SHIPS = {}
export const shipOf = (kind) => SHIPS[kind] ??= (() => { const K = CARDS[kind] ?? CARDS[plain(kind)] ?? {}; return { go: K.go ?? 4, hull: K.hull ?? 1, works: K.works ?? K.hits ?? 0, once: K.once ?? K.loads ?? 0, fuel: K.fuel ?? 0, shoves: K.shoves ?? 0, takes: K.takes && K.ship ? K.takes : 0, holds: K.holds ?? 0 } })()
/** What a card brings as a gun when nothing helps it. */
const GUNS = {}
export const gunOf = (id) => GUNS[id] ??= (() => { const K = CARDS[id]; if (!K) return 0; if (typeof K.gun === 'number') return K.gun; if (typeof K.count !== 'function') return K.count ?? 0; try { return Math.max(1, K.count({ bays: Array(6).fill(null), boats: [], torps: [], tugs: Array(6).fill(null), ships: [], foes: [] }, { card: id, waited: 0 }, 1)) } catch { return 1 } })()

function act(s, key) {
  const [what, a, b] = key.split(':')
  if (what === 'end') { C.end(s); return true }
  if (what === 'wheel') return C.wheel(s, +a)
  if (what === 'fire') return C.fire(s)
  if (what === 'tugs') return C.pull(s, +a)
  if (what === 'ring') return C.ring(s, +a)
  if (what === 'dark') return C.hide(s)
  if (what === 'card') { const i = s.hand.findIndex((c) => c.uid === a); if (i < 0) return false; return /^\d$/.test(b) ? C.lay(s, i, +b) : C.lay(s, i, 0, b) }
  return false
}
/** Every key by which card c of the hand can be laid now. g: the grid of s. */
const lays = (s, c, g = C.grid(s)) => (s.orders < C.costs(s, c.id) ? [] : [...C.marksOf(s, c.id), ...[0, 1, 2, 3, 4, 5].filter((b) => C.canLay(s, c.id, b, g))].map((k) => `card:${c.uid}:${k}`))
/** Every order to the wheel, the engines and the lights there is now. '' none. */
const helms = (s) => ['', ...(!s.helm && s.orders >= C.helmCosts(s) ? ['wheel:-1', 'wheel:1'] : []), ...(C.canPull(s) ? ['tugs:-1', 'tugs:1'] : []), ...[1, -1].filter((by) => C.canRing(s, by)).map((by) => `ring:${by}`), ...(C.canHide(s) ? ['dark'] : [])]
export const G = { ...C, act, lays, helms, shipOf, gunOf, isShip: (id) => !!CARDS[id]?.ship, ship: (s) => s.ships ?? [], CARDS, FOES, ROWS, W, H, B, start: R.start }
