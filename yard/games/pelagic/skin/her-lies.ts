import type { Act } from './palette.ts'
import { lightened, octopus } from './unknowns/kit.ts'

/** Maren where a lost run ended: on her back, her eyes shut, her arms let go, and no colour left in her. In the middle of a square drawing. */
export const LIES = { w: 250, h: 250 } as const
export function herLies(act: Act): string {
  return lightened(octopus(act,128,122,212,{ angle: -72, shut: 1 }),'#74827a','#fffdf2')
}
