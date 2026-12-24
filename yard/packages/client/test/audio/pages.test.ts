// The pages and the hand as they are heard (pages.ts, hand.ts, told.ts).

import { describe, expect, it } from "vitest";
import type { Page } from "../../src/audio/pages.ts";
import { pageSounds } from "../../src/audio/pages.ts";
import { handSounds } from "../../src/audio/hand.ts";
import { toldSounds } from "../../src/audio/told.ts";

const OFFICE: Page = { screen: "board", hub: "office", lead: null, drawer: null, phase: null, picture: null, act: null, shop: false, ask: null, resting: false, picked: null, noes: 0, read: 0, session: 1, back: 0 };
const from = (was: Partial<Page>, now: Partial<Page>) => pageSounds({ ...OFFICE, ...was }, { ...OFFICE, ...now }).map((h) => h.sound);

describe("a page", () => {
  it("that stays as it is makes no sound", () => {
    expect(from({}, {})).toEqual([]);
  });

  it("is heard as what it is: a map unfolded and folded, a notebook, a drawer, a painting, an act's card", () => {
    expect(from({}, { hub: "map" })).toEqual(["map.open"]);
    expect(from({ hub: "map" }, {})).toEqual(["map.shut"]);
    expect(from({}, { drawer: "notebook" })).toEqual(["book.open"]);
    expect(from({ drawer: "notebook" }, {})).toEqual(["book.shut"]);
    expect(from({}, { drawer: "settings" })).toEqual(["ui.drawer"]);
    expect(from({ picture: "1-closing:0" }, { picture: "1-closing:1" })).toEqual(["paint.lay"]);
    expect(from({ picture: "1-closing:2" }, { act: 2 })).toEqual(["act.card"]);
  });

  // Regression (2026-12-23, a watcher): the shop was the office until something was bought in it.
  it("the shop's bell rings as its page opens, and not again as the first thing is bought", () => {
    expect(from({}, { shop: true, ask: "fence" })).toEqual(["shop.bell"]);
    expect(from({ shop: true, ask: "fence" }, { shop: true, screen: "fence" })).not.toContain("shop.bell");
  });

  it("refuses in a sound", () => {
    expect(from({ noes: 1 }, { noes: 2 })).toEqual(["ui.no"]);
    // A page he goes back to by UNDO.
    expect(from({ screen: "board" }, { screen: "reward", back: 1 })).toEqual([]);
  });
});

describe("the clip", () => {
  const hand = (spend: readonly number[], revision = 1, status: string | null = null) => ({ staging: { spend, optionalFirst: false }, revision, status, selected: null }) as unknown as Parameters<typeof handSounds>[0];
  const heard = (a: ReturnType<typeof hand>, b: ReturnType<typeof hand>) => handSounds(a, b, false).map((h) => h.sound);

  // Regression (2026-12-03, VERIFY-client defect 14): staging and unstaging made no sound.
  it("is heard as a card goes in, comes out, and is sent back", () => {
    expect(heard(hand([]), hand([4]))).toEqual(["card.clip"]);
    expect(heard(hand([4]), hand([]))).toEqual(["card.unclip"]);
    expect(heard(hand([4, 5]), hand([4], 2, "Rye went back to your hand: a spend slot closed."))).toEqual(["ui.lock"]);
    expect(heard(hand([4, 5]), hand([], 2))).toEqual([]);
  });
});

describe("what a picture tells", () => {
  const long = () => Number.POSITIVE_INFINITY;

  it("a symbol goes home in its own voice, on the step's next note, when it lands", () => {
    const [own, note] = toldSounds("home", { sym: "lens", ring: 2, inMs: 480 }, long);
    expect(own).toMatchObject({ sound: "sym.lens", inMs: 480 });
    expect(note).toMatchObject({ sound: "case.note", note: 2, inMs: 480 });
  });

  it("a row climbs", () => {
    const cents = [0, 1, 2].map((nth) => toldSounds("coin", { nth }, long)[0]!.detune!);
    expect(cents[1]!).toBeGreaterThan(cents[0]!);
    expect(cents[2]!).toBeGreaterThan(cents[1]!);
  });

  it("is not heard a second time where the page has just heard it itself", () => {
    expect(toldSounds("press", {}, () => 5)).toEqual([]);
    expect(toldSounds("press", {}, long)).toHaveLength(1);
    expect(toldSounds("coin", {}, () => 5)).toHaveLength(1);
  });
});
