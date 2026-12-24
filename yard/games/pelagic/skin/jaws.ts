// The bite: a jaw goes wide on the way to whoever it is after, and snaps shut on it. An animal is told how far it is in its
// strike, 0 to 1; as it has bitten the board holds it at `SHUT`, and lets it go back to 0 from there.

/** How much of its strike an animal still has as its jaws have shut. */
export const SHUT = .2
const ease = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** 1 as the jaws have shut on what they bit, and 0 both at rest and wide open. */
export const shutting = (strike: number): number => ease(strike, 0, SHUT) * (1 - ease(strike, SHUT, .8))
/** How far a mouth is open that stands open by `rest` when nothing is the matter and by `wide` as it comes at one, so far in its strike. */
export const gapes = (strike: number, rest: number, wide: number): number => rest * (1 - ease(strike, 0, SHUT)) + wide * ease(strike, SHUT, .8)
