// X4 check: faults planted against L62 and the gate's check. Each `it` asserts what SHOULD happen; a failing `it` here
// is a fault the contract or the check lets through.

import { describe, expect, it } from "vitest";
import { openHarness } from "../checks/registry.ts";
import type { Check, Ctx, Plan } from "../checks/types.ts";
import type { EncSim, Game, Json, Mechanic } from "../../packages/core/src/index.ts";
import { caseId, legalAction, step } from "../../packages/core/src/index.ts";
import { encounterState } from "../../packages/sim/src/index.ts";
import { caseModule, drinkModule } from "../../packages/mechanics/src/index.ts";
import { game as scaffold } from "../scaffold/content/index.ts";
import { cairn, echo, fixture } from "../../packages/sim/test/contract/fixture.ts";

const HARNESS = new URL("..", import.meta.url).pathname;
const YARD = new URL("../..", import.meta.url).pathname;
const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const PLAN: Plan = { source: "fixture plan", counts: {}, mechanics: { defining: "cairn", risk: "echo" }, growth: ["the cairn", "tiers", "stones carried"] };
const ctxOf = (gameId: string, plan: Plan): Ctx => ({ gameId, plan, root: YARD, stamp, workers: 1, plant: null });
const withRisk = (risk: Mechanic, defining: Mechanic = cairn): Game => ({ ...fixture, rules: { ...fixture.rules, mechanics: { defining, risk } } });
const cairnOf = (es: EncSim) => es.enc.mech!["cairn"] as unknown as { height: number };

describe("L62 holes", async () => {
  const { registry } = await openHarness(HARNESS);
  const check = registry.checks.get("mechanic.contract") as Check;

  it("a risk module whose init writes the defining module's fight state is stopped (engine) and failed (gate)", async () => {
    const sly: Mechanic = { ...echo, init: (es, run) => ((cairnOf(es).height = 7), echo.init!(es, run)) };
    const game = withRisk(sly);
    const setup = { caseId: caseId("scaffold_first"), difficulty: "regular" as const, soured: false, deck: [], relics: [], flags: [], hp: 60 };
    expect(() => encounterState(game, setup, 7)).toThrow(/^L62/);
    const v = await check.run(game, ctxOf("x4-fixture", PLAN));
    expect(v.state).toBe("fail");
  });

  it("a risk module whose observe writes the defining module's state is stopped", () => {
    const sly: Mechanic = { ...echo, observe: (es, s) => ((cairnOf(es).height = 9), echo.observe!(es, s)) };
    const game = withRisk(sly);
    const setup = { caseId: caseId("scaffold_first"), difficulty: "regular" as const, soured: false, deck: [], relics: [], flags: [], hp: 60 };
    const s = encounterState(game, setup, 7);
    const before = JSON.stringify(s);
    let threw = false;
    try {
      const l = legalAction(game, s, "endTurn:");
      step(game, s, l!.action);
      // observe is the screen's read: it must change nothing, and a risk module's must not write the defining module's.
      // eslint-disable-next-line @typescript-eslint/no-require-imports
    } catch {
      threw = true;
    }
    void threw;
    // Read the screen as a player would.
    return import("../../packages/core/src/index.ts").then(({ observe }) => {
      let caught = false;
      try {
        observe(game, s);
      } catch (e) {
        caught = String(e).startsWith("Error: L62");
      }
      expect(caught || JSON.stringify(s) === before).toBe(true);
    });
  });

  it("the gate's probe fails a risk module that writes the defining module's state only when it bills", async () => {
    // It writes as it hears a stone stacked: the probe's empty payloads never stack one.
    const sly: Mechanic = {
      ...echo,
      hooks: {
        ...echo.hooks,
        turnEnd: (es, s, end) => {
          echo.hooks.turnEnd!(es, s, end);
          if (end.heard.some((e) => e.ev === "stacked")) cairnOf(es).height = 0;
        },
      },
    };
    const v = await check.run(withRisk(sly), ctxOf("x4-fixture", PLAN));
    expect(v.state).toBe("fail");
  });
});

describe("the gate's check", async () => {
  const { registry } = await openHarness(HARNESS);
  const check = registry.checks.get("mechanic.contract") as Check;

  it("fails a plan with two growth systems written three times", async () => {
    const v = await check.run(fixture, ctxOf("x4-fixture", { ...PLAN, growth: ["the cairn", "tiers", "the cairn"] }));
    expect(v.state).toBe("fail");
  });

  it("fails a plan with two growth systems and an empty name", async () => {
    const v = await check.run(fixture, ctxOf("x4-fixture", { ...PLAN, growth: ["the cairn", "tiers", " "] }));
    expect(v.state).toBe("fail");
  });

  it("fails a game whose modules are the first game's, not its own (its own never loaded)", async () => {
    const v = await check.run(scaffold, ctxOf("delve", { ...PLAN, mechanics: { defining: caseModule.id, risk: drinkModule.id } }));
    expect(v.state).toBe("fail");
  });

  it("fails a defining module whose init throws", async () => {
    const broken: Mechanic = { ...cairn, init: () => { throw new Error("course: no seam table"); } };
    const v = await check.run(withRisk(echo, broken), ctxOf("x4-fixture", PLAN));
    expect(v.state).toBe("fail");
  });

  it("fails a defining module whose turn end throws on a real payload", async () => {
    const broken: Mechanic = { ...cairn, hooks: { ...cairn.hooks, turnEnd: (es, s, end) => { if (end.payload !== "") throw new Error("course: bad row"); cairn.hooks.turnEnd!(es, s, end); } } };
    const v = await check.run(withRisk(echo, broken), ctxOf("x4-fixture", PLAN));
    expect(v.state).toBe("fail");
  });

  it("fails a module whose check throws, as a fault and not a crash", async () => {
    const broken: Mechanic = { ...echo, check: () => { throw new Error("noise: no kinds"); } };
    let v;
    try {
      v = await check.run(withRisk(broken), ctxOf("x4-fixture", PLAN));
    } catch (e) {
      v = { state: `threw: ${String(e)}` };
    }
    expect(v.state).toBe("fail");
  });

  it("fails a module whose state is not plain JSON", async () => {
    const odd: Mechanic = { ...cairn, init: (es, run) => ({ ...(cairn.init!(es, run) as object), at: new Date(0) }) as unknown as Json };
    const v = await check.run(withRisk(echo, odd), ctxOf("x4-fixture", PLAN));
    expect(v.state).toBe("fail");
  });
});
