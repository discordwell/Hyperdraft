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
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { isLight, isLit, lightsLit } from "../../mechanics/course/ops/counts.ts";
import { magnitudeAt } from "../../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { courseText } from "../../mechanics/course/words.ts";
import type { EncSim, Json } from "../../../../packages/core/src/index.ts";
import type { Built, CourseState } from "../../mechanics/types.ts";
import { courseOf, hitsBy, lay } from "../helpers/fake-port.ts";
import { workOnce } from "./kit.ts";

const at = (tier: number): number => magnitudeAt(COURSE_TUNING, tier);
const data = dataFn(game);
const words = (key: KindKey): string => courseText(KINDS[key].course, 1, COURSE_TUNING);
const count = (s: string): number => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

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

  it("fault 2: laid alone it lights every foe in its own Work, and beside the course it lights them at the next", () => {
    const first = workOnce([lay(1, "lightroom", 0)], { place: "hall", course: hall([]), foes: [{ hp: 999 }, { hp: 999 }] });
    expect(first.c.built.map((b) => [b.uid, b.at])).toEqual([[1, -1]]);
    expect(lightsLit(first.c, data)).toBe(1);
  });

  it("fault 1: it lifts every card laid at every Work after the one it is set in, not once", () => {
    // Work 1 sets it and two Lampstones: three lights lit. Works 2 and 3 lay a stone Pick each: rise(3 - 2) = a tier each time,
    // and one more on the first block, whose card is the next one to it (2026-12-24).
    const first = workOnce([lay(1, "lightroom", 0), lay(2, "lamp", 2), lay(5, "lamp", 3)], { place: "hall", course: hall([]), foes: [{ hp: 99999 }] });
    const second = workOnce([lay(3, "pick", 0)], { place: "hall", course: { ...first.c, built: first.c.built.map((b) => ({ ...b })) }, foes: [{ hp: 99999 }] });
    const third = workOnce([lay(4, "pick", 2)], { place: "hall", course: { ...second.c, built: second.c.built.map((b) => ({ ...b })) }, foes: [{ hp: 99999 }] });
    expect([hitsBy(second.f.calls, 3), hitsBy(third.f.calls, 4)]).toEqual([[at(3)], [at(2)]]);
  });

  // 2026-12-23, as asked for plain words: that it leaves its block is seen, and the rule names it.
  it("fault 1: its card says it is a light, and rule course.stands that it leaves its block, within the words a card holds", () => {
    const w = words("lightroom");
    expect(w).toContain("Also a light.");
    expect(game.rules.mechanics.defining.rules.find((r) => r.id === "course.stands")!.text).toContain("Light the Room");
    expect(w).not.toContain("still shining");
    expect(count(w)).toBeLessThanOrEqual(40);
  });
  // The hover on it beside the course, and the count on Wren's plate, are the client's: client/test/lights-lit.test.tsx.
});

describe("LN444: one count of light, the lights lit", () => {
  // Every card of the pack that makes a light, by what the one test of a light says.
  const lights = (Object.keys(KINDS) as KindKey[]).filter((k) => isLight(KINDS[k].course));

  it("every card that makes a light says it is one, and every card whose words say it is a light is one", () => {
    expect(lights.length).toBeGreaterThan(0);
    for (const k of lights) expect([k, words(k)]).toEqual([k, expect.stringMatching(/^Light every foe, all fight\.|\b[Aa]lso a light\.|^A light, and|Cairn and a light\.|two lights\./)]);
    for (const k of Object.keys(KINDS) as KindKey[]) if (/^Light every foe|[Aa]lso a light\./.test(words(k))) expect([k, isLight(KINDS[k].course)]).toEqual([k, true]);
  });

  it("every light counts where it stands, on the course or beside it; a Moonstone counts two, a Mirror Stone doubles", () => {
    expect(lightsLit(hall([standing(1, "lamp", -1), standing(2, "waymark", 0), standing(3, "lightroom", -1)]), data)).toBe(3);
    expect(lightsLit(hall([standing(1, "moonstone", 0)]), data)).toBe(2);
    expect(lightsLit(hall([standing(1, "lamp", -1), standing(2, "mirror", 0)]), data)).toBe(2);
    // A thing that is no light counts none.
    expect(lightsLit(hall([standing(1, "cairn", 0), standing(2, "temper", 1)]), data)).toBe(0);
  });

  it("a fight lit for the fight (Sun-Stone, the King's) has one light lit before any is set", () => {
    expect([lightsLit(hall([], true), data), lightsLit(hall([standing(1, "lamp", -1)], true), data)]).toEqual([1, 2]);
  });

  // A4 r3 fixer (2026-12-19; LN444, LN468): the count's `set` (what the harness's count probes take away, as a rule
  // would) threw down the lights by their cards, and a wall's Lamp Niche light is the wall's: set to none, the lights lit
  // stayed at the lamped walls' count. Taken away, a wall's light goes dark and the wall stands.
  it("taking the lights away darkens a wall's Lamp Niche light, and the wall still stands", () => {
    const set = (c: CourseState, n: number): CourseState => {
      courseCounts().find((d) => d.id === "lights")!.set!({ game, run: { relics: [] } } as unknown as EncSim, c as unknown as Json, n);
      return c;
    };
    const lamped = (uid: number, block: number): Built => ({ ...standing(uid, "wall", block), health: 10, lamp: true });
    const none = set(hall([lamped(1, 0), standing(2, "lamp", 1), lamped(3, 2)]), 0);
    expect([lightsLit(none, data), none.built.map((b) => b.card)]).toEqual([0, [kindId("wall"), kindId("wall")]]);
    const one = set(hall([lamped(1, 0), lamped(2, 2)]), 1);
    expect([lightsLit(one, data), one.built.length]).toEqual([1, 2]);
  });

  it("every foe is lit exactly when a light is lit, and the screen's count is the cards' count", () => {
    const states = [hall([]), hall([], true), hall([standing(1, "lamp", -1)]), hall([standing(1, "cairn", 0)]), hall([standing(1, "lightroom", -1), standing(2, "moonstone", 0)])];
    for (const c of states) {
      expect(isLit(c, data)).toBe(lightsLit(c, data) > 0);
      expect(readCount("lights", c)).toBe(lightsLit(c, data));
    }
  });
});
