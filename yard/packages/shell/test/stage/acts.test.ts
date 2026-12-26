// A figure's own moves (director.ts `Act`). Ruling 5.99: "Every card's blow is seen. The figure goes there and does that
// thing." The figure's side of it is cinema/mover.test.ts.

import { expect, it } from "vitest";
import { FOES, actNow, goes, landings, play } from "./acts-fixture.ts";
import { mount } from "./stage-harness.ts";

it.each([[["e1"]], [["e1", "e1", "e1"]], [["e1", "e2", "e3"]]])("a card's move is at the one it strikes as each blow lands, and home before the page rests: %s", (at) => {
  const m = mount(FOES, { env: { plays: goes } });
  m.play(play(at));
  const seen: number[] = [];
  while (m.replayer.busy()) {
    m.run(8, 8);
    seen.push(actNow(m)?.at ?? 1);
  }
  expect(seen).toEqual([...seen].sort((a, b) => a - b));
  expect(actNow(m)).toBeNull();
  const lands = landings(m), places = at.map((who) => (FOES.find((f) => f.id === who)!.x! - 400) / 340);
  expect(lands).toHaveLength(at.length);
  lands.forEach((t, i) => {
    expect(actNow(m, t), `blow ${i + 1}`).toMatchObject({ at: 0.5, blows: { landed: i + 1, of: at.length } });
    expect(actNow(m, t - 0.001)!.to!.across, `whom blow ${i + 1} is aimed at`).toBeCloseTo(places[i]!, 1);
  });
});

// Regression (seen on film, 2026-12-23): she fell off her board for good, and as the replay ended stood on it again.
it.each([["full", false], ["full", true], ["reduced", false]] as const)("one who falls for good stays so, and the page rests: motion %s, skipped %s", (motion, skipped) => {
  const m = mount(FOES, { motion, env: { plays: () => true } });
  m.play([{ e: "hurt", who: "hero", amount: 9 }, { e: "play", who: "hero", pose: "hop", ms: 600, hold: 700, stays: true }]);
  if (skipped) m.replayer.skip();
  m.settle();
  m.run(2000);
  expect(actNow(m)).toMatchObject({ name: "hop", at: 1 });
  expect(m.driver.director.moving(m.now())).toBe(false);
});
