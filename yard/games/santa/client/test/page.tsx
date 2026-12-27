// The page as a player has it, for the tests beside this: a fight on it, and what is then drawn of a card in the hand and over a foe.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { Shape } from "../engine.tsx";
import client from "../index.tsx";

/** The page with this fight on it, as it is written out. */
export function drawn(state: GameState): string {
  const store = new Store({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: memoryStore(), replayer: fakeReplayer });
  store.loadFixture(state as never);
  return pageOf(store);
}

/** The page of this store, as it stands at this moment: what lies over it (`Views.over`), where something does, and it alone. */
export function pageOf(store: Store<Shape>): string {
  const at = boxFor({ w: 1728, h: 934 }, "desk", client.fillsWindow), { model } = store.getSnapshot(), Over = client.views.over(model)?.view;
  if (!at.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, Over === undefined ? createElement(Page, { box: at.box }) : createElement(Over, { box: at.box, model, send: () => undefined })));
}
