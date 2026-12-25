// The page of a state, drawn to words, for every page test: one box for a desk and one for a phone.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { script } from "./scripted.ts";

export type Form = "desk" | "phone";
export const FORMS = ["desk", "phone"] as const;
export const boxOf = (form: Form) => {
  const b = boxFor(form === "desk" ? { w: 1440, h: 900 } : { w: 844, h: 390 }, form, client.fillsWindow);
  if (!b.ok) throw new Error("no box");
  return b.box;
};

/** A store that stands at `state` (null: the title, with what the browser holds), with nothing still moving. */
export function storeAt(state: DelveState | null, storage: ConstructorParameters<typeof Store<Shape>>[0]["storage"] = null): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  if (state !== null) {
    store.loadFixture(state);
    store.settleNow();
  }
  return store;
}
export const pageOf = (store: Store<Shape>, form: Form = "desk"): string => {
  const box = boxOf(form);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
};
export const draw = (state: DelveState | null, form: Form = "desk"): string => pageOf(storeAt(state), form);

/** The words of a piece of a page as they are read, and a sentence as a page's markup has it. */
export const words = (page: string): string => page.replace(/<style[^>]*>.*?<\/style>/gs, "").replace(/<[^>]*>/g, " ").replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&").replace(/\s+/g, " ").replace(/ (?=[.,!?])/g, "").trim();
export const html = (s: string): string => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("'", "&#x27;");
/** What stands on the page for a value (`data-value-of`). */
export const valuesOf = (page: string, field: string): string[] => [...page.matchAll(/data-value-of="([^"]*)"[^>]*>([^<]*)</g)].flatMap((m) => (m[1] === html(field) ? [m[2]!] : []));

/** The frames of the scripted run that hold a state, and one of them by its name. */
export const frames = (): readonly { readonly id: string; readonly s: DelveState }[] => script(null).frames.flatMap((f) => (f.save === null ? [] : [{ id: f.id, s: f.save as DelveState }]));
export function frame(id: string): DelveState {
  const f = frames().find((x) => x.id === id);
  if (f === undefined) throw new Error(`the scripted run has no frame ${id}`);
  return f.s;
}
