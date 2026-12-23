// The defects the lookers found in T5 round 10 (the run's results/T5/r10/p0/looker-rules.md R4, looker-first-timer.md F2
// to F5, looker-screen.md S2), one example each, kept as their regression tests: each fails on the lane before the
// round's fix. R3's first hand is in course.test.ts (promise 20); LN111's silent second Fold is promise 28's, in
// work.test.ts, with its two planted breaks.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { observe, payloadsOf } from "../../../packages/core/src/index.ts";
import { renderObservation } from "../../../packages/protocol/src/index.ts";
import { game as pack } from "../content/index.ts";
import { course } from "../mechanics/course/index.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { cardText } from "../mechanics/course/words.ts";
import { deckOf, edit as editCourse, fightOf, fixture as courseFixture, inHand, raise, read as readCourse } from "./helpers/course-fixture.ts";
import { fight, fixture as noiseFixture, noiseOf } from "./helpers/noise-fixture.ts";
import { terms } from "../wiki/terms.ts";

const words = (k: KindKey, tier = 1, game: Game = pack): string => cardText(game, game.content.cards[kindId(k)]!, tier)!;

// ---- F2: one who waits is coming, so the last of them are not in -------------------------------------------------------

describe("F2: the stage lines do not say the fight ends while someone who waits is still coming", () => {
  /** A fight of the noise's fixture in which one waits until turn 2 starts, and no wave is to come. */
  const told = (): GameState => {
    const s = structuredClone(fight("first", 7, noiseFixture));
    const n = noiseOf(s, noiseFixture);
    n.told = [{ kind: n.sends, level: 1, due: 2 }];
    return s;
  };

  it("with one who waits and no wave to come, the screen says to beat those standing before one more comes in", () => {
    const s = told();
    expect(noiseOf(s, noiseFixture).told).toHaveLength(1);
    const v = observe(noiseFixture, s);
    expect(v.screen.view === "encounter" ? v.screen.fightThrough : null).toEqual({ standing: expect.any(Number), coming: 1 });
    const text = renderObservation(v);
    expect(text).toMatch(/standing to win the fight before one more comes in\./);
    expect(text).not.toContain("The last of them are in");
  });

  it("with nothing told, the last of them are in, as before", () => {
    const text = renderObservation(observe(noiseFixture, fight("first", 7, noiseFixture)));
    expect(text).toContain("The last of them are in");
  });
});

// ---- R4, F3, F4, F5: the roads' words ---------------------------------------------------------------------------------

describe("R4: each road's count has no top, and its words say how it climbs", () => {
  // 2026-12-23, as asked for shorter words: Drive Home and the Fold say their first two steps, and the forecast on the
  // course shows the rest; the Fold's rule goes on past its last number.
  // The Fold's card says what it gives with no other wall since the same day; its words' tip says that more walls give more.
  it("Drive Home's words say its first two steps, the Fold's say its first, and the Fold's rule goes on past its last number", () => {
    for (const tier of [0, 1, 3]) expect([tier, words("drive", tier)]).toEqual([tier, expect.stringMatching(/, twice with one Cairn, 4 times with two\.$/)]);
    expect(words("fold")).toContain("The card left of a wall adds 5 to it, the card right of it hits for 5.");
    expect(terms.terms.find((x) => x.id === "beside-walls")?.short).toContain("Both grow with your other walls.");
    expect(course.rules.find((r) => r.id === "course.fold-strike")!.text).toContain("10 times with four, and more after.");
    // A4 r2 (2026-12-18; LN456): Temper's steps are flat, so "per tool" has no top to go past; nor has "each Work" (2026-12-23).
    for (const tier of [0, 1, 3]) expect([tier, words("temper", tier)]).toEqual([tier, expect.stringMatching(/gain a level, then \d more per tool each turn\./)]);
  });
});

describe("F3: the Fold's words say it is not one of the walls it counts", () => {
  it("the Fold's count is of the other walls, not counting itself", () => {
    // A1 (ask T7-card-words-long): "not counting this one" said as "other". A3 r1 (the true-text judge's T4): the counted
    // word is "wall", every card that feeds it; 2026-12-23: said by the tip of the card's words, "your other walls".
    expect(terms.terms.find((x) => x.id === "beside-walls")?.short).toContain("your other walls");
  });
});

describe("F4: Temper's words say whose metal counts: the edges laid in the same Work", () => {
  // A3 r1 (bold B1; the true-text judge's T3): the edges counted are those to its right in the Work. A4 r2 (LN449,
  // LN456): no word "worked"; where the bar counts fewer than every edge, the card names the metal.
  it("the bar is read on the edges to its right, not on 'them'", () => {
    expect(words("temper")).toMatch(/Tools to its right gain .* per tool( of \S+ or better)? each turn/);
    expect(words("temper")).not.toMatch(/\bworked\b/);
    expect(words("temper")).not.toContain("if one of them is");
  });
});

