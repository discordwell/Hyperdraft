// A6 r1 builder (2026-12-21; LN421, LN679): the Cairns standing count's `set` builds Cairns as well as throwing them
// down. content.core-share probes each card on a fight with the count set where it stood at none; the set only threw
// Cairns down, so no probe ever held a Cairn and every card that pays Cairns read unread (sim share.ts `unstood`).

import { describe, expect, it } from "vitest";
import type { EncSim, GameState } from "../../../../packages/core/src/index.ts";
import { createLog, encSim } from "../../../../packages/core/src/index.ts";
import { countRefs, encounterState, readCount, withCount } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { fightId } from "../../content/fights.ts";
import { STARTER, kindId } from "../../mechanics/course/kinds.ts";
import type { CourseState } from "../../mechanics/types.ts";

const cairns = countRefs(game).find((c) => c.key === "course.cairns")!;
const encOf = (s: GameState): EncSim => encSim({ game, state: s, log: createLog(false) });
const courseIn = (s: GameState): CourseState => encOf(s).enc.mech!["course"] as unknown as CourseState;

/** The pack's fight 1 with the starter, at Regular. */
const fight = (): GameState =>
  encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck: STARTER.map((k) => ({ card: kindId(k), upgraded: true })), relics: [], flags: [], hp: 70 }, 3);

describe("LN421, LN679: the Cairns standing count can be set up as well as down", () => {
  it("set above none builds Cairns on free blocks, each a card made for the fight in the exhausted pile", () => {
    const start = fight();
    expect(readCount(game, start, cairns)).toBe(0);
    const two = withCount(game, start, cairns, 2);
    expect(readCount(game, two, cairns)).toBe(2);
    const built = courseIn(two).built.filter((b) => b.card === "delve_cairn");
    expect(built.map((b) => b.at)).toEqual([0, 1]);
    for (const b of built) {
      expect(two.run.deck[b.uid as never]?.lifetime).toBe("encounter");
      expect(encOf(two).enc.piles.exhausted).toContain(b.uid);
    }
    // The state it was read from is untouched.
    expect(readCount(game, start, cairns)).toBe(0);
  });

  it("set back to none throws them down, and set past the course's blocks builds as many as fit", () => {
    const start = fight();
    const none = withCount(game, withCount(game, start, cairns, 2), cairns, 0);
    expect(readCount(game, none, cairns)).toBe(0);
    const many = withCount(game, start, cairns, 99);
    expect(readCount(game, many, cairns)).toBe(courseIn(many).len);
  });
});
