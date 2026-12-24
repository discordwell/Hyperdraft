// What a card of the hand is lifted for on a phone is in sight while it is up: what her line comes to, and each foe's health
// and bar with the landing on him (on-head.ts), whichever card it is and however many she holds.
// Regression (played by thumb at 844 by 390, 2026-12-24): the third card of five lay on the line's total, those after it on
// the first foe's health and half his bar.

import { createElement } from "react";
import type { ComponentType } from "react";
import { expect, it, vi } from "vitest";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape, ViewProps } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import client from "../index.tsx";
import { position } from "../lesson.ts";
import { ON_HEAD, STRIP_ON_HEAD, onItsHead } from "../on-head.ts";
import { PhoneFight } from "../phone/fight.tsx";
import { phoneLayoutFor } from "../phone/fight.tsx";
import type { Shape } from "../shape.tsx";
import { encounterOf } from "../table.tsx";

const HANDS = [1, 3, 5, 7, 9], FOES = [["trooper"], ["trooper", "trooper"], ["trooper", "attendant", "sergeant"]] as const;
const CARDS = ["ollie_flip", "ollie_180", "boneless", "feeble", "ollie", "brace", "ollie_flip", "ollie_180", "feeble"] as const;
const drawn = boxFor({ w: 844, h: 390 }, "phone");
if (!drawn.ok) throw new Error("844x390 draws no box");
const phone = drawn.box;

/** The fight with the `up`th card of her hand up. */
async function lifted(hand: number, foes: (typeof FOES)[number], up: number) {
  for (const listens of ["addEventListener", "removeEventListener"]) vi.stubGlobal(listens, () => undefined);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(position({ ...(foes.length > 2 ? { at: "a1-first-boots" } : {}), foes: foes.map((foe) => ({ foe, shows: 0 })), line: ["ollie_flip", "ollie_180"], hand: CARDS.slice(0, hand), energy: 3 }));
  store.settleNow();
  const card = encounterOf(store.getSnapshot().model.obs)!.hand[up]!.uid as number;
  store.send({ kind: "local", msg: { t: "aim", card } });
  const { model } = store.getSnapshot(), lies = phoneLayoutFor(model, phone)!;
  const on = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: phone }, createElement(PhoneFight as ComponentType<ViewProps<Shape>>, { box: phone, model, send: (msg) => store.send(msg) }))));
  return { on, line: lies.line };
}

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
const px = (v: unknown): number => Number.parseFloat(String(v));
const boxOf = (s: Readonly<Record<string, unknown>>): Box => ({ x: px(s["left"]), y: px(s["top"]), w: px(s["width"]), h: px(s["height"]) });
/** How far a style's `translate` takes it up. */
const upBy = (s: Readonly<Record<string, unknown>>): number => (s["translate"] === "none" ? 0 : -px(String(s["translate"]).split(" ")[1]));
const meet = (a: Box, b: Box): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
/** The least room a line's total takes: two figures; and a landing's strip, from its middle and its top. */
const TOTAL = { w: 30, h: 34 }, STRIP = { half: 30, h: 28 };

it.each(HANDS.flatMap((hand) => FOES.map((foes) => [hand, foes.length, foes] as const)))("whichever of %s cards is up before %s foes, the line's total, each foe's bar and the landing on him are clear of it", async (hand, _, foes) => {
  for (let up = 0; up < hand; up++) {
    const { on, line } = await lifted(hand, foes, up), card = boxOf(on.styles("data-peek")[0]!), all = on.styles(ON_HEAD);
    const plates = all.filter((s) => px(s["width"]) > 0), total = all.filter((s) => px(s["width"]) === 0);
    expect([plates.length, total.length], `card ${up + 1}`).toEqual([foes.length, 1]);
    for (const s of [...plates.map((s) => ({ s, at: boxOf(s) })), ...total.map((s) => ({ s, at: { ...TOTAL, x: line.x + line.w - TOTAL.w, y: line.y + line.h - TOTAL.h } }))])
      expect(meet({ ...s.at, y: s.at.y - upBy(s.s) }, card), `card ${up + 1}: ${JSON.stringify(s.at)} under ${JSON.stringify(card)}`).toBe(false);
    // His bar and his strip go up as one.
    const lands = on.styles("data-land"), strips = on.styles(STRIP_ON_HEAD);
    expect([lands.length, strips.length], `card ${up + 1}`).toEqual([foes.length, foes.length]);
    for (const [i, s] of strips.entries()) {
      const at = { x: px(lands[i]!["left"]) - STRIP.half, y: px(lands[i]!["top"]) - upBy(s), w: 2 * STRIP.half, h: STRIP.h };
      expect(meet(at, card), `card ${up + 1}: the strip ${JSON.stringify(at)} under ${JSON.stringify(card)}`).toBe(false);
      expect(upBy(plates[i]!), `card ${up + 1}`).toBe(upBy(s));
    }
  }
});

it("what the card does not reach stays where it is", () => {
  const card = { x: 100, y: 200, w: 80, h: 180 };
  expect(onItsHead(card, { x: 185, w: 60, foot: 240 })).toBe(0);
  expect(onItsHead(card, { x: 150, w: 60, foot: 190 })).toBe(0);
  expect(onItsHead(null, { x: 150, w: 60, foot: 240 })).toBe(0);
  expect(onItsHead(card, { x: 150, w: 60, foot: 240 })).toBeGreaterThanOrEqual(40);
});
