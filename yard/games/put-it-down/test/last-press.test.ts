// END TURN where it would lose the run (client/engine.ts `endsAt`): it is asked once more there and nowhere else, and whatever changes the
// fight takes the question back. The button and the key e both go by it (client/fight.tsx).

import { expect, test } from "vitest";
import { Session } from "../../../packages/shell/src/session/session.ts";
import { type Shape, endsAt, engine, losesRun } from "../client/engine.ts";
import { lesson } from "../client/lesson.ts";
import type { Fight } from "../fight/beam.ts";

type State = Shape["state"];
const step = (s: State, key: string): State => {
  const r = engine.step(s, key as never);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r.state;
};
const shown = (s: State): Fight => engine.present(s).moment!.fight;
const keys = (s: State): readonly string[] => engine.legal(engine.observe(s)).map((l) => l.key as string);
/** The first floor of a run, in its first turn, and an end let down there for nothing so far that ending the turn would lose the run. */
function atTheEdge(): { readonly level: State; readonly low: State } {
  for (let seed = 1; seed < 40; seed++) {
    const run = engine.newRun({ seed, difficulty: "regular", variant: null }, engine.profiles.fresh);
    const level = step(run, keys(run)[0]!);
    for (const down of ["f:lift:0=1", "f:lift:1=1"]) {
      const low = step(level, down);
      if (losesRun(shown(low))) return { level, low };
    }
  }
  throw new Error("no first floor is lost by one end let down");
}

// Regression (12-23): on the first floor, in the first turn, one free drag and one press on END TURN ended the whole run.
test("the press that would lose the run is asked once more, and the second one does it", () => {
  const { low } = atTheEdge(), f = shown(low);
  expect(endsAt(null, 2, f)).toBe(false);
  expect(endsAt(2, 2, f)).toBe(true);
  expect(engine.observe(step(low, "f:end")).page).toEqual({ at: "end", won: false });
});

test("a turn that loses nothing ends at the first press", () => {
  expect(endsAt(null, 1, shown(atTheEdge().level))).toBe(true);
});

test("an act takes the question back, and so does one that was made and undone", () => {
  const { low } = atTheEdge();
  const run = Session.fixture<Shape>({ id: "", engine, ns: "" as never }, low, engine.profiles.fresh);
  const ends = (asked: number): boolean => endsAt(asked, run.revision, shown(low));
  const asked = run.revision;
  expect(ends(asked)).toBe(true);
  expect(run.act(keys(low).find((k) => k.startsWith("f:lift"))!).ok).toBe(true);
  expect(ends(asked)).toBe(false);
  expect(run.undo()).toBe(true);
  expect(ends(asked)).toBe(false);
});

test("the lesson's last step, which has one end the turn to see the piano put down, asks nothing", () => {
  const f = shown(lesson.run(lesson.steps().at(-1)!.state) as State);
  expect(endsAt(null, 0, f)).toBe(true);
});
