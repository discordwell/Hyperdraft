// The followers of the pool, a file a kind of body, so that each kind can be drawn without touching the others.
import { arms } from './arms.ts'
import { claws } from './claws.ts'
import { fish } from './fish.ts'
import { jellies } from './jellies.ts'
import type { Made } from './make.ts'
import { worms } from './worms.ts'

const all = { ...fish, ...jellies, ...worms, ...claws, ...arms }
export type Pooled = keyof typeof all
export const pooled: Readonly<Record<string, Made>> = all
export const poolKeys = Object.keys(all) as unknown as readonly Pooled[]
