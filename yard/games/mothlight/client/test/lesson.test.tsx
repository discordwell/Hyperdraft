// The first lesson (../lesson/waters.ts): every play of each water, by the game's own rules.
// From yard/: node_modules/.bin/vitest run --config games/mothlight/client/vitest.config.ts test/lesson.test.tsx

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import type { Step } from "../../../../packages/shell/src/lesson/lead.ts";
import { opens, played, told } from "../../../../packages/shell/src/lesson/lead.ts";
import { engine } from "../engine.tsx";
import type { Water } from "../lesson/waters.ts";
import { lesson } from "../lesson/waters.ts";

/** Every way to play a water to its end, by the names of what is played, and how each ends. */
function ways(step: Step<Water>): Readonly<Record<string, boolean>> {
  const out: Record<string, boolean> = {};
  const go = (state: GameState, way: readonly string[]): void => {
    const obs = engine.observe(state), now = lesson.at(obs)!;
    if (played(step, now)) return void (out[way.join(", ")] = step.good(now, step.state));
    const open = engine.legal(obs).filter(({ key }) => { const order = lesson.order(key); return order !== null && opens(step, now, order); });
    // Nobody is left with nothing to press.
    expect(open.length).toBeGreaterThan(0);
    for (const { key, action } of open) {
      const r = engine.step(state, key as ActionKey);
      if (!r.ok) throw new Error(r.reason);
      go(r.state, [...way, action.t === "play" && obs.screen.view === "encounter" ? obs.screen.hand.find((c) => c.uid === action.card)!.name : "End turn"]);
    }
  };
  go(lesson.run(step.state), []);
  return out;
}
const words = (say: string): number => say.trim().split(/\s+/).length;

describe("the first lesson", () => {
  const steps = lesson.steps();

  it("is right one way in each water, and every other way comes to an end that is wrong", () => {
    expect(steps.map(ways)).toEqual([
      { "Afterglow, First Light": false, "First Light, Afterglow": true },
      { "End turn": false, "First Light, End turn": true, "Cocoon, End turn": true, "First Light, Cocoon, End turn": false, "Cocoon, First Light, End turn": false },
      { "First Light": false, "Cocoon, First Light": true },
    ]);
  });

  it("says eight words at most, and after a wrong move something that helps", () => {
    for (const step of lesson.steps()) {
      const start = step.state, first = told(step, start).text;
      const wrong = told({ ...step, given: () => true, good: () => false }, start).text, then = told(step, start).text;
      const right = told({ ...step, given: () => true, good: () => true }, start).text;
      expect([first, wrong, right].map(words).filter((n) => n > 8)).toEqual([]);
      expect(wrong).not.toBe(first);
      expect(then).toBe(wrong);
    }
  });

  it("knows its own waters from a fight of the run, which it leaves alone", () => {
    const run = engine.newRun({ seed: 3, difficulty: "regular", variant: null }, engine.profiles.fresh);
    let state = run;
    for (let i = 0; i < 20 && state.screen.screen !== "encounter"; i++) {
      const r = engine.step(state, engine.legal(engine.observe(state))[0]!.key);
      if (r.ok) state = r.state;
    }
    expect(state.screen.screen).toBe("encounter");
    expect(lesson.at(engine.observe(state))).toBeNull();
    expect(steps.map((s) => lesson.at(engine.observe(lesson.run(s.state)))?.turn)).toEqual([1, 1, 1]);
  });
});
