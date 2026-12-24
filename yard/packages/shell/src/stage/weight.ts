// How heavy a figure moves (BRIEF 5.16: figures idle lightly, react when hit, move when they attack), and the beats a
// weight lengthens. Shared, because the replay times a heavy figure's wind-up and a boss's fall from the same table the
// stage moves them by. A figure's weight comes from the game's stage scene (`StageFigure.weight`) and its beats.

import type { FallHow, Weight } from "../game.ts";

export type { Weight };

/** The stage's motion constants: the hit pause, the idle breath of a waiting figure, the flash's rate. */
export const MOTION = {
  /** A hit's pause: 40 ms plus 6 a point, at most 100 (a heavy blow's runs longer, `hitPause`). */
  hitStopBase: 40,
  hitStopPerPoint: 6,
  hitStopMax: 100,
  /** A waiting figure breathes by a vertical scale of 1.2% over 3.2 s. */
  breathScale: 0.012,
  breathPeriod: 3200,
  /** No more than three hit flashes a second. */
  flashesPerSecond: 3,
} as const;

/** The hit pause before the weight classes: 40 ms plus 6 a point, at most 100. */
export function hitStop(amount: number): number {
  return Math.min(MOTION.hitStopMax, MOTION.hitStopBase + MOTION.hitStopPerPoint * Math.max(0, amount));
}

/** An attack's lead, its wind-up (ms at Normal): a man's 100, a heavy figure's 180 and a boss's 220. */
export const ACT_LEAD: Readonly<Record<Weight, number>> = { small: 100, medium: 100, heavy: 180, boss: 220 };

/**
 * A figure whose blow cannot reach its victim from where it stands steps out to striking distance first, strikes, and
 * walks home (BRIEF 5.4: staging must make sense). Its lead grows by the steps' time, by class: `base` ms for any step
 * out, and one ms for every `pace` px it covers at 1440 wide. A man covers 300 px in 143 ms and 700 in 254; a heavy 300
 * in 180; a boss 300 in 197; a small figure scurries. A blow that reaches from where it stands grows nothing.
 */
export const STEP_OUT: Readonly<Record<Weight, { readonly base: number; readonly pace: number }>> = {
  small: { base: 50, pace: 4 },
  medium: { base: 60, pace: 3.6 },
  heavy: { base: 80, pace: 3 },
  boss: { base: 90, pace: 2.8 },
};

/**
 * How long a figure of class `w` takes to step out `px` (at 1440 wide) toward its victim, in ms at Normal; 0 for none.
 */
export function stepOutMs(w: Weight, px: number): number {
  return px <= 0 ? 0 : Math.round(STEP_OUT[w].base + px / STEP_OUT[w].pace);
}

/**
 * The way home of one on wheels (game.ts Beat "attack" `rides`), by shares of its time: it kicks off whom it struck and is
 * down on the ground by `down`, rolls along that until `pops`, and is up on its place again at the end of it. `kicks`: whoever
 * it kicked off gives so much of his height, `by` that many ms, and is upright again `up` ms after it, at Normal, bent as far
 * as `bend` of a blow bends him. `stays`: how long after it is home its body is told of it still, ms.
 */
export const RIDES_HOME = { down: 0.225, pops: 0.75, kicks: { far: 0.1, by: 120, up: 400, bend: 0.3 }, stays: 160 } as const;

/** The hit pause a blow's attacker gives, against `hitStop`. */
const PAUSE_K: Readonly<Record<Weight, number>> = { small: 0.8, medium: 1, heavy: 1.2, boss: 1.25 };

/** A heavy blow's pause may run this long. */
export const HEAVY_PAUSE_MAX = 140;

/**
 * A heavy blow: 15 or more, or any blow by a heavy or boss attacker. It gets the longer pause, the stage punch and
 * dust.
 */
export function heavyBlow(amount: number, attacker: Weight | null): boolean {
  return amount >= 15 || attacker === "heavy" || attacker === "boss";
}

/** How long attacker and victim hold at contact: `hitStop`, a small attacker's shorter, a heavy blow's up to 140. */
export function hitPause(amount: number, attacker: Weight | null): number {
  if (heavyBlow(amount, attacker)) return Math.min(HEAVY_PAUSE_MAX, (MOTION.hitStopBase + MOTION.hitStopPerPoint * Math.max(0, amount)) * PAUSE_K[attacker ?? "medium"]);
  return hitStop(amount) * PAUSE_K[attacker ?? "medium"];
}

/**
 * How far one that is shaken is pulled to whoever has hold of it, by the time he has it, 0 to 1 (game.ts Beat "attack"
 * `shakes`): twice to him, the second time the harder, pushed off again after each (under 0), and let go in its own place.
 */
export const SHAKEN = [[0, 0], [0.17, 0.75], [0.38, -0.55], [0.58, 1], [0.8, -0.6], [1, 0]] as const satisfies readonly (readonly [at: number, by: number])[];
/** The same at any moment `u` of it. */
export function shaken(u: number): number {
  const i = SHAKEN.findIndex(([at]) => at > u);
  if (i <= 0) return 0;
  const [from, a] = SHAKEN[i - 1]!, [to, b] = SHAKEN[i]!, k = (u - from) / (to - from);
  return a + (b - a) * k * k * (3 - 2 * k);
}
/** How much longer a blow built up to its fullest holds at contact (game.ts Beat "hit" `force`). */
export const FORCE_PAUSE = 110;

/** How long the stage holds a blow at contact (director.ts `hit`): its own `pause`, or `hitPause`, shorter for one that Block stopped whole, and what its `force` adds. */
export const blowPause = (b: { readonly amount: number; readonly by: Weight | null; readonly blocked: boolean; readonly force?: number; readonly pause?: number }): number => b.pause ?? hitPause(b.amount, b.by) * (b.blocked || b.amount <= 0 ? 0.7 : 1) + FORCE_PAUSE * (b.force ?? 0);

/**
 * The pause a hit's window holds (timing.ts `hit`: 220 plus it): `hitStop`, or a heavy blow's longer one, and what its
 * `force` adds. Never shorter.
 */
export function windowPause(amount: number, attacker: Weight | null, force = 0): number {
  return Math.max(hitStop(amount), hitPause(amount, attacker)) + FORCE_PAUSE * force;
}

/** A figure begins to fall this long after the pause of the blow that fells it. */
export const KILL_GAP = 60;

/** A fall (400 ms); a boss holds its defeat drawing before it goes, 800. A flight off the stage, 350. */
export function defeatMs(how: Exclude<FallHow, "down">, w: Weight | null): number {
  return how === "flee" ? 350 : w === "boss" ? 800 : 400;
}
