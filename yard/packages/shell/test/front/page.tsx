// A game's title as somebody's browser has it, in one module graph with the game's client (node/load.ts `loadClientWith`): the
// page and its store are then the parts of the shell that the game's own title reads.

import { renderToStaticMarkup } from "react-dom/server";
import { Page } from "../../src/app/App.tsx";
import { StoreContext } from "../../src/app/context.tsx";
import type { StoreDeps } from "../../src/app/store.ts";
import { Store } from "../../src/app/store.ts";
import type { GameShape } from "../../src/game.ts";
import { boxFor } from "../../src/layout/screens.ts";

export type Front = { readonly open: typeof open; readonly buttons: typeof buttons };

export const open = (deps: StoreDeps<GameShape>): Store<GameShape> => new Store(deps);

const WINDOW = { desk: { w: 1280, h: 720 }, phone: { w: 844, h: 390 } } as const;

/** The names of the buttons on the page it stands on. */
export function buttons(store: Store<GameShape>, form: "desk" | "phone"): readonly string[] {
  const at = boxFor(WINDOW[form], form, true);
  if (!at.ok) throw new Error(`no box on a ${form}`);
  const html = renderToStaticMarkup(<StoreContext.Provider value={store}><Page box={at.box} /></StoreContext.Provider>);
  return [...html.matchAll(/<button\b[^>]*data-control="([^"]+)"/g)].map((m) => m[1]!);
}
