// A fight that does not end is counted apart, in the lab's fights and in harvest's whole runs (HS not-built 4): the lab
// read a fight cut at 4,000 actions as lost, and harvest read a run cut at 40,000 actions inside a fight as survived.
// The plant: every fight is a Wall that only blocks, more than any stack can strike through, and never hits.

import { describe, expect, it } from "vitest";
import { actionId, enemyId, indexById } from "@yard/core";
import type { CaseDef, EnemyDef, Game } from "@yard/core";
import { STALL_TURNS, makeBot } from "@yard/sim";
import type { BotSpec } from "@yard/sim";
import { fixture } from "../../sim/test/contract/fixture.ts";
import { fightStart, playOut, recordRun, startOf } from "../src/index.ts";

const WALL: EnemyDef = {
  id: enemyId("scaffold_wall"),
  name: "Wall",
  acts: [1],
  role: "regular",
  hp: 30,
  pattern: { actions: [{ id: actionId("wall"), name: "Wall", effect: [{ op: "gainBlock", amount: 200, target: { sel: "self" } }], how: "fist" }], opener: [], then: { kind: "cycle", order: [actionId("wall")] }, swaps: [] },
  triggers: [],
};

const walled: Game = {
  ...fixture,
  content: {
    ...fixture.content,
    enemies: { ...fixture.content.enemies, ...indexById([WALL]) },
    cases: indexById(Object.values(fixture.content.cases).map((c): CaseDef => ({ ...c, enemies: [{ enemy: WALL.id, cast: null, ownStep: null }] }))),
  },
  rules: { ...fixture.rules, mechanics: { defining: fixture.rules.mechanics.defining } },
};

const spec: BotSpec = { bot: "greedy" };

describe("a fight that does not end", () => {
  // Bug 2026-12-11: a fight that never ends was told as lost.
  it("the lab's fight is stopped at the turn cap as a stall, neither won nor lost", () => {
    const s = startOf(walled, "regular");
    const out = playOut(walled, fightStart(walled, s.build, { case: Object.keys(walled.content.cases)[0]!, difficulty: "regular", hp: s.hp } as never, 7), makeBot(walled, spec));
    expect(out.won).toBe(false);
    expect(out.stopped).toBe(true);
    expect(out.cut).toBe("stalled");
    expect(out.turns).toBe(STALL_TURNS);
    expect(out.hpLost).toBe(0);
  });

  // Bug 2026-12-11: a run caught in a fight that never ends was told as survived.
  it("harvest's run is cut in the fight as a stall, and is not counted as survived", () => {
    const r = recordRun(walled, makeBot(walled, spec), spec, { difficulty: "regular", act: 1, force: [], guide: null, uses: false }, 11);
    expect(r.cut).toMatchObject({ end: "stalled", turns: STALL_TURNS });
    expect(r.survived).toBe(false);
  });
});
