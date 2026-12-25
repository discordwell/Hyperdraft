// The hand on the water (afloat.tsx, skin/swell.ts): what can be paid for is told from what can't, and the energy is so
// many flames, on the desk and on a phone alike.

import type { ReactElement } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameClient, GameShape } from "../../../../packages/shell/src/game.ts";
import { cuesOf } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { ART_STEPS, PICTURE_LEAST, stepSaid, windowGap, windowWhole } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { layHand } from "../../../../packages/shell/src/ui/hand/lay.ts";
import { enc, fight, withEnergy } from "../../test/table.ts";
import { SINKS } from "../afloat.tsx";
import type { Local } from "../engine.tsx";
import client from "../index.tsx";
import { HandFull } from "../lantern.tsx";
import { DEPTHS, FLOATS } from "../skin/swell.ts";
import { HAND_WORDS, faceOf, handLay, layoutOf, presentedHand } from "../table.tsx";

const boxAt = (w: number, h: number) => {
  const r = boxFor({ w, h }, w < 1000 ? "phone" : "desk", true);
  if (!r.ok) throw new Error(`no box at ${w} by ${h}`);
  return r.box;
};
const drawn = (save: unknown, w: number, h: number, what: ReactElement = createElement(Page, { box: boxAt(w, h) })): string => {
  const store = new Store<GameShape>({ randomSeed: () => 1, strict: false, game: client as unknown as GameClient<GameShape>, clock: new ManualClock(), storage: null, replayer: createReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(save as never);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, what));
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

// Filmed 2026-12-24, and again on the 25th with a picture too low to be shown at all: a hand of ten that nothing could pay for, and the words of Moth Dance floated up over its name and its cost.
it.each([[1728, 934], [1440, 900]])("has room over its words, on a card in the dark, for how far they float up, at %i by %i", (w, h) => {
  const l = layoutOf(boxAt(w, h), []);
  for (let n = 1; n <= 10; n++) {
    const card = layHand(n, l.hand.w, handLay(l.window.h, n))[0]!, picture = windowWhole(card.w, card.h);
    ART_STEPS.forEach((_, step) => {
      const strip = Math.round(picture * ART_STEPS[step]!), room = strip < PICTURE_LEAST ? 0 : strip, deep = DEPTHS[stepSaid(step, room)]!;
      expect.soft(SINKS.desk * deep * FLOATS, `${n} cards, ${ART_STEPS[step]} of the picture`).toBeLessThanOrEqual(room + windowGap(room) + 1);
    });
  }
});

// Filmed 2026-12-24: Moth Dance out of a full hand gave no Fireflies, and nothing on the page said why.
it("says so at the hand's sign when a play makes more cards than the hand can hold", () => {
  const before = withEnergy(fight(["dance", ...Array.from({ length: 9 }, () => "fold")]), 3), { piles } = enc(before);
  piles.hand = Array.from({ length: 10 }, (_, i) => ({ uid: (i + 1) as never, paired: false }));
  [piles.window, piles.unseen] = [[], []];
  const shown = client.engine.observe(before), r = client.engine.step(before, "play:1" as never);
  if (!r.ok) throw new Error(r.reason);
  const obs = client.engine.observe(r.state);
  expect(obs.screen.view === "encounter" && obs.screen.hand.length, "one Firefly found room").toBe(10);
  const told = cuesOf(client.engine.shown(r.log, shown, obs)).reduce((local, cue) => client.slice.onCue!({ cue, beats: [], at: 0, dur: 0 } as never, local), client.slice.init());
  expect(told.crowded).toBe(1);
  const sign = (crowded: number): string => drawn(r.state, 1728, 934, createElement(HandFull, { hand: 10, crowded, x: 0, y: 0, pace: 1 }));
  expect(sign(told.crowded)).toContain('data-crowded="1"');
  expect(sign(0)).not.toContain("data-crowded");
});
