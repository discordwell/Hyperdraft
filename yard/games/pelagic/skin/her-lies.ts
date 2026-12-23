import type { Act } from './palette.ts'
import { faint, octopus } from './unknowns/kit.ts'

/** Maren where a lost run ended: on her back, her eyes shut, her arms let go, and no colour left in her. A drawing of `w` by `h`. */
export const LIES = { w: 230, h: 220 } as const
export function herLies(act: Act): string {
  const held = { angle: -72, shut: 1 } as const, at = [act,118,118,212] as const
  return octopus(...at,held) + faint(octopus(...at,{ ...held, ink: '#f3e2ea' }),.42)
}
