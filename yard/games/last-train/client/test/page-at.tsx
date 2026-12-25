// Drawing a frame of the game's facts as the graphics loop places it (shell hooks.ts `place`), through the shell's Page,
// on a box of either form: the helpers the page tests share (not a test file itself).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect } from "vitest";
import { relicText } from "../../../../packages/core/src/index.ts";
import type { GameShape, Rect, Size } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { hasCorner } from "../../../../packages/shell/src/app/corner.ts";
import type { InputKind } from "../../../../packages/shell/src/app/input.ts";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { INTRO_TAG, introScreenOf } from "../../../../packages/shell/src/page.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { CornerLayer } from "../../../../packages/shell/src/ui/Corner.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { frames } from "../facts.tsx";
import client from "../index.tsx";
import type { LtState, Model, Shape } from "../shape.tsx";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import { PHONE_SIZES } from "../phone/rect.tsx";

/** The kit's four phones and the shell's smallest phone box. */
export const PHONES: readonly Size[] = [{ w: 712, h: 300 }, ...PHONE_SIZES];

export const scripted = frames.scripted(null);

/** A frame of the game's facts by id. */
export function frameOf(id: string): { readonly save: LtState | null; readonly tags: readonly string[] } {
  const f = scripted.find((x) => x.id === id);
  if (f === undefined) throw new Error(`no frame ${id}`);
  return { save: f.save as LtState | null, tags: f.tags };
}

/** The chassis's names for its own things: a fight, its stops and the shop (a lead, a case, an elite, the Fence, Study, a day off), a fitting and money. */
const WORKSHOP = /.{0,50}\b(leads?|cases?|elites?|fence|study|relics?|gold|day off)\b.{0,50}/i;
/** The workshop's word a page says, with what stands around it, or null. The game's fights and foes keep their own names: the Fence Riders are no shop. */
export function workshopWord(said: string): string | null {
  const own = [...Object.values(game.content.cases), ...Object.values(game.content.enemies)].map((x) => x.name).sort((a, b) => b.length - a.length);
  return own.reduce((text, name) => text.replaceAll(name, ""), said).match(WORKSHOP)?.[0] ?? null;
}

export const tagValue = (tags: readonly string[], name: string): string | undefined => tags.find((t) => t.startsWith(`${name}:`))?.slice(name.length + 1);

/** A box of `form` at `size` (the box's context, as App gives it). */
export function boxAt(size: Size, form: Form = "phone") {
  const b = boxFor(size, form, true);
  if (!b.ok) throw new Error(`no ${form} box at ${size.w} by ${size.h}`);
  expect(b.box.form ?? "desk").toBe(form);
  return b.box;
}

/** A store on a frame, placed as the graphics loop places it (shell hooks.ts `place`), and its page on a box of `form`. */
export function drawnAt(id: string, size: Size, form: Form, kind: InputKind = "mouse", then?: (store: Store<Shape>) => void): { readonly markup: string; readonly model: Model; readonly box: ReturnType<typeof boxAt>; readonly store: Store<Shape> } {
  setInputKind(kind, undefined);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  const f = frameOf(id);
  if (f.save === null) store.toTitle();
  else store.loadFixture(f.save);
  store.settleNow();
  const drawer = tagValue(f.tags, "drawer");
  if (drawer !== undefined) store.openDrawer(drawer);
  if (f.tags.includes(INTRO_TAG)) store.openIntro(introScreenOf(f.tags));
  client.frames.place(f.tags, (msg) => store.send(msg));
  then?.(store);
  return { ...redraw(store, size, form), store };
}

/**
 * A run begun and pressed `presses` times, each press the one `pick` names of the actions then legal, its page closed, and
 * another opened on what the browser kept: the run as the first page had it, whether the title offers it, and the run
 * CONTINUE goes back to.
 */
