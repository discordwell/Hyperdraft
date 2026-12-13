// The shell's credits page and the controls that reach it, drawn in Node from the game's own client (the credits check,
// credits-shown.check.ts): loaded with the client in one module graph (packages/shell/node/load.ts), as the sweep is.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Title } from "../../../packages/shell/src/app/Title.tsx";
import { StoreContext } from "../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../packages/shell/src/app/store.ts";
import type { Clock, GameClient, GameShape } from "../../../packages/shell/src/game.ts";
import { createReplayer } from "../../../packages/shell/src/stage/timeline.ts";
import { Credits } from "../../../packages/shell/src/ui/Credits.tsx";
import { Settings } from "../../../packages/shell/src/ui/Settings.tsx";

const still: Clock = { now: () => 0, loop: () => undefined, frozen: () => true };

/** The credits page's markup, and the title's and the settings' (each of which must reach it). */
export function creditsMarkup(client: GameClient<GameShape>): { readonly page: string; readonly title: string; readonly settings: string } {
  const store = new Store<GameShape>({ game: client, clock: still, storage: null, strict: false, randomSeed: () => 1, replayer: createReplayer });
  const draw = (part: () => ReturnType<typeof createElement>) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, part()));
  return { page: draw(() => createElement(Credits)), title: draw(() => createElement(Title)), settings: draw(() => createElement(Settings)) };
}
