// `noise`, delve's risk module (mechanics/noise/index.ts), on its fixture (helpers/noise-fixture.ts): the scaffold's
// pack under a stand-in course whose payload names the events it emits. Each promise of the plan the noise keeps
// (synthesis 16.2: 8, 9, 10, 11 at the module's level, 15) is an example written as a function of the risk module, so
// each deliberate break of 16.3 runs the same example on a planted copy and is caught.

import { describe, expect, it } from "vitest";
import type { CardId, EventBlock, Game, GameState, Json, LogEntry, Mechanic, MechEvent, RelicDef, StatusStacks } from "../../../packages/core/src/index.ts";
import { CLASSIC_STATUSES, addEnemy, arrivalOrigin, caseId, cloneState, createLog, endTurnPlan, endTurnThroughEnemyTurn, indexById, legalAction, observe, startEncounter, step, wordsOf } from "../../../packages/core/src/index.ts";
import { narrate, renderObservation } from "../../../packages/protocol/src/index.ts";
import { EVAL_WEIGHTS, encounterState, makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import check, { contractFaults } from "../../../packages/lint/src/mechanic/contract.ts";
import type { Ctx } from "../../../packages/lint/src/types.ts";
import { plan } from "../bible/plan.ts";
import type { NoiseFight, NoiseView } from "../mechanics/noise/index.ts";
import { CRACKS, LEAF_PRICES, RISE, arrivalCost, arrivalLevel, marksOf, noise, noiseOre, oneOf, stirWords, weightOf, workNoise } from "../mechanics/noise/index.ts";
import type { NoiseKeepsake, NoiseSide } from "../mechanics/noise/keepsakes.ts";
import { NOISE_KEEPSAKES, keepsakeId, noiseKeepsake } from "../mechanics/noise/keepsakes.ts";
import { cameLate } from "../mechanics/course/foes/arrive.ts";
import { noisePort } from "../mechanics/course/ops/noise.ts";
import { KEEPSAKE_POOL } from "../content/pool/skeleton.ts";
import { NOISE_TUNING } from "../mechanics/noise/tuning.ts";
import { preview } from "../mechanics/course/forecast.ts";
import type { NoiseRun, NoiseState } from "../mechanics/types.ts";
import { NOISE } from "../mechanics/types.ts";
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
 * The bill's timing (`noise.bill`): a dig of three on turn 1 wakes who sleeps by the seam. He is in as that Work ends, in
 * front of the rest. Returns that turn's events and the state at turn 2's start.
 */
function billed(risk: Mechanic, runSeed: number): { readonly events: readonly EventBlock[]; readonly state: GameState } {
  const game = withRisk(risk);
  const t1 = work(fight("first", runSeed, game), "dug:3", game);
  expect(byBlock(t1.events, "endTurn")["End of turn 1"]).toEqual(["course.dug:3", "noise.marked:1", "noise.arrived:1"]);
  expect(stirrers(t1.events)).toHaveLength(1);
  expect(read(t1.state, game).enc.enemies[0]!.enemy).toBe(STIRRER);
  return t1;
}

/** L117 (2.10, the chassis's rule 54): an arrival is just in, sits out the foes' turn of the turn it came in, and acts in the next. */
function sitsOut(risk: Mechanic, t: { readonly events: readonly EventBlock[]; readonly state: GameState }): void {
  expect(acted(t.events, "Stirrer")).toBe(false);
  expect(acted(work(t.state, "", withRisk(risk)).events, "Stirrer")).toBe(true);
}

/** Promise 8: the Work that made the noise brings in who it woke, and he does not act that turn. */
const promise8 = (risk: Mechanic, runSeed: number): void => sitsOut(risk, billed(risk, runSeed));

/**
 * Promise 9 (`noise.one-a-work`, `noise.level`): a dig of six passes two marks. The row's forecast names the mark it
 * reaches before Work; one arrival comes, at level 2, and each of its hits is `hitPerLevel` heavier.
 */
function promise9(risk: Mechanic): void {
  const game = withRisk(risk);
  const s0 = fight("first", 7, game);
  expect(endTurnPlan(game, s0, "dug:6")?.mech).toEqual([
    { by: "course", ev: "dug", n: 6 },
    { by: "noise", ev: "marked", n: 2 },
    { by: "noise", ev: "arrived", n: 2 },
  ]);
  const t1 = work(s0, "dug:6", game);
  let s = t1.state;
  const came: unknown[] = [...stirrers(t1.events)];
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
 * Promise 10 (`noise.won`, 2026-12-22): who the winning Work woke waits with the act's boss. The cleared room does not
 * bring him in, `waits` says so, and the run holds him. So a dig on the winning Work is not free. Who was in already fell
 * with the rest, and nobody waits for it.
 */
function promise10(risk: Mechanic): void {
  const game = withRisk(risk);
  const once = work(fight("first", 7, game), "dug:3,hit:99", game);
  expect(once.state.run.lastEncounter?.result).toBe("victory");
  expect(stirrers(once.events)).toEqual([]);
  expect(mechEvents(once.events).filter((e) => e.startsWith("noise."))).toEqual(["noise.marked:1", "noise.waits:1"]);
  expect(noiseRunOf(once.state).waits).toEqual({ kind: STIRRER, level: 1 });
  const felled = work(work(fight("first", 7, game), "dug:3", game).state, "hit:99", game);
  expect(felled.state.run.lastEncounter?.result).toBe("victory");
  expect(noiseRunOf(felled.state).waits).toBeUndefined();
}

/**
 * Promise 10 under fork won-fight's other arm (`wonFight` "comes", LN36 (3)): who the winning Work woke comes in as the
 * room would be cleared, and the room is cleared when he falls. The turn's end hears the same Work without waking a second.
 */
function promise10Comes(risk: Mechanic): void {
  const game = withNoiseTuning(withRisk(risk), { wonFight: "comes" });
  const once = work(fight("first", 7, game), "dug:3,hit:99", game);
  expect(once.state.screen.screen).toBe("encounter");
  expect(mechEvents(once.events).filter((e) => e.startsWith("noise."))).toEqual(["noise.marked:1", "noise.arrived:1"]);
  expect(noiseOf(once.state, game)).toMatchObject({ marks: 1, owed: null, told: [], arrived: 1 });
  // He is just in: he sits out this turn's foes' turn, so the next Work can fell him and end the fight.
  expect(work(once.state, "hit:99", game).state.run.lastEncounter?.result).toBe("victory");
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
 * (LN28). After eleven ore and the cell the next fight opens a noise level higher, and nobody comes for that alone; the
 * same after eleven rings; after ten and the cell, or the cell alone, it does not.
 */
function promise15(risk: Mechanic): void {
  expect(CELL).toBe(1);
  const times = (n: number, ev: string) => Array.from({ length: n }, () => `${ev}:1`).join(",");
  for (const heard of ["dug:11", times(11, "rang"), times(11, "dug"), "dug:12"]) {
    const next = nextFight(risk, heard);
    expect([next.noise.level0, next.noise.told, next.noise.owed]).toEqual([1, [], null]);
    expect(next.events.filter((e) => e.startsWith("noise."))).toEqual([]);
  }
  for (const heard of ["", "dug:10", "dug:6,rang:1,rang:1,rang:1,rang:1"]) {
    const next = nextFight(risk, heard);
    expect([next.noise.level0, next.noise.told]).toEqual([0, []]);
  }
}

/**
 * 2.10 (`noise.level`): a fight's level is the level it opened at and its marks. A fight the act's count opened at
 * level 1 that passes a mark wakes its sleeper at level 2 (LN23 (3)'s bill reads exactly this).
 */
function openedAndMarked(risk: Mechanic): void {
  const game = withRisk(risk);
  const won = work(fight("first", 7, game), "dug:12,hit:99", game).state;
  const s: GameState = { ...cloneState(won), screen: { screen: "board" } };
  startEncounter({ game, state: s, log: createLog(false) }, { caseId: caseId("scaffold_pair"), soured: false, street: null });
  expect(noiseOf(s, game).level0).toBe(1);
  expect(mechEvents(work(s, "dug:3", game).events).filter((e) => e.startsWith("noise."))).toEqual(["noise.marked:2", "noise.arrived:2"]);
}

// ---------------------------------------------------------------------------------------------------------------------
// Planted copies of the noise, one a deliberate break (16.3).

/** An arrival at the fight's marks alone: the level the act's count opened the fight at is forgotten. */
const levelForgot: Mechanic = {
  ...noise,
  init: (es, run) => ({ ...(noise.init!(es, run) as { readonly [k: string]: Json }), level0: 0 }),
};

/** An arrival held a turn as if a door were braced in every Work. */
const late: Mechanic = {
  ...noise,
  hooks: { ...noise.hooks, turnEnd: (es, s, end) => noise.hooks.turnEnd!(es, s, { ...end, heard: [...end.heard, { by: "course", ev: "barred", n: 1 }] }) },
};

/** An arrival that acts in the turn it comes in. */
const eager: Mechanic = {
  ...noise,
  hooks: {
    ...noise.hooks,
    turnEnd: (es, s, end) => {
      const was = new Set(es.enc.enemies.map((e) => e.uid));
      noise.hooks.turnEnd!(es, s, end);
      for (const e of es.enc.enemies) if (!was.has(e.uid)) e.justIn = false;
    },
  },
};

/** A crowd: one arrival for each mark a Work passed, not one a Work. */
const crowd: Mechanic = {
  ...noise,
  hooks: {
    ...noise.hooks,
    turnEnd: (es, s, end) => {
      const n = s as unknown as NoiseState;
      const was = [n.arrived, n.marks] as const;
      noise.hooks.turnEnd!(es, s, end);
      if (n.arrived > was[0]) for (let i = 1; i < n.marks - was[1]; i++) addEnemy(es, STIRRER, { origin: arrivalOrigin(es, STIRRER), cast: null, ownStep: null, from: null });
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
      turnEnd: (es, s, end) => {
        const was = (s as unknown as NoiseState).arrived;
        noise.hooks.turnEnd!(es, s, end);
        if ((s as unknown as NoiseState).arrived > was) (es.enc.mech!["course"] as unknown as StubCourse).rime = { n: 1, until: es.enc.turn };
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
    expect(after("dug:3").events).toEqual(["noise.marked:1", "noise.arrived:1"]);
    expect(after("dug:1,rang:1,rang:1").noise.marks).toBe(1);
  });

  it("noise is counted in units, so a ring can be part of one: at one and a half a ring, two rings make a mark", () => {
    const loud = withNoiseTuning(fixture, { ring: 15 });
    expect(after("rang:1", loud).noise.marks).toBe(0);
    expect(after("rang:1,rang:1", loud).noise.marks).toBe(1);
    expect(after("rang:1,rang:1", fixture).noise.marks).toBe(0);
  });
});

describe("promise 8: noise bills as the Work that made it ends", () => {
  it("promise 8: a dig of three on turn 1 brings in who sleeps by the seam, in front of the rest, whatever the seed; he sits that foes' turn out and acts in the next", () => {
    for (const n of SEEDS) promise8(noise, n);
  });

  it("a braced door holds who that Work woke until the next turn starts, and he sits that turn's foes' turn out", () => {
    const braced = work(fight("first", 7), "barred:1,dug:3");
    expect(byBlock(braced.events, "endTurn")["End of turn 1"]).toEqual(["course.barred:1", "course.dug:3", "noise.marked:1"]);
    expect(byBlock(braced.events, "turnStart")["Turn 2"]).toEqual(["noise.arrived:1"]);
    expect(flat(braced.events).flatMap((e) => (e.e === "mech" && e.ev === "marked" && "told" in e ? [e.told] : []))).toEqual(["The dark heard you. The door holds it for a turn."]);
    const next = work(braced.state, "");
    expect([acted(next.events, "Stirrer"), acted(work(next.state, "").events, "Stirrer")]).toEqual([false, true]);
  });

  it("break: an arrival a turn late, caught by promise 8", () => {
    expect(() => promise8(late, 1)).toThrow();
  });

  it("break: an arrival that acts the turn it comes in, caught by promise 8 (its timing is right)", () => {
    const t = billed(eager, 1);
    expect(() => sitsOut(eager, t)).toThrow();
  });

  // 2026-12-22: until then a mark owed a tell, shown as the next turn started, and who it told came a turn or two after.
  it("a fight saved with a tell owed or shown goes on: who was told comes in on the turn the save holds, and the owed one as the next turn starts", () => {
    const old = (n: Partial<NoiseState>) => edit(fight("first", 7), (es) => void Object.assign(es.enc.mech!["noise"] as object, { marks: 1, heard: 30, ...n }));
    const came = (s: GameState) => noiseOf(work(s, "").state).arrived;
    expect(came(old({ told: [{ kind: STIRRER, level: 1, due: 2 }] }))).toBe(1);
    expect(came(old({ told: [{ kind: STIRRER, level: 1, due: 3 }] }))).toBe(0);
    expect(came(old({ owed: 1 }))).toBe(1);
    // Several told in one save all come, and nothing more wakes behind them.
    const many = old({ told: [{ kind: STIRRER, level: 1, due: 2 }, { kind: STIRRER, level: 2, due: 3 }] });
    const s = work(work(many, "dug:3").state, "").state;
    expect([noiseOf(s).arrived, noiseOf(s).told]).toEqual([2, []]);
  });
});

describe("promise 9: one Work wakes one arrival, at the fight's noise level", () => {
  it("promise 9: a dig of six: the forecast names level 2 before Work, one arrival, each hit heavier by its Rise", () => {
    promise9(noise);
  });

  it("the rim shows the price before any Work: what the next mark would wake, and how heavy", () => {
    const v = observe(fixture, fight("first")).screen;
    if (v.view !== "encounter") throw new Error("not a fight");
    const view = v.mech?.["noise"] as unknown as NoiseView;
    expect([view.rings, view.of, view.level, view.next]).toEqual([0, NOISE_TUNING.mark, 0, { kind: STIRRER, name: "Stirrer", level: 1, hp: 20, rise: 0, hit: expect.any(Number) }]);
    const two = observe(fixture, work(fight("first"), "dug:5").state).screen;
    if (two.view !== "encounter") throw new Error("not a fight");
    expect(two.mechLines?.[0]).toBe("Noise: 2 of 3. Nothing is left here to wake.");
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

  /** The health who a dig of six wakes under `risk` comes in with, and its most. */
  function arrivalHealth(risk: Mechanic): readonly [number, number] {
    const game = withRisk(risk);
    const e = read(work(fight("first", 7, game), "dug:6", game).state, game).enc.enemies.find((x) => x.enemy === STIRRER)!;
    return [e.hp, e.maxHp];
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
        turnEnd: (es, s, end) => {
          noise.hooks.turnEnd!(es, s, end);
          for (const e of es.enc.enemies) if (e.enemy === STIRRER) Object.assign(e, { hp: 20, maxHp: 20 });
        },
      },
    };
    expect(() => expect(arrivalHealth(light)).toEqual([26, 26])).toThrow();
  });

  it("break: a crowd, one arrival for each mark a Work passed, caught by promise 9", () => {
    expect(() => promise9(crowd)).toThrow();
  });
});

// 2026-12-22 (dig in a fight): one a fight. Every mark once woke one more however many stood, so a player behind a wall who
// felled none of them had nine Stone Hounds by turn 11 (Hard, dev seed 1004266).
describe("noise.one-a-work: once who slept by the seam is up, a mark wakes nothing", () => {
  const mended = (s: GameState): GameState => edit(s, (es) => void (es.run.hp = es.run.maxHp));
  const saidOf = (events: readonly EventBlock[]) => flat(events).flatMap((e) => (e.e === "mech" && e.ev === "marked" && "told" in e ? [e.told] : []));

  it("eight Works that each pass a mark bring in one, standing or felled; each mark after the first says that nothing is left to wake", () => {
    for (const fells of [false, true]) {
      let s = fight("first");
      const said: string[] = [];
      for (let i = 0; i < 8; i++) {
        const r = work(s, "dug:3");
        said.push(...saidOf(r.events));
        s = mended(r.state);
        if (fells) s = edit(s, (es) => void (es.enc.enemies = es.enc.enemies.filter((e) => e.enemy !== STIRRER)));
      }
      expect([noiseOf(s).marks, noiseOf(s).arrived]).toEqual([8, 1]);
      expect(said).toEqual(["The dark heard you.", ...Array.from({ length: 7 }, () => "The dark heard you, but nothing is left here to wake.")]);
    }
  });

  it("one who waited here from an earlier fight is up already, so no other sleeps by the seam", () => {
    const s = edit(fight("first"), (es) => void ((es.enc.mech!["noise"] as unknown as NoiseState).told = [{ kind: STIRRER, level: 2, due: 2, waited: "boss" }]));
    const then = work(s, "dug:3").state;
    expect([noiseOf(then).marks, noiseOf(then).arrived]).toEqual([1, 1]);
    expect((noiseOf(then) as NoiseFight).came!.map((c) => c.level)).toEqual([2]);
  });

  it("the screen shows who sleeps before the Work, who it woke after it, and an empty place from the next turn on; the leaf charges nothing for noise that wakes nothing", () => {
    const at = (s: GameState) => {
      const es = read(s);
      const view = noise.observe!(es, es.enc.mech!["noise"]!) as unknown as NoiseView;
      return { next: view.next?.level ?? null, woke: view.woke?.level ?? null, worth: noise.value!(es, es.enc.mech!["noise"]!, 1) };
    };
    const s0 = fight("first");
    expect(at(s0)).toEqual({ next: 1, woke: null, worth: expect.closeTo(0) });
    const now = cloneState(s0);
    const es = read(now);
    noise.hooks.turnEnd!(es, es.enc.mech!["noise"]!, { payload: "dug:3", heard: [{ by: "course", ev: "dug", n: 3 }] } as never);
    expect(at(now)).toMatchObject({ next: null, woke: 1 });
    expect(at(work(s0, "dug:5").state)).toEqual({ next: null, woke: null, worth: expect.closeTo(0) });
    expect(at(work(s0, "dug:2").state).worth).toBeLessThan(0);
  });
});

// Regression (the A3 r1 fixer, 2026-12-12; fights.every-fight-ends, LN30): every mark woke an arrival while any foe
// stood, so a deck whose spikes rang at every Work and whose Cracks felled each arrival a Work or two after it came never
// emptied the room. The King fell and his folk came on for ever (the measuring player's dev seed 1000045 on Hard).
describe("noise.one-a-work: while only the foes the noise woke stand, a mark wakes nothing", () => {
  it("with only one who waited here standing, a dig of three marks and wakes nothing, and the fight ends when he falls", () => {
    // The fight's own foes fall, as a hit on each would take them off, and one the noise woke before is left standing.
    let s = work(fight("first"), "dug:3").state;
    const came = new Set((noiseOf(s) as NoiseFight).came!.map((c) => c.uid));
    s = edit(s, (es) => void (es.enc.enemies = es.enc.enemies.filter((e) => came.has(e.uid))));
    const quiet = work(s, "dug:3");
    expect(noiseOf(quiet.state)).toMatchObject({ marks: 2, owed: null, told: [], arrived: 1 });
    expect(flat(quiet.events).flatMap((e) => (e.e === "mech" && e.ev === "marked" && "told" in e ? [e.told] : []))).toEqual(["The dark heard you, but nothing more comes to this fight."]);
    expect(work(quiet.state, "hit:99").state.run.lastEncounter?.result).toBe("victory");
  });

  // Regression (the A3 r1 fixer, 2026-12-12): priced only at the mark, a ring cost nothing until it passed one and then a
  // whole arrival, so with the noise one short of a mark the searching player laid no edge for 60 Works at the Great Tor.
  it("at the search's leaf, the noise heard costs its share of what it wakes at the mark that wakes, and nothing once the fight's own foes are down", () => {
    const s = work(fight("first"), "dug:2").state;
    const es = read(s);
    const n = noiseOf(s) as NoiseFight;
    const next = arrivalCost(fixture, s.run, n.sends, arrivalLevel(fixture, s.run, n.level0 + n.marks + 1));
    expect([n.marks, n.told.length, n.owed]).toEqual([0, 0, null]);
    expect(noise.value!(es, es.enc.mech!["noise"]!, 1)).toBeCloseTo(-(2 / 3) * next, 6);
    // In the third act 3 of the 12 it takes are a quarter of him, come at the level the fourth mark brings.
    const deep = work(inAct(3), "dug:3").state;
    const at = read(deep);
    expect(noise.value!(at, at.enc.mech!["noise"]!, 1)).toBeCloseTo(-(1 / 4) * arrivalCost(fixture, deep.run, n.sends, arrivalLevel(fixture, deep.run, 4)), 6);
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
    expect([noiseOf(s, game).arrived, read(s, game).enc.waves.map((w) => w.came)]).toEqual([1, [0]]);
    const came = new Set(((noiseOf(s, game) as NoiseFight).came ?? []).map((c) => c.uid));
    s = edit(s, (es) => void (es.enc.enemies = es.enc.enemies.filter((e) => came.has(e.uid))), game);
    expect(noiseOf(work(s, "dug:3", game).state, game)).toMatchObject({ owed: null, told: [] });
  });

});

describe("promise 10: who the winning Work woke waits with the act's boss", () => {
  it("promise 10: who the winning Work woke goes on to the boss; who was in already fell with the rest", () => {
    promise10(noise);
  });

  // A first player's wolf: 56 health as he left it, 60 on the page after the next win, and nothing had said why.
  it("the run keeps whom the winning Work sent and who waited before, until the next fight is won", () => {
    const game = withRisk(noise);
    const waiting = (grew?: NoiseRun["grew"]) => {
      const s = fight("first", 7, game);
      s.run.mech = { ...s.run.mech, [NOISE]: { act: s.run.act, count: 0, waits: { kind: STIRRER, level: 4 }, ...(grew === undefined ? {} : { grew }) } as unknown as Json };
      return s;
    };
    const loud = noiseRunOf(work(waiting(), "dug:3,hit:99", game).state);
    expect([loud.waits, loud.grew]).toEqual([{ kind: STIRRER, level: 5 }, { by: STIRRER, was: { kind: STIRRER, level: 4 } }]);
    expect(noiseRunOf(work(fight("first", 7, game), "dug:3,hit:99", game).state).grew).toEqual({ by: STIRRER, was: null });
    const quiet = noiseRunOf(work(waiting({ by: STIRRER, was: null }), "hit:99", game).state);
    expect([quiet.waits, quiet.grew]).toEqual([{ kind: STIRRER, level: 4 }, undefined]);
  });

  it("the first decided arm still stands as a switch: a won fight cancels who it woke", () => {
    const game = withNoiseTuning(withRisk(noise), { wonFight: "cancels" });
    const once = work(fight("first", 7, game), "dug:3,hit:99", game);
    expect(mechEvents(once.events).filter((e) => e.startsWith("noise."))).toEqual(["noise.marked:1", "noise.neverCame:1"]);
    expect(noiseRunOf(once.state).waits).toBeUndefined();
  });

  it("the third arm is the noise's own: its tuning says he waits, and its rule says so", () => {
    expect(NOISE_TUNING.wonFight).toBe("waits");
    expect(noise.rules.find((r) => r.id === "noise.won")!.text).toMatch(/^What the winning Work wakes goes on ahead and waits with the act's boss\./);
  });

  it("fork won-fight's other arm (LN36 (3)): who the winning Work woke comes in as the room would be cleared, and nobody after him", () => {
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
  /** Turn 2 with one held at the door and one who waited here due now. */
  const billing = (): GameState =>
    edit(fight("first", 7), (es) => {
      const n = es.enc.mech!["noise"] as unknown as NoiseState;
      n.owed = 2;
      n.told = [{ kind: STIRRER, level: 1, due: 2, waited: "boss" }];
      es.enc.turn = 2;
    });

  it("promise 11: the course's JSON, and the rows it takes, are the same before and after the noise bills", () => {
    const s = billing();
    const es = read(cloneState(s));
    const payloads = ["", "dug:3", "rang:1", "hit:8", "dug:x"];
    const rows = () => [stubCourse.endTurn!.menu(es), payloads.map((p) => stubCourse.endTurn!.problem(es, p))];
    const before = [courseJson(s), JSON.stringify(rows())];
    noise.hooks.turnStart!(es, es.enc.mech!["noise"]!);
    expect(es.enc.enemies.filter((e) => e.enemy === STIRRER)).toHaveLength(2);
    expect(es.enc.mech!["noise"]).toMatchObject({ told: [], owed: null });
    expect([JSON.stringify([es.enc.mech!["course"], es.run.mech?.["course"] ?? null]), JSON.stringify(rows())]).toEqual(before);
  });

  it("break: the noise freezing a block as it bills stops the step with L62", () => {
    const game = withRisk(freezer());
    expect(() => work(fight("first", 1, game), "dug:3", game)).toThrow(/^L62: the risk module noise wrote the defining module course's state in turnEnd/);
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
    const s = fight("first", 2);
    const a = step(fixture, s, { t: "endTurn", payload: "dug:3" });
    const b = step(fixture, s, { t: "endTurn", payload: "dug:3" });
    expect(a.ok && b.ok && JSON.stringify(a.state) === JSON.stringify(b.state)).toBe(true);
    let t = s;
    let came = 0;
    for (let i = 0; i < 5; i++) {
      const r = work(t, i === 0 ? "dug:3" : "");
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
    expect(noise.run!.close(es, { ...s, heard: 30 } as unknown as Json, { act: 1, count: 120 })).toEqual({ act: 2, count: 30 + NOISE_TUNING.cell, fight: 30 });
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
    expect(noiseRunOf(won("first", "hit:99"))).toEqual({ act: 1, count: NOISE_TUNING.cell, fight: 0 });
    expect(noiseRunOf(won("pair", "hit:99"))).toEqual({ act: 1, count: NOISE_TUNING.cellHarder, fight: 0 });
    expect(noiseRunOf(won("pair", "dug:2,hit:99"))).toEqual({ act: 1, count: 2 * NOISE_TUNING.ore + NOISE_TUNING.cellHarder, fight: 2 * NOISE_TUNING.ore });
  });

  it("break: a ring not carried to the act's count (round 1), caught by promise 15", () => {
    expect(() => promise15(ringNotCarried)).toThrow();
  });

  it("2.10: a fight opened a level up by the act's count wakes its sleeper at its opening level and its marks", () => openedAndMarked(noise));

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

  it("a case's data must parse and its kind exist; the pack must state Rise; its numbers must be of their kind", () => {
    const cases = fixture.content.cases;
    const first = Object.values(cases)[0]!;
    const withCase = (mech: Json | undefined) => ({ ...fixture, content: { ...fixture.content, cases: { ...cases, [first.id]: { ...first, mech: mech === undefined ? undefined : { noise: mech } } } } });
    expect(codes(withCase(undefined))).toEqual(["case"]);
    expect(codes(withCase({ sends: STIRRER, blocks: 2 }))).toEqual(["case"]);
    expect(codes(withCase({ sends: "scaffold_nobody" }))).toEqual(["kind"]);
    expect(codes({ ...fixture, statuses: CLASSIC_STATUSES })).toEqual(["rise"]);
    expect(codes(withNoiseTuning(fixture, { cell: -1 }))).toEqual(["tuning"]);
    expect(codes(withNoiseTuning(fixture, { cellHarder: 1.5 }))).toEqual(["tuning"]);
    expect(codes(withNoiseTuning(fixture, { wonFight: "later" }))).toEqual(["tuning"]);
    expect(codes(withNoiseTuning(fixture, { wonFight: "comes" }))).toEqual([]);
    expect(codes(withNoiseTuning(fixture, { waitTurn: 1 }))).toEqual(["tuning"]);
    expect(codes(withNoiseTuning(fixture, { waitPart: 1 }))).toEqual(["tuning"]);
  });
});

describe("the noise's worth at the search's leaf (X4b value)", () => {
  it("prices an arrival at what the leaf charges for the same enemy standing, the leaf's own prices, and the first blow it has still to strike", () => {
    expect(LEAF_PRICES).toEqual({ enemyHp: EVAL_WEIGHTS.enemyHp, enemyAlive: EVAL_WEIGHTS.enemyAlive, hitBonus: -EVAL_WEIGHTS.enemyStatus.grit });
    const run = fight("first").run;
    expect([arrivalCost(fixture, run, STIRRER, 1), arrivalCost(fixture, run, STIRRER, 2)]).toEqual([0.6 * 20 + 4 + BITE, 0.6 * 26 + 4 + 1.5 * 2 + (BITE + 2)]);
  });

  // Regression (2026-12-22): the leaf ends with the foes' turn he sits out, so in 36 rooms of Act 2 where the player's
  // first Work woke him, no blow of his was in what the search said that Work was worth.
  it("holds the first blow of who this turn's Work woke, at the leaf he sits out; none once he is felled, nor once he strikes himself", () => {
    const leafOf = (s: GameState, payload: string) => {
      const es = read(cloneState(s));
      endTurnThroughEnemyTurn(es, payload);
      return { worth: noise.value!(es, es.enc.mech!["noise"]!), hp: es.run.hp, es };
    };
    const s = fight("first");
    const [quiet, level1, level2] = [leafOf(s, ""), leafOf(s, "dug:3"), leafOf(s, "dug:6")];
    expect([level1.hp, level1.worth, level2.worth]).toEqual([quiet.hp, -BITE, -(BITE + NOISE_TUNING.hitPerLevel)]);
    level1.es.enc.enemies = level1.es.enc.enemies.filter((e) => e.enemy !== STIRRER);
    expect(noise.value!(level1.es, level1.es.enc.mech!["noise"]!) + 0).toBe(0);
    const [after, lone] = [work(s, "dug:3").state, work(s, "").state];
    const next = leafOf(after, "");
    expect([next.hp, next.worth + 0]).toEqual([leafOf(lone, "").hp - BITE, 0]);
  });

  it("is minus each on his way; once the fight is won, minus the one who waits with the boss, a level heavier for the other; and changes nothing it reads", () => {
    const s = edit(fight("first", 7), (es) => void Object.assign(es.enc.mech!["noise"] as object, { owed: 2, told: [{ kind: STIRRER, level: 1, due: 3 }] }));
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
  // so the fights read here are the ones that last: the Burrow, Three Wolves, the Ice Cave and the Great Tor.
  // A1 (LN112): the pack prices ore at three times the leaf's own price (`tuning.runWorth` 3), and at that price the
  // searching player digs each of these seams whole with or without the noise's value. So the noise's price is read where
  // ore is cheap, at a quarter of the leaf's own (2026-12-22: 16 ore against 26): there it leaves the seam alone in four of
  // eight. At half it dug one more of them whole, since a Brace gives its second Guard only as the next card digs.
  it("where ore is cheap, without the noise's value the searching player digs every longer Fell fight; with it, it holds back the dig that would wake the dark", () => {
    const own = { ...pack, content: { ...pack.content, tuning: { ...pack.content.tuning, runWorth: 0.25 } } };
    const { value: _priced, ...unpriced } = noise;
    const deaf = { ...own, rules: { ...own.rules, mechanics: { ...own.rules.mechanics, risk: unpriced } } };
    const fights = [3, 5, 6, 7].flatMap((n) => [1, 2].map((runSeed) => ({ n, runSeed })));
    const heard = fights.map((f) => oreDug(own, f.n, f.runSeed));
    const deafDug = fights.map((f) => oreDug(deaf, f.n, f.runSeed));
    expect(deafDug.every((d) => d > 0)).toBe(true);
    expect(heard.reduce((a, d) => a + d, 0)).toBeLessThan(deafDug.reduce((a, d) => a + d, 0));
    expect(fights.some((_, i) => heard[i]! < NOISE_TUNING.mark && deafDug[i]! >= NOISE_TUNING.mark)).toBe(true);
  });
});

describe("the noise's words", () => {
  const tell = (ev: string, n: number, by = "noise") => noise.tell!({ by, ev, n } satisfies MechEvent, wordsOf(fixture));

  // Regression (T4 round 3): a rule named the meadow by the last story's word. (2026-12-22: the tell it also quoted is
  // gone: who sleeps by the seam is seen there from the first turn.)
  it("no rule names a place by the last story's word", () => {
    for (const r of noise.rules) expect(r.text, r.id).not.toMatch(/\bthe (?:fell|salt|hall)\b/i);
  });

  it("tells its events in the story's words, and leaves the course's to the course", () => {
    expect([tell("marked", 1), tell("arrived", 1), tell("arrived", 3), tell("neverCame", 1), tell("waits", 2)]).toEqual([
      "The dark heard you.",
      "It comes out of the dark.",
      "It comes out of the dark, heavier for all the noise.",
      "What stirred in the dark never came.",
      "What stirred in the dark goes on ahead. It joins the boss of this act.",
    ]);
    expect([tell("dug", 3, "course"), tell("unknown", 1)]).toEqual([null, null]);
  });

  it("the text game's narration prints the noise's own words for its events", () => {
    const s0 = fight("first");
    const { state, events } = work(s0, "dug:3");
    const lines = narrate(events, observe(fixture, s0), observe(fixture, state));
    expect(lines).toEqual(expect.arrayContaining(["The dark heard you.", "It comes out of the dark."]));
    expect(lines.some((l) => l.startsWith("noise:"))).toBe(false);
  });

  it("the text game shows the noise and who it wakes, or that a braced door holds him", () => {
    expect(renderObservation(observe(fixture, fight("first")))).toContain("Noise: 0 of 3. At 3 the dark hears you, and a Stirrer (20 health) wakes.");
    const owed = renderObservation(observe(fixture, edit(fight("first"), (es) => void ((es.enc.mech!["noise"] as unknown as NoiseState).owed = 1))));
    expect(owed).toContain("A Stirrer (20 health) is awake behind the door. It comes in as the next turn starts.");
  });

  it("states one rule a part, each with its text", () => {
    expect(noise.rules.map((r) => r.id)).toEqual(["noise.heard", "noise.hush", "noise.mark", "noise.bill", "noise.one-a-work", "noise.draws-in", "noise.last-one", "noise.level", "noise.held-back", "noise.won", "noise.waits", "noise.act-count"]);
    expect(noise.rules.every((r) => r.text.length > 0)).toBe(true);
  });
});


// ---------------------------------------------------------------------------------------------------------------------
// A3 r1 (part P-noise): the pool's side of the noise. Hush heard as the course's `hushed`, each arrival recorded by its
// uid, and the noise keepsakes read by id at their points (content/pool/skeleton.ts `KEEPSAKE_POOL`, `noise@<point>`),
// on the fixture with the keepsakes in its content and Cracks in its statuses.

/** Bottomless Sack, Night's Bargain, Echo Stone and Mossy Cairn are P-keepsakes's; the fixture holds a bare relic of each, which the noise reads by id. */
const SIDE: readonly RelicDef[] = (["bottomless", "bargain", "echostone", "mossy"] as const).map((k) => ({ id: keepsakeId(k), name: KEEPSAKE_POOL[k].name, rarity: "boss", passives: { triggers: [], statics: [] } }));
const MUFFLE = "delve_muffle" as CardId;
const kept: Game = {
  ...fixture,
  content: { ...fixture.content, relics: { ...fixture.content.relics, ...indexById([...NOISE_KEEPSAKES, ...SIDE]) }, cards: { ...fixture.content.cards, [MUFFLE]: pack.content.cards[MUFFLE]! } },
  statuses: [...fixture.statuses!, { id: CRACKS, behaviour: "overTime", ticks: "never", name: "Cracks" }],
};

/** A fight of the fixture holding `keys`, with a Muffle in the deck beside the scaffold's starter. */
function holding(keys: readonly (NoiseKeepsake | NoiseSide)[], key = "first", runSeed = 7, game: Game = kept): GameState {
  const deck = [...fixture.content.starterDeck, MUFFLE].map((card) => ({ card, upgraded: false }));
  return encounterState(game, { caseId: caseId(`scaffold_${key}`), difficulty: "regular", soured: false, deck, relics: keys.map(keepsakeId), flags: [], hp: 60 }, runSeed);
}

const fightOf = (s: GameState, game: Game = kept): NoiseFight => noiseOf(s, game) as NoiseFight;
/** The levels of those the noise woke that came in. */
const woken = (s: GameState, game: Game = kept): number[] => (fightOf(s, game).came ?? []).map((c) => c.level);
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
    expect([noiseOf(s).heard, noiseOf(s).marks, woken(s, fixture)]).toEqual([0, 0, []]);
    const t = work(fight("first"), "dug:4,hushed:1").state;
    expect([noiseOf(t).heard, noiseOf(t).marks, woken(t, fixture)]).toEqual([30, 1, [1]]);
  });

  it("it never takes back a time the dark heard you: after a mark the count falls no lower than where the mark left it", () => {
    const s = work(work(fight("first"), "dug:4").state, "hushed:3").state;
    expect([noiseOf(s).heard, noiseOf(s).marks]).toEqual([30, 1]);
    // And the next mark is three noise on, not more.
    expect(noiseOf(work(s, "dug:3").state).marks).toBe(2);
  });

  it("what it takes off is off the act's count too", () => {
    const won = work(fight("first", 7), "dug:2,hushed:1,hit:99").state;
    expect(noiseRunOf(won)).toEqual({ act: 1, count: NOISE_TUNING.ore + NOISE_TUNING.cell, fight: NOISE_TUNING.ore });
  });

  it("the course's port says a hush as the course's `hushed`, which the noise hears as the Work ends", () => {
    const hushing: Mechanic = { ...stubCourse, hooks: { turnEnd: (es, s, end) => (stubCourse.hooks.turnEnd!(es, s, end), noisePort(es).hush(3)) } };
    const game = withRisk(noise, hushing);
    const r = work(fight("first", 7, game), "dug:3", game);
    expect(mechEvents(r.events)).toEqual(["course.dug:3", "course.hushed:3"]);
    expect([noiseOf(r.state, game).heard, noiseOf(r.state, game).owed]).toEqual([0, null]);
  });
});

describe("A3 r1 S44 and the port: each arrival is recorded, and the course reads the marks and who came in", () => {
  it("an arrival that came is recorded by its uid and level; it is named as one that came in while it stands and not once it falls", () => {
    const s = work(fight("first"), "dug:3").state;
    const came = fightOf(s, fixture).came!;
    expect(came).toHaveLength(1);
    expect(came[0]!.level).toBe(1);
    const es = read(s);
    expect([noisePort(es).marks(), marksOf(es)]).toEqual([1, 1]);
    expect(cameLate(es)).toEqual([came[0]!.uid]);
    expect(es.enc.enemies.map((e) => e.uid)).toContain(came[0]!.uid);
    const felled = edit(s, (x) => void (x.enc.enemies = x.enc.enemies.filter((e) => e.uid !== came[0]!.uid)));
    expect(cameLate(read(felled))).toEqual([]);
  });

  it("a foe the room began with is not an arrival", () => {
    const es = read(fight("first"));
    expect(es.enc.enemies.length).toBeGreaterThan(0);
    expect(cameLate(es)).toEqual([]);
  });
});

/** A fight of the fixture, as one of act `act`. */
const inAct = (act: number): GameState => edit(fight("first"), (es) => void Object.assign(es.run, { act }));

// 2026-12-22 (what sleeps in the rock is a choice): the first mark woke him in every act, and the later metals dig two and
// three times as much, so the first ordinary Work of Acts 2 and 3 woke him and nobody weighed it.
describe("the mark that wakes who sleeps by the seam, act by act", () => {
  const tolds = (events: readonly LogEntry[]) => flat(events).flatMap((e) => (e.e === "mech" && e.ev === "marked" && "told" in e ? [e.told] : []));
  const viewOf = (s: GameState): NoiseView => {
    const v = observe(fixture, s).screen;
    if (v.view !== "encounter") throw new Error("not a fight");
    return v.mech?.["noise"] as unknown as NoiseView;
  };
  for (const [act, at] of NOISE_TUNING.wakesAt.entries())
    it(`act ${act + 1}: mark ${at} wakes him, at the level all of them reach, and each before it stirs him`, () => {
      let s = inAct(act + 1);
      const weight = viewOf(s).next;
      expect([viewOf(s).wakesAt, weight?.level]).toEqual([at, at]);
      for (let mark = 1; mark < at; mark++) {
        const r = work(s, "dug:3");
        expect(stirrers(r.events)).toHaveLength(0);
        expect(tolds(r.events)).toEqual([stirWords(1, at - mark)]);
        expect([viewOf(r.state).marks, viewOf(r.state).next]).toEqual([mark, weight]);
        s = r.state;
      }
      const up = work(s, "dug:3");
      expect(stirrers(up.events)).toHaveLength(1);
      expect([(noiseOf(up.state) as NoiseFight).came!.map((c) => c.level), viewOf(up.state).next]).toEqual([[at], null]);
      // One loud Work passes them all at once, and he comes the same.
      expect((noiseOf(work(inAct(act + 1), `dug:${3 * at}`).state) as NoiseFight).came!.map((c) => c.level)).toEqual([at]);
    });

  it("the preview is the fight, for a Work that leaves him asleep, one that stirs him and one that wakes him", () => {
    // Act 2 of the pack, one mark passed: a bluesilver Pick digs 3 ore on the seam, one mark; a bluesilver Mattock 6, two.
    const deck = (["pick", "mattock", "brace", "brace", "brace", "brace", "brace"] as const).map((k) => ({ card: kindId(k), upgraded: true, tier: 2 }));
    const s = encounterState(pack, { caseId: fightId(11), difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 70 }, 7);
    s.run.act = 2;
    if (s.screen.screen !== "encounter") throw new Error("not a fight");
    Object.assign(s.screen.enc.mech!["noise"]!, { heard: 30, marks: 1 });
    const seen = (at: GameState) => {
      const n = noiseOf(at, pack) as NoiseFight;
      return { marks: n.marks, heard: n.heard, woke: n.woke ?? null, came: (n.came ?? []).map((c) => c.level) };
    };
    const rows = observe(pack, s).legal.flatMap((l) => (l.action.t === "endTurn" ? [l.action.payload] : []));
    const by = { sleeps: 0, stirs: 0, wakes: 0 };
    for (const row of rows) {
      const p = preview(pack, s, row)!;
      const r = step(pack, s, { t: "endTurn", payload: row });
      if (!r.ok) throw new Error(row);
      expect(seen(p.after), row).toEqual(seen(r.state));
      const { marks, came } = seen(p.after);
      by[came.length > 0 ? "wakes" : marks > 1 ? "stirs" : "sleeps"]++;
      expect(came.length > 0, row).toBe(marks >= 3);
    }
    expect(Math.min(by.sleeps, by.stirs, by.wakes), JSON.stringify(by)).toBeGreaterThan(0);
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
    expect(NOISE_KEEPSAKES.map((r) => [r.name, r.says!.split(/\s+/).length] as const).filter(([, n]) => n > 20)).toEqual([]);
  });

  it("Felt Boots (noise@mark): it takes one mark more to wake what sleeps here, and the one before stirs it", () => {
    const r = work(holding(["feltboots"]), "dug:3", kept);
    expect([fightOf(r.state).marks, woken(r.state)]).toEqual([1, []]);
    expect(flat(r.events).some((e) => e.e === "mech" && e.ev === "marked" && "told" in e && e.told === stirWords(1, 1))).toBe(true);
    const again = work(r.state, "dug:3", kept).state;
    expect([fightOf(again).marks, woken(again)]).toEqual([2, [2]]);
    // Without the boots the first mark wakes one.
    expect(woken(work(holding([]), "dug:3", kept).state)).toEqual([1]);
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
    // Those who stood as the mark was passed: who it wakes comes in as the Work ends, whole.
    const foes = read(s, kept).enc.enemies.filter((e) => !fightOf(s).came!.some((c) => c.uid === e.uid));
    expect(foes.length).toBeGreaterThan(0);
    for (const e of foes) expect((e.statuses as StatusStacks)[CRACKS]).toBe(NOISE_TUNING.bellCracks);
    expect(noise.check(kept)).toEqual([]);
    expect(noise.check({ ...kept, statuses: fixture.statuses! }).map((f) => f.code)).toEqual(["cracks"]);
  });

  it("Listening Stick: what wakes comes a level lighter", () => {
    expect(woken(work(holding(["listening"]), "dug:6", kept).state)).toEqual([2 - NOISE_TUNING.stickLower]);
  });

  // 2026-12-23: what woke at the first level came as heavy as with no Stick, so in Act 1 it did nothing.
  it("Listening Stick: one that wakes at the first level comes with 30% less health, and Toll Jar pays for it as for the first", () => {
    const s = work(holding(["listening", "toll"]), "dug:3", kept).state, plain = work(holding(["toll"]), "dug:3", kept).state;
    const woke = (x: GameState) => read(x, kept).enc.enemies.find((e) => e.uid === fightOf(x).came![0]!.uid)!;
    expect(woken(s)).toEqual([1 - NOISE_TUNING.stickLower]);
    expect(woke(s).hp).toBe(Math.round((woke(plain).hp * (10_000 - NOISE_TUNING.hpPerLevel * NOISE_TUNING.stickLower)) / 10_000));
    expect(win(s).run.gold).toBe(win(plain).run.gold);
  });

  it("Night's Bargain's noise side: every arrival comes two levels higher, and the screen shows it so", () => {
    expect(woken(work(holding(["bargain"]), "dug:3", kept).state)).toEqual([1 + NOISE_TUNING.bargainLevels]);
    expect(arrivalLevel(kept, holding(["bargain", "listening"]).run, 1)).toBe(1 + NOISE_TUNING.bargainLevels - NOISE_TUNING.stickLower);
    const view = (observe(kept, holding(["bargain"])).screen as { readonly mech?: Readonly<Record<string, Json>> }).mech?.["noise"] as unknown as NoiseView;
    expect(view.next!.level).toBe(1 + NOISE_TUNING.bargainLevels);
  });

  // 2026-12-22 (a player with Light the Room: "every card grew by itself each turn", and the Mason fell in three turns): a
  // mark lifted every card a tier, and past the first it woke nobody, so the stone had no price.
  it("Echo Stone's noise side: each Work that passes a mark wakes one more, a level heavier each, from the first and in every act", () => {
    for (const act of [1, 2, 3]) {
      let s = edit(holding(["echostone"]), (es) => void Object.assign(es.run, { act }), kept);
      for (const levels of [[1], [1, 2], [1, 2, 4]]) {
        const view = (observe(kept, s).screen as { readonly mech?: Readonly<Record<string, Json>> }).mech?.["noise"] as unknown as NoiseView;
        expect([view.marks, view.wakesAt, view.next?.level]).toEqual([0, 1, fightOf(s).marks + 1]);
        // The third Work passes two marks at once: one comes for both, at the level they reach.
        s = work(s, levels.length === 3 ? "dug:6" : "dug:3", kept).state;
        expect(woken(s), `act ${act}`).toEqual(levels);
      }
    }
    // Without the stone nobody more sleeps there.
    expect(woken(work(work(holding([]), "dug:3", kept).state, "dug:3", kept).state)).toEqual([1]);
  });

  it("Echo Stone: once only those the noise woke stand, a mark wakes nobody more", () => {
    const s = work(holding(["echostone"]), "dug:3", kept).state;
    const uids = new Set(fightOf(s).came!.map((c) => c.uid as number));
    const alone = edit(s, (es) => void (es.enc.enemies = es.enc.enemies.filter((e) => uids.has(e.uid as number))), kept);
    const view = (observe(kept, alone).screen as { readonly mech?: Readonly<Record<string, Json>> }).mech?.["noise"] as unknown as NoiseView;
    expect(view.next).toBeNull();
    expect(woken(work(alone, "dug:3", kept).state)).toEqual([1]);
  });

  it("Bottomless Sack's noise side: every fight opens a level higher, which no earlier fight carried", () => {
    const s = holding(["bottomless"]);
    expect([fightOf(s).level0, woken(work(s, "dug:3", kept).state)]).toEqual([NOISE_TUNING.sackLevels, [NOISE_TUNING.sackLevels + 1]]);
    const view = (observe(kept, s).screen as { readonly mech?: Readonly<Record<string, Json>> }).mech?.["noise"] as unknown as NoiseView;
    expect(view.carried).toBe(0);
    expect([fightOf(holding([])).level0, woken(work(holding([]), "dug:3", kept).state)]).toEqual([0, [1]]);
  });

  it("Sacking Cloth (noise@actCount): the rings' noise stays in the fight, and half of dug ore's goes on to the act's count", () => {
    const won = win(work(holding(["cloth"]), "dug:1,rang:2", kept).state);
    expect(noiseRunOf(won)).toMatchObject({ act: 1, count: (NOISE_TUNING.ore * NOISE_TUNING.clothHalves) / 2 + NOISE_TUNING.cell });
    const plain = win(work(holding([]), "dug:1,rang:2", kept).state);
    expect(noiseRunOf(plain)).toMatchObject({ act: 1, count: NOISE_TUNING.ore + 2 * NOISE_TUNING.ring + NOISE_TUNING.cell });
  });

  it("Toll Jar and Rope and Bell (noise@arrivalFelled): a won fight pays for each foe the noise woke, by its level and by the head", () => {
    const s = work(holding(["toll", "ropebell"]), "dug:6", kept).state;
    const level = fightOf(s).came![0]!.level;
    expect(level).toBe(2);
    // The same fight won without the jar pays the case's own gold alone.
    const plain = work(holding(["ropebell"]), "dug:6", kept).state;
    expect(win(s).run.gold - win(plain).run.gold).toBe(NOISE_TUNING.tollGold * level);
    // The ore is the course's to pay (L62): the noise says how much as the fight closes, once its arrivals are down.
    const closing = edit(s, (x) => void (x.enc.enemies = []), kept);
    expect(noiseOre(read(closing, kept))).toBe(NOISE_TUNING.ropeOre);
    expect(noiseOre(read(s, kept))).toBe(0);
    expect(noiseOre(read(edit(work(holding([]), "dug:6", kept).state, (x) => void (x.enc.enemies = []), kept), kept))).toBe(0);
  });

  it("Rings of Felt (noise@ring): in a Work with a Muffle laid, no ring is heard; dug ore still is; each Work makes 1 noise less, never less than none", () => {
    const s = holding(["felt"]);
    const es = read(s, kept);
    const muffle = Object.values(es.run.deck).find((c) => c.card === MUFFLE)!.uid;
    const work1 = [{ by: "course", ev: "fired", n: 1, about: { card: muffle } }, { by: "course", ev: "rang", n: 2 }, { by: "course", ev: "dug", n: 1 }] satisfies MechEvent[];
    const less = NOISE_TUNING.feltLess * NOISE_TUNING.unit;
    expect(workNoise(es, NOISE_TUNING, [...work1, { by: "course", ev: "dug", n: 2 }])).toEqual({ units: 3 * NOISE_TUNING.ore - less, rings: 0 });
    expect(workNoise(es, NOISE_TUNING, work1)).toEqual({ units: 0, rings: 0 });
    // No Muffle laid, or no Rings of Felt: the rings are heard.
    expect(workNoise(es, NOISE_TUNING, work1.slice(1))).toEqual({ units: NOISE_TUNING.ore + 2 * NOISE_TUNING.ring - less, rings: 2 * NOISE_TUNING.ring });
    // A hush takes what it takes, no more.
    expect(workNoise(es, NOISE_TUNING, [{ by: "course", ev: "hushed", n: 3 }])).toEqual({ units: -3 * NOISE_TUNING.unit, rings: 0 });
    expect(workNoise(read(holding([]), kept), NOISE_TUNING, work1)).toEqual({ units: NOISE_TUNING.ore + 2 * NOISE_TUNING.ring, rings: 2 * NOISE_TUNING.ring });
  });

  it("Mossy Cairn (2026-12-23): a fight's first dig is silent, whichever Work it is in, and no dig after it", () => {
    const heard = (s: GameState): number => fightOf(s).heard;
    const mossy = holding(["mossy"]);
    const first = work(mossy, "dug:2,dug:1", kept).state;
    expect([heard(work(holding([]), "dug:2,dug:1", kept).state), heard(first)]).toEqual([3 * NOISE_TUNING.ore, NOISE_TUNING.ore]);
    expect(heard(work(first, "dug:1", kept).state)).toBe(2 * NOISE_TUNING.ore);
    // A Work that digs nothing leaves it for the next.
    expect(heard(work(work(mossy, "rang:1", kept).state, "dug:2", kept).state)).toBe(NOISE_TUNING.ring);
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
    expect([/\bkeepsake\b/.test(says("felt")), says("cloth").includes("No other noise carries.")]).toEqual([true, true]);
    const carried = win(work(holding(["cloth"]), "rang:1", kept).state);
    expect(noiseRunOf(carried)).toEqual({ act: 1, count: NOISE_TUNING.cell, fight: 0 });
  });
});
