// A page of the game drawn once as markup, in a store of its own.

import { type ReactElement, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape, Settings, Size, ViewProps } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { Shape } from "../engine.ts";
import client from "../index.tsx";

export function drawn(window: Size, form: "desk" | "phone", page: (props: ViewProps<Shape>) => ReactElement, set: Partial<Settings> = {}): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: memoryStore(), replayer: fakeReplayer });
  store.send({ kind: "settings", patch: set });
  const b = boxFor(window, form, true);
  if (!b.ok) throw new Error("no box");
  const props: ViewProps<Shape> = { box: b.box, model: store.getSnapshot().model, send: () => undefined };
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, page(props))));
}
