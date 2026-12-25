// The page rests once everybody stands where the scene puts him and the parts the page draws of him are up.

import { expect, it } from "vitest";
import { Told } from "../../src/stage/told.ts";
import { ARRIVE_FADE_MS } from "../../src/ui/presence.ts";
import type { Cast } from "./fixture.ts";
import { act } from "./fixture.ts";
import { mount } from "./stage-harness.ts";

const TWO: readonly Cast[] = [{ id: "e1" }, { id: "e2" }];

// Regression (2026-12-10): as the foes closed up the page rested before the last of them was there, and one stood bare for a fifth of a second.
it.each(["full", "lively", "reduced"] as const)("rests as the last walk ends, of a foe who closes up and of whoever struck: motion %s", (motion) => {
  const m = mount(TWO, { motion, closeUp: true, prune: true }), d = m.driver.director;
  const drawn = (t: number): readonly number[] => ["hero", "e2"].map((who) => d.rigs.get(who)!).map((r) => r.slot.at(t) + r.lunge.at(t));
  m.run(3000);
  d.present(m.now());
  // The last of the row strikes, and the first of it falls while he is on his way home: he goes straight to his new place.
  m.play([...act("e2", "hero", { amount: 4 }), ...act("hero", "e1", { amount: 20 }), { e: "fall", who: "e1", how: "fall" }]);
  m.settle();
  const at = m.now(), stands = drawn(at);
  expect([d.placed(at), d.present(at).includes("e2"), d.present(at).includes("hero")]).toEqual([true, true, true]);
  expect(stands[1]).toBeCloseTo(900, 0);
  for (let t = at; t < at + 2000; t += 16) drawn(t).forEach((x, i) => expect(Math.abs(x - stands[i]!), "nobody moves after").toBeLessThan(0.5));
});

// Regressions: on a slow machine the page rested with the plates still coming up (2026-12-11); where one frame outlasted a newcomer's whole walk in, the page
// rested with a foe whose plate it had yet to show (2026-12-22).
it.each([16, 120, 900, 4000])("does not rest before the page has shown the parts of a foe who came last, at %i ms a frame", (frame) => {
  const m = mount(TWO, { gone: ["e2"], prune: true }), d = m.driver.director;
  let shown: readonly string[] = [], at = 0;
  const told = new Told(m.clock, (ids) => ([shown, at] = [ids, m.clock.now()]));
  m.replayer.setPlaced(() => d.placed(m.now()) && told.shown(d.present(m.now())));
  m.run(3000);
  told.tell(d.present(m.now()));
  m.play([...act("hero", "e1", { amount: 5 }), { e: "enter", who: "e2", from: "right" }]);
  for (let i = 0; i < 1000 && m.replayer.busy(); i++) {
    m.run(frame, frame);
    told.tell(d.present(m.now()));
  }
  expect(m.replayer.busy()).toBe(false);
  expect([...shown].sort()).toEqual(["e1", "e2", "hero"]);
  expect(m.clock.now() - at, "and their fade is over").toBeGreaterThanOrEqual(ARRIVE_FADE_MS);
});

it("rests all the same where somebody never comes to his place", () => {
  const m = mount(TWO, { closeUp: true });
  m.run(3000);
  m.replayer.setPlaced(() => false);
  m.play(act("hero", "e1", { amount: 5 }));
  m.settle(30_000);
  expect(m.replayer.busy()).toBe(false);
});
