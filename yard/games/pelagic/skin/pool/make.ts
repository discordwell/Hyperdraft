import type { Rig } from '../poses.ts'
import type { Act } from '../palette.ts'

/** A follower of the pool: how its body is made, and the depth it is at home in (its light, on a card's picture). */
export type Made = { readonly home: Act, readonly make: (r: Rig) => void }
