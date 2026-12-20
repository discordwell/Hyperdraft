// The damage census (tune-damage-census, 2026-12-06): what it books per fight, its fight-only game, the forced builds'
// Study order, and core's probe knobs for rules 74-76 that its override arms set.

import { describe, expect, it } from "vitest";
import { RULE_FACTORS, caseDef, computeHit, legalAction, newRun, noStatuses, observe, seed, step } from "@yard/core";
import type { Action, CaseId, Game, GameState, Observation } from "@yard/core";
import { noir } from "@yard/content-noir";
import {
  BOT_DEFAULTS, SearchBot, abLines, applyOverrides, flat, botOptions, fightBuilds, fightLine, fightOnly, inOutValues, luckLines, mainEnemy, playCensusRuns, publicModel, runChoice, seedsOf, turnDamage,
} from "../src/index.ts";

const STARTER = { deck: noir.content.starterDeck.map((card) => ({ card, upgraded: false })), relics: [] };
const spec = { bot: "t2" as const };

// The census plays T2, the search bot, whose whole runs take 6 to 37 s each: the tables over its four runs and its whole
// run below are sweeps, `pnpm game:soak`'s (about 100 s). `pnpm game` holds the same tests on greedy runs of the same
// seeds as their sample, the tables' code being the same whoever played (L2, 2026-12-08). The runs are played in the
// first test that reads them, since a tag cannot skip a describe body. The whole run's sample is greedy on dev seed 36,
// not 7: greedy dies at Act 1's boss on 7 where T2 reaches Act 3, so a census that lost the rows after an act change
// failed only the sweep (L2's check, 2026-12-08); on 36 greedy reaches Act 3 in under a second. The timeout is 20 minutes
// (was 10): T2's whole run on dev 7 meets the Act 3 stall, which ran for ever before rule 182's bound (Her Mark 4a, D)
// and now passes after the last wave's 40 returns, 11 minutes of T2's search on a loaded machine (668 s, 674 s alone).
const SWEEP = { tags: ["sweep"], timeout: 1_200_000 };
const PLAYERS = [
  { spec, also: SWEEP, on: "", whole: 7 },
  // The greedy run is the first from 36 that crosses an act: 36 again with the doubled pool's Bruiser, Legwork, Grifter
  // and Fixer cards (2026-12-20; 37 with the Bruiser's and the Grifter's alone, whose offers ended 36's run in Act 1). It
  // moves again with each group's new cards.
  { spec: { bot: "greedy" as const }, also: {}, on: ", on greedy runs (pnpm game's sample)", whole: 36 },
];

for (const { spec: by, also, on } of PLAYERS) {
  describe(`the damage census's tables${on}`, also, () => {
    let played: ReturnType<typeof playCensusRuns> | undefined;
    const runs = () => (played ??= playCensusRuns(noir, by, seedsOf("dev", 4, 11), "regular"));
    it("ab pairs runs by seed: a file against itself differs by nothing", () => {
      const lines = abLines(runs(), runs());
      expect(lines.length).toBeGreaterThan(5);
      const held = lines.filter((l) => !l.includes("(0 pairs)"));
      expect(held.length).toBeGreaterThan(5);
      for (const l of held) expect(l).toMatch(/B-A +-?0\.00 \[-?0\.00, -?0\.00\]/);
    });
    it("a card's in-and-out value is its forced-in arm's HP change less its forced-out arm's", () => {
      const arms = { cards: { flurry: { prefer: { hpDiff: 3 }, omit: { hpDiff: -2 } }, duck: { prefer: { hpDiff: -1 }, omit: { hpDiff: 1.5 } } } };
      expect(inOutValues(arms)).toEqual({ flurry: 5, duck: -2.5 });
    });
    it("luck splits the runs into four quartiles by their first three rewards' values", () => {
      const values: Record<string, number> = {};
      for (const r of runs()) for (const p of r.fightRun.picks) for (const [c] of p.options) values[c] = c.length;
      const lines = luckLines(runs(), values);
      expect(lines.filter((l) => /^Q[1-4]/.test(l)).length).toBe(4);
    });
  });
}