// 2026-12-23, as asked for shorter words: every card that names a Cairn has it underlined, and the word's tip says it once.
describe("F5: the word Cairn says where a Cairn comes from, since the starter holds none", () => {
  it("a newcomer offered Drive Home before any Cairn reads in its Cairn's tip that the rewards offer them", () => {
    expect(pack.content.starterDeck.some((c) => c === kindId("cairn"))).toBe(false);
    expect(words("drive")).toMatch(/\bCairn\b/);
    expect(terms.terms.find((x) => x.id === "cairn")?.short).toContain("You find Cairns among the rewards.");
  });
});

// ---- S2: a refusal is one sentence ------------------------------------------------------------------------------------

describe("S2: a card aimed at a thing that stands, with blocks free, is refused in one sentence", () => {
  it("the refusal names the thing, its block and the free blocks, with no full stop inside it", () => {
    const s0 = fightOf("pack", ["wall", "mattock", "pick", "pick"], { seed: 1 });
    const s = editCourse(s0, (es, c) => raise(es, c, deckOf(s0, "wall")[0]!, 0));
    const [m] = inHand(s, "mattock");
    const why = payloadsOf(courseFixture).problem(readCourse(s), `${m}@0`);
    // Ask T7-refusal-fit: a Mattock two blocks wide is sent only where it fits.
    expect(why).toBe("Drystone Wall is on block 1, so lay Mattock on blocks 2 and 3 or blocks 3 and 4");
  });
});

// ---- ask T7-refusal-fit: a refused lay sends a card only where it fits -------------------------------------------------

describe("ask T7-refusal-fit: a refused lay names only the places the card fits, or says it fits nowhere now", () => {
  /** The first blocks (from 0) a refusal's "so lay X on ..." names: "block 1, 3 or 4", "blocks 2 and 3 or blocks 3 and 4". */
  const advised = (why: string): number[] | null => {
    const m = / so lay .+? on (.+)$/.exec(why);
    if (m === null) return null;
    return m[1]!.split(/, | or /).map((part) => Number(/\d+/.exec(part)![0]) - 1);
  };

  // Regression (T7 r9 looker-rules finding 7): in the Ice Cave, blocks 3 and 4 frozen and a wall on block 2, a Mattock
  // held over block 1 was told "so lay Mattock on the free block (1)", the very lay refused.
  it("blocks 3 and 4 frozen and a wall on block 2: a Mattock two wide over block 1 is told it fits nowhere, never sent to block 1", () => {
    const s0 = fightOf("pack", ["wall", "mattock", "pick", "pick"], { seed: 1 });
    const s = editCourse(s0, (es, c) => {
      raise(es, c, deckOf(s0, "wall")[0]!, 1);
      c.rime = { n: 2, until: es.enc.turn };
    });
    const problem = (row: string) => payloadsOf(courseFixture).problem(readCourse(s), row);
    const [m] = inHand(s, "mattock");
    const [p] = inHand(s, "pick");
    expect(problem(`${m}@0`)).toBe("Mattock is 2 blocks wide, and Drystone Wall is on block 2, so Mattock fits nowhere on the course now");
    // A Pick one block wide fits the one free block, and is sent there.
    expect(problem(`${p}@1`)).toBe("Drystone Wall is on block 2, so lay Pick on block 1");
    expect(problem(`${p}@0`)).toBeNull();
  });

  // Every advice a refusal gives is a lay the course takes, beside the rest of the row as laid.
  it("on courses with a thing standing, every place a refusal sends a card is taken there, with the rest of the row", () => {
    let advice = 0;
    for (const at of [0, 1, 2, 3])
      for (const others of [false, true]) {
        const s0 = fightOf("pack", ["wall", "mattock", "pick", "pick"], { seed: 1 });
        const s = editCourse(s0, (es, c) => raise(es, c, deckOf(s0, "wall")[0]!, at));
        const problem = (row: string) => payloadsOf(courseFixture).problem(readCourse(s), row);
        const [m] = inHand(s, "mattock");
        const [p] = inHand(s, "pick");
        // With `others`, a Pick already laid on the first block the wall leaves free.
        const firstFree = [0, 1, 2, 3].find((b) => b !== at)!;
        const before = others ? [`${p}@${firstFree}`] : [];
        for (let b = 0; b < 4; b++) {
          const row = [...before, `${m}@${b}`].sort((x, y) => Number(x.split("@")[1]) - Number(y.split("@")[1]));
          const why = problem(row.join(","));
          const places = why === null ? null : advised(why);
          if (places === null) continue;
          for (const to of places) {
            advice++;
            const taken = [...before, `${m}@${to}`].sort((x, y) => Number(x.split("@")[1]) - Number(y.split("@")[1]));
            expect([at, others, b, why, to, problem(taken.join(","))]).toEqual([at, others, b, why, to, null]);
          }
        }
      }
    expect(advice).toBeGreaterThan(0);
  });
});
