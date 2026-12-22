// The stops of a game on core as the plan names them (plan.ts `Stop`): the map's kinds of stop, those one word and one
// act alike as one ("open", "middle" and "fight" are all a Fight), and who stands at each. core.ts reads a plan by them,
// core-acts.ts counts the maps by them and core-deal.ts goes from one of them back to the game's own kind.

import type { ActNo, CaseId, Game, MapRules, StopKind, StopKindDef } from "@yard/core";
import { LAST_STOP, kindInAct, kindPools, paysNothing } from "@yard/core";
import type { Stop, StopId } from "./plan.ts";

/** An act's last fight, as the plan names its stop. */
export const BOSS: StopId = "boss";

/** Kinds of stop the player cannot tell apart. */
export type StopGroup = {
  readonly id: StopId;
  readonly word: string;
  readonly as: Stop["as"];
  readonly def: StopKindDef;
  readonly kinds: readonly StopKind[];
};

function as(def: StopKindDef): Stop["as"] {
  switch (def.does.does) {
    case "fight":
      return def.does.tier === "elite" ? "hard" : "fight";
    case "rest":
    case "study":
    case "either":
      return "rest";
    case "fence":
      return "shop";
    case "prize":
      return paysNothing(def.does) ? "event" : "treasure";
    case "event":
      return "event";
    case "mech":
      return "other";
  }
}

/** The map's kinds of stop, those that say and do the same together under the id of the one met most. The boss is none of them. */
export function stopGroups(rules: MapRules): readonly StopGroup[] {
  const by = new Map<string, { kinds: StopKind[]; def: StopKindDef; id: StopKind }>();
  for (const [kind, def] of Object.entries(rules.kinds)) {
    const { cases: _cases, ...does } = { cases: undefined, ...def.does };
    const key = JSON.stringify([def.word, does, def.hidden === true]);
    const had = by.get(key);
    if (had === undefined) by.set(key, { kinds: [kind], def, id: kind });
    else {
      had.kinds.push(kind);
      if (def.weight > had.def.weight) [had.def, had.id] = [def, kind];
    }
  }
  return [...by.values()].map(({ id, def, kinds }) => ({ id, word: def.hidden === true ? (rules.unknown ?? def.word) : def.word, as: as(def), def, kinds }));
}

/** The plan's stop for each of the map's kinds, the last fight among them. */
export function stopOfKind(groups: readonly StopGroup[]): ReadonlyMap<StopKind, StopId> {
  return new Map([...groups.flatMap((g) => g.kinds.map((k) => [k, g.id] as const)), [LAST_STOP, BOSS] as const]);
}

/** The game's own kinds that may stand behind a stop of the plan in this act, each with the fights it draws from. */
export function kindsBehind(game: Game, act: ActNo, rules: MapRules, group: StopGroup): readonly { readonly kind: StopKind; readonly def: StopKindDef; readonly cases: readonly CaseId[] }[] {
  const pools = kindPools(game, act, rules);
  return group.kinds.flatMap((kind) => {
    const def = rules.kinds[kind]!;
    const cases = pools.get(kind) ?? [];
    return kindInAct(def, act) && (def.does.does !== "fight" || cases.length > 0) ? [{ kind, def, cases }] : [];
  });
}
