// The way to the lesson and back from it. The shell lays it over the page and has a run wait under it
// (packages/shell/src/app/store.ts `openTutorial`).

import type { GameShape } from "../../../../packages/shell/src/game.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { startOf } from "./engine.ts";

export type Page = Store<GameShape>;

/** The lesson at its step `n`, over what waits under it. */
export const goTo = (store: Page, n: number): void => store.tutorialOn(store.game.engine.starts![startOf(n)]!(0) as GameState);
