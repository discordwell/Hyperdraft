// The followers of the pool, a file a kind of body, so that each kind can be drawn without touching the others.
import { arms } from './arms.ts'
import { claws } from './claws.ts'
import { cutouts } from './cutouts.ts'
import { fish } from './fish.ts'
import { giants } from './giants.ts'
import { gloves } from './gloves.ts'
import { holding } from './holdfast.ts'
import { hunt } from './hunt.ts'
import { huntersSparks } from './hunters_sparks.ts'
import { huntersBlue } from './hunters_blue.ts'
import { huntersBottom } from './hunters_bottom.ts'
import { jellies } from './jellies.ts'
import { lights } from './lights.ts'
import type { Made } from './make.ts'
import { riders } from './riders.ts'
import { stings } from './stings.ts'
import { whales } from './whales.ts'
import { worms } from './worms.ts'

// The cut-outs first: a figure made for one of them later in the list takes its place.
const all = { ...cutouts, ...fish, ...jellies, ...worms, ...claws, ...arms, ...lights, ...riders, ...giants, ...stings, ...whales, ...hunt, ...huntersSparks, ...huntersBottom, ...huntersBlue, ...gloves, ...holding }
export type Pooled = keyof typeof all
export const pooled: Readonly<Record<string, Made>> = all
export const poolKeys = Object.keys(all) as unknown as readonly Pooled[]
