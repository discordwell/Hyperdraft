// The first lesson on its page (lesson.ts, fight.tsx): what it says leaves his number in sight, and a piano that was put down stays down.

import { expect, test } from "vitest";
import type { Fight, Shown } from "../../fight/beam.ts";
import { FIGHT, type PageEvent, engine } from "../engine.ts";
import { standsOn } from "../fight.tsx";
import { lesson } from "../lesson.ts";

/** Two lines of the box on a desk, as it is laid (skin.tsx): with a third it lies over the number of whoever sits under it. */
const TWO_LINES = 110;
test("nothing the lesson says takes a third line", () => {
  for (const s of lesson.steps())
    for (const say of [s.asks, ...s.then, s.answer, ...(s.wrong === undefined ? [] : [s.wrong])]) {
      const text = typeof say === "string" ? say : say(s.state, s.state);
      expect(text.length, text).toBeLessThanOrEqual(TWO_LINES);
    }
});

// Regression (12-24): the piano, just set down, was in their hands again and hung aslant while the answer was read.
test("once all have gone home it stays on the floor until the next step is laid", () => {
  const [one, two] = lesson.steps(), r = engine.step(lesson.run(one!.state as Fight), `${FIGHT}lift:1=2` as never);
  if (!r.ok) throw new Error(r.reason);
  const moments = r.log.flatMap((e): Shown[] => ((x) => (x.e === "moment" ? [x.shown] : []))(e as PageEvent)), last = moments.at(-1)!, after = engine.present(r.state).moment, next = engine.present(lesson.run(two!.state as Fight)).moment;
  expect(last.ev).toMatchObject({ t: "go", last: true });
  expect(after?.ev).toBeNull();
  expect(standsOn(after, last, true)).toBe(last);
  // Nothing moves with motion off: it is drawn where they would have put it.
  expect(standsOn(last, moments.at(-2)!, false)?.fight.h).toEqual([0, 0]);
  expect(standsOn(next, last, true)).toBe(next);
  // Taken back, they carry it again.
  expect(standsOn(moments[0]!, last, true)).toBe(moments[0]);
});