export function closedAndOpened(presses: number, pick: (legal: readonly string[]) => string): { readonly left: unknown; readonly offered: boolean; readonly back: unknown } {
  const storage = memoryStore();
  const page = (): Store<Shape> => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    return store;
  };
  const first = page();
  first.newRun("regular", { seed: 1 });
  first.closeIntro();
  for (let i = 0; i < presses; i++) {
    first.settleNow();
    const key = pick(first.getSnapshot().legal.map((l) => l.key));
    const refused = first.press(key);
    if (refused !== null) throw new Error(`${key}: ${refused}`);
  }
  const again = page();
  const offered = again.getSnapshot().shell.save.kind === "ok";
  return { left: first.getSnapshot().obs, offered, back: again.continueRun() ? again.getSnapshot().obs : null };
}

/** The page a store is at now, on a box of `form` at `size`. */
export function redraw(store: Store<Shape>, size: Size, form: Form = "phone"): { readonly markup: string; readonly model: Model; readonly box: ReturnType<typeof boxAt> } {
  const box = boxAt(size, form);
  const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
  return { markup, model: store.getSnapshot().model as unknown as Model, box };
}

/** The page a store is at now with the corner and what stands over it (`Views.over`: an act seam, a water stop's note), on a box of `form`. */
export function redrawOver(store: Store<Shape>, size: Size, form: Form = "phone"): string {
  const box = boxAt(size, form);
  const snap = store.getSnapshot();
  const model = snap.model as unknown as Model;
  const over = client.views.over?.(model) ?? null;
  const send = sendOf(store as unknown as Store<GameShape>);
  const layers = [createElement(Page, { key: "page", box }), over === null ? null : createElement(over.view, { key: "over", box, model, send }), hasCorner(client.views, snap) ? createElement(CornerLayer, { key: "corner", box, fight: model.obs?.inner.screen.view === "encounter", panel: over === null ? null : over.bar === true ? "bar" : "covers", inert: false }) : null];
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, ...layers)));
}

/** A frame drawn on a phone's box with what stands over its page. */
export const overOnPhone = (id: string, size: Size, kind: InputKind = "touch"): string => redrawOver(drawnAt(id, size, "phone", kind).store, size);

/** A frame drawn on a phone's box. */
export const onPhone = (id: string, size: Size, kind: InputKind = "mouse", then?: (store: Store<Shape>) => void) => drawnAt(id, size, "phone", kind, then);

/** The opening tags in markup that carry every attribute given (a value of null: the attribute at all). */
export const tagsWith = (markup: string, attrs: Readonly<Record<string, string | null>>): string[] =>
  [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => Object.entries(attrs).every(([k, v]) => (v === null ? new RegExp(` ${k}(=|[ >])`).test(t) : t.includes(`${k}="${v}"`))));

/** A tag's box as its style places it. */
export const boxOf = (tag: string): Rect => {
  const n = (k: string) => Number(new RegExp(`(?:^|[;"])${k}:(-?[\\d.]+)(?:px|(?=[;"]))`).exec(tag)?.[1]);
  return { x: n("left"), y: n("top"), w: n("width"), h: n("height") };
};

/** Markup or a sheet as it stands at the TEXT setting's Normal: each size the player may have larger (client/text.ts) as the px it is drawn at. */
export const atNormal = (html: string): string =>
  html.replace(/calc\((\d+(?:\.\d+)?)px \+ \d+(?:\.\d+)?px \* var\(--text-more, 0\)\)/g, "$1px").replace(/min\((\d+(?:\.\d+)?)px, (\d+(?:\.\d+)?)px\)/g, (_, a: string, b: string) => `${Math.min(Number(a), Number(b))}px`);

/** Text as React's markup escapes it. */
export const esc = (x: string): string => x.replace(/&/g, "&amp;").replace(/'/g, "&#x27;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const attr = (tag: string, name: string): string | undefined => new RegExp(` ${name}="([^"]*)"`).exec(tag)?.[1];

/** Every fitting there is, as its plate says it. */
export const FITTINGS = Object.values(game.content.relics).map((def) => ({ name: def.name, text: relicText({ game, combat: null }, def) }));
