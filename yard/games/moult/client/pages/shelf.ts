// The jars on the dealer's shelf, the ones she cannot buy and the ones she has bought too, each in its place, laid over
// what the engine tells of the shop: core lists only what can be done.

import type { GameState, Observation, RunState } from "../../../../packages/core/src/index.ts";
import { gameForRun } from "../../../../packages/core/src/index.ts";
import type { Engine } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { MOULT } from "../../mechanics/kinds.ts";
import type { JarOnShelf } from "../../mechanics/things.ts";
import { jarShelf } from "../../mechanics/things.ts";
import type { Shape } from "../engine.tsx";

type Jar = JarOnShelf & { readonly sold: boolean };
type Stocked = Observation & { readonly jars?: readonly Jar[] };

export const jarsOf = (o: Observation): readonly Jar[] => (o as Stocked).jars ?? [];

/** The run as it came to the stall, with no jar of it sold. */
const unsold = (run: RunState): RunState => ({ ...run, mech: { ...run.mech, [MOULT]: { ...(run.mech?.[MOULT] as object | undefined), sold: [] } } });

function stocked(state: GameState): readonly Jar[] {
  const g = gameForRun(game, state.run);
  const left = new Map(jarShelf(g, state.run).map((j) => [j.id, j]));
  return jarShelf(g, unsold(state.run)).map((j) => ({ ...(left.get(j.id) ?? { ...j, key: null, not: null }), sold: !left.has(j.id) }));
}

export const withShelf = (inner: Engine<Shape>): Engine<Shape> => ({
  ...inner,
  observe: (state: GameState) => {
    const o = inner.observe(state);
    return state.screen.screen === "fence" ? ({ ...o, jars: stocked(state) } as Stocked) : o;
  },
});
