// The defects the lookers found in T5 round 9 (the run's results/T5/r9/p0/looker-rules.md R1, R2 and R7,
// looker-screen.md V7, looker-first-timer.md F3 and F5 to F8), one example each, kept as their regression tests: each
// fails on the lane before the round's fix. R2's and F3's first hands are in course.test.ts (promise 20), R2's leaf in
// value.test.ts's road terms and here, F7's and V7's refusals in row.test.ts, probes-r2.test.ts, probes-r4.test.ts and
// probes-r8.test.ts.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CardUid, Game, GameState, Mechanic } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { course } from "../mechanics/course/index.ts";
import { courseOf, rowView } from "../mechanics/course/data.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { grown, grownInto, payloadOf, rowOf } from "../mechanics/course/row.ts";
import type { Leaf } from "../mechanics/course/value.ts";
import { LEAF, courseValue } from "../mechanics/course/value.ts";
import type { CourseView } from "../mechanics/course/words.ts";
import { cardText, courseLines, oreText } from "../mechanics/course/words.ts";
import type { CourseState } from "../mechanics/types.ts";
import { POPULATIONS, seatsFor } from "../players/forks.ts";
import { STRONG, STRONG_ORE } from "../players/runs.ts";
import { courseEvents, courseIn, deckOf, edit, fightOf, fixture, inHand, raise, read, withCourse, work } from "./helpers/course-fixture.ts";

// ---- R1: the strong player lays a card that lifts the cards to its right before them (LN89, LN90) ----------------------

/**
 * A state the strong player met in a whole Hard run on the lane before T5 r9 (test/fixtures), as its search's sample 0,
 * and the row it laid there: a card that lifts the cards to its right laid after one it lifts. 2026-12-22: read on
 * Regular, whose foes hit as those did (content/hard.ts grew Hard's since).
 */
function saved(name: string): { readonly row: readonly string[]; readonly state: GameState } {
  const { row, state } = JSON.parse(readFileSync(new URL(`./fixtures/${name}.json`, import.meta.url), "utf8")) as { row: string[]; state: GameState };
  return { row, state: { ...state, run: { ...state.run, difficulty: "regular" } } };
}

/** The strong player's row on a state (the forks' seat: t2 at beam 60, ore at 3), as kinds at their blocks from 0. */
function strongRow(game: Game, st: GameState): string[] {
  const s = seatsFor(game, POPULATIONS["light-room"]!).get("without-light-the-room")!.seat;
  s.bot.reset();
  const key = s.bot.decide(observe(s.botGame, st), publicModel(s.botGame, st)).key.replace(/^endTurn:/, "");
  return key.split(",").filter((p) => p !== "").map((p) => `${st.run.deck[Number(p.split("@")[0]) as CardUid]!.card.replace(/^delve_/, "")}@${p.split("@")[1]}`);
}

/** Where the first card of a kind lies in a row, by its block. */
const blockOf = (row: readonly string[], k: string): number => Number(row.find((x) => x.startsWith(`${k}@`))!.split("@")[1]);

/**
 * The course with its turn search as built before T5 r9: a row grows by insertion alone (LN100), no card moved, from
 * one-card rows alone (A3 r2 fixer: the pair seeds of two staying things, row.ts `standPairs`, came later and would
 * seed "Fold, wall" whole).
 */
const insertOnly: Mechanic = {
  ...course,
  endTurn: {
    ...course.endTurn!,
    search: {
      ...course.endTurn!.search,
      seeds: (es) => ["", ...grown(rowView(es, courseOf(es)), []).map(payloadOf)],
      grow: (es, payload) => {
        const row = rowOf(payload);
        return row === null || row.length === 0 ? [] : grownInto(rowView(es, courseOf(es)), row).map(payloadOf);
      },
    },
  },
};

/** The strong player's row with the course's value at a planted leaf, ore at its price (runs.ts `oreAt`). */
function strongRowAt(leaf: Leaf, st: GameState): string[] {
  const g = withCourse({ ...course, value: (es, s) => courseValue(es, s as unknown as CourseState, STRONG_ORE, leaf) }, pack, pack.rules.mechanics.risk);
  const bot = makeBot(g, STRONG);
  bot.reset();
  const key = bot.decide(observe(g, st), publicModel(g, st)).key.replace(/^endTurn:/, "");
  return key.split(",").filter((p) => p !== "").map((p) => `${st.run.deck[Number(p.split("@")[0]) as CardUid]!.card.replace(/^delve_/, "")}@${p.split("@")[1]}`);
}

