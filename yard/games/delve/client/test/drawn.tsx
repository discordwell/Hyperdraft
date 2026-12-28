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
import { facts } from "../facts.tsx";
import client from "../index.tsx";
import type { DelveObs, DelveState, Shape } from "../shape.tsx";
import { script } from "./scripted.ts";

export type Form = "desk" | "phone";
export const FORMS = ["desk", "phone"] as const;
export const boxOf = (form: Form, size = form === "desk" ? { w: 1440, h: 900 } : { w: 844, h: 390 }) => {
  const b = boxFor(size, form, client.fillsWindow);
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
/** What no page may have for a number, in its words or in what a sign of it is said to be. */
const NO_NUMBER = /(?:>|(?:aria-label|title|data-tip-line)=")[^<"]*\b(?:NaN|undefined|Infinity)\b/;
export const pageOf = (store: Store<Shape>, form: Form = "desk", box = boxOf(form)): string => {
  const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
  // Regression (a player, 2026-12-28): Rubble in the hand had the sign "+NaN".
  const not = NO_NUMBER.exec(page);
  if (not !== null) throw new Error(`the page says ${not[0]}`);
  return page;
};
export const draw = (state: DelveState | null, form: Form = "desk"): string => pageOf(storeAt(state), form);

/** The words of a piece of a page as they are read, and a sentence as a page's markup has it. */
export const words = (page: string): string => page.replace(/<style[^>]*>.*?<\/style>/gs, "").replace(/<[^>]*>/g, " ").replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&").replace(/\s+/g, " ").replace(/ (?=[.,!?])/g, "").trim();
export const html = (s: string): string => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("'", "&#x27;");
/** An element of a page's markup, with what it stands in and what stands in it. */
export type El = { readonly tag: string; readonly attrs: Readonly<Record<string, string>>; readonly parent: El | null; readonly kids: El[] };
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr", "path", "circle", "rect", "ellipse", "line", "polyline", "polygon", "use", "stop"]);
/** An element and all it stands in, itself first. */
export const around = (e: El | null): readonly El[] => (e === null ? [] : [e, ...around(e.parent)]);
/** The elements of a page in order, and its texts, each with what it stands in. */
export function readOf(markup: string): { readonly els: readonly El[]; readonly texts: readonly { readonly text: string; readonly el: El }[] } {
  const els: El[] = [], texts: { readonly text: string; readonly el: El }[] = [];
  let at: El = { tag: "#root", attrs: {}, parent: null, kids: [] };
  for (const [, ends, name, inside, self, text] of markup.matchAll(/<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>|([^<]+)/g)) {
    const tag = name?.toLowerCase() ?? "";
    if (text !== undefined) texts.push({ text: text.replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&"), el: at });
    else if (ends === "/") at = VOID.has(tag) ? at : (at.parent ?? at);
    else {
      const el: El = { tag, attrs: Object.fromEntries([...inside!.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)].map((a) => [a[1]!, a[2] ?? ""])), parent: at, kids: [] };
      at.kids.push(el);
      els.push(el);
      if (!VOID.has(tag) && self !== "/") at = el;
    }
  }
  return { els, texts };
}
/** What stands on the page for a value (`data-value-of`). */
export const valuesOf = (page: string, field: string): string[] => [...page.matchAll(/data-value-of="([^"]*)"[^>]*>([^<]*)</g)].flatMap((m) => (m[1] === html(field) ? [m[2]!] : []));

/** Each number on the page that is not the fight's or the run's own (facts.tsx `truth`). How often a thing fires is counted there by its block and drawn by its card. */
export function wrongOn(page: string, o: DelveObs): string[] {
  const is = facts.truth(o);
  return [...page.matchAll(/data-value-of="([^"]*)"[^>]*>([^<]*)</g)].flatMap(([, field, text]) => {
    const n = field!.startsWith("fire-times:") ? undefined : is[field!.replaceAll("&quot;", '"').replaceAll("&amp;", "&")], says = /\d+/.exec(text!)?.[0];
    return n === undefined || says === undefined || Number(says) === n ? [] : [`${field} says ${says}, is ${n}`];
  });
}

/** The frames of the scripted run that hold a state, and one of them by its name. */
export const frames = (): readonly { readonly id: string; readonly s: DelveState }[] => script(null).frames.flatMap((f) => (f.save === null ? [] : [{ id: f.id, s: f.save as DelveState }]));
export function frame(id: string): DelveState {
  const f = frames().find((x) => x.id === id);
  if (f === undefined) throw new Error(`the scripted run has no frame ${id}`);
  return f.s;
}
