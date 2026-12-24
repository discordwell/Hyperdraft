// The hand on the water (afloat.tsx, skin/swell.ts): what can be paid for is told from what can't, and the energy is so
// many flames, on the desk and on a phone alike.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameClient, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { layHand } from "../../../../packages/shell/src/ui/hand/lay.ts";
import { fight, withEnergy } from "../../test/table.ts";
import client from "../index.tsx";
import { HAND_WORDS, faceOf, handLay, layoutOf, presentedHand } from "../table.tsx";

const boxAt = (w: number, h: number) => {
  const r = boxFor({ w, h }, w < 1000 ? "phone" : "desk", true);
  if (!r.ok) throw new Error(`no box at ${w} by ${h}`);
  return r.box;
};
const drawn = (save: unknown, w: number, h: number): string => {
  const store = new Store<GameShape>({ randomSeed: () => 1, strict: false, game: client as unknown as GameClient<GameShape>, clock: new ManualClock(), storage: null, replayer: createReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(save as never);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Page, { box: boxAt(w, h) })));
};
/** First Light 1, Daybreak 2, Cocoon 1, Dead Calm 3. */
const HAND = ["beam", "sunrise", "fold", "still"];
const at = (energy: number) => withEnergy(fight([...HAND, "fold", "beam", "fold", "beam"]), energy);
const count = (html: string, what: RegExp): number => [...html.matchAll(what)].length;
/** The uids of the cards that lie low, in the hand's order. */
const low = (html: string): number[] => [...html.matchAll(/<div[^>]*data-(?:hand-card|uid)="(\d+)"[^>]*>/g)].filter((m) => m[0].includes('data-cant="true"')).map((m) => Number(m[1]));

describe.each([[1728, 934], [844, 390]])("the hand on the water at %i by %i", (w, h) => {
  const page = (energy: number) => drawn(at(energy), w, h);

  it("lies low where the energy doesn't pay, card by card as it goes", () => {
    expect(low(page(3))).toEqual([]);
    expect(low(page(2))).toEqual([4]);
    expect(low(page(1))).toEqual([2, 4]);
    expect(low(page(0))).toEqual([1, 2, 3, 4, 5]);
  });

  it("has a flame for each energy, up to eight, beside its number", () => {
    for (const n of [0, 1, 2, 3, 12]) {
      const html = page(n);
      expect(count(html, /class="light" data-lit=""/g), `${n}`).toBe(Math.min(8, n));
      expect(html).toMatch(new RegExp(`data-value-of="energy">${n}<`));
    }
  });

  it("shows the wick about to catch on exactly 1, with the board it is said on", () => {
    for (const n of [0, 1, 2]) {
      const html = page(n);
      expect(html.includes("data-catches"), `${n}`).toBe(n === 1);
      expect([...html.matchAll(/<button[^>]*>/g)].find((m) => m[0].includes('data-control="end-turn"'))![0].includes("data-lit"), `${n}`).toBe(n === 1);
    }
  });

  it("keeps still where nothing moves", () => {
    expect(page(3)).toContain("data-still-water");
  });
});

// Regression ("Every turn with seven or more cards: the hand shrinks to strips and I see only names", a stranger,
// 2026-12-23): narrow, a face has no words. Whole, the ten longest of the game have them at 16 px at 1728 by 934.
it.each([[1728, 934, 10], [1440, 900, 10], [1280, 720, 8]])("draws every card of a hand with its words, at %i by %i up to %i of them", (w, h, most) => {
  const box = boxAt(w, h), l = layoutOf(box, []), whole = (n: number) => layHand(n, l.hand.w, handLay(l.window.h, n)).every((s) => !s.narrow);
  for (let n = 1; n <= most; n++) expect.soft(whole(n), `${n} cards`).toBe(true);
});
it("has the hand's words at 16 px at 1728 by 934", () => {
  const box = boxAt(1728, 934);
  expect(HAND_WORDS.least * box.scale).toBeGreaterThanOrEqual(16);
});

// Regression (stills of a full hand, 2026-12-23): on a narrow card of the desk what strikes "every foe" had no mark: the
// rule looked for "all enemies", which no card says any more. Both hands read one list now (phone/marks.ts).
it("marks what a narrow card does to every foe", () => {
  const s = at(3), obs = client.engine.observe(s), { hand } = presentedHand({ obs, shown: obs, view: client.engine.present(s) })!;
  const marks = (uid: number) => faceOf(hand.find((c) => c.uid === uid)!).marks;
  expect(marks(2)).toEqual([[{ glyph: "hit", text: "12" }]]);
  expect(marks(4)).toEqual([[{ glyph: "guard", text: "9" }]]);
});

// Regression (a fight filmed with a finger, 2026-12-23): Daybreak spent the last energy and asks what to burn, and for the
// moment in between every card of the hand went under and came up again.
it("leaves the hand as it stood between a play and the choice it asks for", () => {
  const before = at(2), shown = client.engine.observe(before), r = client.engine.step(before, "play:2" as never);
  if (!r.ok) throw new Error(r.reason);
  const obs = client.engine.observe(r.state), view = client.engine.present(r.state);
  const lies = (page: typeof obs) => presentedHand({ obs, shown: page, view })!.hand.map((c) => [c.uid, c.playable]);
  expect(lies(shown)).toEqual([[1, true], [3, true], [4, false], [5, true]]);
  expect(low(drawn(r.state, 1728, 934)), "every card can be chosen").toEqual([]);
});
