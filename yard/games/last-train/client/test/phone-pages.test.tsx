// Last Train's pages drawn on a phone's box (the YARD kit, last-train-phone, 2026-12-19): each frame the game's facts
// make (facts.tsx `frames`), rendered through the shell's Page at the kit's phone sizes and the shell's smallest (712 by
// 300), stands its parts where the phone's layouts put them (phone/fight.tsx, phone/pages.tsx): every tap target a
// finger's size, inside the box; the words that name a mouse's gesture name a finger's for touch and stay the desk's
// for a mouse. The desk's own pages are the other tests'. Run from yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/phone-pages.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import type { GameShape, Rect, Size } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { InputKind } from "../../../../packages/shell/src/app/input.ts";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { INTRO_TAG, introScreenOf } from "../../../../packages/shell/src/page.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { frames } from "../facts.tsx";
import client from "../index.tsx";
import type { LtState, Model, Shape } from "../shape.tsx";
import { CONTROL, ZONE } from "../shape.tsx";
import { layoutOfModel, presentedHand } from "../table.tsx";
import { aspectOf } from "../art.tsx";
import { isPhoneLayout } from "../phone/fight.tsx";
import { FREE_FLATCAR_LINE } from "../phone/words.tsx";
import { PHONE_SIZES, TAP } from "../phone/rect.tsx";

/** The kit's four phones and the shell's smallest phone box. */
export const PHONES: readonly Size[] = [{ w: 712, h: 300 }, ...PHONE_SIZES];

afterEach(() => setInputKind("mouse", undefined));

const scripted = frames.scripted(null);

/** A frame of the game's facts by id. */
export function frameOf(id: string): { readonly save: LtState | null; readonly tags: readonly string[] } {
  const f = scripted.find((x) => x.id === id);
  if (f === undefined) throw new Error(`no frame ${id}`);
  return { save: f.save as LtState | null, tags: f.tags };
}

const tagValue = (tags: readonly string[], name: string): string | undefined => tags.find((t) => t.startsWith(`${name}:`))?.slice(name.length + 1);

/** A phone's box of `size` (the box's context, as App gives it). */
export function phoneBox(size: Size) {
  const b = boxFor(size, "phone");
  if (!b.ok) throw new Error(`no phone box at ${size.w} by ${size.h}`);
  expect(b.box.form).toBe("phone");
  return b.box;
}

/** A store on a frame, placed as the graphics loop places it (shell hooks.ts `place`), and its page on a phone's box. */
export function onPhone(id: string, size: Size, kind: InputKind = "mouse", then?: (store: Store<Shape>) => void): { readonly markup: string; readonly model: Model; readonly box: ReturnType<typeof phoneBox>; readonly store: Store<Shape> } {
  setInputKind(kind, undefined);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  const f = frameOf(id);
  if (f.save === null) store.toTitle();
  else store.loadFixture(f.save);
  store.settleNow();
  if (tagValue(f.tags, "page") === "newRun") store.openNewRun();
  const drawer = tagValue(f.tags, "drawer");
  if (drawer !== undefined) store.openDrawer(drawer);
  if (f.tags.includes(INTRO_TAG)) store.openIntro(introScreenOf(f.tags));
  client.frames.place(f.tags, (msg) => store.send(msg));
  then?.(store);
  const box = phoneBox(size);
  const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
  return { markup, model: store.getSnapshot().model as unknown as Model, box, store };
}

/** The opening tags in markup that carry every attribute given (a value of null: the attribute at all). */
export const tagsWith = (markup: string, attrs: Readonly<Record<string, string | null>>): string[] =>
  [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => Object.entries(attrs).every(([k, v]) => (v === null ? new RegExp(` ${k}(=|[ >])`).test(t) : t.includes(`${k}="${v}"`))));

/** A tag's box as its style places it. */
export const boxOf = (tag: string): Rect => {
  const n = (k: string) => Number(new RegExp(`(?:^|[;"])${k}:(-?[\\d.]+)(?:px|(?=[;"]))`).exec(tag)?.[1]);
  return { x: n("left"), y: n("top"), w: n("width"), h: n("height") };
};

