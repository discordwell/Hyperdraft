// The followers of the pool, a file a kind of body, so that each kind can be drawn without touching the others.
import { arms } from './arms.ts'
import { claws } from './claws.ts'
import { fireBody } from './fire_body.ts'
import { fish } from './fish.ts'
import { flasher } from './flasher.ts'
import { giants } from './giants.ts'
import { gloves } from './gloves.ts'
import { herArm } from './her_arm.ts'
import { holding } from './holdfast.ts'
import { hunt } from './hunt.ts'
import { huntersSparks } from './hunters_sparks.ts'
import { huntersBlue } from './hunters_blue.ts'
import { huntersBottom } from './hunters_bottom.ts'
import { jellies } from './jellies.ts'
import { lights } from './lights.ts'
import type { Made } from './make.ts'
import { manOWar } from './man_o_war.ts'
import { riders } from './riders.ts'
import { seaLion } from './sea_lion.ts'
import { stings } from './stings.ts'
import { whales } from './whales.ts'
import { worms } from './worms.ts'

const all = { ...fish, ...jellies, ...worms, ...claws, ...arms, ...lights, ...riders, ...giants, ...stings, ...whales, ...hunt, ...huntersSparks, ...huntersBottom, ...huntersBlue, ...gloves, ...herArm, ...holding, ...seaLion, ...flasher, ...manOWar, ...fireBody }
export type Pooled = keyof typeof all
export const pooled: Readonly<Record<string, Made>> = all
export const poolKeys = Object.keys(all) as unknown as readonly Pooled[]
