// One who copies whoever plays (stage/director.ts `Told.saw`), and does it badly: as he stands he crouches and sways on no
// board, and when she has done a trick he has a small one like it, a beat late. It is laid over however he stands, so what
// he waits with is still seen; it is over before the next thing is asked of him, and gone at once where that comes sooner.

import * as THREE from "three";
import type { Told } from "../../stage/director.ts";
import type { Pose, Sinks } from "./blows.ts";

/** What he makes of hers: a hop, half as much of a turn as he meant, a hand to his hem. */
export type Copy = "hop" | "turn" | "hem";
type Bad = {
  /** What it adds to how he stands: down before it, up in it, and as he comes down. */
  readonly crouch: Sinks;
  readonly air: Sinks;
  readonly down: Sinks;
  /** How high he gets, in his heights. */
  readonly lift: number;
  /** His other hand goes there for it. */
  readonly other?: Pose["other"];
};

const CROUCH: Sinks = { hips: { down: 0.09 }, trunk: { bent: 17 }, head: { down: 6 }, hand: { at: -16 }, other: { at: -14 }, holds: -10 };
/** He comes down on his heels, all of him after them, and catches himself. */
const DOWN: Sinks = { hips: { down: 0.1, ahead: -0.05 }, trunk: { bent: 24 }, head: { down: 12 }, hand: { at: -24 }, other: { at: -18 }, holds: -20 };
/** In a turn his head goes round with his shoulders: a hood that reaches down over them opens where they leave it behind. */
const BAD: Readonly<Record<Copy, Bad>> = {
  hop: { crouch: CROUCH, air: { front: { up: 0.09 }, back: { up: 0.03 }, trunk: { bent: -10 }, hand: { at: 8 }, other: { at: 12 } }, down: DOWN, lift: 0.07 },
  turn: { crouch: CROUCH, air: { hips: { faces: 80 }, trunk: { turned: 6, bent: -6 }, head: { faces: 78 }, front: { up: 0.05 }, back: { up: 0.05 }, hand: { at: 6 } }, down: { ...DOWN, hips: { down: 0.08, ahead: 0, faces: 60 }, head: { faces: 56, down: 12 } }, lift: 0.055 },
  hem: { crouch: CROUCH, air: { front: { up: 0.13 }, back: { up: 0.03 }, trunk: { bent: 20 }, head: { down: 10 }, hand: { at: 14 } }, down: DOWN, lift: 0.05, other: { at: -96, out: 0.86, aside: 0.05, up: 0 } },
};

/** How long after hers begins his does, and how long it is, s; when in it he leaves the ground and when he is down again. */
const LATE = 0.5, LONG = 0.95, LEAVES = 0.36, LANDS = 0.64;
/** She rides at rest up and down on her knees so fast, radians a second; he does it a moment after her, and half as well again. */
const RIDES = { fast: 2.38, late: 0.9, down: 0.026, ahead: 0.016, bent: 3.4, head: 3 } as const;
/** How long he takes into it and out of it, s. */
const IN = 0.6, OUT = 0.14;
/** For so long one of hers is there for another than who had the one before, ms. */
const LEFT_MS = 120;

const part = (x: number, from: number, to: number): number => THREE.MathUtils.clamp((x - from) / (to - from), 0, 1);
const soft = (x: number): number => THREE.MathUtils.smoothstep(x, 0, 1);

