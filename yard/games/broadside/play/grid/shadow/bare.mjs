// Positions for the tests: a match in which nothing lies but what is put there.
import { cell } from './core.mjs'
import { rel } from './ships.mjs'
import * as rules from './rules.mjs'
import { CARDS } from './cards.mjs'

export const press = (s, ...keys) => keys.reduce((q, key) => rules.step(q, key).state, s)
export const none = () => Array(6).fill(null), gun = (card = 'gun') => ({ card, what: 'gun', hull: 1 })
/** He lies at [ahead, to starboard] of her, and faces as she does or so many quarters further. Neither has a card, a part or a ship but what is given; his orders for this turn are laid. */
export function bare([ahead, off, turn = 0], hers = {}, his = {}, id = 'match.headlong') {
  const s = rules.now(rules.start(1, id, 'hard', { deck: ['gun'] })), nothing = () => ({ helm: null, hand: [], deck: [], pile: [], ships: [], parts: [], bays: none() })
  Object.assign(s, nothing(), { waits: 0, rubble: [], torps: [], foes: [] }, hers); [s.him.x, s.him.y] = cell(s, ahead, off); Object.assign(s.him, nothing(), { face: (s.face + turn) % 4 }, his); return s
}
/** Puts a small ship of hers on a space, or one of his; its id is what the keys call it. */
export function put(s, card, [x, y], more = {}, his = false) {
  const own = his ? s.him : s, K = CARDS[card], p = { id: s.next++, kind: K.of ?? card, card, x, y, face: s.face, hull: K.hull, of: K.hull, go: K.go, fuel: K.fuel ?? null, load: K.loads ?? 0, guard: K.guards ?? 0, sent: 0, on: null, at: null, keep: rel(own, x, y), bay: null, prey: null, boarded: 0, age: 1, struck: 0, ...more }
  own.ships.push(p); return `s${p.id}`
}
/** Lays a torpedo of his on a space, or with `kind` a mine; mine: 1 makes it hers. */
export function torpedo(s, [x, y], face, more = {}) { const p = { id: s.next++, kind: 'torpedo', card: 'torpedo', mine: 0, x, y, face, n: 4, run: 3, turns: 0, hull: 1, ...more }; s.torps.push(p); return `s${p.id}` }
/** The small ship with that id, hers or his. */
export const shipOf = (s, id) => [...s.ships, ...(s.him?.ships ?? [])].find((p) => `s${p.id}` === id)
