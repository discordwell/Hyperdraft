// Starting a run and difficulty (rules 98, 103, 128, 130-137, 148, 150, 161).
// Unit: run layer (U5).

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CaseDef, EnemyDef, NonEmpty, RelicDef, RelicId, WaveDef } from "../../src/index.ts";
import { actionId, cardId, enemyId, relicId, seed } from "../../src/ids.ts";
import { effectiveCase, enemyMaxHp, symbolsWay, healAfterCase, healBetweenActs, leadLifespan } from "../../src/run/difficulty.ts";
import { hasFlag, setFlag } from "../../src/run/flags.ts";
import { caseSteps } from "../../src/query.ts";
import { withTuning } from "../../src/rules.ts";
import type { Profile } from "../../src/run/new-run.ts";
import { NEW_PROFILE, initialRun, newRun, profileAfterRun, withOpenStarted } from "../../src/run/new-run.ts";
import { resetFakes, rolls, script, started } from "./fakes.ts";
import { C, F, mkAct, mkCase, mkLead, sim, sym, world } from "./world.ts";

vi.mock("../../src/rng.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).rngFakes }));
vi.mock("../../src/engine/encounter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).encounterFakes }));
vi.mock("../../src/engine/damage.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).damageFakes }));
vi.mock("../../src/engine/log.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).logFakes }));
vi.mock("../../src/engine/interpreter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).interpreterFakes }));

beforeEach(resetFakes);

/** Symbol counts of each step's symbol way, 0 for a step without one. */
const sizes = (def: CaseDef) => caseSteps(def).map((s) => symbolsWay(s.goals)?.count ?? 0);

const cases = [
  mkCase("street3", { steps: [[sym(2, "boot")], [sym(3, "lens")], [sym(3, "key")], [sym(1, "lips")]] }),
  mkCase("run_off", { steps: [[{ goal: "defeat", enemy: enemyId("ragpicker") }, sym(5, "boot", "lips")]] }),
  mkCase("sal", { tier: "elite", steps: [[sym(3, "key", "lips")], [{ goal: "defeat", enemy: enemyId("big_sal") }], [sym(3, "lens", "book")]] }),
  mkCase("own", { steps: [[{ ...sym(3, "boot"), hardCount: 5 }]] }),
  mkCase("waves", { waves: [2, [3, 4], [4, 5], null] }),
];
const game = world({ cases, acts: [mkAct(), mkAct({ act: 2, coldOpens: ["cold"] }), mkAct({ act: 3, coldOpens: ["cold"] })] });

const runAt = (difficulty: "regular" | "hard", act: 1 | 2 | 3 = 1) => {
  const run = sim(game, { difficulty }).state.run;
  run.act = act;
  return run;
};

describe("Hard (rules 131-137)", () => {
  it("rule 131: on Hard every lead is open 1 day less, never less than 1", () => {
    const lifespans = [1, 2, 4, 6];
    const hard = runAt("hard");
    const regular = runAt("regular");
    expect(lifespans.map((n) => leadLifespan(game, hard, mkLead("x", { lifespan: n })))).toEqual([1, 1, 3, 5]);
    expect(lifespans.map((n) => leadLifespan(game, regular, mkLead("x", { lifespan: n })))).toEqual(lifespans);
  });

  it("rule 133: on Hard you heal 3 after a case and 50% of missing HP between acts, rounded down", () => {
    const hard = runAt("hard");
    hard.hp = 31;
    const regular = runAt("regular");
    regular.hp = 31;
    expect([healAfterCase(game, regular), healAfterCase(game, hard)]).toEqual([5, 3]);
    // 39 missing: 75% is 29.25, 50% is 19.5.
    expect([healBetweenActs(game, regular), healBetweenActs(game, hard)]).toEqual([29, 19]);
    // An act that states its own share gives that back as it begins.
    const into = { ...game.content.acts[1]!, healsIn: { regular: 5000, hard: 0 } };
    expect([healBetweenActs(game, regular, into), healBetweenActs(game, hard, into)]).toEqual([19, 0]);
  });

  it("an act that states its own heal after a fight gives that back, and every other act the economy's", () => {
    const more: RelicDef = { id: relicId("more"), name: "More", rarity: "common", passives: { triggers: [], statics: [{ mod: "economy", field: "healAfterCase", delta: 2 }] } };
    const own = world({ cases, relics: [more], acts: [mkAct(), { ...mkAct({ act: 2 }), healAfterCase: { regular: 4, hard: 1 } }, mkAct({ act: 3 })] });
    const healed = (difficulty: "regular" | "hard", relics: RelicId[] = []) => ([1, 2, 3] as const).map((act) => healAfterCase(own, { ...runAt(difficulty, act), relics }));
    expect([healed("regular"), healed("hard")]).toEqual([[5, 4, 5], [3, 1, 3]]);
    // What a relic adds counts from the act's own number.
    expect(healed("hard", [more.id])).toEqual([5, 3, 5]);
  });

  it("rule 135: on Hard the starting deck holds Hangover", () => {
    const deck = (d: "regular" | "hard") => Object.values(initialRun(game, { seed: seed(1), difficulty: d }).deck).map((c) => `${c.uid}:${c.card}:${c.lifetime}`);
    expect(deck("regular")).toEqual(["1:jab:run", "2:jab:run", "3:duck:run"]);
    expect(deck("hard")).toEqual(["1:jab:run", "2:jab:run", "3:duck:run", "4:hangover:run"]);
  });

  it("rule 136: on Hard in Acts 2 and 3 the largest symbol step asks for 1 more, the earliest on a tie", () => {
    expect(sizes(effectiveCase(game, runAt("hard", 1), C("street3"), false))).toEqual([2, 3, 3, 1]);
    expect(sizes(effectiveCase(game, runAt("hard", 2), C("street3"), false))).toEqual([2, 4, 3, 1]);
    expect(sizes(effectiveCase(game, runAt("hard", 3), C("sal"), false))).toEqual([4, 0, 3]);
    expect(sizes(effectiveCase(game, runAt("regular", 3), C("sal"), false))).toEqual([3, 0, 3]);
  });

  it("rule 136: a step whose other way is Defeat counts by its symbol way", () => {
    const def = effectiveCase(game, runAt("hard", 2), C("run_off"), false);
    expect(def.beats[0]!.steps[0].goals).toEqual([{ goal: "defeat", enemy: "ragpicker" }, sym(6, "boot", "lips")]);
  });

  it("a step with a number of its own for Hard asks that on Hard, in every act, and what it prints on Regular", () => {
    const at = (d: "regular" | "hard", act: 1 | 2) => sizes(effectiveCase(game, runAt(d, act), C("own"), false));
    expect([at("regular", 1), at("hard", 1), at("hard", 2)]).toEqual([[3], [5], [6]]);
  });

  it("rule 137: on Hard, elites and bosses have 10% more HP, rounded up", () => {
    const wait = actionId("wait");
    const enemy = (hp: number): EnemyDef => ({
      id: enemyId("big_sal"),
      name: "Big Sal",
      acts: [1],
      role: "elite",
      hp,
      pattern: { actions: [{ id: wait, name: "wait", effect: [] }], opener: [], then: { kind: "cycle", order: [wait] }, swaps: [] },
      triggers: [],
    });
    const hp = (d: "regular" | "hard", role: "elite" | "boss" | "minion", base: number) => enemyMaxHp(game, runAt(d), { ...enemy(base), role });
    // Rule 137 names the enemies, so a minion in an elite's case keeps its HP (the wiki engineer's finding).
    expect([hp("hard", "elite", 56), hp("hard", "boss", 100), hp("hard", "minion", 14), hp("regular", "elite", 56)]).toEqual([62, 110, 14, 56]);
    // Regression (2026-12-23): a game cut the health of a hard fight of three ordinary foes twice, and nothing changed.
    const inElite = (role: "elite" | "minion", everybody: boolean) =>
      enemyMaxHp(game, runAt("regular"), { ...enemy(100), role }, { tier: "elite", beats: [], grows: { days: [1, 1], healthBps: [8000, 8000], ...(everybody ? { everybody: true } : {}) } });
    expect([inElite("elite", false), inElite("minion", false), inElite("elite", true), inElite("minion", true)]).toEqual([80, 100, 80, 80]);
  });
});

describe("souring (rule 148)", () => {
  it("rule 148: a soured case's largest symbol step asks for 1 more", () => {
    const def = effectiveCase(game, runAt("regular"), C("street3"), true);
    expect(sizes(def)).toEqual([2, 4, 3, 1]);
  });

  it("rules 136 and 148 add up on a soured Hard case in Act 2", () => {
    const def = effectiveCase(game, runAt("hard", 2), C("street3"), true);
    expect(sizes(def)).toEqual([2, 5, 3, 1]);
  });

  // Regression (HR check, 2026-12-10): a case with no step (X4b, won by clearing the room: the second game's fights, the
  // contract's fixtures) came back soured, or on Hard in Acts 2 and 3, holding one beat that was not there, and the
  // fight's start threw on it ("Cannot read properties of undefined (reading 'steps')"): every soured random encounter of
  // the fire census and the trace on such a game.
  it("rules 136 and 148 leave a case with no step as it is but for its waves", () => {
    const clear: CaseDef = { ...mkCase("clear", { waves: [3] }), beats: [] };
    const g = world({ cases: [...cases, clear], acts: [mkAct(), mkAct({ act: 2, coldOpens: ["cold"] }), mkAct({ act: 3, coldOpens: ["cold"] })] });
    const run = sim(g, { difficulty: "hard" }).state.run;
    run.act = 2;
    for (const def of [effectiveCase(g, run, C("clear"), true), effectiveCase(g, runAt("regular"), C("clear"), true)]) {
      expect(def.beats).toEqual([]);
      expect(def.waves.map((w) => w.turn)).not.toEqual([3]);
    }
  });

  it("a case on Regular and not soured is the content's own", () => {
    expect(effectiveCase(game, runAt("regular", 1), C("sal"), false)).toBe(game.content.cases[C("sal")]);
  });

  const turns = (def: CaseDef) => def.waves.map((w) => w.turn);

  it("rule 134: on Hard every wave's turn comes 1 turn earlier, never before turn 2", () => {
    expect(turns(effectiveCase(game, runAt("hard", 1), C("waves"), false))).toEqual([2, [2, 3], [3, 4], null]);
  });

  it("a wave that is no sooner on Hard comes there on its own turn; a soured case still brings it a turn earlier", () => {
    const [first, last] = mkCase("full", { waves: [3, [4, 5]] }).waves as [WaveDef, WaveDef];
    const g = world({ cases: [...cases, { ...mkCase("full"), waves: [first, { ...last, noSoonerOnHard: true }] }] });
    const at = (d: "regular" | "hard", soured: boolean) => turns(effectiveCase(g, runAt(d, 1), C("full"), soured));
    expect([at("regular", false), at("hard", false), at("hard", true)]).toEqual([[3, [4, 5]], [2, [4, 5]], [2, [3, 4]]]);
  });

  it("a wave only Hard has comes after the case's own there, and nowhere on Regular", () => {
    const extra: CaseDef = { ...mkCase("extra", { waves: [null] }), hardWaves: mkCase("late", { waves: [2] }).waves as NonEmpty<WaveDef> };
    const g = world({ cases: [...cases, extra], acts: [mkAct(), mkAct({ act: 2, coldOpens: ["cold"] }), mkAct({ act: 3, coldOpens: ["cold"] })] });
    expect(turns(effectiveCase(g, sim(g, { difficulty: "hard" }).state.run, C("extra"), false))).toEqual([null, 2]);
    expect(turns(effectiveCase(g, sim(g, { difficulty: "regular" }).state.run, C("extra"), false))).toEqual([null]);
  });

  it("rule 148: a soured case's waves come 1 turn earlier on top of Hard's, never before turn 2, and a coin whose two turns meet is one turn", () => {
    expect(turns(effectiveCase(game, runAt("regular", 1), C("waves"), true))).toEqual([2, [2, 3], [3, 4], null]);
    expect(turns(effectiveCase(game, runAt("hard", 1), C("waves"), true))).toEqual([2, 2, [2, 3], null]);
  });

  it("Fork 6's waveOffset moves every wave later, before Hard takes its turn off", () => {
    const later = withTuning(game, { waveOffset: 1 });
    expect(turns(effectiveCase(later, runAt("regular", 1), C("waves"), false))).toEqual([3, [4, 5], [5, 6], null]);
    expect(turns(effectiveCase(later, runAt("hard", 1), C("waves"), false))).toEqual([2, [3, 4], [4, 5], null]);
  });

  it("leaves the content's case untouched", () => {
    effectiveCase(game, runAt("hard", 2), C("street3"), true);
    expect(sizes(game.content.cases[C("street3")]!)).toEqual([2, 3, 3, 1]);
  });
});

describe("a new run (rules 98, 128, 130, 150)", () => {
  it("rules 98 and 128: a run starts at 70 of 70 HP with 99 gold and 4 off-duty actions", () => {
    expect(initialRun(game, { seed: seed(1), difficulty: "regular" })).toMatchObject({ act: 1, day: 1, hp: 70, maxHp: 70, gold: 99, offDutyLeft: 4, rarePity: -500 });
  });

  it("takes the setup's deck, HP, gold, relics, flags and forced rolls, with uids 1..n in the listed order", () => {
    const run = initialRun(game, {
      seed: seed(2),
      difficulty: "hard",
      deck: [{ card: cardId("duck"), upgraded: true }, { card: cardId("jab"), upgraded: false }],
      hp: 50,
      gold: 10,
      relics: [relicId("rc1")],
      flags: [F("cufflink")],
    });
    expect(Object.values(run.deck)).toEqual([
      { uid: 1, card: "duck", tier: 1, lifetime: "run", origin: "1" },
      { uid: 2, card: "jab", tier: 0, lifetime: "run", origin: "2" },
    ]);
    expect(run).toMatchObject({ hp: 50, gold: 10, relics: ["rc1"], flags: ["cufflink"], nextCardUid: 3 });
  });

  describe("Act 1's cold open (rules 150, 161)", () => {
    const g = world({ cases: [mkCase("cold_b"), mkCase("cold_c")], acts: [mkAct({ coldOpens: ["cold", "cold_b", "cold_c"] })] });
    const open = (setup: Partial<Parameters<typeof initialRun>[1]>) => initialRun(g, { seed: seed(1), difficulty: "regular", ...setup }).coldOpen;

    it("a replay names its variant, over any profile, and it must be one of the act's", () => {
      expect(open({ coldOpen: C("cold_b"), profile: NEW_PROFILE })).toBe("cold_b");
      expect(() => open({ coldOpen: C("sal") })).toThrow();
    });

    it("with a profile, the first variant listed that the player has not seen", () => {
      expect(open({ profile: NEW_PROFILE })).toBe("cold");
      expect(open({ profile: { runsPlayed: 1, coldOpensSeen: [C("cold")] } })).toBe("cold_b");
      expect(open({ profile: { runsPlayed: 2, coldOpensSeen: [C("cold"), C("cold_c")] } })).toBe("cold_b");
      expect(rolls).toEqual([]);
    });

    // Runs given up count as started and never as played, so the turn is not taken from the runs played (2026-12-22).
    it("with a profile that has seen them all, the one started longest ago, so none twice running, though every run is given up", () => {
      let profile: Profile = NEW_PROFILE;
      const opened = Array.from({ length: 7 }, () => {
        const c = open({ profile });
        profile = withOpenStarted(profile, C(c));
        return c;
      });
      expect(opened).toEqual(["cold", "cold_b", "cold_c", "cold", "cold_b", "cold_c", "cold"]);
      expect(profile.runsPlayed).toBe(0);
      expect(open({ profile: { runsPlayed: 3, coldOpensSeen: [C("cold_c"), C("cold"), C("cold_b")] } })).toBe("cold_c");
    });

    it("with no profile, as in a simulation, a roll on the seed's coldOpen stream", () => {
      script.set("coldOpen#0", 2);
      expect(open({})).toBe("cold_c");
      expect(rolls).toEqual([{ key: "coldOpen", n: 0, bound: 3 }]);
    });

    it("a forced index states the roll, as an example states its shuffles", () => {
      expect(open({ forced: { ["coldOpen" as never]: { forced: "index", index: 1 } } })).toBe("cold_b");
    });

    it("after a run, the profile counts it and has seen its cold open, once", () => {
      const state = newRun(g, { seed: seed(1), difficulty: "regular", profile: NEW_PROFILE });
      const after = profileAfterRun(NEW_PROFILE, state);
      expect(after).toEqual({ runsPlayed: 1, coldOpensSeen: ["cold"], met: { cold: 1 } });
      expect(profileAfterRun(after, state)).toEqual({ runsPlayed: 2, coldOpensSeen: ["cold"], met: { cold: 2 } });
      expect(open({ profile: after })).toBe("cold_b");
    });
  });

  it("rule 107: newRun starts day 1's cold open", () => {
    const state = newRun(game, { seed: seed(9), difficulty: "regular" });
    expect(started).toEqual([{ caseId: C("cold"), soured: false, street: null }]);
    expect(state.screen.screen).toBe("encounter");
    expect(state.contentHash).toBe("test-content");
  });
});

describe("flags (rule 103)", () => {
  it("a flag is set once, in order, and lasts", () => {
    const s = sim(game);
    expect(setFlag(s, F("a"))).toBe(true);
    expect(setFlag(s, F("b"))).toBe(true);
    expect(setFlag(s, F("a"))).toBe(false);
    expect(s.state.run.flags).toEqual([F("a"), F("b")]);
    expect(s.log.events).toEqual([{ e: "flag", flag: "a" }, { e: "flag", flag: "b" }]);
    expect([hasFlag(s.state.run, F("a")), hasFlag(s.state.run, F("c"))]).toEqual([true, false]);
  });
});
