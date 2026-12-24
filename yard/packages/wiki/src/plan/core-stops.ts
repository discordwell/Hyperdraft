// The stops of a game on core as the plan names them (plan.ts `Stop`): the map's kinds of stop, those one word and one
// act alike as one ("open", "middle" and "fight" are all a Fight), and who stands at each. core.ts reads a plan by them,
// core-acts.ts counts the maps by them and core-deal.ts goes from one of them back to the game's own kind.

import type { ActNo, CaseId, Game, MapRules, RelicId, RunState, StopKind, StopKindDef } from "@yard/core";
import { LAST_STOP, actRulesOf, kindInAct, kindPools, paysNothing, stopId } from "@yard/core";
import type { OwnPlan } from "./core.ts";
import type { Held, Stop, StopId } from "./plan.ts";

/** An act's last fight, as the plan names its stop. */
export const BOSS: StopId = "boss";
/** A stop the map draws one way though it may be one of several: Mothlight's dark water is a choice or an ambush. */
export const HIDDEN: StopId = "hidden";

/** Kinds of stop the player cannot tell apart. */
export type StopGroup = {
  readonly id: StopId;
  readonly word: string;
  readonly as: Stop["as"];
  readonly def: StopKindDef;
  readonly kinds: readonly StopKind[];
  /** The stop this kind would be one with, where the game keeps it apart (`Apart`). */
  readonly like?: StopId;
  /** What a stop the map hides may turn out to be (`HIDDEN`), each by its own word. The page tells them only behind a press. */
  readonly behind?: readonly StopGroup[];
};

/** The kinds a game keeps stops of their own though the map says and does them as another, each with the name the plan has for it. */
export type Apart = ReadonlyMap<StopKind, string | undefined>;
/** Those of a game (core.ts `OwnPlan.stops`). */
export const apartOf = (own: Pick<OwnPlan, "stops">): Apart => new Map(Object.entries(own.stops ?? {}).flatMap(([kind, s]) => (s.apart === true ? [[kind, s.name] as const] : [])));
const NONE: Apart = new Map();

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

/**
 * The map's kinds of stop, those that say and do the same together under the id of the one met most, but for those kept
 * `apart`, and those it hides under one word together as one. The boss is none of them.
 */
export function stopGroups(rules: MapRules, apart: Apart = NONE): readonly StopGroup[] {
  const by = new Map<string, { kinds: StopKind[]; def: StopKindDef; id: StopKind }>();
  const alikeAs = (def: StopKindDef): string => {
    const { cases: _cases, ...does } = { cases: undefined, ...def.does };
    return JSON.stringify([def.word, does, def.hidden === true]);
  };
  for (const [kind, def] of Object.entries(rules.kinds)) {
    const key = apart.has(kind) ? kind : alikeAs(def);
    const had = by.get(key);
    if (had === undefined) by.set(key, { kinds: [kind], def, id: kind });
    else {
      had.kinds.push(kind);
      if (def.weight > had.def.weight) [had.def, had.id] = [def, kind];
    }
  }
  // One the map hides is drawn as the map draws it, by its question mark, whatever stands there (a fight's swords told of
  // the Beast's Unknown what its map keeps back: a reader, 2026-12-22).
  const all = [...by.values()].map(({ id, def, kinds }): StopGroup => {
    const like = apart.has(id) ? by.get(alikeAs(def))?.id : undefined;
    return { id, word: apart.get(id) ?? def.word, as: def.hidden === true ? "event" : as(def), def, kinds, ...(like === undefined ? {} : { like }) };
  });
  const drawn = (g: StopGroup): string => (g.def.hidden === true ? (rules.unknown ?? g.word) : g.word);
  return all.flatMap((g): StopGroup[] => {
    const behind = g.def.hidden === true ? all.filter((o) => o.def.hidden === true && drawn(o) === drawn(g)) : [g];
    if (behind.length === 1) return [{ ...g, word: drawn(g) }];
    return behind[0] === g ? [{ id: HIDDEN, word: drawn(g), as: "event", def: g.def, kinds: behind.flatMap((o) => o.kinds), behind }] : [];
  });
}

/** The stops with what the map hides told apart: each of what may stand behind one word, in its place. */
export const eachKind = (groups: readonly StopGroup[]): readonly StopGroup[] => groups.flatMap((g) => g.behind ?? [g]);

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

/**
 * What a relic waits for in the run's last act (plan.ts `Held.atLast`), asked of the module's own rule (core
 * `Mechanic.offersRelic`): the run stands at a hard fight it has won, with one kind of stop or two still ahead of it.
 * Undefined where nothing need be ahead, and where no road there brings it, for then the rule asks about something else.
 */
export function waitsFor(game: Game, run: RunState, apart: Apart = NONE): (relic: RelicId) => Held["atLast"] {
  const offers = game.rules.mechanics.defining.offersRelic;
  const { act } = game.content.acts.at(-1)!;
  const rules = actRulesOf(game, act);
  if (offers === undefined || rules === null) return () => undefined;
  const groups = eachKind(stopGroups(rules, apart)).flatMap((g) => kindsBehind(game, act, rules, g).slice(0, 1).map(({ kind }) => ({ id: g.id, as: g.as, kind })));
  const won = groups.find((g) => g.as === "hard") ?? groups.find((g) => g.as === "fight");
  if (won === undefined) return () => undefined;
  const at = (ahead: readonly { readonly kind: StopKind }[]): RunState => {
    const kinds = [won.kind, ...ahead.map((g) => g.kind), LAST_STOP];
    const stops = kinds.map((kind, row) => ({ id: stopId(row, 0), row, col: 0, kind, case: null, to: row + 1 < kinds.length ? [stopId(row + 1, 0)] : [] }));
    return { ...run, act, map: { act, stops, at: stops[0]!.id, taken: [], passed: [] } };
  };
  return (relic) => {
    if (offers(game, at([]), relic)) return undefined;
    const alone = groups.filter((g) => offers(game, at([g]), relic));
    const rest = groups.filter((g) => !alone.includes(g));
    const ways = [...alone.map((g) => [g.id]), ...rest.flatMap((a) => rest.flatMap((b) => (offers(game, at([a, b]), relic) ? [[a.id, b.id]] : [])))];
    return ways.length === 0 ? undefined : ways;
  };
}
