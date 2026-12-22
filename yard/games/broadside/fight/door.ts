// The fight behind the run's door, and what the page needs of it: `fightOf(book)`.

import type { FightAct, FightDoor } from "../rules/fight-door.ts";
import type { Hands } from "../rules/run-verbs.ts";
import type { Artifact, Json } from "../rules/types.ts";
import type { Tongue } from "../rules/verbs.ts";
import { type Act, type FightBook, type FightRules, type LineUp, rulesOf } from "./rules.ts";
import { type DriverWords, tellOf } from "./drivers.ts";
import type { Fight, Foe, Kind } from "./state.ts";
import { value } from "./value.ts";
import { type AtFight, type Kit, kitOf } from "./verbs.ts";

export type FightOf = {
  readonly tongue: Tongue<Hands>;
  readonly verbs: Readonly<Record<string, unknown>>;
  /** Each card's place at the wheel. */
  readonly cards: Readonly<Record<string, { readonly cost: number | null; readonly wheel?: "turn" | "thrust" }>>;
  readonly artifacts: Readonly<Record<string, Artifact>>;
  readonly kinds: Readonly<Record<string, Kind>>;
  readonly groups: Readonly<Record<string, LineUp>>;
  readonly acts: FightBook["acts"];
  readonly driverWords: DriverWords;
};

export type FightGame = FightRules & {
  readonly door: FightDoor<Fight>;
  /** What a card is on the road, by its id and level. */
  kit(id: string, level: number): Kit;
  value(s: Fight): number;
  /** What a driver does, a sentence each, with the numbers it has in this fight. */
  tell(s: Fight, f: Pick<Foe, "kind">): string[];
};

export function fightOf(of: FightOf): FightGame {
  // The table behind this tongue holds the fight's verbs too, so it can act with the fight's hands.
  const tongue = of.tongue as unknown as Tongue<AtFight>;
  const kits = new Map<string, Kit[]>();
  const kit = (id: string, level: number): Kit => {
    let levels = kits.get(id);
    if (!levels) kits.set(id, (levels = []));
    return (levels[level] ??= kitOf(tongue, of.verbs, id, level, of.cards[id]?.wheel ?? "turn"));
  };
  const rules = rulesOf({ tongue, artifacts: of.artifacts, kinds: of.kinds, groups: of.groups, kit, acts: of.acts });
  const worth = (s: Fight): number => value(rules, s);
  const door: FightDoor<Fight> = {
    start: rules.start,
    legal: rules.legal,
    read: rules.read,
    step(f, act: FightAct) {
      const r = rules.step(f, act as Act);
      return { state: r.state, events: r.events as unknown as readonly Json[], reveals: r.reveals };
    },
    forecast: (f) => rules.forecast(f).next,
    over: rules.over,
    health: (f) => ({ you: f.hp, youMax: f.max, foes: [...f.foes, ...f.due].reduce((n, x) => n + x.hp, 0), foesMax: f.foesMax }),
    value: worth,
    guess: rules.guess,
    see: rules.see,
    result: (f) => ({ hull: f.hp, turns: f.turn, earned: f.earned, counts: Object.fromEntries(f.artifacts.map((h) => [h.id, h.counts])) }),
  };
  return { ...rules, door, kit, value: worth, tell: (s, f) => tellOf(rules.kindOf(f), (u) => rules.bite(s, u), of.driverWords) };
}
