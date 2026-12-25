// A4 r2 (author-act-one, 2026-12-18): the owner's light, LN442, LN444 and LN459. One count of light, the lights lit
// (mechanics/course/ops/counts.ts `lightsLit`), which every card that makes or reads a light uses and the fight page
// shows; and Light the Room, the rare light card, a light that stays lit beside the course for the rest of the fight.
// Each fault LN442 names has a test here that failed before its mend:
// - fault 2 ("it should, itself, count as a light source"): the A3 r1 fixer had made it no light, so beside the course it
//   lit no foe and counted nothing of its own;
// - fault 1 ("because it moves to the side it only activates once per battle"): the Work did lift from beside the course
//   at every Work, but nothing the player read said so. Its card said it leaves its block "still shining", and the hover
//   on it beside the course said it grew and hit every foe for 0 times its number, a card it no longer was.

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { courseCounts } from "../../mechanics/course/counts.ts";
import { cardData, dataFn } from "../../mechanics/course/data.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { isLight, isLit, lightsLit } from "../../mechanics/course/ops/counts.ts";
import { magnitudeAt } from "../../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import type { EncSim, Json } from "../../../../packages/core/src/index.ts";
import type { Built, CourseState } from "../../mechanics/types.ts";
import { courseOf } from "../helpers/fake-port.ts";

const at = (tier: number): number => magnitudeAt(COURSE_TUNING, tier);
const data = dataFn(game);

/** A thing of kind `key` standing: on block `block`, or beside the course with -1. */
const standing = (uid: number, key: KindKey, block: number): Built => ({ uid, card: kindId(key), tier: 1, at: block, width: block < 0 ? 0 : 1, health: 0, flat: false, n: 0 });

/** The Old Country's course (no seam to dig) with `built` standing, lit for the fight when `litAlways`. */
const hall = (built: Built[], litAlways = false): CourseState => courseOf("hall", { seam: { metal: 3, ore: 0, start: 0 }, built, litAlways });

/** The course's CountDef by id, read as the screen reads it. */
const readCount = (id: string, c: CourseState): number => {
  const def = courseCounts().find((d) => d.id === id)!;
  const n = def.read({ game, run: { relics: [] } } as unknown as EncSim, c as unknown as Json);
  if (typeof n !== "number") throw new Error(`count ${id} read per side, not one number`);
  return n;
};

describe("LN442: Light the Room is a light that stays lit beside the course for the rest of the fight", () => {
  it("fault 2: it is a light, on its block and beside the course, and counts in the lights lit", () => {
    expect(isLight(cardData(game, kindId("lightroom"))!)).toBe(true);
    const beside = hall([standing(1, "lightroom", -1)]);
    expect([lightsLit(beside, data), isLit(beside, data), readCount("lights", beside)]).toEqual([1, true, 1]);
  });

  // The hover on it beside the course, and the count on Wren's plate, are the client's: client/test/lights-lit.test.tsx.
});

describe("LN444: one count of light, the lights lit", () => {

  it("every foe is lit exactly when a light is lit, and the screen's count is the cards' count", () => {
    const states = [hall([]), hall([], true), hall([standing(1, "lamp", -1)]), hall([standing(1, "cairn", 0)]), hall([standing(1, "lightroom", -1), standing(2, "moonstone", 0)])];
    for (const c of states) {
      expect(isLit(c, data)).toBe(lightsLit(c, data) > 0);
      expect(readCount("lights", c)).toBe(lightsLit(c, data));
    }
  });
});
