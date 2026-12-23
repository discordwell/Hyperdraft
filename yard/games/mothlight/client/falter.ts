// Pip badly hurt: its wings try to lift it, flutter, weaken and let go. When they do, for the body (skin/pip.ts) and for
// the sound (audio/wings.ts) alike, so that the flutter heard is the flutter seen. The wings and not a heart: each game
// says "nearly dead" by something only its own figure can do (2026-12-23).

/** One round of it, ms, and the two tries in it: the second is the shorter one, and no two gaps are alike. */
export const ROUND_MS = 8200;
export const TRIES = [{ at: 500, ms: 980 }, { at: 4700, ms: 640 }] as const;
/** How long one stroke of the wings takes in a try, ms, and how long they take to come up and to drop. */
export const STROKE_MS = 92;
const RISES_MS = 170, DROPS_MS = 150, SINKS_MS = 460;

let from = 0;
/** The round begins at `t` (performance.now()), as its sound does. */
export const falters = (t: number): void => void (from = t);

const ramp = (x: number): number => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
export type Faltering = { /** How far the wings are up, 0 to 1. */ readonly up: number; /** How far Pip sags as they let go, 0 to 1. */ readonly sags: number };
const STILL: Faltering = { up: 0, sags: 0 };

/** What the wings do at `t`. */
export function falteringAt(t: number): Faltering {
  const r = (((t - from) % ROUND_MS) + ROUND_MS) % ROUND_MS;
  for (const { at, ms } of TRIES) {
    const into = r - at;
    if (into < 0 || into >= ms + SINKS_MS) continue;
    // They are strongest at once, and weaker with every stroke.
    const up = ramp(into / RISES_MS) * (1 - 0.45 * Math.min(1, into / ms)) * (1 - ramp((into - ms + DROPS_MS) / DROPS_MS));
    const gone = (into - ms + DROPS_MS / 2) / (SINKS_MS + DROPS_MS / 2);
    return { up, sags: gone <= 0 || gone >= 1 ? 0 : Math.sin(Math.PI * gone ** 0.6) };
  }
  return STILL;
}