describe("the damage census", () => {
  it("names each case's largest enemy", () => {
    expect(mainEnemy(noir, "big_sals_back_office")).toBe("big_sal");
    expect(mainEnemy(noir, "the_ledger_cage")).toBe("ragman");
  });

  it("fight only: no symbol step can be filled, so an ordinary case is won only by passing it (rule 181)", () => {
    const g = fightOnly(noir);
    for (const c of Object.values(g.content.cases)) {
      for (const b of c.beats) for (const s of b.steps) for (const x of s.goals) if (x.goal === "symbols") expect(x.count).toBe(99);
    }
    const fs = fightBuilds(noir, { spec, difficulty: "regular", builds: [{ id: 1, build: STARTER }], cases: ["wine_cellar"], samples: 2, hp: 70, day: 3, flags: [], only: true, turnCap: 30 });
    expect(fs.length).toBe(2);
    for (const f of fs) {
      expect(["won", "lost", "capped"]).toContain(f.result);
      if (f.result === "won") expect(f.way).toBe("passed");
    }
  });

  it("an elite fought, not cracked, stops as its largest enemy falls, on the turn booked", () => {
    const fs = fightBuilds(noir, { spec, difficulty: "regular", builds: [{ id: 1, build: STARTER }], cases: ["big_sals_back_office"], samples: 2, hp: 70, day: 5, flags: [], only: true, turnCap: 40 });
    for (const f of fs) {
      expect(f.main).toBe("big_sal");
      if (f.result === "killed") expect(f.mainKill).toBe(f.turns);
      else expect(f.result).toBe("lost");
    }
    // Every turn's hits are booked: the fight's damage is at least the enemy HP it took on your turns.
    for (const f of fs) expect(turnDamage(f).reduce((a, b) => a + b, 0)).toBeGreaterThanOrEqual(f.hp.reduce((a, b) => a + b, 0));
  });

  for (const { spec: by, also, on, whole } of PLAYERS) {
    it(`whole runs${on}: a fight row for every fight the fight log books, and the build the run ended with`, also, () => {
      const [r] = playCensusRuns(noir, by, seedsOf("dev", 1, whole), "regular");
      // The run crosses an act, so the rows are checked across an act change.
      expect(new Set(r!.fightRun.fights.map((f) => caseDef(noir.content, f.case as CaseId).act)).size).toBeGreaterThan(1);
      expect(r!.fights.length).toBe(r!.fightRun.fights.length);
      expect(r!.fights.map((f) => f.case)).toEqual(r!.fightRun.fights.map((f) => f.case));
      expect(r!.build.deck.length).toBeGreaterThanOrEqual(10);
      const line = fightLine(r!.fights);
      expect(line.fights).toBe(r!.fights.length);
      expect(line.bestMax).toBeGreaterThan(0);
    });
  }
});

/** The first study screen greedy play reaches from a dev seed. */
function studyObs(): Observation {
  const bot = new SearchBot(noir, BOT_DEFAULTS, true);
  for (const s of seedsOf("dev", 20, 4000)) {
    let state: GameState = newRun(noir, { seed: seed(s), difficulty: "regular" });
    for (let i = 0; i < 20_000 && state.screen.screen !== "over"; i++) {
      const obs = observe(noir, state);
      const study = obs.legal.find((l) => l.action.t === "offDuty" && l.action.what === "study");
      if (study !== undefined) {
        const r = step(noir, state, study.action, { events: false });
        if (r.ok) return observe(noir, r.state);
      }
      const d = bot.decide(obs, publicModel(noir, state));
      const r = step(noir, state, legalAction(noir, state, d.key)!.action, { events: false });
      if (!r.ok) throw new Error("rejected");
      state = r.state;
    }
  }
  throw new Error("no study screen");
}

describe("forced builds: --upgrade-first", () => {
  it("Study upgrades an Attack card first when told to, whatever the weights would take", () => {
    const obs = studyObs();
    const typeOf = (a: Action): string | undefined => (a.t === "upgrade" ? obs.run.deck.find((c) => c.uid === a.card)?.type : undefined);
    const forced = runChoice(noir, obs, botOptions({ bot: "t2" }).run, botOptions({ bot: "t2", upgradeFirst: ["attack"] }).variant)[0]!;
    expect(typeOf(forced.legal.action)).toBe("attack");
    const byId = runChoice(noir, obs, botOptions({ bot: "t2" }).run, botOptions({ bot: "t2", upgradeFirst: ["sweet_talk"] }).variant)[0]!;
    expect(byId.legal.action.t === "upgrade" && obs.run.deck.find((c) => c.uid === (byId.legal.action as Extract<Action, { t: "upgrade" }>).card)?.card).toBe("sweet_talk");
  });
});

