// END TURN where it would lose the run (client/engine.ts `endsAt`): it is asked once more there and nowhere else, and whatever changes the
// fight takes the question back. The button and the key e both go by it (client/fight.tsx).

import { expect, test } from "vitest";
import { Session } from "../../../packages/shell/src/session/session.ts";
import { type Shape, endsAt, engine, losesRun } from "../client/engine.ts";
import type { Fight } from "../fight/beam.ts";

type State = Shape["state"];
const step = (s: State, key: string): State => {
  const r = engine.step(s, key as never);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r.state;
};
const shown = (s: State): Fight => engine.present(s).moment!.fight;
const keys = (s: State): readonly string[] => engine.legal(engine.observe(s)).map((l) => l.key as string);
/** The first floor of a run, in its first turn, and the same with one rung left, where the turn's end breaks it. */
function atTheEdge(): { readonly level: State; readonly low: State } {
  const run = engine.newRun({ seed: 1, difficulty: "hard", variant: null }, engine.profiles.fresh);
  const level = step(run, keys(run)[0]!), low = structuredClone(level) as State;
  (low.place as unknown as { fight: Fight }).fight.reach = [1, 0];
  expect([losesRun(shown(level)), losesRun(shown(low))]).toEqual([false, true]);
  return { level, low };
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