/** Which of hers one of them has taken up last, who, and until when he is at it, in the stage's ms: all of a kind share it, so never two of them at once. */
export type Among = { by: number; began: number; until: number };
export const AMONG = (): Among => ({ by: -1, began: Number.NEGATIVE_INFINITY, until: Number.NEGATIVE_INFINITY });
export type Copying = {
  /** What it adds to how he stands, and how much of each. */
  readonly adds: readonly (readonly [Sinks, number])[];
  /** How far off the ground he is, in his heights. */
  readonly lift: number;
  /** Where his other hand goes, and how far it is there. */
  readonly other: { readonly to: Pose["other"]; readonly far: number } | null;
  /** How much of how he stands is this, 0 to 1. */
  readonly on: number;
  /** The face he makes for it, by its name in his file (features.ts). */
  readonly face?: string;
};
/** He stands over one his blow has ended, `far` of the way there (the stage's `Told.over`): his head goes down to them, and what he struck with points at them where they lie. */
const OVER: Sinks = { trunk: { bent: 7 }, head: { faces: -14, down: 30 }, hand: { at: -14 }, holds: -48 };
export const standsOver = (far: number): Copying => ({ adds: [[OVER, far]], lift: 0, other: null, on: far });
/** What he is at: he stands free, he goes, he sets out in a blow, or he is struck or has struck. */
export type Does = "stands" | "goes" | "strikes" | "done";

/** `n`: which of his kind he is; `own`: his own share of a round, 0 to 1. Asked at each picture, `time` in s by a clock that stands still at 0 where nothing is to move. */
export function copier(among: Among, n: number, own: number, whatOf: (name: string) => Copy | null) {
  let was = 0, on = 0, much = 0, saw: number | null = null, his: { readonly bad: Bad; readonly from: number } | null = null;
  return (time: number, seen: Told["saw"], does: Does): Copying | null => {
    const dt = Math.max(0, time - was), free = does === "stands", stops = does === "done" || time === 0;
    was = time;
    on = stops ? 0 : Math.min(1, on + dt / OUT);
    much = stops ? 0 : THREE.MathUtils.clamp(much + (free ? dt / IN : -dt / OUT), 0, 1);
    if (seen !== undefined && seen.began !== saw) {
      const what = whatOf(seen.name), now = seen.began + seen.ms;
      if (what === null || among.began === seen.began) saw = seen.began;
      // The one who had the last leaves this to another, if there is one.
      else if (among.by !== n || seen.ms > LEFT_MS) {
        saw = seen.began;
        if (free && (now >= among.until || now < among.began)) {
          his = { bad: BAD[what], from: time - seen.ms / 1000 + LATE };
          Object.assign(among, { by: n, began: seen.began, until: seen.began + (LATE + LONG) * 1000 });
        }
      }
    }
    if (much === 0) his = null;
    if (on === 0) return null;
    const at = time * RIDES.fast - RIDES.late + own * 2 * Math.PI, u = his === null ? 0 : (time - his.from) / LONG, k = soft(much);
    if (u >= 1) his = null;
    const calm = his === null ? 1 : 1 - soft(part(u, 0, 0.2)) + soft(part(u, 0.8, 1));
    const rides: Sinks = { hips: { down: RIDES.down * (1 + Math.sin(at)), ahead: RIDES.ahead * Math.sin(at / 2) }, trunk: { bent: RIDES.bent * Math.sin(at / 2 + 0.6) }, head: { down: -RIDES.head * Math.sin(at / 2 + 0.2) } };
    if (his === null || u <= 0) return { adds: [[rides, k * calm]], lift: 0, other: null, on: soft(on) };
    const { bad } = his, v = part(u, LEAVES, LANDS), up = 4 * v * (1 - v), lands = soft(part(u, LANDS - 0.03, LANDS + 0.07)) * (1 - soft(part(u, LANDS + 0.1, 1)));
    // He sways once on his way up from it.
    const sways: Sinks = { trunk: { bent: 9 * Math.sin((u - LANDS) * 26) } };
    return {
      adds: [[rides, k * calm], [bad.crouch, k * soft(part(u, 0, 0.26)) * (1 - soft(part(u, 0.3, LEAVES + 0.03)))], [bad.air, k * soft(part(u, LEAVES - 0.04, LEAVES + 0.1)) * (1 - soft(part(u, LANDS - 0.06, LANDS + 0.05)))], [bad.down, k * lands], [sways, k * lands]],
      lift: k * bad.lift * up,
      other: bad.other === undefined ? null : { to: bad.other, far: k * soft(part(u, 0.08, 0.3)) * (1 - soft(part(u, LANDS, 0.92))) },
      on: soft(on),
    };
  };
}
