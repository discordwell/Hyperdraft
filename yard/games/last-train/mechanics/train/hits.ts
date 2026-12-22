// A foe's hit on Daisy or on a carriage. Pure over `TrainCtx`.
//
// - `carHit` (the module's `beforeBlock`): a hit flagged with a `CarFlag` lands on that car, or on Daisy with no such car.
//   Block meets it first; the car takes what gets past, up to what it holds, and Daisy the rest. Under `carHit: "loose"`
//   any of it past Block knocks the car loose; under `"hold"`, the last of its Hold. It writes what a hit does, so it runs
//   only for a hit that lands: a preview that needs it runs on a copy of the fight.
// - `hitLanded` (the module's `afterHit`): a hit Block took the whole of is heard by the train (`stopped`) once it has
//   landed. Whether it will is read before Block (`carHit`), as Block is spent by then.
// - `keptBlock` and `blockToHeat`: what becomes of the Block you still have as your turn starts.

import type { HitAnswer } from "../../../../packages/core/src/index.ts";
import type { FoeCar, TrainCtx } from "../types.ts";
import { THROUGH, at } from "../types.ts";
import { FOE_CAR, foesCar, isFoeCar } from "./foe-words/cars.ts";
import { HIT_WORDS } from "./foe-words/hurt.ts";
import { settleFoes } from "./foes.ts";
import { happens } from "./hear.ts";
import { holding } from "./holds.ts";
import { leave, newChain } from "./run.ts";

/** The carriage an attack's word aims at, or null for a word that aims at none. */
export function carFlag(flag: string): FoeCar | null {
  const car = flag.startsWith("car:") ? flag.slice("car:".length) : "";
  return isFoeCar(car) ? car : null;
}

/**
 * A hit on Daisy at the step before Block: what passes on, and whether Block meets it. `block`: her Block now.
 * `source`: the foe that hit, or null. On a car: Block takes what it can, the car what gets past up to what it holds,
 * and Daisy the rest. `pass` is Block's share and Daisy's, so Block (which meets `pass` first) takes its own and she
 * the rest; the car's share is what core tells as taken (T5 r1 finding 3: a 1-energy car took a 26 whole).
 */
export function carHit(ctx: TrainCtx, hit: { readonly amount: number; readonly flags: readonly string[]; readonly source: number | null }, block: number): HitAnswer {
  const { turn } = ctx.s;
  turn.stops = hit.amount > 0 && block >= hit.amount;
  const over = hit.amount - Math.min(hit.amount, Math.max(0, block));
  const held = over <= 0 ? 0 : carMeets(ctx, hit, over);
  if (hit.source !== null && over > held) turn.reached[String(hit.source)] = (turn.reached[String(hit.source)] ?? 0) + over - held;
  return { pass: hit.amount - held, block: true };
}

/** What the carriage a hit is aimed at takes of the `over` that gets past Block, coming loose where it must; none without one. */
function carMeets(ctx: TrainCtx, hit: { readonly flags: readonly string[]; readonly source: number | null }, over: number): number {
  const car = hit.flags.map(carFlag).find((c) => c !== null) ?? null;
  const flatcar = car === null ? null : foesCar(ctx, car, hit.source);
  if (flatcar === null) return 0;
  const { held, loose } = carTakes(ctx, flatcar, over);
  if (loose) {
    leave(ctx, flatcar, "discard");
    settleFoes(ctx);
  }
  return held;
}

/** The hit `carHit` met has landed: one Block took the whole of is heard. */
export function hitLanded(ctx: TrainCtx, source: number | null): void {
  const stopped = ctx.s.turn.stops;
  ctx.s.turn.stops = false;
  if (stopped) happens(ctx, "stopped", { foe: source }, newChain("hand"));
}

/**
 * What a car hit for `over` past Block takes of it, and whether it is knocked loose. Under `loose` it takes up to `hold`
 * and is knocked loose at once; under `hold` it takes up to the Hold it has left, and is knocked loose once that is spent.
 */
function carTakes(ctx: TrainCtx, flatcar: number, over: number): { readonly held: number; readonly loose: boolean } {
  if (ctx.t.carHit === "loose") return { held: Math.min(over, ctx.t.hold), loose: true };
  const k = at(flatcar);
  const had = ctx.s.holds[k] ?? ctx.t.hold;
  const left = had - over;
  if (left > 0) {
    ctx.s.holds[k] = left;
    return { held: over, loose: false };
  }
  delete ctx.s.holds[k];
  return { held: had, loose: true };
}

/**
 * The train's words for a car flag on an attack, or null for a word it does not read. `mine`: on a fight's intent, the
 * flatcar the hitting foe stands on, null when it stands on none (undefined: not on a fight). A hit on the car it
 * stands on, from a foe on no car, lands on Daisy, and says so (T5 r1 finding 8: a decoy laid where the words pointed
 * took nothing).
 */
export function hitWords(flag: string, mine?: number | null): string | null {
  if (flag === THROUGH) return HIT_WORDS[THROUGH].says();
  const car = carFlag(flag);
  if (car === null) return null;
  return car === "mine" && mine === null ? "it stands on no carriage, so it hits you" : `on ${FOE_CAR[car]}`;
}

/** The Block core leaves you as your turn starts: up to what a `keepBlock` keeps, and all of it for a `blockToHeat` to take. */
export const keptBlock = (ctx: TrainCtx): number => (holding(ctx, "blockToHeat", 0) > 0 ? ctx.port.block() : Math.min(ctx.port.block(), holding(ctx, "keepBlock", 0)));

/** As your turn starts, the Block you still have becomes Heat, and none is left to keep. */
export function blockToHeat(ctx: TrainCtx): void {
  const block = ctx.port.block();
  const n = holding(ctx, "blockToHeat", 0) * block;
  if (n <= 0) return;
  ctx.port.loseBlock(block);
  ctx.s.heat += n;
  ctx.s.turn.heat += n;
  ctx.port.emit("heat", n);
}
