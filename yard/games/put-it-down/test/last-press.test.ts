// END TURN where it would lose the run (client/engine.ts `endsAt`) is asked once more there and nowhere else, and whatever changes the fight takes the
// question back. Regression (12-23): on the first floor, in the first turn, one free drag and one press on END TURN ended the whole run.

import { expect, test } from "vitest";
import { Session } from "../../../packages/shell/src/session/session.ts";
import { type Shape, endsAt, engine } from "../client/engine.ts";
import type { Fight } from "../fight/beam.ts";

type State = Shape["state"];
const step = (s: State, key: string): State => { const r = engine.step(s, key as never); if (!r.ok) throw new Error(r.reason); return r.state; };
const keys = (s: State): readonly string[] => engine.legal(engine.observe(s)).map((l) => l.key as string);
const shown = (s: State): Fight => engine.present(s).moment!.fight;

test("only the press that would lose the run is asked once more, and an act, or one made and undone, asks anew", () => {
  const run = engine.newRun({ seed: 1, difficulty: "hard", variant: null }, engine.profiles.fresh), level = step(run, keys(run)[0]!), low = structuredClone(level) as State;
  (low.place as unknown as { fight: Fight }).fight.reach = [1, 0];
  expect([endsAt(null, 1, shown(level)), endsAt(null, 2, shown(low)), endsAt(2, 2, shown(low))]).toEqual([true, false, true]);
  expect(engine.observe(step(low, "f:end")).page).toEqual({ at: "end", won: false });
  const s = Session.fixture<Shape>({ id: "", engine, ns: "" as never }, low, engine.profiles.fresh), asked = s.revision, ends = (): boolean => endsAt(asked, s.revision, shown(low));
  expect([ends(), s.act(keys(low).find((k) => k.startsWith("f:lift"))! as never).ok, ends(), s.undo(), ends()]).toEqual([true, true, false, true, false]);
});
