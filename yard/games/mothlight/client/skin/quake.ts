// A heavy blow on Pip is felt by all there is: the sea holds its breath before it, the moon, the tower and the water
// jolt with it, and the lantern goes on swinging after. How heavy: the share of Pip's whole health it takes.

/** From this share on the sea moves, and from this one it falls quiet first. */
export const HEAVY = 0.2, HUSHED = 1 / 3;
/** How long the sea is quiet before the blow, and how long it moves after it, in ms. */
export const HUSH_MS = 200, JOLT_MS = 260;
/** How long after Pip's silk tears the rest of the blow is felt, in ms. */
export const TORN_MS = 120;
/** How far it moves, as a share of the stage's height: 14 px on the desk's. */
const JOLT = 0.021;
const SWING_MS = 2600, NEVER = -1e9;

export function makeQuake() {
  let at = NEVER, force = 0, way = -1, swungAt = NEVER, swung = 0, quiet: readonly [number, number] = [NEVER, NEVER];
  return {
    /** A blow lands at `t`: on Pip (`share` of all its health), or Pip's own on a foe. */
    strikes(t: number, share: number, onPip: boolean) {
      if (onPip) [swungAt, swung] = [t, Math.min(1, 0.12 + 1.9 * share)];
      if (share < HEAVY) return;
      [at, force, way] = [t, onPip ? (share >= HUSHED ? 1.35 : 1) : 0.5, onPip ? -1 : 1];
    },
    hush(from: number, until: number) { quiet = [from, until]; },
    still() { at = swungAt = NEVER; quiet = [NEVER, NEVER]; },
    /** How far the whole picture stands off its place, as shares of the stage's height, and how much larger it is drawn to cover its edges. */
    jolt(t: number): { readonly x: number; readonly y: number; readonly grown: number } | null {
      const u = (t - at) / JOLT_MS;
      if (u < 0 || u >= 1) return null;
      const far = JOLT * force * (1 - u) ** 1.5;
      return { x: way * far * Math.cos(u * Math.PI * 4), y: 0.4 * far * Math.sin(u * Math.PI * 3), grown: far };
    },
    /** 0 to 1: how far the light is down while the sea holds its breath. */
    quiet: (t: number) => (t < quiet[0] || t > quiet[1] + 60 ? 0 : Math.min(1, (t - quiet[0]) / 90, (quiet[1] + 60 - t) / 60)),
    /** How far the lantern swings on its ring, in radians. */
    swing(t: number): number {
      const ms = t - swungAt;
      return ms < 0 || ms > SWING_MS ? 0 : -0.95 * swung * Math.exp(-ms / 780) * Math.sin(ms / 105) * Math.min(1, (SWING_MS - ms) / 300);
    },
    moving: (t: number) => t - at < JOLT_MS + 40 || t - swungAt < SWING_MS || t < quiet[1] + 80,
  };
}
