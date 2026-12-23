// What the pages tell that the engine leaves out of what it says of a run, read from the run itself: the jars on the
// dealer's shelf, the sold ones and those she cannot buy too, each in its place (core lists only what can be done); what
// the road has left waiting; what the run adds up to, and how its last fight ended.

import type { GameState, Observation, RunState } from "../../../../packages/core/src/index.ts";
import { gameForRun } from "../../../../packages/core/src/index.ts";
import type { Engine } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { MOULT } from "../../mechanics/kinds.ts";
import type { Owed } from "../../mechanics/road.ts";
import type { Tally } from "../../mechanics/tally.ts";
import { tallyOf } from "../../mechanics/tally.ts";
import type { JarOnShelf } from "../../mechanics/things.ts";
import { jarShelf } from "../../mechanics/things.ts";
import type { Shape } from "../engine.tsx";

type Jar = JarOnShelf & { readonly sold: boolean };
/** The fight a run ended in: its name, the turn it was, who it is fought against, and who took the last of her health with what. */
export type Last = { readonly fight: string; readonly turn: number; readonly foes: readonly string[]; readonly by: { readonly foe: string; readonly name: string; readonly named: boolean; readonly move: string | null } | null };
export type More = {
  readonly jars: readonly Jar[];
  /** None in a fight: there they are on her already. */
  readonly owed: readonly Owed[];
  /** Null for a run begun before the rules kept one: nobody knows then, and the page leaves its numbers out. */
  readonly tally: Tally | null;
  readonly last: Last | null;
};
const NOTHING: More = { jars: [], owed: [], tally: null, last: null };

export const moreOf = (o: Observation | null): More => (o as { readonly more?: More } | null)?.more ?? NOTHING;

/** The run as it came to the stall, with no jar of it sold. */
const unsold = (run: RunState): RunState => ({ ...run, mech: { ...run.mech, [MOULT]: { ...(run.mech?.[MOULT] as object | undefined), sold: [] } } });

function stocked(run: RunState): readonly Jar[] {
  const g = gameForRun(game, run);
  const left = new Map(jarShelf(g, run).map((j) => [j.id, j]));
  return jarShelf(g, unsold(run)).map((j) => ({ ...(left.get(j.id) ?? { ...j, key: null, not: null }), sold: !left.has(j.id) }));
}

function lastOf(run: RunState): Last | null {
  const at = run.lastEncounter;
  const fight = at === null ? undefined : game.content.cases[at.case];
  if (at === null || fight === undefined) return null;
  const by = at.result === "victory" ? undefined : tallyOf(run)?.by;
  const foe = by === undefined ? undefined : game.content.enemies[by.foe as never];
  return {
    fight: fight.name, turn: at.turns, foes: fight.enemies.map((e) => e.enemy as string),
    by: by === undefined || foe === undefined ? null : { foe: by.foe, name: foe.name, named: foe.named === true, move: by.move === null ? null : (foe.pattern.actions.find((a) => a.id === by.move)?.name ?? null) },
  };
}

export const withMore = (inner: Engine<Shape>): Engine<Shape> => ({
  ...inner,
  observe: (state: GameState) => {
    const { run, screen: { screen } } = state;
    const more: More = {
      jars: screen === "fence" ? stocked(run) : [],
      owed: screen === "encounter" ? [] : (((run.mech?.[MOULT] ?? {}) as { readonly owed?: readonly Owed[] }).owed ?? []),
      tally: tallyOf(run),
      last: screen === "over" ? lastOf(run) : null,
    };
    return { ...inner.observe(state), more } as Observation;
  },
});
