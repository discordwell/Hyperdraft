import { lostOf } from './arms.ts'
import type { Act } from './palette.ts'
import { asSheIs, octopus } from './unknowns/kit.ts'

/** Maren where a lost run ended: on her side, her eyes shut, all eight arms curled up under her and no colour left in her, as she lay when the hunt went dark (skin/arms.ts). In the middle of a square drawing. */
export const LIES = { w: 250, h: 250 } as const
export function herLies(act: Act): string {
  return asSheIs(lostOf(0,1),() => octopus(act,128,122,212,{ angle: -40, shut: 1 }))
}
