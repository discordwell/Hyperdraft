// Buck's cards at the first switch (gift.tsx), on the page's own store: what a player is shown, and what a press does.

import { afterEach, describe, expect, it } from "vitest";
import { newRun, observe, seed } from "../../../../packages/core/src/index.ts";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { story } from "../../bible/story.ts";
import { take, winFight } from "../../test/helpers/chart-walk.ts";
import { giftOf } from "../gift.tsx";
import { client } from "../index.tsx";
import { PHONE_FACE, phoneGiftLayout } from "../phone/pages.tsx";
import { PHONE_GRID, TAP, inside, least, meets } from "../phone/rect.tsx";
import type { Shape } from "../shape.tsx";
import { esc, redrawOver, tagsWith } from "./page-at.tsx";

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
    expect(at("mouse")).toContain("Take one of these cards.");
  });

  // Regressions: on a phone he said who he was in a picture the size of a stamp, beside the cards (a player's look,
  // 2026-12-23); and the bible held the stoker's line for a new driver while no page of the game said it (2026-12-22).
  it("come on a phone after the stoker's word to a new driver and after he has said who he is, in one picture as large as any other scene's", () => {
    const store = atSwitch();
    const said = story.scenes.find((s) => s.key === "a1-switch")!.lines!;
    expect(said.map((l) => l.by)).toEqual(["stoker", "ox", "ox"]);
    const markup = redrawOver(store, { w: 844, h: 390 }, "phone");
    for (const l of said.slice(0, -1)) expect(markup).toContain(esc(l.text));
    expect(markup).not.toContain(esc(SAYS));
    expect(tagsWith(markup, { "data-control": "scene-continue" })).toHaveLength(1);
    for (const c of giftOf(model(store))!.cards) expect(controls(markup, c.key)).toBe(0);
    // On a desk all of it stands in one picture.
    const desk = redrawOver(store, { w: 1728, h: 934 }, "desk");
    for (const l of said) expect(desk).toContain(esc(l.text));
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

  it("stand whole beside the picture on every phone, nothing over another", () => {
    for (const s of PHONE_GRID) {
      const l = phoneGiftLayout(s, [{ by: "Buck", text: SAYS }]);
      expect(l.face.w).toBeGreaterThanOrEqual(PHONE_FACE.w);
      for (const p of l.parts) {
        expect(inside(p.r, s), `${p.name} at ${s.w}x${s.h}`).toBe(true);
        if (p.kind === "control") expect(least(p.r)).toBeGreaterThanOrEqual(TAP);
        for (const q of l.parts) if (p !== q) expect(meets(p.r, q.r), `${p.name} over ${q.name} at ${s.w}x${s.h}`).toBe(false);
      }
    }
  });
});
