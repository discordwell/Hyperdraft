// Part P-roads's tests (A3 r1): the Work's own rules the pool changes on the ops the course fired before it (B1, B2, caps
// 1, 3, 4, 5, S16's walls as they are built and mend, S38), on a fake fight (test/pool/kit.ts). The contract seat wrote
// the first six failing (2026-12-12); P-roads makes each pass in work.ts, standing.ts, tuning.ts and value.ts, with the
// leaf and the words of each, and holds the rest of each rule below: both arms of every switch, the rings, the snaps a
// separate hit draws, an overflow that carries on, a wall that guards as it stands again, and the words. The face lines
// of these rules are held by client/test/words.test.tsx.

import { describe, expect, it } from "vitest";
// A3 r2: the Work here runs on the unit fixture's tuning (Temper counts the edges raised past stone, its step 1).
import { COURSE_TUNING } from "../helpers/fake-port.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import { eventsOf } from "../helpers/fake-port.ts";
import { laid, workOnce } from "./kit.ts";

describe("P-roads: the roads' rules the pool decides", () => {

  it("promise 41: cap 5: every Fold standing counts (foldCopies), and cap 1: the course has no top", () => {
    expect([COURSE_TUNING.foldCopies, COURSE_TUNING.cap]).toEqual(["add", 0]);
    const prop = { card: kindId("prop"), data: KINDS.prop.course };
    const { c, f } = workOnce([laid(1, prop, 0)], { course: { len: 8 } });
    expect([c.len, eventsOf(f.calls, "widened")]).toEqual([9, [1]]);
  });
});
