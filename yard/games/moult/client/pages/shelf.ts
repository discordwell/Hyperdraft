// The jars on the dealer's shelf, the ones she cannot buy too, laid over what the engine tells of the shop: core lists
// only what can be done.

import type { GameState, Observation } from "../../../../packages/core/src/index.ts";
import { gameForRun } from "../../../../packages/core/src/index.ts";
import type { Engine } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import type { JarOnShelf } from "../../mechanics/things.ts";
import { jarShelf } from "../../mechanics/things.ts";
import type { Shape } from "../engine.tsx";

type Stocked = Observation & { readonly jars?: readonly JarOnShelf[] };

export const jarsOf = (o: Observation): readonly JarOnShelf[] => (o as Stocked).jars ?? [];

export const withShelf = (inner: Engine<Shape>): Engine<Shape> => ({
  ...inner,
  observe: (state: GameState) => {
    const o = inner.observe(state);
    return state.screen.screen === "fence" ? ({ ...o, jars: jarShelf(gameForRun(game, state.run), state.run) } as Stocked) : o;
  },
});
