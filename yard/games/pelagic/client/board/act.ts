// A follower's Act (CLIENT.md 3.6) and its Rise (3.5) as the page sends them: the engine's own words for it (mechanics/how.ts), for what it may
// name (mechanics/fall/observe.ts `ActView`). Pure.

import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { actText } from "../../mechanics/how.ts";
import type { FollowerView, Thing } from "../shape.tsx";

/** One thing an Act may name: a foe is its target, everything else a thing. */
export type Named = { readonly t: "e"; readonly id: number } | Thing;

/** The key of a follower's Act with what it names. */
export const actKeyOn = (follower: number, on: Named | null): ActionKey =>
  `mech:fall:${actText({ act: "act", follower, target: on?.t === "e" ? on.id : null, things: on === null || on.t === "e" ? [] : [on] })}` as ActionKey;

/** Everything an Act may name now, one at a time. */
export const nameable = (f: FollowerView): readonly Named[] =>
  f.act === null ? [] : [...f.act.aims.foes.map((id) => ({ t: "e", id }) as const), ...f.act.aims.followers.map((id) => ({ t: "f", id }) as const), ...f.act.aims.cards.map((id) => ({ t: "c", id }) as const), ...f.act.aims.sources.map((id) => ({ t: "s", id }) as const)];

/** The one key an Act has as it is let go: it names nothing, or there is one thing it could; null where she must say which, or it cannot be done. */
export function actKey(f: FollowerView | null): ActionKey | null {
  if (f === null || f.act?.can !== true) return null;
  if (f.act.asks === null) return actKeyOn(f.id, null);
  const all = nameable(f);
  return all.length === 1 && f.act.asks.least > 0 ? actKeyOn(f.id, all[0]!) : null;
}

/** The key that has a follower rise, or null where it cannot now. */
export const riseKey = (f: FollowerView | null): ActionKey | null => (f?.rise?.can === true ? (`mech:fall:${actText({ act: "rise", follower: f.id })}` as ActionKey) : null);
