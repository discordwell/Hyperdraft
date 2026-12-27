// Everybody by the id the game's rules know them by (its fight/people.ts). An id nobody has heard of is stood in for by one of three.
import { CAST, MOW } from './cast.js'; import { walk } from './pose.js'; import { PEOPLE } from './people.js'; import { TIERS } from './tiers.js'
const rival = { name: 'Bryce', make: () => CAST.bryce.make(true), doing(c, t) { walk(c, (t / 1.15) % 1, 0.55); MOW(c) } }
const known = { rival, tess: CAST.tess, ...Object.assign({}, ...TIERS.map(([, t]) => t)) }, stand = [PEOPLE.clerk, PEOPLE.exec, PEOPLE.owner]
export const drawn = () => Object.keys(known)
export const entry = (id) => known[id] ?? null
export const someone = (id) => (known[id] ?? stand[[...String(id)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % 3]).make()