describe("R1: the strong player lays a card that lifts the cards to its right before them (LN89, LN90)", () => {
  // The mason, Hard, dev seed 1000003, its first Work that laid a Fold right of a wall: "wall, Fold, wall, Lampstone,
  // Pick". Laid first, the Fold stands as the walls after it are laid, and each gives the wall it is laid next to
  // health to strike for (rule course.fold-strike).
  it("R1: where it laid a wall, then Raise the Fold, it lays the Fold before the walls", () => {
    const { row, state } = saved("r9-fold-first");
    expect(row.slice(0, 2)).toEqual(["wall@0", "fold@1"]);
    const now = strongRow(pack, state);
    expect(blockOf(now, "fold")).toBeLessThan(blockOf(now, "wall"));
  });

  it("break: the search that grows by insertion alone, caught by the wall laid before the Fold again", () => {
    const now = strongRow(withCourse(insertOnly, pack, pack.rules.mechanics.risk), saved("r9-fold-first").state);
    expect(blockOf(now, "wall")).toBeLessThan(blockOf(now, "fold"));
  });

  // The cairn road with Read the Grain given after fight 2, Hard, dev seed 1000003, the Great Tor: "Cairn, wall, Grain,
  // Pick". Laid before the wall, Read the Grain builds it a tier up, with more health.
  it("R1: where it laid a wall, then Read the Grain, it lays Read the Grain before the wall", () => {
    const { row, state } = saved("r9-grain-first");
    expect(row).toEqual(["cairn@0", "wall@1", "grain@2", "pick@3"]);
    const now = strongRow(pack, state);
    expect(blockOf(now, "grain")).toBeLessThan(blockOf(now, "wall"));
  });

  // Since 2026-12-22 Read the Grain gives the first card to its right nothing, so that row alone no longer tells the
  // leaf's term from none: the term is read on the wall it builds.
  it("the leaf: a wall built with more health than its own tier's is worth more; with no worth for that health, the two are alike", () => {
    const worth = (health: number, leaf: Leaf): number => {
      const s = edit(fightOf("pack", ["wall", "pick", "pick", "brace"]), (es, c) => raise(es, c, deckOf(fightOf("pack", ["wall", "pick", "pick", "brace"]), "wall")[0]!, 0, { health }));
      return courseValue(read(s), courseIn(s), STRONG_ORE, leaf);
    };
    expect(worth(40, LEAF)).toBeGreaterThan(worth(30, LEAF));
    expect(worth(40, { ...LEAF, wallHold: 0 })).toBe(worth(30, { ...LEAF, wallHold: 0 }));
  });
});

// ---- R2: a road's scaler is paid once at the leaf ("Two Folds do not add up") ----------------------------------------

describe("R2: two Raise the Folds standing are worth no more at the leaf than one (rule course.fold-strike)", () => {
  /** The leaf on the pack's meadow: a drystone wall standing, and one or two Folds beside it on the course. */
  function folds(n: 1 | 2): number {
    const deck = ["fold", "fold", "wall", "wall", "pick", "pick", "brace", "brace"] as const;
    const s = edit(fightOf("pack", deck), (es, c) => {
      const s0 = es;
      const fs = deckOf(fightOf("pack", deck), "fold");
      raise(s0, c, deckOf(fightOf("pack", deck), "wall")[0]!, 0, { health: 10 });
      for (let i = 0; i < n; i++) raise(s0, c, fs[i]!, i + 1, { health: 10 });
    });
    return courseValue(read(s), courseIn(s));
  }

  // A3 r1 cap 5 (foldCopies "add"): every Fold counts, so a second Fold standing is worth what it adds, and more than a
  // wall in its place; under "largest" (the rule before the pool) it adds at most what a wall would.
  it("R2 under cap 5: a second Fold standing, which the Work counts, adds more than a wall standing there", () => {
    // A third wall in the second Fold's place: what a wall of its health is worth standing there.
    const deck = ["fold", "wall", "wall", "wall", "pick", "pick", "brace", "brace"] as const;
    const s = edit(fightOf("pack", deck), (es, c) => {
      raise(es, c, deckOf(fightOf("pack", deck), "wall")[0]!, 0, { health: 10 });
      raise(es, c, deckOf(fightOf("pack", deck), "fold")[0]!, 1, { health: 10 });
      raise(es, c, deckOf(fightOf("pack", deck), "wall")[1]!, 2, { health: 10 });
    });
    const wallThere = courseValue(read(s), courseIn(s)) - folds(1);
    expect(folds(2) - folds(1)).toBeGreaterThan(wallThere);
  });
});

// ---- R7: a spike rings each time it fires ----------------------------------------------------------------------------

