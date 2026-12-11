// The defects the lookers found in T5 round 10 (the run's results/T5/r10/p0/looker-rules.md R4, looker-first-timer.md F2
// to F5, looker-screen.md S2), one example each, kept as their regression tests: each fails on the lane before the
// round's fix. R3's first hand is in course.test.ts (promise 20); LN111's silent second Fold is promise 28's, in
// work.test.ts, with its two planted breaks.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { observe, payloadsOf } from "../../../packages/core/src/index.ts";
import { renderObservation } from "../../../packages/protocol/src/index.ts";
import { game as pack } from "../content/index.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { cardText } from "../mechanics/course/words.ts";
import { deckOf, edit as editCourse, fightOf, fixture as courseFixture, inHand, raise, read as readCourse } from "./helpers/course-fixture.ts";
import { fight, fixture as noiseFixture, noiseOf, work } from "./helpers/noise-fixture.ts";

const words = (k: KindKey, tier = 1, game: Game = pack): string => cardText(game, game.content.cards[kindId(k)]!, tier)!;

// ---- F2: a told arrival is coming, so the last of them are not in -------------------------------------------------------

describe("F2: the stage lines do not say the fight ends while something told is still coming", () => {
  /** A fight of the noise's fixture after a dig of three on turn 1: one arrival told at turn 2's start, no wave to come. */
  const told = (): GameState => work(fight("first", 7, noiseFixture), "dug:3", noiseFixture).state;

  it("with an arrival told and no wave to come, the screen says to beat those standing before the one told comes in", () => {
    const s = told();
    expect(noiseOf(s, noiseFixture).told).toHaveLength(1);
    const v = observe(noiseFixture, s);
    expect(v.screen.view === "encounter" ? v.screen.fightThrough : null).toEqual({ standing: expect.any(Number), coming: 1 });
    const text = renderObservation(v);
    expect(text).toMatch(/standing to win the fight before the one told comes in\./);
    expect(text).not.toContain("The last of them are in");
  });

  it("with nothing told, the last of them are in, as before", () => {
    const text = renderObservation(observe(noiseFixture, fight("first", 7, noiseFixture)));
    expect(text).toContain("The last of them are in");
  });
});

// ---- R4, F3, F4, F5: the roads' words ---------------------------------------------------------------------------------

describe("R4: each road's count has no top, and its words say what comes past their last number", () => {
  it("Drive Home's, Raise the Fold's and Temper's words each go on past their last number", () => {
    for (const k of ["drive", "fold", "temper"] as const) for (const tier of [0, 1, 3]) expect([k, tier, words(k, tier)]).toEqual([k, tier, expect.stringContaining("and more with each one after")]);
    expect(words("fold")).toContain("5 more with two, 15 with three, 30 with four, and more with each one after.");
    expect(words("temper")).toContain("6 if two are, 12 if three are, and more with each one after,");
  });
});

describe("F3: the Fold's words say it is not one of the drystone walls it counts", () => {
  it("the Fold's count is of drystone walls, not counting itself", () => {
    expect(words("fold")).toContain("gains more with more drystone walls on the course, not counting this one: 5 more with two");
  });
});

describe("F4: Temper's words say whose metal counts: the edges laid in the same Work", () => {
  it("the bar is read on the cards you lay that Work, not on 'them'", () => {
    expect(words("temper")).toContain("fires 2 tiers up if one laid that Work is bluesilver or better");
    expect(words("temper")).not.toContain("if one of them is");
  });
});

describe("F5: Drive Home's words say where a Cairn comes from, since the starter holds none", () => {
  it("a newcomer offered Drive Home before any Cairn is told the Cairn is a card the rewards offer", () => {
    expect(pack.content.starterDeck.some((c) => c === kindId("cairn"))).toBe(false);
    expect(words("drive")).toMatch(/Each Cairn standing on the course makes it hit harder: .*\. You find Cairns among the rewards\.$/);
  });
});

// ---- S2: a refusal is one sentence ------------------------------------------------------------------------------------

describe("S2: a card aimed at a thing that stands, with blocks free, is refused in one sentence", () => {
  it("the refusal names the thing, its block and the free blocks, with no full stop inside it", () => {
    const s0 = fightOf("pack", ["wall", "mattock", "pick", "pick"], { seed: 1 });
    const s = editCourse(s0, (es, c) => raise(es, c, deckOf(s0, "wall")[0]!, 0));
    const [m] = inHand(s, "mattock");
    const why = payloadsOf(courseFixture).problem(readCourse(s), `${m}@0`);
    expect(why).toBe("Drystone Wall is on block 1, so lay Mattock on free blocks (2, 3 and 4)");
  });
});