/** A cold-open turn with `card` in hand and an enemy it will not kill, on some dev seed. */
function handWith(game: Game, card: string, also: string | null = null): { state: GameState; uid: number; target: number } {
  for (const s of seedsOf("dev", 1000, 9000)) {
    const state = newRun(game, { seed: seed(s), difficulty: "regular" });
    if (state.screen.screen !== "encounter") continue;
    const enc = state.screen.enc;
    const inHand = enc.piles.hand.find((h) => state.run.deck[h.uid]?.card === card);
    const big = [...enc.enemies].sort((a, b) => b.hp - a.hp)[0];
    const other = also === null || enc.piles.hand.some((h) => state.run.deck[h.uid]?.card === also);
    if (inHand !== undefined && other && big !== undefined && big.hp > 9) return { state, uid: inHand.uid, target: big.uid };
  }
  throw new Error(`no hand with ${card}`);
}

function statusAfter(game: Game, card: string, status: "exposed" | "shaken"): number {
  const { state, uid, target } = handWith(game, card);
  const r = step(game, state, { t: "play", card: uid, target } as Action, { events: false });
  if (!r.ok || r.state.screen.screen !== "encounter") throw new Error("play rejected");
  return r.state.screen.enc.enemies.find((e) => e.uid === target)!.statuses[status];
}

describe("core's probe knobs for rules 74-76 (absent: the rules as written)", () => {
  it("hits use the factors given, and the rules' by default", () => {
    const st = { ...noStatuses(), exposed: 1 };
    expect(computeHit(10, null, st, true)).toBe(15);
    expect(computeHit(10, null, st, true, RULE_FACTORS)).toBe(15);
    expect(computeHit(10, null, st, true, { exposed: 17500, shaken: 7500 })).toBe(17);
    expect(computeHit(10, { ...noStatuses(), shaken: 1 }, noStatuses(), true, { exposed: 15000, shaken: 6000 })).toBe(6);
  });

  it("exposedExtra and shakenExtra add stacks to what a card applies to an enemy; overrides set them", () => {
    expect(statusAfter(noir, "rough_up", "exposed")).toBe(1);
    expect(statusAfter(applyOverrides(noir, { tuning: [{ path: ["exposedExtra"], value: 1 }], content: [] }), "rough_up", "exposed")).toBe(2);
    expect(statusAfter(noir, "sweet_talk", "shaken")).toBe(2);
    expect(statusAfter(applyOverrides(noir, { tuning: [{ path: ["shakenExtra"], value: 1 }], content: [] }), "sweet_talk", "shaken")).toBe(3);
    expect(() => applyOverrides(noir, { tuning: [{ path: ["exposedExtra"], value: 0.5 }], content: [] })).toThrow();
  });

  it("exposedBps reaches the engine's hits", () => {
    const g = applyOverrides(noir, { tuning: [{ path: ["exposedBps"], value: 20000 }], content: [] });
    const { state, uid, target } = handWith(g, "rough_up", "jab");
    const r = step(g, state, { t: "play", card: uid, target } as Action, { events: false });
    if (!r.ok || r.state.screen.screen !== "encounter") throw new Error("play rejected");
    // The Jab after Rough Up lands 6 x 2.0 = 12 on the Exposed target at 20000 (9 by the rules), Block and overkill included.
    const jab = r.state.screen.enc.piles.hand.find((h) => r.state.run.deck[h.uid]?.card === "jab")!;
    const r2 = step(g, r.state, { t: "play", card: jab.uid, target } as Action, { events: true });
    if (!r2.ok) throw new Error("jab rejected");
    const hit = flat(r2.events).find((e) => e.e === "hit" && e.target.unit === "enemy");
    expect(hit !== undefined && hit.e === "hit" ? hit.amount : null).toBe(12);
  });
});
