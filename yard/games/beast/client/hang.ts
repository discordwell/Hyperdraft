// How the hand hangs: snapshots pegged to the lowest rail of his cage, each at a small angle of its own (asked for so,
// 2026-12-23: "THE HAND is snapshots clipped to the lowest rail of his cage, each at a small angle of its own; the one
// pointed at comes forward and stands straight; they swing when the cage shakes"). rail.tsx draws it. Pure.

/** How far under the band's edge a desk's cards hang, in design px: every one from its upper edge, however tall it is. */
export const UNDER_RAIL = 27;

/** Under this width a card's words are small, and it hangs nearly straight. */
const NARROW = 120;

/** The angle a snapshot hangs at, in degrees: its own, from its card, and never quite straight. */
export function tiltOf(uid: number, w: number): number {
  const turn = ((uid * 47) % 19) / 9 - 1;
  return (turn * 1.5 + (turn < 0 ? -0.35 : 0.35)) * (w < NARROW ? 0.35 : 1);
}

/** One swing of the hand: out, back a little past where it hung, and still. In ms, and in degrees at its widest. */
export const SWING = { ms: 720, far: 1.6 } as const;
/** How far over it is, in degrees, so many ms after a knock `by` as hard as the door's. */
export const swingAt = (ms: number, by: number): number => (ms <= 0 || ms >= SWING.ms ? 0 : SWING.far * by * Math.sin((2 * Math.PI * ms) / 480) * Math.exp(-ms / 190) * 1.5 * (1 - ms / SWING.ms));

/** How hard the cage is knocked: by one that lands in it, by its door, and as it bursts. */
export const KNOCK = { lands: 0.5, door: 1, bursts: 1.3 } as const;

const hung = new Set<(by: number) => void>();
/** The cage is knocked, and what hangs on its rail with it (door.tsx). */
export const knock = (by: number): void => hung.forEach((on) => on(by));
export function onKnock(on: (by: number) => void): () => void {
  hung.add(on);
  return () => void hung.delete(on);
}

/**
 * As he hits the floor at the blow that ends the run, in ms at Normal: how long after it the rail lets go, how long it falls
 * with all that hangs on it, and how long each plate and sign over the stage does, `each` after the one at its left.
 */
export const DESK = { after: 60, falls: 280, plates: 360, each: 20 } as const;

/** As the door that wins the fight slams, in ms at Normal: how long a peg stands open, how long a snapshot falls, and how long after the one at its left it goes. */
export const LETS_GO = { opens: 150, falls: 440, each: 30 } as const;
