// What a boss's own rule makes of whom, now and by the plan: who has Broadbill's sword or will, who is in Auntie Glim's mouth
// and who goes in, whom Carmine eats. Read from the observation and the engine's own run of the turn, as own.ts is; what it
// looks like is skin-boss.ts's, and how it moves boss.ts's.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { FallView } from "../../mechanics/fall/observe.ts";
import { FALL_EV } from "../../mechanics/types.ts";
import { figureOf } from "../../skin/roster.ts";
import type { Body, Outcome } from "../shape.tsx";
import { FIG } from "../shape.tsx";

/** One in her mouth. `stays`: not even her light going out lets it go. */
export type Inside = { readonly id: number; readonly art: string; readonly name: string; readonly body: Body; readonly stays: boolean };
/** Whom he eats, whether it is hers, and what it puts on each of his strikes this turn. */
export type Meal = { readonly who: FigureId; readonly hers: boolean; readonly n: number };
export type Fate =
  | { readonly word: "sword"; /** Who has it. */ readonly holder: FigureId | null; /** Which guard keeps it by the plan, and the power it gets. */ readonly gives: { readonly who: FigureId; readonly n: number } | null }
  | { readonly word: "mouth"; readonly inside: readonly Inside[]; /** Whom the plan adds, and whether it has them all out again. */ readonly enters: readonly number[]; readonly opens: boolean }
  | { readonly word: "smallest"; readonly meals: readonly Meal[] }
  | {
      readonly word: "clasp";
      /** How many of her arms are round Maren, and how many will be by the plan. */
      readonly arms: number;
      readonly soon: number;
      /** How much harder everyone strikes for it this turn. */
      readonly harder: number;
      /** How many may be round her: five, and all eight once she has let go of him; whether she has, and whether the plan has her do it. */
      readonly of: number;
      readonly turned: boolean;
      readonly turns: boolean;
      /** Whom she has in an arm: Whisk, until then. */
      readonly has: Inside | null;
    };

export function fateOf(fall: FallView, out: Outcome | null): Fate | null {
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
    case "smallest":
      return { word: "smallest", meals: (out?.meals ?? []).map(({ who, n }): Meal => ("f" in who ? { who: FIG.follower(who.f), hers: true, n } : { who: FIG.foe(who.e), hers: false, n })) };
    case "clasp": {
      const arms = own.count?.n ?? 0;
      const [has] = fall.mouth;
      return {
        word: "clasp", arms, soon: Math.max(arms, ...told.map((t) => (t.ev === FALL_EV.clasp ? (t.n ?? 0) : 0))), harder: own.figure ?? 0, of: own.count?.of ?? arms, turned: own.turned !== null, turns: told.some((t) => t.ev === FALL_EV.letsGo),
        has: has === undefined ? null : { id: has.id, art: figureOf("follower", has.kind), name: has.name, body: has.body, stays: true },
      };
    }
    default:
      return null;
  }
}