/** Text as React's markup escapes it. */
export const esc = (x: string): string => x.replace(/&/g, "&amp;").replace(/'/g, "&#x27;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const attr = (tag: string, name: string): string | undefined => new RegExp(` ${name}="([^"]*)"`).exec(tag)?.[1];

const FIGHTS = scripted.filter((f) => f.id.startsWith("fight") && f.save !== null).map((f) => f.id);

describe("the fight on a phone", () => {
  it("draws the phone's layout at every phone size", () => {
    for (const size of PHONES) {
      const { model, box } = onPhone("fight", size);
      const l = layoutOfModel(model, box, aspectOf);
      expect(l !== null && isPhoneLayout(l)).toBe(true);
    }
  });

  it("names every hand card on a tab a finger's size, inside the hand's row, and draws END TURN in the right corner", () => {
    for (const id of FIGHTS)
      for (const size of PHONES) {
        const { markup, model, box } = onPhone(id, size);
        const l = layoutOfModel(model, box, aspectOf)!;
        if (!isPhoneLayout(l)) throw new Error("not a phone layout");
        const hand = presentedHand(model)!.hand;
        const tabs = tagsWith(markup, { "data-tab": null, "data-card-zone": ZONE.hand });
        expect(tabs.length, `${id} ${size.w}x${size.h}`).toBe(hand.length);
        for (const t of tabs) {
          const r = boxOf(t);
          expect(Math.min(r.w, r.h), `${id} ${size.w}x${size.h} ${t}`).toBeGreaterThanOrEqual(TAP);
        }
        for (const h of hand) expect(markup).toContain(`aria-label="${esc(h.name)}"`);
        const end = tagsWith(markup, { "data-control": CONTROL.endTurn });
        const done = tagsWith(markup, { "data-control": CONTROL.done });
        expect(end.length + done.length, id).toBe(1);
        const r = boxOf((end[0] ?? done[0])!);
        expect(r.x + r.w).toBeGreaterThan(size.w - 20);
        expect(r.y + r.h).toBeGreaterThan(size.h - 20);
        // The desk's band, its fanned cards and their peek are not drawn on a phone.
        expect(tagsWith(markup, { "data-fan": "hand" })).toEqual([]);
        expect(tagsWith(markup, { "data-region": "band" }).length).toBe(1);
      }
  });

  it("opens a picked card's sheet with its words, and rings each foe it can be played at", () => {
    const id = FIGHTS.find((x) => frameOf(x).tags.some((t) => t.startsWith("aim:")));
    expect(id).toBeDefined();
    const uid = tagValue(frameOf(id!).tags, "aim")!;
    for (const size of PHONES) {
      const { markup, model } = onPhone(id!, size);
      const card = presentedHand(model)!.hand.find((h) => String(h.uid) === uid)!;
      const sheet = tagsWith(markup, { "data-sheet-of": uid });
      expect(sheet.length, `${size.w}x${size.h}`).toBe(1);
      expect(markup).toContain(esc(card.text));
      expect(tagsWith(markup, { "data-control": "sheet-close" }).length).toBe(1);
      expect(tagsWith(markup, { "data-control": "aim-at" }).length).toBeGreaterThan(1);
    }
  });

  it("says a finger's gesture to touch and the desk's to a mouse", () => {
    const mouse = onPhone("fight", PHONES[1]!, "mouse").markup;
    const touch = onPhone("fight", PHONES[1]!, "touch").markup;
    const lines = (m: string) => tagsWith(m, { "data-tab": null }).map((t) => attr(t, "data-tip-line") ?? "");
    expect(lines(mouse).some((x) => x.startsWith("Drag it"))).toBe(true);
    expect(lines(touch).some((x) => x.startsWith("Tap it"))).toBe(true);
    expect(lines(touch).some((x) => x.includes("Drag it"))).toBe(false);
    const free = (m: string) => tagsWith(m, { "data-free-flatcar": null }).map((t) => attr(t, "data-tip-line") ?? "");
    expect(free(mouse).every((x) => x.startsWith(FREE_FLATCAR_LINE.mouse))).toBe(true);
    expect(free(touch).every((x) => x.startsWith(FREE_FLATCAR_LINE.touch))).toBe(true);
    expect(free(touch).length).toBeGreaterThan(0);
  });
});
