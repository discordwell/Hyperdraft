// `noise`, delve's risk module (mechanics/noise/index.ts), on its fixture (helpers/noise-fixture.ts): the scaffold's
// pack under a stand-in course whose payload names the events it emits. Each promise of the plan the noise keeps
// (synthesis 16.2: 8, 9, 10, 11 at the module's level, 15) is an example written as a function of the risk module, so
// each deliberate break of 16.3 runs the same example on a planted copy and is caught.

import { describe, expect, it } from "vitest";
import type { CardId, EventBlock, Game, GameState, Json, LogEntry, Mechanic, MechEvent, RelicDef, StatusStacks } from "../../../packages/core/src/index.ts";
import { CLASSIC_STATUSES, addEnemy, arrivalOrigin, caseId, cloneState, createLog, endTurnPlan, indexById, legalAction, observe, startEncounter, step, wordsOf } from "../../../packages/core/src/index.ts";
import { narrate, renderObservation } from "../../../packages/protocol/src/index.ts";
import { EVAL_WEIGHTS, encounterState, makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import check, { contractFaults } from "../../../harness/checks/mechanic/contract.check.ts";
import type { Ctx } from "../../../harness/checks/types.ts";
import { plan } from "../bible/plan.ts";
import type { NoiseFight, NoiseView } from "../mechanics/noise/index.ts";
import { CRACKS, LEAF_PRICES, RISE, arrivalCost, arrivalLevel, arrivedOf, marksOf, noise, noiseOre, oneOf, sparedWords, tellKey, weightOf, workNoise } from "../mechanics/noise/index.ts";
import type { NoiseKeepsake } from "../mechanics/noise/keepsakes.ts";
import { NOISE_KEEPSAKES, keepsakeId, noiseKeepsake } from "../mechanics/noise/keepsakes.ts";
import { noisePort } from "../mechanics/course/ops/noise.ts";
import { KEEPSAKE_POOL } from "../content/pool/skeleton.ts";
import { NOISE_TUNING } from "../mechanics/noise/tuning.ts";
import type { NoiseState } from "../mechanics/types.ts";
import { game as pack } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import { STARTER, kindId } from "../mechanics/course/kinds.ts";
import type { StubCourse } from "./helpers/noise-fixture.ts";
import { BITE, STIRRER, courseJson, edit, fight, fixture, flat, mechEvents, noiseOf, noiseRunOf, read, stubCourse, withNoiseTuning, withRisk, work } from "./helpers/noise-fixture.ts";

const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
/** The gate's check runs on the fixture under delve's own plan, which names `course` and `noise`. */
const ctx: Ctx = { gameId: "noise-fixture", plan, root: new URL("../../..", import.meta.url).pathname, stamp, workers: 1, plant: null };

/** The modules' events inside each block of `kind`, by the block's label ("Turn 2", "End of turn 1"). */
function byBlock(entries: readonly LogEntry[], kind: string, out: Record<string, string[]> = {}): Record<string, string[]> {
  for (const x of entries) {
    if (!("block" in x)) continue;
    if (x.block === kind) (out[x.label] ??= []).push(...mechEvents([x]));
    else byBlock(x.children, kind, out);
  }
  return out;
}

/** Whether an enemy of this name acted in these events (its `enemyAct` block holds anything). */
function acted(events: readonly LogEntry[], name: string): boolean {
  return events.some((x) => "block" in x && ((x.block === "enemyAct" && x.label === name && x.children.length > 0) || acted(x.children, name)));
}

/** The stirrers that came in during these events (core's `arrived`). */
const stirrers = (events: readonly EventBlock[]) => flat(events).filter((e) => e.e === "arrived" && e.def === STIRRER);

// ---------------------------------------------------------------------------------------------------------------------
// The examples, each a function of the risk module it holds.

/**
 * The bill's timing (2.10, `noise.bill`): a dig of three on turn 1. Nothing comes in turn 1; the tell shows at turn 2's
 * start; the arrival is in at turn 3's start or turn 4's. Returns the turn it came in and the state at that turn.
 */
function billed(risk: Mechanic, runSeed: number): { readonly came: number; readonly state: GameState } {
  const game = withRisk(risk);
  const t1 = work(fight("first", runSeed, game), "dug:3", game);
  expect(byBlock(t1.events, "endTurn")["End of turn 1"]).toEqual(["course.dug:3", "noise.marked:1"]);
  expect(stirrers(t1.events)).toEqual([]);
  expect(byBlock(t1.events, "turnStart")["Turn 2"]).toEqual(["noise.told:1"]);
  let s = t1.state;
  for (const turn of [3, 4]) {
    const r = work(s, "", game);
    s = r.state;
    if (stirrers(r.events).length === 0) continue;
    expect(byBlock(r.events, "turnStart")[`Turn ${turn}`]).toEqual(["noise.arrived:1"]);
    return { came: turn, state: s };
  }
  throw new Error(`seed ${runSeed}: the told arrival had not come by turn 4's start`);
}

/** L117 (2.10, the chassis's rule 54): an arrival is just in, sits out the foes' turn of the turn it came in, and acts in the next. */
function sitsOut(risk: Mechanic, state: GameState): void {
  const game = withRisk(risk);
  expect(read(state, game).enc.enemies.filter((e) => e.enemy === STIRRER)).toHaveLength(1);
  const sat = work(state, "", game);
  expect(acted(sat.events, "Stirrer")).toBe(false);
  expect(acted(work(sat.state, "", game).events, "Stirrer")).toBe(true);
}

/** Promise 8: the bill comes at a later turn's start, and the arrival does not act the turn it comes in. Returns the turn it came in. */
function promise8(risk: Mechanic, runSeed: number): number {
  const { came, state } = billed(risk, runSeed);
  sitsOut(risk, state);
  return came;
}

/**
 * Promise 9 (`noise.one-a-work`, `noise.level`): a dig of six passes two marks. The row's forecast names the mark it
 * reaches before Work; one tell shows, at level 2; one arrival comes, and each of its hits is `hitPerLevel` heavier.
 */
function promise9(risk: Mechanic): void {
  const game = withRisk(risk);
  const s0 = fight("first", 7, game);
  expect(endTurnPlan(game, s0, "dug:6")?.mech).toEqual([
    { by: "course", ev: "dug", n: 6 },
    { by: "noise", ev: "marked", n: 2 },
  ]);
  const t1 = work(s0, "dug:6", game);
  expect(byBlock(t1.events, "turnStart")["Turn 2"]).toEqual(["noise.told:2"]);
  let s = t1.state;
  const came: unknown[] = [];
  const bites: number[] = [];
  for (let i = 0; i < 4; i++) {
    const r = work(s, "", game);
    s = r.state;
    came.push(...stirrers(r.events));
    for (const x of r.events) bites.push(...biteHits(x));
  }
  expect(came).toHaveLength(1);
  expect((read(s, game).enc.enemies.find((e) => e.enemy === STIRRER)?.statuses as StatusStacks | undefined)?.[RISE]).toBe(NOISE_TUNING.hitPerLevel);
  expect(bites.length).toBeGreaterThan(0);
  expect(new Set(bites)).toEqual(new Set([BITE + NOISE_TUNING.hitPerLevel]));
}

/** The amounts of the hits on Wren inside the stirrer's `enemyAct` blocks. */
function biteHits(x: LogEntry, inBite = false): number[] {
  if ("block" in x) return x.children.flatMap((c) => biteHits(c, inBite || (x.block === "enemyAct" && x.label === "Stirrer")));
  return inBite && x.e === "hit" && x.target.unit === "player" ? [x.amount] : [];
}

/**
 * Promise 10 (`noise.won`, 2026-12-22): what the noise told as a fight is won waits with the act's boss. A tell shows at
 * turn 2's start; turn 2's Work clears the room before the arrival is due: the cleared room does not bring it in, `waits`
 * says so, and the run holds it. So a dig on the winning Work, whose tell never shows, is not free.
 */
function promise10(risk: Mechanic): void {
  const game = withRisk(risk);
  const t1 = work(fight("first", 7, game), "dug:3", game);
  expect(noiseOf(t1.state, game).told).toHaveLength(1);
  const t2 = work(t1.state, "hit:99", game);
  expect(t2.state.run.lastEncounter?.result).toBe("victory");
  expect(stirrers(t2.events)).toEqual([]);
  expect(mechEvents(t2.events).filter((e) => e.startsWith("noise."))).toEqual(["noise.waits:1"]);
  expect(noiseRunOf(t2.state).waits).toEqual({ kind: STIRRER, level: 1 });
  const once = work(fight("first", 7, game), "dug:3,hit:99", game);
  expect(once.state.run.lastEncounter?.result).toBe("victory");
  expect(stirrers(once.events)).toEqual([]);
  expect(mechEvents(once.events).filter((e) => e.startsWith("noise."))).toEqual(["noise.marked:1", "noise.waits:1"]);
  expect(noiseRunOf(once.state).waits).toEqual({ kind: STIRRER, level: 1 });
}

/**
 * Promise 10 under fork won-fight's other arm (`wonFight` "comes", LN36 (3)): as the room would be cleared, what the
 * noise told comes in at once, and the room is cleared when it falls. A dig on the winning Work is billed too: its mark
 * wakes one arrival that comes in with the rest, and the turn's end hears the same Work without waking a second. The
 * noise holds a room open once a fight: what is told after that never comes.
 */
function promise10Comes(risk: Mechanic): void {
  const game = withNoiseTuning(withRisk(risk), { wonFight: "comes" });
  const t1 = work(fight("first", 7, game), "dug:3", game);
  expect(noiseOf(t1.state, game).told).toHaveLength(1);
  const t2 = work(t1.state, "hit:99", game);
  expect(t2.state.screen.screen).toBe("encounter");
  expect(stirrers(t2.events)).toHaveLength(1);
  expect(mechEvents(t2.events).filter((e) => e.startsWith("noise."))).toEqual(["noise.arrived:1"]);
  expect(noiseOf(t2.state, game)).toMatchObject({ told: [], owed: null, arrived: 1 });
  // The one that came is just in: it sits out this turn's foes' turn, so the next Work can fell it and end the fight.
  const t3 = work(t2.state, "hit:99", game);
  expect(t3.state.run.lastEncounter?.result).toBe("victory");

  const once = work(fight("first", 7, game), "dug:3,hit:99", game);
  expect(once.state.screen.screen).toBe("encounter");
  expect(mechEvents(once.events).filter((e) => e.startsWith("noise."))).toEqual(["noise.marked:1", "noise.arrived:1"]);
  expect(noiseOf(once.state, game)).toMatchObject({ marks: 1, owed: null, told: [], arrived: 1 });
  // Held once: the next Work digs three more and wins, and what it woke never comes.
  const again = work(once.state, "dug:3,hit:99", game);
  expect(again.state.run.lastEncounter?.result).toBe("victory");
  expect(mechEvents(again.events).filter((e) => e.startsWith("noise."))).toEqual(["noise.marked:2", "noise.neverCame:1"]);
}

/** A fight won on its first Work with `payload` heard, then the next fight of the run opened: its noise state and the events of its start. */
function nextFight(risk: Mechanic, payload: string, act?: 2): { readonly noise: NoiseState; readonly events: readonly string[] } {
  const game = withRisk(risk);
  const won = work(fight("first", 7, game), payload === "" ? "hit:99" : `${payload},hit:99`, game).state;
  expect(won.run.lastEncounter?.result).toBe("victory");
  const s: GameState = { ...cloneState(won), screen: { screen: "board" } };
  if (act !== undefined) s.run.act = act;
  const log = createLog(true);
  startEncounter({ game, state: s, log }, { caseId: caseId("scaffold_pair"), soured: false, street: null });
  return { noise: noiseOf(s, game), events: mechEvents(log.take()) };
}

/** The noise a won plain fight's cell adds to the act's count (LN28): one. */
const CELL = NOISE_TUNING.cell / NOISE_TUNING.unit;

/**
 * Promise 15 (`noise.act-count`): everything heard goes on to the act's count, and the won fight's cell beside it
 * (LN28). After eleven ore and the cell the next fight opens a noise level higher, with a tell on its first turn; the
 * same after eleven rings; after ten and the cell, or the cell alone, it does not.
 */
function promise15(risk: Mechanic): void {
  expect(CELL).toBe(1);
  const times = (n: number, ev: string) => Array.from({ length: n }, () => `${ev}:1`).join(",");
  for (const heard of ["dug:11", times(11, "rang"), times(11, "dug"), "dug:12"]) {
    const next = nextFight(risk, heard);
    expect([next.noise.level0, next.noise.told.map((x) => x.level)]).toEqual([1, [1]]);
    expect(next.events).toContain("noise.told:1");
  }
  for (const heard of ["", "dug:10", "dug:6,rang:1,rang:1,rang:1,rang:1"]) {
    const next = nextFight(risk, heard);
    expect([next.noise.level0, next.noise.told]).toEqual([0, []]);
  }
}

/**
 * 2.10 (`noise.level`): a fight's level is the level it opened at and its marks. A fight the act's count opened at
 * level 1 that passes a mark tells its arrival at level 2 (LN23 (3)'s bill reads exactly this).
 */
function openedAndMarked(risk: Mechanic): void {
  const game = withRisk(risk);
  const won = work(fight("first", 7, game), "dug:12,hit:99", game).state;
  const s: GameState = { ...cloneState(won), screen: { screen: "board" } };
  startEncounter({ game, state: s, log: createLog(false) }, { caseId: caseId("scaffold_pair"), soured: false, street: null });
  expect(noiseOf(s, game).level0).toBe(1);
  const { state, events } = work(s, "dug:3", game);
  expect(mechEvents(events).filter((e) => e.startsWith("noise.marked") || e.startsWith("noise.told"))).toEqual(["noise.marked:2", "noise.told:2"]);
  expect(noiseOf(state, game).told.map((x) => x.level)).toContain(2);
}

// ---------------------------------------------------------------------------------------------------------------------
// Planted copies of the noise, one a deliberate break (16.3).

/** An arrival told at the fight's marks alone: the level the act's count opened the fight at is forgotten. */
const levelForgot: Mechanic = {
  ...noise,
  hooks: {
    ...noise.hooks,
    turnEnd: (es, s, end) => {
      noise.hooks.turnEnd!(es, s, end);
      const n = s as unknown as NoiseState;
      if (n.owed !== null && n.marks > 0) n.owed = n.marks;
    },
  },
};

/** An arrival brought in by the Work that made its noise. */
const hasty: Mechanic = {
  ...noise,
  hooks: {
    ...noise.hooks,
    turnEnd: (es, s, end) => {
      noise.hooks.turnEnd!(es, s, end);
      const n = s as unknown as NoiseState;
      if (n.owed !== null && es.enc.outcome === null) {
        addEnemy(es, STIRRER, { origin: arrivalOrigin(es, STIRRER), cast: null, ownStep: null, from: null });
        n.owed = null;
      }
    },
  },
};

/** An arrival that acts in the turn it comes in. */
const eager: Mechanic = {
  ...noise,
  hooks: {
    ...noise.hooks,
    turnStart: (es, s) => {
      const before = es.enc.enemies.length;
      noise.hooks.turnStart!(es, s);
      for (const e of es.enc.enemies.slice(before)) e.justIn = false;
    },
  },
};

/** A crowd: one arrival for each mark a Work passed, not one a Work. */
const crowd: Mechanic = {
  ...noise,
  hooks: {
    ...noise.hooks,
    turnStart: (es, s) => {
      const n = s as unknown as NoiseState;
      const extra = n.owed === null ? 0 : n.marks - 1;
      noise.hooks.turnStart!(es, s);
      for (let i = 0; i < extra; i++) n.told.push({ ...n.told.at(-1)! });
    },
  },
};

/** Round 1's act's count: a spike's ring heard in its own fight only, never carried. */
const ringNotCarried: Mechanic = {
  ...noise,
  init: (es, run) => ({ ...(noise.init!(es, run) as { readonly [k: string]: Json }), rung: 0 }),
  hooks: {
    ...noise.hooks,
    turnEnd: (es, s, end) => {
      noise.hooks.turnEnd!(es, s, end);
      (s as unknown as { rung: number }).rung += end.heard.filter((e) => e.ev === "rang").reduce((a, e) => a + e.n * NOISE_TUNING.ring, 0);
    },
  },
  run: {
    init: noise.run!.init,
    close: (es, s, r) => {
      const n = s as unknown as NoiseState & { rung: number };
      return noise.run!.close(es, { ...n, heard: n.heard - n.rung } as unknown as Json, r);
    },
  },
};

/** The noise freezing a block as it bills: it writes the course's rime (L62). */
function freezer(writes: readonly string[] = noise.writes): Mechanic {
  return {
    ...noise,
    writes,
    hooks: {
      ...noise.hooks,
      turnStart: (es, s) => {
        const told = (s as unknown as NoiseState).told.length;
        noise.hooks.turnStart!(es, s);
        if ((s as unknown as NoiseState).told.length < told) (es.enc.mech!["course"] as unknown as StubCourse).rime = { n: 1, until: es.enc.turn };
      },
    },
  };
}

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

// ---------------------------------------------------------------------------------------------------------------------

describe("noise.heard and noise.mark: what the noise hears, and its marks", () => {
  const after = (payload: string, game = fixture) => {
    const { state, events } = work(fight("first", 7, game), payload, game);
    return { noise: noiseOf(state, game), events: mechEvents(events).filter((e) => e.startsWith("noise.")) };
  };

  it("hears the course's dug by the ore and rang by the ring; a muffled dig, a built thing and a hit are not heard", () => {
    expect(after("dug:2").noise.heard).toBe(2 * NOISE_TUNING.ore);
    expect(after("rang:1").noise.heard).toBe(NOISE_TUNING.ring);
    expect(after("quiet:5,built:1,hit:3").noise.heard).toBe(0);
  });

  it("a mark at every third noise: two ore make none, three make one, a dig and two rings make one", () => {
    expect(after("dug:2").events).toEqual([]);
    expect(after("dug:3").events).toEqual(["noise.marked:1", "noise.told:1"]);
    expect(after("dug:1,rang:1,rang:1").noise.marks).toBe(1);
  });

  it("noise is counted in units, so a ring can be part of one: at one and a half a ring, two rings make a mark", () => {
    const loud = withNoiseTuning(fixture, { ring: 15 });
    expect(after("rang:1", loud).noise.marks).toBe(0);
    expect(after("rang:1,rang:1", loud).noise.marks).toBe(1);
    expect(after("rang:1,rang:1", fixture).noise.marks).toBe(0);
  });
});

describe("promise 8: noise bills at a later turn's start", () => {
  it("promise 8: a dig of three on turn 1: nothing in turn 1, the tell at turn 2's start, the arrival at turn 3's or 4's, both seen over the seeds", () => {
    const turns = new Set(SEEDS.map((n) => promise8(noise, n)));
    expect(turns).toEqual(new Set([3, 4]));
  });

  it("the arrival's turn is core's keyed roll on the run's seed, named by the fight and the tell's turn, which an example can state", () => {
    const comes = (index: number) => {
      const s = edit(fight("first", 7), (es) => Object.assign(es.run, { forced: { [tellKey(es.enc.key, 2)]: { forced: "index", index } } }));
      let t = work(s, "dug:3").state;
      for (let turn = 3; turn <= 4; turn++) {
        t = work(t, "").state;
        if (read(t).enc.enemies.some((e) => e.enemy === STIRRER)) return turn;
      }
      return 0;
    };
    expect([comes(0), comes(1)]).toEqual([3, 4]);
  });

  it("the state holds no hidden turn: a told arrival keeps its first turn, and the screen shows it as the rule says", () => {
    const s = work(fight("first", 3), "dug:3").state;
    expect(noiseOf(s).told).toEqual([{ kind: STIRRER, level: 1, due: 3 }]);
    const v = observe(fixture, s).screen;
    if (v.view !== "encounter") throw new Error("not a fight");
    expect(JSON.stringify(v.mech?.["noise"])).not.toMatch(/due|turn/);
    expect(v.mechLines).toContain("A Stirrer (20 health) is coming. It gets here next turn or the one after.");
  });

  it("break: an arrival brought in by the Work that made its noise, caught by promise 8", () => {
    expect(() => promise8(hasty, 1)).toThrow();
  });
});

describe("L117: an arrival sits out the foes' turn of the turn it came in", () => {
  it("L117: in at its turn's start, it does not act in that foes' turn, and acts in the next", () => {
    for (const n of [1, 2, 3]) sitsOut(noise, billed(noise, n).state);
  });

  it("break: an arrival that acts the turn it comes in, caught by the L117 example (its timing is right)", () => {
    const { state } = billed(eager, 1);
    expect(() => sitsOut(eager, state)).toThrow();
  });
});

describe("promise 9: one Work wakes one arrival, at the fight's noise level", () => {
  it("promise 9: a dig of six: the forecast names level 2 before Work, one tell, one arrival, each hit heavier by its Rise", () => {
    promise9(noise);
  });

  it("the rim shows the price before any Work: what the next mark would wake, and how heavy", () => {
    const v = observe(fixture, fight("first")).screen;
    if (v.view !== "encounter") throw new Error("not a fight");
    const view = v.mech?.["noise"] as unknown as NoiseView;
    expect([view.rings, view.of, view.level, view.next]).toEqual([0, NOISE_TUNING.mark, 0, { kind: STIRRER, name: "Stirrer", level: 1, hp: 20, rise: 0 }]);
    const two = observe(fixture, work(fight("first"), "dug:5").state).screen;
    if (two.view !== "encounter") throw new Error("not a fight");
    expect(two.mechLines?.[0]).toBe("Noise: 2 of 3. At 3 the dark hears you, and a Stirrer (26 health, each hit 2 harder) wakes.");
  });

  // Regression (T4 round 3): the Old Country's noise sent the King's miners, and the rim read "a King's Miner". A4
  // (2026-12-18): it wakes Stone Hounds now; the miner's article is held by `oneOf`.
  it("the rim names one of a kind as a person would: a Stone Hound, a Starving Wolf, a Lake Eel", () => {
    const stone = STARTER.map((k) => ({ card: kindId(k), upgraded: true }));
    const rim = (n: number) => {
      const v = observe(pack, encounterState(pack, { caseId: fightId(n), difficulty: "regular", soured: false, deck: stone, relics: [], flags: [], hp: 70 }, 7)).screen;
      if (v.view !== "encounter") throw new Error("not a fight");
      return (v.mechLines ?? []).find((l) => l.startsWith("Noise:"));
    };
    expect(rim(15)).toMatch(/^Noise: 0 of 3\. At 3 the dark hears you, and a Stone Hound \(\d+ health\) wakes\.$/);
    expect(rim(1)).toMatch(/, and a Starving Wolf \(\d+ health\) wakes\.$/);
    expect(rim(8)).toMatch(/, and a Lake Eel \(\d+ health\) wakes\.$/);
    expect([oneOf("Eel"), oneOf("King's Miner")]).toEqual(["an Eel", "a King's Miner"]);
  });

  it("an arrival's weight: three tenths of its health and two on each hit for each level above the first", () => {
    const run = fight("first").run;
    expect([1, 2, 3].map((level) => weightOf(fixture, run, STIRRER, level))).toEqual([
      { hp: 20, rise: 0 },
      { hp: 26, rise: 2 },
      { hp: 32, rise: 4 },
    ]);
  });

  /** A dig of six under `risk`, then quiet Works until something comes in: the health it came in with, and its most. */
  function arrivalHealth(risk: Mechanic): readonly [number, number] {
    const game = withRisk(risk);
    let s = work(fight("first", 7, game), "dug:6", game).state;
    for (let i = 0; i < 4; i++) {
      s = work(s, "", game).state;
      const e = read(s, game).enc.enemies.find((x) => x.enemy === STIRRER);
      if (e !== undefined) return [e.hp, e.maxHp];
    }
    throw new Error("nothing came in");
  }

  it("promise 9: the arrival at level 2 comes in with 26 health, not its content's 20", () => {
    expect(arrivalHealth(noise)).toEqual([26, 26]);
  });

  // Regression (T4 r2, LN26): the arrival came in at its content's health while core had no `Arrival.hp`.
  it("break: an arrival brought in at its content's health, caught by promise 9's weight", () => {
    const light: Mechanic = {
      ...noise,
      hooks: {
        ...noise.hooks,
        turnStart: (es, s) => {
          const before = es.enc.enemies.length;
          noise.hooks.turnStart!(es, s);
          for (const e of es.enc.enemies.slice(before)) Object.assign(e, { hp: 20, maxHp: 20 });
        },
      },
    };
    expect(() => expect(arrivalHealth(light)).toEqual([26, 26])).toThrow();
  });

  it("break: a crowd, one arrival for each mark a Work passed, caught by promise 9", () => {
    expect(() => promise9(crowd)).toThrow();
  });
});

// Regression (2026-12-22; the players' reading: a Mender's fight with seven or eight Stone Hounds in line): every mark
// woke one more however many stood, so a player behind a wall who felled none of them had nine by turn 11 (Hard, dev
// seed 1004266).
describe("noise.one-a-work: while three things the noise woke are here or on their way, a mark wakes nothing", () => {
  const most = NOISE_TUNING.mostAtOnce;
  const has = (s: GameState): number => arrivedOf(read(s)).length + noiseOf(s).told.length + (noiseOf(s).owed === null ? 0 : 1);
  const mended = (s: GameState): GameState => edit(s, (es) => void (es.run.hp = es.run.maxHp));
  /** The fight's first Works, each a dig of three with nobody struck, the player kept on her feet. */
  const dug = (works: number): { readonly s: GameState; readonly had: readonly number[]; readonly said: string } => {
    let s = fight("first");
    let said = "";
    const had: number[] = [];
    for (let i = 0; i < works; i++) {
      const r = work(s, "dug:3");
      s = mended(r.state);
      had.push(has(s));
      said = flat(r.events).flatMap((e) => (e.e === "mech" && e.ev === "marked" && "told" in e ? [e.told] : [])).join(" ");
    }
    return { s, had, said };
  };

  it("eight Works that each pass a mark bring in three; the fourth mark and each after it says that nothing more wakes", () => {
    const { s, had, said } = dug(8);
    expect(had).toEqual([1, 2, 3, 3, 3, 3, 3, 3]);
    expect([noiseOf(s).marks, arrivedOf(read(s)).length]).toEqual([8, most]);
    expect(said).toBe("The dark heard you, but three things it woke are here or on their way, and nothing more wakes.");
  });

  it("once one of the three falls the next mark wakes again, at the level every mark so far has reached", () => {
    const { s } = dug(8);
    const [first] = arrivedOf(read(s));
    const felled = edit(s, (es) => void (es.enc.enemies = es.enc.enemies.filter((e) => e.uid !== first)));
    expect(has(felled)).toBe(most - 1);
    expect(noiseOf(work(felled, "dug:3").state).told.map((x) => x.level)).toEqual([9]);
  });

  it("says before the Work that nothing would wake, and the leaf charges nothing for noise that wakes nothing", () => {
    const at = (s: GameState) => {
      const es = read(s);
      const view = noise.observe!(es, es.enc.mech!["noise"]!) as unknown as NoiseView;
      return { full: view.full, line: noise.narrate!(view as never, wordsOf(fixture))[0], worth: noise.value!(es, es.enc.mech!["noise"]!, 1) };
    };
    const three = work(dug(8).s, "dug:2").state;
    const two = edit(three, (es) => void (es.enc.enemies = es.enc.enemies.filter((e) => e.uid !== arrivedOf(read(three))[0])));
    expect(at(three)).toEqual({ full: true, line: "Noise: 2 of 3. At 3 the dark hears you, and nothing wakes while so many it woke are here or on their way.", worth: 0 });
    expect(at(two).full).toBe(false);
    expect(at(two).worth).toBeLessThan(0);
  });
});

// Regression (the A3 r1 fixer, 2026-12-12; fights.every-fight-ends, LN30): every mark woke an arrival while any foe
// stood, so a deck whose spikes rang at every Work and whose Cracks felled each arrival a Work or two after it came never
// emptied the room. The King fell and his folk came on for ever (the measuring player's dev seed 1000045 on Hard).
describe("noise.one-a-work: while only the foes the noise woke stand, a mark wakes nothing", () => {
  it("with only an arrival standing, a dig of three marks and wakes nothing, and the fight ends when the arrival falls", () => {
    let s = work(fight("first"), "dug:3").state;
    for (let i = 0; i < 3 && noiseOf(s).arrived === 0; i++) s = work(s, "").state;
    expect(noiseOf(s).arrived).toBe(1);
    // The fight's own foes fall, as a hit on each would take them off, and the arrival is left standing.
    const came = new Set(((noiseOf(s) as NoiseFight).came ?? []).map((c) => c.uid));
    s = edit(s, (es) => void (es.enc.enemies = es.enc.enemies.filter((e) => came.has(e.uid))));
    const quiet = work(s, "dug:3");
    expect(noiseOf(quiet.state)).toMatchObject({ marks: 2, owed: null, told: [] });
    expect(flat(quiet.events).flatMap((e) => (e.e === "mech" && e.ev === "marked" && "told" in e ? [e.told] : []))).toEqual(["The dark heard you, but nothing more comes to this fight."]);
    const next = work(quiet.state, "");
    expect([noiseOf(next.state).told, stirrers(next.events)]).toEqual([[], []]);
    expect(work(next.state, "hit:99").state.run.lastEncounter?.result).toBe("victory");
  });

  // Regression (the A3 r1 fixer, 2026-12-12): priced only at the mark, a ring cost nothing until it passed one and then a
  // whole arrival, so with the noise one short of a mark the searching player laid no edge for 60 Works at the Great Tor.
  it("at the search's leaf, the noise heard toward the next mark costs its share of what that mark would wake, and nothing once the fight's own foes are down", () => {
    const s = work(fight("first"), "dug:2").state;
    const es = read(s);
    const n = noiseOf(s) as NoiseFight;
    const next = arrivalCost(fixture, s.run, n.sends, arrivalLevel(fixture, s.run, n.level0 + n.marks + 1));
    expect([n.marks, n.told.length, n.owed]).toEqual([0, 0, null]);
    expect(noise.value!(es, es.enc.mech!["noise"]!, 1)).toBeCloseTo(-(2 / 3) * next, 6);
    const down = edit(s, (x) => void (x.enc.enemies = []));
    const ed = read(down);
    expect(noise.value!(ed, ed.enc.mech!["noise"]!, 1)).toBeCloseTo(0, 6);
  });

  // Regression (the A3 r1 fixer, 2026-12-12): a wave still to come counted as the fight's own, but a wave holds back
  // while its kind stands up to its number (core rule 55) and the noise sends that kind, so Out of the Lake's eel wave
  // waited on the eels the noise woke while they kept coming (100 turns, Regular dev seed 1003356).
  it("a wave of the fight's own still to come does not keep the dark waking", () => {
    const first = Object.values(fixture.content.cases).find((c) => c.id.endsWith("first"))!;
    const wave = { enemies: [{ enemy: STIRRER, cast: null, ownStep: null }], turn: null, upTo: 1 } as unknown as (typeof first.waves)[number];
    const game: Game = { ...fixture, content: { ...fixture.content, cases: { ...fixture.content.cases, [first.id]: { ...first, waves: [wave] } } } };
    let s = work(fight("first", 7, game), "dug:3", game).state;
    for (let i = 0; i < 3 && noiseOf(s, game).arrived === 0; i++) s = work(s, "", game).state;
    expect([noiseOf(s, game).arrived, read(s, game).enc.waves.map((w) => w.came)]).toEqual([1, [0]]);
    const came = new Set(((noiseOf(s, game) as NoiseFight).came ?? []).map((c) => c.uid));
    s = edit(s, (es) => void (es.enc.enemies = es.enc.enemies.filter((e) => came.has(e.uid))), game);
    expect(noiseOf(work(s, "dug:3", game).state, game)).toMatchObject({ owed: null, told: [] });
  });

  it("while a foe of the fight's own stands, a mark still wakes one", () => {
    const s = work(fight("first"), "dug:3");
    expect(noiseOf(s.state).told).toHaveLength(1);
  });
});

describe("promise 10: what the noise told as a fight is won waits with the act's boss", () => {
  it("promise 10: the told arrival goes on to the boss when the room is cleared, and so does the owed one", () => {
    promise10(noise);
  });

  it("the first decided arm still stands as a switch: a won fight cancels what was told", () => {
    const game = withNoiseTuning(withRisk(noise), { wonFight: "cancels" });
    const once = work(fight("first", 7, game), "dug:3,hit:99", game);
    expect(mechEvents(once.events).filter((e) => e.startsWith("noise."))).toEqual(["noise.marked:1", "noise.neverCame:1"]);
    expect(noiseRunOf(once.state).waits).toBeUndefined();
  });

  it("the third arm is the noise's own: its tuning says the told waits, and its rule says so", () => {
    expect(NOISE_TUNING.wonFight).toBe("waits");
    expect(noise.rules.find((r) => r.id === "noise.won")!.text).toMatch(/^When the room is cleared, what the noise told and had not brought in goes on ahead, .* waits with the act's boss\./);
  });

  it("fork won-fight's other arm (LN36 (3)): what was told comes in as the room would be cleared, the winning Work's dig with it, once a fight", () => {
    promise10Comes(noise);
  });

  it("break: under the other arm, a say that does not hear the winning Work, caught by its example", () => {
    const heardless: Mechanic = { ...noise, cleared: { most: 1, say: (es, s) => noise.cleared!.say(es, s, []) } };
    expect(() => promise10Comes(heardless)).toThrow();
  });

  it("break: under the other arm, a say that adds the winning Work to what was heard, so the turn's end wakes a second, caught by its example", () => {
    const twice: Mechanic = {
      ...noise,
      cleared: {
        most: 1,
        say: (es, s, heard) => {
          noise.cleared!.say(es, s, heard);
          (s as unknown as NoiseState).heard += heard.reduce((a, e) => a + (e.ev === "dug" ? e.n * NOISE_TUNING.ore : 0), 0);
        },
      },
    };
    expect(() => promise10Comes(twice)).toThrow();
  });
});

describe("promise 11: noise writes none of the course's state, and charges once", () => {
  /** Turn 2 with a tell owed and an arrival due now (its roll stated). */
  const billing = (): GameState =>
    edit(work(fight("first", 7), "dug:3").state, (es) => {
      const n = es.enc.mech!["noise"] as unknown as NoiseState;
      n.owed = 2;
      Object.assign(es.run, { forced: { [tellKey(es.enc.key, 2)]: { forced: "index", index: 0 } } });
      es.enc.turn = 3;
    });

  it("promise 11: the course's JSON, and the rows it takes, are the same before and after the noise bills", () => {
    const s = billing();
    const es = read(cloneState(s));
    const payloads = ["", "dug:3", "rang:1", "hit:8", "dug:x"];
    const rows = () => [stubCourse.endTurn!.menu(es), payloads.map((p) => stubCourse.endTurn!.problem(es, p))];
    const before = [courseJson(s), JSON.stringify(rows())];
    noise.hooks.turnStart!(es, es.enc.mech!["noise"]!);
    expect(es.enc.enemies.filter((e) => e.enemy === STIRRER)).toHaveLength(1);
    expect((es.enc.mech!["noise"] as unknown as NoiseState).told).toEqual([{ kind: STIRRER, level: 2, due: 4 }]);
    expect([JSON.stringify([es.enc.mech!["course"], es.run.mech?.["course"] ?? null]), JSON.stringify(rows())]).toEqual(before);
  });

  it("break: the noise freezing a block as it bills stops the step with L62", () => {
    const game = withRisk(freezer());
    const s = work(fight("first", 1, game), "dug:3", game).state;
    expect(() => {
      let t = s;
      for (let i = 0; i < 3; i++) t = work(t, "", game).state;
    }).toThrow(/^L62: the risk module noise wrote the defining module course's state in turnStart/);
  });

  it("break: caught by the gate's check too: a declared write by contractFaults, an undeclared one by its probe", async () => {
    const declared = contractFaults(withRisk(freezer([...noise.writes, "course"])), plan);
    expect(declared.map((f) => [f.code, f.row])).toEqual([["mechanic.risk-writes", "L62"]]);
    const probed = await check.run(withRisk(freezer()), ctx);
    expect([probed.state, probed.faults?.map((f) => [f.code, f.row])]).toEqual(["fail", [["mechanic.risk-wrote", "L62"]]]);
  });

  it("the gate's check passes the noise on the fixture, probe and all", async () => {
    expect(contractFaults(fixture, plan)).toEqual([]);
    const v = await check.run(fixture, ctx);
    expect([v.state, v.faults ?? []]).toEqual(["pass", []]);
  });

  it("charges once: a turn played twice from one state is the same turn, and an arrival that came is not brought again", () => {
    const s = work(fight("first", 2), "dug:3").state;
    const a = step(fixture, s, { t: "endTurn", payload: "" });
    const b = step(fixture, s, { t: "endTurn", payload: "" });
    expect(a.ok && b.ok && JSON.stringify(a.state) === JSON.stringify(b.state)).toBe(true);
    let t = s;
    let came = 0;
    for (let i = 0; i < 5; i++) {
      const r = work(t, "");
      came += stirrers(r.events).length;
      t = r.state;
    }
    expect([came, noiseOf(t).told, noiseOf(t).arrived]).toEqual([1, [], 1]);
  });
});

describe("promise 15: everything heard goes on to the act's count", () => {
  it("promise 15: two fights in a row: the second opens a level higher after twelve ore, and the same after twelve rings", () => {
    promise15(noise);
  });

  it("the count is the act's: carried as each fight closes, and started again at a new act", () => {
    const game = fixture;
    const won = work(fight("first", 7, game), "dug:12,hit:99", game).state;
    expect(noiseRunOf(won)).toMatchObject({ act: 1, count: 12 * NOISE_TUNING.ore + NOISE_TUNING.cell });
    expect(nextFight(noise, "dug:12", 2).noise.level0).toBe(0);
    const es = read(fight("first"));
    Object.assign(es.run, { act: 2 });
    const s = es.enc.mech!["noise"] as unknown as NoiseState;
    expect(noise.run!.close(es, { ...s, heard: 30 } as unknown as Json, { act: 1, count: 120 })).toEqual({ act: 2, count: 30 + NOISE_TUNING.cell });
  });

  // LN28 (2026-12-09, the maintainer; synthesis 12.1): each cell opened adds to the act's count, a harder fight's two
  // where a plain one's adds one. Read from the case's tier as the fight is won, as the course's harder pay reads it.
  it("LN28: a fight won adds its cell to the act's count, one noise for a plain fight and two for a harder one, and nothing heard is needed", () => {
    expect([NOISE_TUNING.cell, NOISE_TUNING.cellHarder]).toEqual([NOISE_TUNING.unit, 2 * NOISE_TUNING.unit]);
    expect(fixture.content.cases[caseId("scaffold_first")]!.tier).toBe("normal");
    expect(fixture.content.cases[caseId("scaffold_pair")]!.tier).toBe("elite");
    const won = (key: string, payload: string): GameState => {
      let s = fight(key, 7);
      for (let i = 0; s.screen.screen === "encounter"; i++) s = work(s, i === 0 ? payload : "hit:99").state;
      expect(s.run.lastEncounter?.result).toBe("victory");
      return s;
    };
    expect(noiseRunOf(won("first", "hit:99"))).toEqual({ act: 1, count: NOISE_TUNING.cell });
    expect(noiseRunOf(won("pair", "hit:99"))).toEqual({ act: 1, count: NOISE_TUNING.cellHarder });
    expect(noiseRunOf(won("pair", "dug:2,hit:99"))).toEqual({ act: 1, count: 2 * NOISE_TUNING.ore + NOISE_TUNING.cellHarder });
  });

  it("break: a ring not carried to the act's count (round 1), caught by promise 15", () => {
    expect(() => promise15(ringNotCarried)).toThrow();
  });

  it("2.10: a fight opened a level up by the act's count tells its next arrival at its opening level and its marks", () => openedAndMarked(noise));

  it("break: an arrival's level that forgets the level the fight opened at, caught by the opened-and-marked example", () => {
    expect(() => openedAndMarked(levelForgot)).toThrow(/expected/);
  });
});

describe("noise.check", () => {
  const kind = fixture.content.enemies[STIRRER]!;
  const withBite = (effect: readonly unknown[]) => ({
    ...fixture,
    content: { ...fixture.content, enemies: { ...fixture.content.enemies, [STIRRER]: { ...kind, pattern: { ...kind.pattern, actions: kind.pattern.actions.map((a) => ({ ...a, effect: effect as never })) } } } },
  });
  const codes = (game: typeof fixture) => noise.check(game).map((f) => f.code);

  it("finds nothing in the fixture", () => {
    expect(noise.check(fixture)).toEqual([]);
  });

  it("break: a noise kind with a rime intent, caught by noise.check: as a flag, a flag with a count, and X4b's mech operation", () => {
    expect(codes(withBite([{ op: "attack", amount: 5, times: 1, flags: ["rime"] }]))).toEqual(["rime"]);
    expect(codes(withBite([{ op: "attack", amount: 5, times: 1, flags: ["batter", "rime:2"] }]))).toEqual(["rime"]);
    expect(codes(withBite([{ op: "attack", amount: 5, times: 1 }, { op: "mech", id: "course", ev: "rime", n: 1 }]))).toEqual(["rime"]);
    expect(codes(withBite([{ op: "attack", amount: 5, times: 1, flags: ["batter", "reach"] }]))).toEqual([]);
  });

  it("a case's data must parse and its kind exist; the pack must state Rise; a tell must show before its arrival", () => {
    const cases = fixture.content.cases;
    const first = Object.values(cases)[0]!;
    const withCase = (mech: Json | undefined) => ({ ...fixture, content: { ...fixture.content, cases: { ...cases, [first.id]: { ...first, mech: mech === undefined ? undefined : { noise: mech } } } } });
    expect(codes(withCase(undefined))).toEqual(["case"]);
    expect(codes(withCase({ sends: STIRRER, blocks: 2 }))).toEqual(["case"]);
    expect(codes(withCase({ sends: "scaffold_nobody" }))).toEqual(["kind"]);
    expect(codes({ ...fixture, statuses: CLASSIC_STATUSES })).toEqual(["rise"]);
    expect(codes(withNoiseTuning(fixture, { delay: [0, 1] }))).toEqual(["tuning"]);
    expect(codes(withNoiseTuning(fixture, { delay: [2, 1] }))).toEqual(["tuning"]);
    expect(codes(withNoiseTuning(fixture, { cell: -1 }))).toEqual(["tuning"]);
    expect(codes(withNoiseTuning(fixture, { cellHarder: 1.5 }))).toEqual(["tuning"]);
    expect(codes(withNoiseTuning(fixture, { wonFight: "later" }))).toEqual(["tuning"]);
    expect(codes(withNoiseTuning(fixture, { wonFight: "comes" }))).toEqual([]);
    expect(codes(withNoiseTuning(fixture, { waitTurn: 1 }))).toEqual(["tuning"]);
  });
});

describe("the noise's worth at the search's leaf (X4b value)", () => {
  it("prices an arrival told or owed at what the leaf charges for the same enemy standing: the leaf's own prices", () => {
    expect(LEAF_PRICES).toEqual({ enemyHp: EVAL_WEIGHTS.enemyHp, enemyAlive: EVAL_WEIGHTS.enemyAlive, hitBonus: -EVAL_WEIGHTS.enemyStatus.grit });
    const run = fight("first").run;
    expect([arrivalCost(fixture, run, STIRRER, 1), arrivalCost(fixture, run, STIRRER, 2)]).toEqual([0.6 * 20 + 4, 0.6 * 26 + 4 + 1.5 * 2]);
  });

  it("is minus each arrival told and owed; once the fight is won, minus the one who waits with the boss, a level heavier for the other; and changes nothing it reads", () => {
    const s = edit(work(fight("first", 7), "dug:3").state, (es) => void ((es.enc.mech!["noise"] as unknown as NoiseState).owed = 2));
    const es = read(s);
    const before = JSON.stringify(s);
    const cost = arrivalCost(fixture, s.run, STIRRER, 1) + arrivalCost(fixture, s.run, STIRRER, 2);
    expect(noise.value!(es, es.enc.mech!["noise"]!)).toBeCloseTo(-cost, 9);
    expect(JSON.stringify(s)).toBe(before);
    const won = edit(s, (x) => void (x.enc.outcome = "victory"));
    expect(noise.value!(read(won), read(won).enc.mech!["noise"]!)).toBeCloseTo(-arrivalCost(fixture, s.run, STIRRER, 2), 9);
    expect(noise.value!(read(fight("first")), read(fight("first")).enc.mech!["noise"]!)).toBe(0);
  });

  /** The ore the searching player digs in the pack's Fell fight `n` with the slate starter, on a run seed. */
  function oreDug(game: typeof pack, n: number, runSeed: number): number {
    const player = makeBot(game, { bot: "t2" });
    player.reset();
    let s: GameState = encounterState(game, { caseId: fightId(n), difficulty: "regular", soured: false, deck: STARTER.map((k) => ({ card: kindId(k), upgraded: true, tier: 1 })), relics: [], flags: [], hp: 70 }, runSeed);
    let dug = 0;
    for (let i = 0; s.screen.screen === "encounter"; i++) {
      if (i > 300) throw new Error(`fight ${n}: no end`);
      const l = legalAction(game, s, player.decide(observe(game, s), publicModel(game, s)).key);
      if (l === null) throw new Error("the player chose an action that is not legal");
      const r = step(game, s, l.action, { events: true });
      if (!r.ok) throw new Error("a legal action was refused");
      for (const e of flat(r.events)) if (e.e === "mech" && e.by === "course" && e.ev === "dug") dug += e.n;
      s = r.state;
    }
    return dug;
  }

  // T5 r2's starter (the Cairn and Drive Home) wins some of the Fell's first fights on their first turn, before any dig,
  // so the fights read here are the ones that last: the Bread Store, Three Wolves, the Ice Cave and the Great Tor.
  // A1 (LN112): the pack prices ore at three times the leaf's own price (`tuning.runWorth` 3), and at that price the
  // searching player digs each of these seams whole with or without the noise's value (4 ore a fight both ways, the
  // run's results/A1/r1/p0/unit-4-noise.md). So the noise's price is read where ore is priced at the leaf's own: there
  // it halves the dig (16 ore against 32).
  // As shipped, at runWorth 3, the noise's value moves no dig on these fights (A1 r1 verifier finding 9): A2 weighs the
  // noise against the run's price of ore (LN112, LN43). This test reads the term itself, at the leaf's own price.
  it("at the leaf's own price of ore, without the noise's value the searching player digs every longer Fell fight; with it, it holds back the dig that would wake the dark", () => {
    const own = { ...pack, content: { ...pack.content, tuning: { ...pack.content.tuning, runWorth: 1 } } };
    const { value: _priced, ...unpriced } = noise;
    const deaf = { ...own, rules: { ...own.rules, mechanics: { ...own.rules.mechanics, risk: unpriced } } };
    const fights = [3, 5, 6, 7].flatMap((n) => [1, 2].map((runSeed) => ({ n, runSeed })));
    const heard = fights.map((f) => oreDug(own, f.n, f.runSeed));
    const deafDug = fights.map((f) => oreDug(deaf, f.n, f.runSeed));
    expect(deafDug.every((d) => d > 0)).toBe(true);
    expect(heard.reduce((a, d) => a + d, 0)).toBeLessThan(deafDug.reduce((a, d) => a + d, 0));
    expect(fights.some((_, i) => heard[i]! < NOISE_TUNING.mark && deafDug[i]! >= NOISE_TUNING.mark)).toBe(true);
  }, 120_000);
});

describe("the noise's words", () => {
  const tell = (ev: string, n: number, by = "noise") => noise.tell!({ by, ev, n } satisfies MechEvent, wordsOf(fixture));

  // Regression (T4 round 3): the rule quoted a tell the noise no longer says ("Something stirs past the light."), and
  // named the meadow by the last story's word.
  it("its rule quotes the tell the screen shows, and names the meadow by this world's word", () => {
    const bill = noise.rules.find((r) => r.id === "noise.bill")!.text;
    expect(bill).toContain(`"${tell("told", 1)}"`);
    expect(bill).toContain("on the meadow it comes in behind the front");
  });

  it("tells its events in the story's words, and leaves the course's to the course", () => {
    expect(tell("told", 2)).toBe("Something stirs out in the dark, and it is coming.");
    expect([tell("marked", 1), tell("arrived", 1), tell("arrived", 3), tell("neverCame", 1), tell("waits", 2)]).toEqual([
      "The dark heard you.",
      "Something comes in out of the dark.",
      "Something comes in out of the dark, heavier for all the noise.",
      "What stirred in the dark never came.",
      "2 things that stirred in the dark go on ahead. They wait with the act's boss.",
    ]);
    expect([tell("dug", 3, "course"), tell("unknown", 1)]).toEqual([null, null]);
  });

  it("the text game's narration prints the noise's own words for its events", () => {
    const s0 = fight("first");
    const { state, events } = work(s0, "dug:3");
    const lines = narrate(events, observe(fixture, s0), observe(fixture, state));
    expect(lines).toEqual(expect.arrayContaining(["The dark heard you.", "Something stirs out in the dark, and it is coming."]));
    expect(lines.some((l) => l.startsWith("noise:"))).toBe(false);
  });

  it("the text game shows the rings, the tell owed, and what is told", () => {
    const owed = renderObservation(observe(fixture, edit(fight("first"), (es) => void ((es.enc.mech!["noise"] as unknown as NoiseState).owed = 1))));
    expect(owed).toContain("Noise: 0 of 3. At 3 the dark hears you, and a Stirrer (20 health) wakes.");
    expect(owed).toContain("Next turn a Stirrer (20 health) starts toward you.");
  });

  it("states one rule a part, each with its text", () => {
    expect(noise.rules.map((r) => r.id)).toEqual(["noise.heard", "noise.hush", "noise.mark", "noise.bill", "noise.one-a-work", "noise.draws-in", "noise.level", "noise.held-back", "noise.won", "noise.waits", "noise.act-count"]);
    expect(noise.rules.every((r) => r.text.length > 0)).toBe(true);
  });
});


// ---------------------------------------------------------------------------------------------------------------------
// A3 r1 (part P-noise): the pool's side of the noise. Hush heard as the course's `hushed`, each arrival recorded by its
// uid, and the noise keepsakes read by id at their points (content/pool/skeleton.ts `KEEPSAKE_POOL`, `noise@<point>`),
// on the fixture with the keepsakes in its content and Cracks in its statuses.

/** Bottomless Sack and Night's Bargain are P-keepsakes's; the fixture holds a bare relic of each, which the noise reads by id. */
const SIDE: readonly RelicDef[] = (["bottomless", "bargain"] as const).map((k) => ({ id: keepsakeId(k), name: KEEPSAKE_POOL[k].name, rarity: "boss", passives: { triggers: [], statics: [] } }));
const MUFFLE = "delve_muffle" as CardId;
const kept: Game = {
  ...fixture,
  content: { ...fixture.content, relics: { ...fixture.content.relics, ...indexById([...NOISE_KEEPSAKES, ...SIDE]) }, cards: { ...fixture.content.cards, [MUFFLE]: pack.content.cards[MUFFLE]! } },
  statuses: [...fixture.statuses!, { id: CRACKS, behaviour: "overTime", ticks: "never", name: "Cracks" }],
};

/** A fight of the fixture holding `keys`, with a Muffle in the deck beside the scaffold's starter. */
function holding(keys: readonly (NoiseKeepsake | "bottomless" | "bargain")[], key = "first", runSeed = 7, game: Game = kept): GameState {
  const deck = [...fixture.content.starterDeck, MUFFLE].map((card) => ({ card, upgraded: false }));
  return encounterState(game, { caseId: caseId(`scaffold_${key}`), difficulty: "regular", soured: false, deck, relics: keys.map(keepsakeId), flags: [], hp: 60 }, runSeed);
}

const fightOf = (s: GameState, game: Game = kept): NoiseFight => noiseOf(s, game) as NoiseFight;
/** The levels of the arrivals told and owed: after a turn's end the next turn's start has shown its tell. */
const toldLevels = (s: GameState, game: Game = kept): number[] => [...fightOf(s, game).told.map((x) => x.level), ...(fightOf(s, game).owed === null ? [] : [fightOf(s, game).owed!])];
/** Plays empty turns until a told arrival is in; the state then. */
function untilCame(s: GameState, game: Game = kept): GameState {
  for (let i = 0; i < 4; i++) {
    if ((fightOf(s, game).came ?? []).length > 0) return s;
    s = work(s, "", game).state;
  }
  throw new Error("no told arrival came in four turns");
}
/** Wins the fight from `s`. */
function win(s: GameState, game: Game = kept): GameState {
  for (let i = 0; s.screen.screen === "encounter"; i++) {
    if (i > 10) throw new Error("the fight did not end");
    s = work(s, "hit:99", game).state;
  }
  expect(s.run.lastEncounter?.result).toBe("victory");
  return s;
}

describe("A3 r1 S43: Hush lowers the fight's noise, as its Work ends", () => {
  it("a hush is summed with its Work's noise wherever it lies, so dig 2 and hush 3 from nothing leave nothing and wake nothing", () => {
    const s = work(fight("first"), "hushed:3,dug:2").state;
    expect([noiseOf(s).heard, noiseOf(s).marks, toldLevels(s, fixture)]).toEqual([0, 0, []]);
    const t = work(fight("first"), "dug:4,hushed:1").state;
    expect([noiseOf(t).heard, noiseOf(t).marks, toldLevels(t, fixture)]).toEqual([30, 1, [1]]);
  });

  it("it never takes back a time the dark heard you: after a mark the count falls no lower than where the mark left it", () => {
    const s = work(work(fight("first"), "dug:4").state, "hushed:3").state;
    expect([noiseOf(s).heard, noiseOf(s).marks]).toEqual([30, 1]);
    // And the next mark is three noise on, not more.
    expect(noiseOf(work(s, "dug:3").state).marks).toBe(2);
  });

  it("what it takes off is off the act's count too", () => {
    const won = work(fight("first", 7), "dug:2,hushed:1,hit:99").state;
    expect(noiseRunOf(won)).toEqual({ act: 1, count: NOISE_TUNING.ore + NOISE_TUNING.cell });
  });

  it("the course's port says a hush as the course's `hushed`, which the noise hears as the Work ends", () => {
    const hushing: Mechanic = { ...stubCourse, hooks: { turnEnd: (es, s, end) => (stubCourse.hooks.turnEnd!(es, s, end), noisePort(es).hush(3)) } };
    const game = withRisk(noise, hushing);
    const r = work(fight("first", 7, game), "dug:3", game);
    expect(mechEvents(r.events)).toEqual(["course.dug:3", "course.hushed:3"]);
    expect([noiseOf(r.state, game).heard, noiseOf(r.state, game).owed]).toEqual([0, null]);
  });
});

describe("A3 r1 S44 and the port: each arrival is recorded, and the course reads the marks and the arrivals", () => {
  it("an arrival that came is recorded by its uid and level; the port names it while it stands and not once it falls", () => {
    const s = untilCame(work(fight("first"), "dug:3").state, fixture);
    const came = fightOf(s, fixture).came!;
    expect(came).toHaveLength(1);
    expect(came[0]!.level).toBe(1);
    const es = read(s);
    expect([noisePort(es).marks(), marksOf(es)]).toEqual([1, 1]);
    expect(noisePort(es).arrived()).toEqual([came[0]!.uid]);
    expect(es.enc.enemies.map((e) => e.uid)).toContain(came[0]!.uid);
    const felled = edit(s, (x) => void (x.enc.enemies = x.enc.enemies.filter((e) => e.uid !== came[0]!.uid)));
    expect(arrivedOf(read(felled))).toEqual([]);
  });

  it("a foe the room began with is not an arrival", () => {
    const es = read(fight("first"));
    expect(es.enc.enemies.length).toBeGreaterThan(0);
    expect(arrivedOf(es)).toEqual([]);
  });
});

describe("A3 r1: the noise keepsakes, each at its point", () => {
  it("each is written as the skeleton says, with no passives and its words from the number the noise reads (T10)", () => {
    const mine = Object.entries(KEEPSAKE_POOL).filter(([, k]) => k.part === "P-noise");
    expect(NOISE_KEEPSAKES.map((r) => [r.id, r.name, r.rarity])).toEqual(mine.map(([key, k]) => [`delve_${key}`, k.name, k.rarity]));
    for (const r of NOISE_KEEPSAKES) expect([r.id, r.passives, typeof r.says]).toEqual([r.id, { triggers: [], statics: [] }, "string"]);
    const says = (key: NoiseKeepsake) => noiseKeepsake(key).says!;
    expect(says("loudhammer")).toContain(`${NOISE_TUNING.loudGuard} Guard`);
    expect(says("crackedbell")).toContain(`${NOISE_TUNING.bellCracks} Cracks`);
    expect(says("ropebell")).toContain(`${NOISE_TUNING.ropeOre} ore`);
    expect(says("toll")).toContain(`${NOISE_TUNING.tollGold} gold`);
  });

  it("Felt Boots (noise@mark): the fight's first mark wakes nothing and says so; the next one wakes as ever", () => {
    const r = work(holding(["feltboots"]), "dug:3", kept);
    expect([fightOf(r.state).marks, toldLevels(r.state)]).toEqual([1, []]);
    expect(flat(r.events).some((e) => e.e === "mech" && e.ev === "marked" && "told" in e && e.told === sparedWords(1))).toBe(true);
    const again = work(r.state, "dug:3", kept).state;
    expect([fightOf(again).marks, toldLevels(again)]).toEqual([2, [2]]);
    // Without the boots the first mark wakes one.
    expect(toldLevels(work(holding([]), "dug:3", kept).state)).toEqual([1]);
  });

  it("Loud Hammer (noise@mark): Guard for each mark the Work passed", () => {
    // Guard lasts through the foes' turn, so it is read where it is gained: Wren's block events of the turn's end.
    const gained = (keys: readonly NoiseKeepsake[], payload: string) =>
      flat(work(holding(keys), payload, kept).events).flatMap((e) => (e.e === "block" && e.unit.unit === "player" && e.delta > 0 ? [e.delta] : []));
    expect(gained(["loudhammer"], "dug:3")).toEqual([NOISE_TUNING.loudGuard]);
    expect(gained(["loudhammer"], "dug:6")).toEqual([2 * NOISE_TUNING.loudGuard]);
    expect(gained(["loudhammer"], "dug:2")).toEqual([]);
    expect(gained([], "dug:3")).toEqual([]);
  });

  it("Cracked Bell (noise@mark): every foe gains Cracks for each mark; the noise's check asks the pack to state Cracks", () => {
    const s = work(holding(["crackedbell"]), "dug:3", kept).state;
    const foes = read(s, kept).enc.enemies;
    expect(foes.length).toBeGreaterThan(0);
    for (const e of foes) expect((e.statuses as StatusStacks)[CRACKS]).toBe(NOISE_TUNING.bellCracks);
    expect(noise.check(kept)).toEqual([]);
    expect(noise.check({ ...kept, statuses: fixture.statuses! }).map((f) => f.code)).toEqual(["cracks"]);
  });

  it("Listening Stick (noise@told): what wakes comes a level lighter, and the rim shows the next two", () => {
    const s = work(holding(["listening"]), "dug:6", kept).state;
    expect(toldLevels(s)).toEqual([2 - NOISE_TUNING.stickLower]);
    const v = observe(kept, holding(["listening"])).screen;
    const view = (v as { readonly mech?: Readonly<Record<string, Json>> }).mech?.["noise"] as unknown as NoiseView;
    expect([view.next.level, view.after?.level]).toEqual([1, 2 - NOISE_TUNING.stickLower]);
    expect(renderObservation(observe(kept, holding(["listening"])))).toContain("The time after that, a Stirrer");
    expect((observe(kept, holding([])).screen as { readonly mech?: Readonly<Record<string, Json>> }).mech?.["noise"]).toMatchObject({ after: null });
  });

  it("Night's Bargain's noise side: every arrival comes two levels higher, and the rim shows it so", () => {
    expect(toldLevels(work(holding(["bargain"]), "dug:3", kept).state)).toEqual([1 + NOISE_TUNING.bargainLevels]);
    expect(arrivalLevel(kept, holding(["bargain", "listening"]).run, 1)).toBe(1 + NOISE_TUNING.bargainLevels - NOISE_TUNING.stickLower);
    const view = (observe(kept, holding(["bargain"])).screen as { readonly mech?: Readonly<Record<string, Json>> }).mech?.["noise"] as unknown as NoiseView;
    expect(view.next.level).toBe(1 + NOISE_TUNING.bargainLevels);
  });

  it("Bottomless Sack's noise side: every fight opens a level higher, with its tell on the first turn, which no earlier fight carried", () => {
    const s = holding(["bottomless"]);
    expect([fightOf(s).level0, toldLevels(s)]).toEqual([NOISE_TUNING.sackLevels, [NOISE_TUNING.sackLevels]]);
    const view = (observe(kept, s).screen as { readonly mech?: Readonly<Record<string, Json>> }).mech?.["noise"] as unknown as NoiseView;
    expect(view.carried).toBe(0);
    expect([fightOf(holding([])).level0, toldLevels(holding([]))]).toEqual([0, []]);
  });

  it("Sacking Cloth (noise@actCount): the rings' noise stays in the fight, and dug ore's goes on to the act's count", () => {
    const won = win(work(holding(["cloth"]), "dug:1,rang:2", kept).state);
    expect(noiseRunOf(won)).toMatchObject({ act: 1, count: NOISE_TUNING.ore + NOISE_TUNING.cell });
    const plain = win(work(holding([]), "dug:1,rang:2", kept).state);
    expect(noiseRunOf(plain)).toMatchObject({ act: 1, count: NOISE_TUNING.ore + 2 * NOISE_TUNING.ring + NOISE_TUNING.cell });
  });

  it("Toll Jar and Rope and Bell (noise@arrivalFelled): a won fight pays for each foe the noise woke, by its level and by the head", () => {
    const s = untilCame(work(holding(["toll", "ropebell"]), "dug:6", kept).state);
    const level = fightOf(s).came![0]!.level;
    expect(level).toBe(2);
    // The same fight won without the jar pays the case's own gold alone.
    const plain = untilCame(work(holding(["ropebell"]), "dug:6", kept).state);
    expect(win(s).run.gold - win(plain).run.gold).toBe(NOISE_TUNING.tollGold * level);
    // The ore is the course's to pay (L62): the noise says how much as the fight closes, once its arrivals are down.
    const closing = edit(s, (x) => void (x.enc.enemies = []), kept);
    expect(noiseOre(read(closing, kept))).toBe(NOISE_TUNING.ropeOre);
    expect(noiseOre(read(s, kept))).toBe(0);
    expect(noiseOre(read(edit(untilCame(work(holding([]), "dug:6", kept).state), (x) => void (x.enc.enemies = []), kept), kept))).toBe(0);
  });

  it("Rings of Felt (noise@ring): in a Work with a Muffle laid, no ring is heard; dug ore still is", () => {
    const s = holding(["felt"]);
    const es = read(s, kept);
    const muffle = Object.values(es.run.deck).find((c) => c.card === MUFFLE)!.uid;
    const work1 = [{ by: "course", ev: "fired", n: 1, about: { card: muffle } }, { by: "course", ev: "rang", n: 2 }, { by: "course", ev: "dug", n: 1 }] satisfies MechEvent[];
    expect(workNoise(es, NOISE_TUNING, work1)).toEqual({ units: NOISE_TUNING.ore, rings: 0 });
    // No Muffle laid, or no Rings of Felt: the rings are heard.
    expect(workNoise(es, NOISE_TUNING, work1.slice(1))).toEqual({ units: NOISE_TUNING.ore + 2 * NOISE_TUNING.ring, rings: 2 * NOISE_TUNING.ring });
    expect(workNoise(read(holding([]), kept), NOISE_TUNING, work1)).toEqual({ units: NOISE_TUNING.ore + 2 * NOISE_TUNING.ring, rings: 2 * NOISE_TUNING.ring });
  });

  // A4 r2 integrator (2026-12-19; LN443, LN448): Rings of Felt and Sacking Cloth said "cards", and each reads every ring
  // the Work makes, a keepsake's among them: Double Hook's ring is the course's `rang` with no card (keepsakes.ts `ring`).
  it("Rings of Felt and Sacking Cloth say that a keepsake's ring is one they read, as the noise reads it", () => {
    const s = holding(["felt"]);
    const es = read(s, kept);
    const muffle = Object.values(es.run.deck).find((c) => c.card === MUFFLE)!.uid;
    const hook = [{ by: "course", ev: "fired", n: 1, about: { card: muffle } }, { by: "course", ev: "rang", n: 1 }] satisfies MechEvent[];
    expect(workNoise(es, NOISE_TUNING, hook)).toEqual({ units: 0, rings: 0 });
    const says = (key: NoiseKeepsake): string => pack.content.relics[keepsakeId(key) as keyof typeof pack.content.relics]!.says ?? "";
    expect([says("felt"), says("cloth")].map((w) => /\bkeepsake\b/.test(w))).toEqual([true, true]);
    const carried = win(work(holding(["cloth"]), "rang:1", kept).state);
    expect(noiseRunOf(carried)).toEqual({ act: 1, count: NOISE_TUNING.cell });
  });
});
