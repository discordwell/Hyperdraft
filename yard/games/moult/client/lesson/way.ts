// The way to the tutorial and back from it. The shell lays it over the page, has a run wait under it, and goes back to where
// it was asked for (packages/shell/src/app/store.ts `openTutorial`, `leaveTutorial`): on the title, or under the "?".

import type { GameShape } from "../../../../packages/shell/src/game.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { startOf } from "./engine.ts";

export type Page = Store<GameShape>;

export const begin = (store: Page): void => void store.openTutorial();

/** The tutorial at its step `n`, over what waits under it. */
export const goTo = (store: Page, n: number): void => store.tutorialOn(store.game.engine.starts![startOf(n)]!(0) as GameState);
