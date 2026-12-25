// Whoever ends an act can be opened by himself, on the hosted page with `?trial&start=carrier`: the owner and the test players see a boss
// without sailing to him, and the run that lies saved stays as it is.

import { expect, it } from "vitest";
import { memoryStore, readSlot } from "../../../packages/shell/src/session/save.ts";
import { Session, expectOf } from "../../../packages/shell/src/session/session.ts";
import { run } from "../content/run.ts";
import { DOORS } from "../play/run/doors.mjs";
import { ROAD } from "../play/grid/shadow/rules.mjs";
import type { Shape } from "../client/engine.ts";
import { engine } from "../client/engine.ts";

it("everyone who ends an act can be opened by himself, and the saved run stays where it is", () => {
  const game = { id: "broadside", ns: "broadside" as never, engine };
  const store = memoryStore();
  Session.newRun<Shape>(game, { seed: 7, difficulty: "hard", variant: null }, { mode: "run", store, profile: engine.profiles.fresh });
  const saved = JSON.stringify(readSlot<Shape>(store, expectOf(game)));
  for (const act of [0, 1, 2])
    for (const id of run.act(act).end)
      for (const door of DOORS[act]!.keys()) {
        const s = Session.fixture<Shape>(game, engine.starts![id.replace("match.", "")]!(door), engine.profiles.fresh);
        expect([s.obs().act, s.obs().place, s.obs().fighting]).toEqual([act, "fight", ROAD.harder[id] ?? id]); // on Hard, in the form he has there
        for (const key of ["his:", "end"]) expect(s.act(key as never).ok, `${id}, ${key}`).toBe(true);
      }
  expect(JSON.stringify(readSlot<Shape>(store, expectOf(game)))).toBe(saved);
});
