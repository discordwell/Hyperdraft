// Buck's cards at the first switch (gift.tsx), on the page's own store: what a player is shown, and what a press does.

import { afterEach, describe, expect, it } from "vitest";
import { newRun, observe, seed } from "../../../../packages/core/src/index.ts";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { story } from "../../bible/story.ts";
import { take, winFight } from "../../test/helpers/chart-walk.ts";
import { giftLay, giftOf } from "../gift.tsx";
import { client } from "../index.tsx";
import { PHONE_GRID, TAP, inside, least, meets } from "../phone/rect.tsx";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { Shape } from "../shape.tsx";
import { boxAt, esc, redrawOver, tagsWith } from "./page-at.tsx";

const SAYS = story.scenes.find((s) => s.key === "a1-switch")!.lines!.at(-1)!.text;

/** A run at the first switch, its scene playing. */
function atSwitch(n = 5): Store<Shape> {
  let s = newRun(game, { seed: seed(n), difficulty: "regular" });
  for (let i = 0; i < 40 && (s.screen.screen !== "board" || s.run.map!.scenes === undefined); i++) s = s.screen.screen === "encounter" ? winFight(s).state : take(s, (observe(game, s).legal.find((l) => /^(skip|leave)/.test(l.key)) ?? observe(game, s).legal[0]!).key).state;
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture({ inner: s, seam: [] });
  store.settleNow();
  return store;
}
const model = (store: Store<Shape>) => store.getSnapshot().model;
const deck = (store: Store<Shape>): string[] => model(store).obs!.inner.run.deck.map((c) => String(c.card));
/** The controls the page draws for a key. */
const controls = (markup: string, key: string): number => tagsWith(markup, { "data-action-key": key }).length;

afterEach(() => setInputKind("mouse", undefined));

describe("Buck's cards", () => {
  // Regression (a player's run on a phone, 2026-12-23): a tap on a word, to have it explained, took the card for good.
  it("say to a finger that a tap takes one and a hold explains", () => {
    const store = atSwitch();
    store.send({ kind: "local", msg: { t: "seam" } });
    const at = (kind: "mouse" | "touch"): string => (setInputKind(kind, undefined), redrawOver(store, { w: 844, h: 390 }, "phone"));
    expect(at("touch")).toContain("Tap to take, hold to read.");
    expect(at("mouse")).not.toContain("Tap to take");
  });

  // Regression (a player's look, 2026-12-23): on a phone he said who he was in a picture the size of a stamp, beside the
  // cards. The cab is the whole page, he stands in it as tall as they do, and says who he is and what they are at once.
  it("lie in one picture with him and all he says, on a desk and on a phone", () => {
    const said = story.scenes.find((s) => s.key === "a1-switch")!.lines!;
    for (const [size, form] of [[{ w: 1728, h: 934 }, "desk"], [{ w: 844, h: 390 }, "phone"]] as const) {
      const store = atSwitch();
      const markup = redrawOver(store, size, form);
      for (const l of said) expect(markup).toContain(esc(l.text));
      for (const c of giftOf(model(store))!.cards) expect(controls(markup, c.key)).toBe(1);
      expect(tagsWith(markup, { "data-stood": "ox" })).toHaveLength(1);
      expect(tagsWith(markup, { "data-control": "scene-continue" })).toHaveLength(0);
    }
    for (const size of PHONE_GRID) {
      const l = giftLay(boxAt(size), 3, said.map((x) => x.text));
      expect(l.folk.ox.h).toBeGreaterThan(l.cards[0]!.h * 0.8);
    }
  });

  // Regression (the look at the stops, 2026-12-23): the bar stood dim over his cab, and DECK opened nothing there.
  it("leave the deck, the rules and the settings open over the cab, each number on the page once", () => {
    for (const [size, form] of [[{ w: 1728, h: 934 }, "desk"], [{ w: 844, h: 390 }, "phone"]] as const) {
      const store = atSwitch();
      const markup = redrawOver(store, size, form);
      const cab = markup.slice(markup.indexOf('data-region="scene-over"'));
      for (const control of ["deck", "rules", "settings"]) expect(tagsWith(cab, { "data-control": control }), control).toHaveLength(1);
      expect(tagsWith(markup, { "data-value-of": "deck" })).toHaveLength(1);
    }
  });

  it("are three whole cards in the last picture of his scene, each its own control, and none before it", () => {
    for (const [size, form] of [[{ w: 1728, h: 934 }, "desk"], [{ w: 844, h: 390 }, "phone"]] as const) {
      const store = atSwitch();
      const gift = giftOf(model(store))!;
      expect(gift.cards).toHaveLength(3);
      for (let i = 0; i < 9; i++) {
        const markup = redrawOver(store, size, form);
        const last = markup.includes(esc(SAYS));
        for (const c of gift.cards) {
          expect(controls(markup, c.key)).toBe(last ? 1 : 0);
          if (last) expect(tagsWith(markup, { "data-card": game.content.cards[c.kind as keyof typeof game.content.cards]!.name })).toHaveLength(1);
        }
        expect(controls(markup, gift.leave!)).toBe(last ? 1 : 0);
        if (last) break;
        expect(i).toBeLessThan(8);
        store.send({ kind: "local", msg: { t: "seam" } });
      }
    }
  });

  it("put the one pressed in the deck and no other, or none when they are left, and the run goes on", () => {
    for (const n of [0, 1, 2, null]) {
      const store = atSwitch();
      const gift = giftOf(model(store))!;
      const before = deck(store);
      expect(store.press(n === null ? gift.leave! : gift.cards[n]!.key)).toBeNull();
      store.settleNow();
      expect(deck(store)).toEqual(n === null ? before : [...before, gift.cards[n]!.kind]);
      expect(client.views.over(model(store))).toBeNull();
      expect(giftOf(model(store))).toBeNull();
      expect(store.getSnapshot().legal.length).toBeGreaterThan(0);
    }
  });

  it("stand whole on the cab's floor at every size, with what he says and the way past them clear of them", () => {
    const said = story.scenes.find((s) => s.key === "a1-switch")!.lines!.map((l) => l.text);
    const desks = ([[1024, 768], [1280, 720], [1366, 768], [1440, 900], [1728, 934], [1920, 1080], [2560, 1080]] as const).map(([w, h]) => {
      const b = boxFor({ w, h }, "desk", true);
      if (!b.ok) throw new Error("no box");
      return b.box;
    });
    for (const box of [...desks, ...PHONE_GRID.map((size) => boxAt(size))]) {
      const l = giftLay(box, 3, said);
      const where = `${box.form ?? "desk"} ${box.size.w}x${box.size.h}`;
      const parts = [...l.cards, l.says, l.leave];
      for (const [i, p] of parts.entries()) {
        expect(inside(p, box.size), `${i} at ${where}`).toBe(true);
        expect(p.y, `${i} at ${where}`).toBeGreaterThanOrEqual(l.top);
        for (const q of parts.slice(i + 1)) expect(meets(p, q), `${i} at ${where}`).toBe(false);
      }
      expect(least(l.leave), where).toBeGreaterThanOrEqual(TAP);
      expect(l.cards[0]!.w, where).toBeGreaterThanOrEqual(box.form === "phone" ? 130 : 170);
      // Whoever speaks is seen: no card lies over his face.
      const face = { x: l.folk.ox.x + 0.07 * l.folk.ox.w, y: l.folk.ox.y, w: 0.3 * l.folk.ox.w, h: 0.45 * l.folk.ox.h };
      for (const c of l.cards) expect(meets(c, face), where).toBe(false);
    }
  });
});
