// Whoever ends an act can be opened by himself, on the hosted page with `?trial&start=carrier`: the owner and the test players see a boss
// without sailing to him, and the run that lies saved stays as it is. The tutorial is opened from the title in the same way.

import { describe, expect, it } from "vitest";
import { memoryStore, readSlot } from "../../../packages/shell/src/session/save.ts";
import { Session, expectOf } from "../../../packages/shell/src/session/session.ts";
import { fight, run } from "../content/run.ts";
import { DOORS } from "../play/run/doors.mjs";
import type { Shape } from "../client/engine.ts";
import { engine, TUTORIAL } from "../client/engine.ts";

const game = { id: "broadside", ns: "broadside" as never, engine };
const ends = [0, 1, 2].flatMap((act) => run.act(act).end.map((id) => ({ act, id, name: id.replace("match.", "") })));

describe("a boss opened by himself", () => {
  it("is there for everyone who ends an act", () => {
    expect(Object.keys(engine.starts!).sort()).toEqual([...ends.map((e) => e.name), TUTORIAL].sort());
  });
  it.each(ends)("$name stands before a ship of a real run, and his match can be played", ({ act, id, name }) => {
    for (const [seed, door] of DOORS[act]!.entries()) {
      const s = engine.starts![name]!(seed);
      expect([s.act, s.place, s.fighting, s.hard, s.hull, s.parts, s.deck]).toEqual([act, "fight", id, "hard", door.hull, door.parts, door.deck]);
      expect(run.stopAt(s)).toEqual({ kind: "end", id });
      expect(run.migrate(JSON.parse(JSON.stringify(s)))).not.toBeNull();
      let on = s;
      for (const key of ["his", "end", "his", "end"]) on = run.step(on, key).state;
      expect(fight.over(on.fight!)).toBeNull();
    }
  });
  it("leaves the saved run where it is", () => {
    const store = memoryStore();
    Session.newRun<Shape>(game, { seed: 7, difficulty: "hard", variant: null }, { mode: "run", store, profile: engine.profiles.fresh });
    const before = JSON.stringify(readSlot<Shape>(store, expectOf(game)));
    const s = Session.fixture<Shape>(game, engine.starts!["carrier"]!(1), engine.profiles.fresh);
    s.act("his");
    s.act("end");
    expect(JSON.stringify(readSlot<Shape>(store, expectOf(game)))).toBe(before);
  });
});