describe("R7: a spike's words say the noise it makes as often as it rings", () => {
  // Raise the Fold standing on block 2, a Swing Through laid on block 1: the Fold fires twice and rings twice. Its words
  // said "It makes 1 noise at every Work" (rule noise.heard: "at every Work it fires").
  it("R7: with a Swing Through before it the Fold rings twice in one Work, and its words say each time it fires", () => {
    const s0 = fightOf("pack", ["fold", "swing", "wall", "brace", "brace", "brace"]);
    const s = edit(s0, (es, c) => raise(es, c, deckOf(s0, "fold")[0]!, 1, { health: 10 }));
    const rang = courseEvents(work(s, `${inHand(s, "swing")[0]}@0`).events).filter((e) => e.startsWith("rang")).length;
    expect(rang).toBe(2);
    // A3 r1 (LN159): "Noise 1." is the keyword's form, whose tooltip says each time it fires (client/test/words.test.tsx).
    expect(cardText(pack, pack.content.cards[kindId("fold")]!, 1)).toMatch(/ Noise 1\.$/);
    expect(course.rules.find((r) => r.id === "noise.heard")).toBeUndefined();
    const heard = pack.rules.mechanics.risk!.rules.find((r) => r.id === "noise.heard")!.text;
    expect(heard).toMatch(/each time it activates/);
  });
});

// ---- F5, F6, F8: words a first-timer read wrong ----------------------------------------------------------------------

describe("looker-first-timer F5, F6 and F8: words a first-timer read wrong", () => {
  const words = (k: Parameters<typeof kindId>[0]) => cardText(pack, pack.content.cards[kindId(k)]!, 1)!;

  // F6: a Pick laid to finish a wolf behind the Great Tor hit the Tor's Guard; "Hit 5." never said whom.
  // 2026-12-23, as asked for plain words: a hit on the front foe is "Hit 5", as somebody who knows the genre reads it, and
  // the card in the hand lights whom it hits; a card that hits any other foe names it.
  it("F6: every card that hits another foe than the front one names it", () => {
    expect(words("pick")).toMatch(/^Hit \d+ or dig \d+\./);
    expect(words("mattock")).toMatch(/^Hit \d+ or dig \d+\./);
    expect(words("drive")).toMatch(/^Hit \d+, twice with one Cairn/);
    expect(words("sledge")).toMatch(/Hit every foe for \d+\./);
    expect(words("chisel")).toMatch(/Hit the last foe for \d+\./);
  });

  // F5 (b): "It makes 1 noise when you lay it, and at each Work it lifts a card" read as a second thing it does.
  it("F5: Temper's words say when it rings, not a second thing it does, in fewer words than the 113 they were", () => {
    const t = words("temper");
    expect(t).not.toMatch(/at each Work it lifts a card/);
    expect(t).toMatch(/ Noise 1 laid or lifting\.$/);
    expect(t.split(/\s+/).length).toBeLessThan(113);
  });

  const view = (over: Partial<CourseView>): CourseView => ({
    place: "fell",
    len: 4,
    blocks: [0, 1, 2, 3].map((at) => ({ at, stands: null, free: true, rime: false, face: at === 3 })),
    beside: [],
    seam: { metal: 2, ore: 2, start: 4 },
    lost: 0,
    wallsLost: 0,
    dug: 2,
    loose: 0,
    reach: [],
    blocked: [],
    fixed: [],
    diggers: 0,
    lit: false,
    lights: 0,
    kept: {},
    honed: {},
    lifts: {},
    raised: {},
    foes: [{ uid: 1, name: "Bear", front: true, lit: true, night: false, snaps: 0 }],
    example: null,
    ...over,
  });

  // F8 (c): the meadow's dark paragraph was printed in every one-foe fight, where the front foe stands in Wren's lamp.
  it("F8: on the meadow with one foe the dark says nothing; with a foe behind the front it is said", () => {
    const one = courseLines(view({}) as never).join("\n");
    expect(one).not.toMatch(/The foes behind the front are in the dark/);
    const two = courseLines(view({ foes: [{ uid: 1, name: "Wolf", front: true, lit: true, night: true, snaps: 6 }, { uid: 2, name: "Wolf", front: false, lit: false, night: true, snaps: 6 }] }) as never).join("\n");
    expect(two).toMatch(/The foes behind the front are in the dark/);
  });

  // F8 (b): the run line's ore read 2 while the seam said "4 dug this fight": dug ore is the pack's when the fight is won.
  it("F8: the seam line says dug ore is yours when the fight is won", () => {
    expect(courseLines(view({}) as never).join("\n")).toMatch(/2 dug this fight, yours when the fight is won/);
  });

  // F8 (a): a raised Mattock left the forge's list with no word: ore raises a card only as high as its own metal.
  it("F8: the ore line says how high the forge raises a card with it", () => {
    expect(oreText({ 2: 3 }, () => 3)).toMatch(/as high as the ore's own metal/);
  });
});
