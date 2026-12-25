// The game's page as a browser has it, for a test: its store on a clock moved by hand, drawn to markup in a window of a
// given size, pressed, and a card of the hand held over a place.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { hasCorner } from "../../../../packages/shell/src/app/corner.ts";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, DesignBox, GameShape, Speed } from "../../../../packages/shell/src/game.ts";
import { boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import type { KeyValueStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock } from "../../../../packages/shell/src/stage/clock.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { handNow } from "../../../../packages/shell/src/ui/hand/now.ts";
import type { Shape } from "../engine.tsx";
import client from "../index.tsx";

const window = (w: number, h: number, touch: boolean): DesignBox => {
  const r = boxOf({ w, h }, client.forms ?? [], { top: 0, right: 0, bottom: 0, left: 0 }, touch, client.bleeds);
  if (!r.ok) throw new Error(`no page at ${w} by ${h}`);
  return r.box;
};
export const WINDOWS = { desk: window(1728, 934, false), "small desk": window(1280, 720, false), phone: window(844, 390, true), "small phone": window(667, 375, true) } as const;
export type On = keyof typeof WINDOWS;
/** The two forms the game's pages have. */
export const FORMS = ["desk", "phone"] as const;

/** The page of a run that stands at `state`, or of a browser that has no run. */
export function onPage(state: GameState | null, { storage = null, speed = "instant" }: { readonly storage?: KeyValueStore | null; readonly speed?: Speed } = {}) {
  const clock = new ManualClock(), store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage, replayer: createReplayer });
  store.setSettings({ speed });
  if (state !== null) store.loadFixture(state as Shape["state"]);
  store.settleNow();
  return {
    store,
    clock,
    /** The page, and what the shell lays over it: a drawer and the corner's signs. */
    html(on: On = "desk"): string {
      const box = WINDOWS[on], snap = store.getSnapshot(), at = { box, model: snap.model, send: sendOf(store) }, { drawer } = snap.shell;
      const Corner = client.views.corner!, Drawer = drawer === null ? null : client.views.drawers[drawer]!;
      return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box }), Drawer && createElement(Drawer, at), hasCorner(client.views, snap) && createElement(Corner, at)));
    },
    /** The page while a card is dragged over a place: a foe (`e1`), the open sea (`stage`), or null for none. */
    held(uid: number, over: string | null, on: On = "desk"): string {
      const key = over === null ? null : (store.getSnapshot().model.legal.find(({ action: a }) => a.t === "play" && a.card === uid && (a.target === null || `e${a.target}` === over))?.key ?? null);
      if (WINDOWS[on].form === "phone") drags.set({ uid, from: "hand", x: 400, y: 320, grab: { x: 0, y: 0 }, w: 93, h: 114, over });
      else handNow.set({ uid, by: "drag", over, key, marked: [] });
      try {
        return this.html(on);
      } finally {
        drags.set(null);
        handNow.set(null);
      }
    },
    /** A press on a card of the hand: it is up. */
    pick(uid: number): void {
      store.send({ kind: "local", msg: { t: "aim", card: uid } });
    },
    /** What a control of this action does, to its end. */
    press(what: string | RegExp): void {
      const legal = store.getSnapshot().model.legal.map((l) => l.key as string), key = legal.find((k) => (typeof what === "string" ? k === what : what.test(k)));
      if (key === undefined) throw new Error(`no ${what} among ${legal.join(" ")}`);
      const refused = store.press(key as ActionKey);
      if (refused !== null) throw new Error(`${key}: ${refused}`);
      store.settleNow();
    },
  };
}

/** The style sheets the game lays into the page's head. */
export function sheets(): readonly string[] {
  const laid: { textContent: string | null }[] = [], doc = { createElement: () => ({ id: "", textContent: null }), head: { appendChild: (el: (typeof laid)[number]) => laid.push(el) } } as unknown as Document;
  for (const part of Object.values(import.meta.glob<Readonly<Record<string, unknown>>>("../skin/*.ts", { eager: true }))) for (const [name, install] of Object.entries(part)) if (/^install\w+Css$/.test(name)) (install as (doc: Document) => void)(doc);
  return laid.map((el) => el.textContent ?? "");
}
/** Every opening tag of a page that carries this attribute, or this attribute with this value. */
export const tagsWith = (html: string, attribute: string): readonly string[] => [...html.matchAll(/<[a-z]+ [^>]*>/g)].map(([tag]) => tag).filter((tag) => tag.includes(` ${attribute}${attribute.includes("=") ? "" : "="}`));
/** The value of an attribute, or of a style, of a tag. */
export const valueOf = (tag: string, name: string): string => new RegExp(` ${name}="([^"]*)"`).exec(tag)?.[1] ?? "";
/** Where a tag says it stands, in its own ground's pixels. */
export const placeOf = (tag: string) => {
  const [x, y, w, h] = ["left", "top", "width", "height"].map((side) => Number(new RegExp(`[";]${side}:(-?[\\d.]+)`).exec(tag)?.[1] ?? NaN)) as [number, number, number, number];
  return { x, y, right: x + w, bottom: y + h, w, h };
};
