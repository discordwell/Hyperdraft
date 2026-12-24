// A foe's move, part by part: each part of it is read from the state it lands in, which the parts before it made (rule
// 68). Swallow the light puts Exposed on you and then hits: the hit it shows counts that Exposed, as the hit that lands
// does. Unit: engine (U1).

import type { Effect } from "../ops.ts";
import type { EncSim } from "../rules.ts";
import type { EffectCtx } from "../state.ts";
import { cloneState } from "./clone.ts";
import { runEffect } from "./interpreter.ts";
import { createLog } from "./log.ts";
import { encSim } from "./lookup.ts";

const quiet = createLog(false);

/**
 * The fight as each top-level part of a move starts. Only a foe's or a Scene's move is walked: a step's reward or a
 * rival's result comes later than `es`, so all of it is read as it stands.
 */
export function walkMove(es: EncSim, ctx: EffectCtx, effect: Effect): (part: number) => EncSim {
  if (effect.length < 2 || (ctx.source.src !== "enemy" && ctx.source.src !== "scene")) return () => es;
  const copy = (from: EncSim): EncSim => encSim({ game: es.game, state: cloneState(from.state, es.game), log: quiet });
  const at: EncSim[] = [es];
  for (const op of effect.slice(0, -1)) {
    const next = copy(at[at.length - 1]!);
    next.enc.turnState.tookFromYou ??= 0;
    runEffect(next, [op], ctx, null);
    at.push(next);
  }
  return (part) => at[part]!;
}
