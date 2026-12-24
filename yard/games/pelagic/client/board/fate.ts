// What a boss's own rule makes of whom, now and by the plan: who has Broadbill's sword or will, who is in Auntie Glim's mouth
// and who goes in, whom Carmine eats, whom Gloves' pack goes for. Read from the observation and the engine's own run of the turn, as own.ts is; what it
// looks like is skin-boss.ts's, and how it moves boss.ts's.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { CoveredView, FallView, LootView, PackView } from "../../mechanics/fall/observe.ts";
import type { OwnRule } from "../../mechanics/types.ts";
import { FALL_EV } from "../../mechanics/types.ts";
import { figureOf } from "../../skin/roster.ts";
import type { Body, Outcome } from "../shape.tsx";
import { FIG } from "../shape.tsx";

/** One in her mouth. `stays`: not even her light going out lets it go. */
export type Inside = { readonly id: number; readonly art: string; readonly name: string; readonly body: Body; readonly stays: boolean };
/** Whom he eats, whether it is hers, and what it puts on each of his strikes this turn. */
export type Meal = { readonly who: FigureId; readonly hers: boolean; readonly n: number };
/** A card of her draw pile under his ink. `lacks`: how much more damage to him clears it by the plan, 0 where it does; `under`: how much of it is covered then, 0 to 1. */
export type Covered = CoveredView & { readonly lacks: number; readonly under: number };
export type Fate =
  | { readonly word: "sword"; /** Who has it. */ readonly holder: FigureId | null; /** Which guard keeps it by the plan, and the power it gets. */ readonly gives: { readonly who: FigureId; readonly n: number } | null }
  | { readonly word: "mouth"; readonly inside: readonly Inside[]; /** Whom the plan adds, and whether it has them all out again. */ readonly enters: readonly number[]; readonly opens: boolean }
  | { readonly word: "steals"; /** The cards he has, in the order he took them, and which card of her hand he takes by the plan. */ readonly loot: readonly LootView[]; readonly takes: number | null; /** Whether the plan has them all back in her hand. */ readonly drops: boolean }
  | { readonly word: "smallest"; readonly meals: readonly Meal[] }
  | { readonly word: "whale"; /** How much of it he reaches for, each turn. */ readonly wants: number }
  | { readonly word: "inks"; /** The next to be drawn first. */ readonly lie: readonly Covered[] }
  | {
      readonly word: "clasp";
      /** How many of her arms are round Maren, and how many will be by the plan. */
      readonly arms: number;
      readonly soon: number;
      /** How much harder everyone strikes for it this turn. */
      readonly harder: number;
      /** How many may be round her: five, and all eight once she has let go of him; and whether she has. */
      readonly of: number;
      readonly turned: boolean;
      /** Whom she has in an arm: Whisk, until then. */
      readonly has: Inside | null;
    }
  | {
      readonly word: "blood";
      /** Health each of the two has lost this turn, and will have by its end by the plan. */
      readonly bled: Bled;
      readonly will: Bled;
      /** Whom each of his pack goes for by the plan, by its uid. */
      readonly pack: ReadonlyMap<number, Goes>;
      /** The health at which he cannot stop bleeding; null once he has come to it. */
      readonly at: number | null;
    };
export type Bled = { readonly her: number; readonly him: number };
/** `him`: what its bite takes off him, null where it leaves him alone. */
export type Goes = Pick<PackView, "her" | "him">;

export function fateOf(fall: FallView, out: Outcome | null, rule: OwnRule | null): Fate | null {
  const own = fall.hunter?.own ?? null;
  if (own === null) return null;
  const told = out?.told ?? [];
  switch (own.word) {
    case "sword": {
      const breaks = told.find((t) => t.ev === FALL_EV.sword);
      return { word: "sword", holder: own.holder === null ? null : FIG.follower(own.holder.f), gives: breaks?.who !== undefined && "f" in breaks.who ? { who: FIG.follower(breaks.who.f), n: breaks.n } : null };
    }
    case "mouth":
      return { word: "mouth", inside: fall.mouth.map((x) => ({ id: x.id, art: figureOf("follower", x.kind), name: x.name, body: x.body, stays: x.stays })), enters: out?.enters ?? [], opens: told.some((t) => t.ev === FALL_EV.lightOut) };
    case "steals":
      return { word: "steals", loot: fall.loot, takes: (out === null ? fall.steals : out.steals)?.card ?? null, drops: told.some((t) => t.ev === FALL_EV.drops) };
    case "smallest":
      return { word: "smallest", meals: (out?.meals ?? []).map(({ who, n }): Meal => ("f" in who ? { who: FIG.follower(who.f), hers: true, n } : { who: FIG.foe(who.e), hers: false, n })) };
    case "clasp": {
      const arms = own.count?.n ?? 0;
      const [has] = fall.mouth;
      return {
        word: "clasp", arms, soon: Math.max(arms, ...told.map((t) => (t.ev === FALL_EV.clasp ? (t.n ?? 0) : 0))), harder: own.figure ?? 0, of: own.count?.of ?? arms, turned: own.turned !== null,
        has: has === undefined ? null : { id: has.id, art: figureOf("follower", has.kind), name: has.name, body: has.body, stays: true },
      };
    }
    case "blood": {
      const bled = own.bled ?? { her: 0, him: 0 };
      return { word: "blood", bled, will: out?.own?.bled ?? bled, pack: new Map((out?.pack ?? fall.pack).map((x) => [x.foe, x])), at: own.at };
    }
    case "whale":
      return rule?.word === "whale" ? { word: "whale", wants: rule.each } : null;
    case "inks": {
      if (rule?.word !== "inks") return null;
      const lacks = new Map(out === null ? fall.covers.map((c) => [c.card, c.lacks] as const) : told.flatMap((t) => (t.ev === FALL_EV.covers && t.who !== undefined && "c" in t.who ? [[t.who.c, t.n ?? 0] as const] : [])));
      // While she is asked something the turn has no plan (`ownAfter`): each is as far under as before she does anything.
      const planned = out !== null || fall.ownAfter !== null;
      return { word: "inks", lie: fall.covered.map((c, i) => ((n) => ({ ...c, lacks: n, under: Math.min(1, n / rule.each) }))(lacks.get(c.card) ?? (planned ? 0 : (i + 1) * rule.each))) };
    }
    default:
      return null;
  }
}
