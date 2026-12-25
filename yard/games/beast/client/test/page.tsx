// The page of a state, drawn to words, for every page test: a store that stands still at it, one box for a desk and one for a phone.

import type { ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { hasCorner } from "../../../../packages/shell/src/app/corner.ts";
import { SETTINGS_DRAWER, Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import type { DesignBox, Size } from "../../../../packages/shell/src/layout/screens.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { CornerLayer } from "../../../../packages/shell/src/ui/Corner.tsx";
import { Drawer } from "../../../../packages/shell/src/ui/Drawer.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { counted } from "../engine.tsx";
import client from "../index.tsx";
import type { BeastState, Shape } from "../shape.tsx";
import { script } from "./scripted.ts";

export type Form = "desk" | "phone";
export const FORMS = ["desk", "phone"] as const;
export const SIZE: Readonly<Record<Form, Size>> = { desk: { w: 1440, h: 900 }, phone: { w: 844, h: 390 } };
export function boxAt(form: Form, size: Size = SIZE[form]): DesignBox {
  const b = boxFor(size, form, client.fillsWindow);
  if (!b.ok) throw new Error(`no box for a ${form} of ${size.w} by ${size.h}`);
  return b.box as DesignBox;
}

type Game = ConstructorParameters<typeof Store<Shape>>[0]["game"];
/** The game with no word of what each card would do, which costs the most of a page: for what does not read it. */
export const plainly = { ...client, engine: { ...client.engine, observe: counted } } as unknown as Game;
/** A store that stands at a state (null: the title), with nothing still moving. */
export function storeAt(s: unknown, game: Game = client): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  if (s === null) store.toTitle();
  else store.loadFixture(s as BeastState);
  store.settleNow();
  return store;
}
export type Msg = Parameters<Store<Shape>["send"]>[0];
export const local = (store: Store<Shape>, msg: unknown): unknown => store.send({ kind: "local", msg } as Msg);

/** Any piece of a page, drawn with a store and a box round it. */
export const inPage = (store: Store<Shape>, box: DesignBox, ...of: readonly ReactNode[]): string =>
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, ...of)));
export const pageOf = (store: Store<Shape>, form: Form = "desk", box = boxAt(form)): string => inPage(store, box, createElement(Page, { box }));
/** The page with the corner's signs, and the drawer or the panel that lies over it. */
export function wholeOf(store: Store<Shape>, form: Form, box = boxAt(form)): string {
  const { shell, model } = store.getSnapshot(), send = sendOf(store as unknown as Store<GameShape>), name = shell.drawer;
  const over = shell.screen === "game" && model !== null ? client.views.over(model) : null, D = name === null || name === SETTINGS_DRAWER ? undefined : client.views.drawers[name];
  return inPage(store, box,
    createElement(Page, { key: "page", box }),
    over === null ? null : createElement(over.view, { key: "over", box, model: model!, send } as never),
    hasCorner(client.views as never, store.getSnapshot() as never) ? createElement(CornerLayer, { key: "corner", box, fight: model?.obs?.screen.view === "encounter", pages: client.views } as never) : null,
    D === undefined ? null : createElement(Drawer, { key: "drawer", title: name!, kind: name!, children: createElement(D, { box, model: model!, send } as never) } as never));
}

export type Frame = ReturnType<typeof script>["frames"][number];
export function frame(id: string): Frame & { readonly save: BeastState } {
  const f = script().frames.find((x) => x.id === id);
  if (f === undefined || f.save === null) throw new Error(`the scripted run has no frame ${id}`);
  return f as Frame & { readonly save: BeastState };
}
/** A store at a frame of the scripted run as the pictures are taken of it: what its tags say lies open. */
export function storeOn(f: Frame, game: Game = client): Store<Shape> {
  const store = storeAt(f.save, game), tag = (k: string): string | undefined => f.tags.find((t) => t.startsWith(`${k}:`))?.slice(k.length + 1), drawer = tag("drawer");
  if (tag("page") === "newRun") store.openNewRun();
  if (drawer !== undefined) store.openDrawer(drawer);
  client.frames.place(f.tags, (i) => store.send(i));
  store.settleNow();
  return store;
}

/** A page's words as they are read, and one attribute's value. */
export const plain = (s: string): string => s.replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&").replaceAll("\u2060", "");
export const words = (page: string): string => plain(page.replace(/<style[^>]*>.*?<\/style>/gs, "").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").replace(/ (?=[.,!?])/g, "").trim();
/** An element of a page's markup, with what it stands in and what stands in it. */
export type El = { readonly tag: string; readonly attrs: Readonly<Record<string, string>>; readonly parent: El | null; readonly kids: El[] };
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr", "path", "circle", "rect", "ellipse", "line", "polyline", "polygon", "use", "stop"]);
/** An element and all it stands in, itself first. */
export const around = (e: El | null): readonly El[] => (e === null ? [] : [e, ...around(e.parent)]);
/** The elements of a page in order, and its texts, each with what it stands in. */
export function readOf(markup: string): { readonly els: readonly El[]; readonly texts: readonly { readonly text: string; readonly el: El }[] } {
  const els: El[] = [], texts: { readonly text: string; readonly el: El }[] = [];
  let at: El = { tag: "#root", attrs: {}, parent: null, kids: [] };
  for (const [, ends, name, inside, self, text] of markup.matchAll(/<(\/?)([a-zA-Z][\w:-]*)((?:[^>"]|"[^"]*")*?)(\/?)>|([^<]+)/g)) {
    const tag = name?.toLowerCase() ?? "";
    if (text !== undefined) texts.push({ text: plain(text).replace(/\s+/g, " ").trim(), el: at });
    else if (ends === "/") at = VOID.has(tag) ? at : (at.parent ?? at);
    else {
      const el: El = { tag, attrs: Object.fromEntries([...inside!.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)].map((a) => [a[1]!, plain(a[2] ?? "")])), parent: at, kids: [] };
      at.kids.push(el);
      els.push(el);
      if (!VOID.has(tag) && self !== "/") at = el;
    }
  }
  return { els, texts };
}
/** The tags that carry an attribute: its value, and whether it is drawn as what a card in the air would make. */
export const tagged = (markup: string, attr: string): readonly { readonly v: string; readonly then: boolean; readonly tag: string }[] =>
  [...markup.matchAll(/<[a-z][^>]*>/g)].flatMap(([tag]) => {
    const v = new RegExp(` ${attr}="([^"]*)"`).exec(tag)?.[1];
    return v === undefined ? [] : [{ v: plain(v), then: tag.includes("data-preview="), tag }];
  });
