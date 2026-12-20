// The behaviour digest (src/behaviour-digest.ts; BUILD.md X2) on a share of the trace gate's items: G1's runs and
// encounters and two of the expert's encounters. Moving a field of state leaves it as it was, where the trace gate's
// byte-equal proof breaks; a rule change changes it. behaviour-digest.soak.test.ts holds the move over every item.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { LegalAction, Observation } from "@yard/core";
import { cardId, caseId, legalActions, observe, step } from "@yard/core";
import { CORE, ENCOUNTER_CAP, behaviourItems, behaviourLine, compareDigests, decisionLine, healthOf, playThrough, sameBehaviour, sampledSetup, skillSpec } from "../src/behaviour-digest.ts";
import { publicModel } from "../src/model.ts";
import { makeBot } from "../src/task.ts";
import { traceLabel } from "../src/trace.ts";
import type { PlantLines } from "./behaviour-plants.ts";
import { MOVED, moveDrunk, movesMade, plantLines, ruleChanged, unmoveDrunk } from "./behaviour-plants.ts";

const items = behaviourItems();
const share = items.flatMap((it, i) => ((it.kind !== "bench" && it.skill === "greedy" && (it.kind === "run" || it.seed % 2 === 1)) || (it.kind === "encounter" && it.skill === "expert" && it.seed <= 7_300_002) ? [i] : []));

// The share's 16 items, each played three ways, take about 50 s: they are a sweep, `pnpm game:soak`'s. `pnpm game` holds
// the same tests on its sample of the share: the first item of each kind and the first three greedy
// encounters (L2, 2026-12-08). behaviour-digest.soak.test.ts holds the move over every item of the trace gate. The lines
// are played in the first test that reads them, since a tag cannot skip a describe body. That test carries the whole
// sample's play: 28 s at load 16 and 126 s at load 56 (delve T5's stage end, 2026-12-09), so the sample has its own
// timeout and not the game project's 60 s.
const kindOf = (i: number): string => traceLabel(items[i]!).replace(/ \d+$/, "");
const greedyFights = share.filter((i) => kindOf(i) === "encounter greedy");
const sample = share.filter((i, k) => (kindOf(i) === "encounter greedy" ? greedyFights.indexOf(i) < 3 : share.findIndex((j) => kindOf(j) === kindOf(i)) === k));
const SWEEP = { tags: ["sweep"], timeout: 600_000 };
// `movesOver` is a floor under the fight states the plant moved, so a plant that moved nothing fails. The sample's is 200
// since the doubled pool's merge (2026-12-20; it was 300): its two runs are 246 and 76 actions long on that pool, 188 and
// 58 of them in a fight, and with its four fights it moves 276 states.
const SHARES = [
  { name: "the behaviour digest", share, counts: { regular: 6, hard: 2, expert: 2, greedyOver: 4 }, movesOver: 1000, also: SWEEP },
  { name: "the behaviour digest, on pnpm game's sample of the share", share: sample, counts: { regular: 1, hard: 1, expert: 1, greedyOver: 2 }, movesOver: 200, also: { timeout: 300_000 } },
];

for (const { name, share, counts, movesOver, also } of SHARES) describe(name, also, () => {
  let played: PlantLines[] | undefined;
  const lines = (): PlantLines[] => (played ??= share.map((i) => plantLines(noir, i)));

  it("plays a share of the trace gate's items: runs at both difficulties and sampled encounters", () => {
    const labels = share.map((i) => traceLabel(items[i]!));
    expect(labels.filter((l) => l.startsWith("run greedy regular"))).toHaveLength(counts.regular);
    expect(labels.filter((l) => l.startsWith("run greedy hard"))).toHaveLength(counts.hard);
    expect(labels.filter((l) => l.startsWith("encounter expert"))).toHaveLength(counts.expert);
    expect(labels.filter((l) => l.startsWith("encounter greedy")).length).toBeGreaterThan(counts.greedyOver);
  });

  it("is unchanged by a refactor that moves Drunk out of the player's combat state", () => {
    const d = compareDigests(lines().map((l) => l.core), lines().map((l) => l.moved));
    expect(d.differ).toEqual([]);
    expect(sameBehaviour(d)).toBe(true);
    // The plant moved something, in every fight state the runs passed through.
    expect(movesMade()).toBeGreaterThan(movesOver);
  });

  it("where the trace gate's proof, the state's JSON, breaks on the same move", () => {
    // 7300028, the first sampled setup from 7300001 that starts with Drunk (Gin Mill's), since the doubled pool's relics
    // (2026-12-20) moved the relics 7300001 draws.
    const start = CORE.encounter(noir, sampledSetup(noir, 7_300_028), 7_300_028);
    const moved = moveDrunk(start);
    expect(JSON.stringify(moved.moved)).not.toBe(JSON.stringify(start));
    expect(unmoveDrunk(moved)).toEqual(start);
    expect(start.screen.screen === "encounter" && start.screen.enc.player.drunk).toBe(4);
    expect(JSON.stringify(moved.moved)).toContain('"mechanics":{"drunk":{"level":4}}');
  });

  it("is changed by a rule change: a turn starts with one more energy", () => {
    expect(ruleChanged(noir).content.economy.energy).toBe(noir.content.economy.energy + 1);
    const d = compareDigests(lines().map((l) => l.core), lines().map((l) => l.rule ?? "(not played)"));
    const runs = share.filter((i) => items[i]!.kind === "run").length;
    // Every run plays otherwise; most sampled fights do too.
    expect(d.differ.filter((x) => x.label.startsWith("run ")).length).toBe(runs);
    expect(d.differ.length).toBeGreaterThan(runs + (share.length - runs) / 2);
    expect(sameBehaviour(d)).toBe(false);
  });

  it("gives the same lines when the same build plays twice", () => {
    const again = share.slice(0, 3).map((i) => behaviourLine(noir, items[i]!, CORE));
    expect(again).toEqual(lines().slice(0, 3).map((l) => l.core));
  });

  it("reads nothing a move could touch: the same play through either contract offers and takes the same", () => {
    const it0 = items[share[0]!]!;
    if (it0.kind === "bench") throw new Error("the share holds no bench");
    const seen: string[] = [];
    const seenMoved: string[] = [];
    playThrough(noir, it0, CORE, (m) => void seen.push(decisionLine(m)));
    playThrough(noir, it0, MOVED, (m) => void seenMoved.push(decisionLine(m)));
    expect(seenMoved).toEqual(seen);
    // 32 on the joined game (the retune's cards and teeth; 30 on the trunk before the join, 2026-12-07); 6 since Her Mark
    // 4b (2026-12-10): Act 2's renamed and new flags and cases move the sampled draw, and 7300001 is now the Shell Game,
    // which the expert closes in 6 decisions where the School on Cable Street took 32; 12 since Her Mark 4c (2026-12-10):
    // Act 3's new cases, flags and people move the draw again, and 7300001 is A Truck off Pier Nine (Act 1's); 9 since Her
    // Mark 4d (2026-12-11): C1's sal_page joins the flags the sampled setup draws one by one, so the same case is played
    // with another set of flags (12 with sal_page taken out, measured); 11 since Her Mark 5, Act 3 (2026-12-12): a filled
    // step is worth 40 to the expert's leaf (was 14), so it plays the same encounter in two more decisions; 8 with the
    // doubled pool, 200 cards and 79 relics (2026-12-20): the sampled setup draws its deck and relics from the pool, so
    // it holds others. It moves again with the pool.
    expect(seen.length).toBe(8);
  });
});

// Found by the plant (X2, 2026-12-07): read through a fresh copy of each state, the expert's encounter on 7300001 took
// another line at its 14th decision. core's cloneState copied the turn's bothPlayed and bothPaired but shared bothDead
// (rule 168), so a play of a Both card marked dead pushed into the state it was stepped from, and every T2 search that
// tried one pushed into the real state the harness holds (the trace gate recorded those games). The client's undo
// restores a state stepped from. The fix is one line in packages/core/src/engine/clone.ts.
describe("a state handed to the engine or a bot is never changed", () => {
  it("stepping a Both card played with dead symbols leaves the state it steps from as it was", () => {
    const start = CORE.encounter(noir, { caseId: caseId("wine_cellar"), difficulty: "regular", soured: false, deck: Array.from({ length: 8 }, () => ({ card: cardId("smoking_gun"), upgraded: false })), relics: [], flags: [], hp: 60 }, 5);
    const s = structuredClone(start);
    if (s.screen.screen !== "encounter") throw new Error("the cellar is no fight");
    // Rule 168's mark, as a drunk turn's draw leaves it.
    for (const h of s.screen.enc.piles.hand) h.dead = true;
    const play = legalActions(noir, s).find((l) => l.action.t === "play");
    if (play === undefined) throw new Error("no play");
    const before = JSON.stringify(s);
    const r = step(noir, s, play.action);
    expect(r.ok && r.state.screen.screen === "encounter" && r.state.screen.enc.turnState.bothDead).toHaveLength(1);
    expect(JSON.stringify(s)).toBe(before);
  });

  it("the expert's decisions leave the state it is shown as it was", () => {
    const bot = makeBot(noir, skillSpec("expert"));
    bot.reset();
    let s = CORE.encounter(noir, sampledSetup(noir, 7_300_001), 7_300_001);
    const changed: number[] = [];
    for (let i = 0; i < ENCOUNTER_CAP && s.screen.screen === "encounter"; i++) {
      const before = JSON.stringify(s);
      const key = bot.decide(observe(noir, s), publicModel(noir, s)).key;
      if (JSON.stringify(s) !== before) changed.push(i);
      s = CORE.step(noir, s, CORE.legalAction(noir, s, key)!.action).state;
    }
    expect(changed).toEqual([]);
  });
});

describe("a decision's line", () => {
  const obs = (legal: readonly string[], hp: number, enemyHp: number): Observation =>
    ({
      run: { hp, maxHp: 70 },
      screen: { view: "encounter", enemies: [{ uid: 3, hp: enemyHp, maxHp: 12 }] },
      legal: legal.map((key) => ({ key }) as unknown as LegalAction),
    }) as unknown as Observation;
  const base = decisionLine({ obs: obs(["play:1", "endTurn"], 40, 9), key: "play:1" });

  it("holds the legal actions offered as a set, the action taken and the health", () => {
    expect(base).toBe("endTurn play:1|play:1|40/70 e3:9/12\n");
    expect(decisionLine({ obs: obs(["endTurn", "play:1"], 40, 9), key: "play:1" })).toBe(base);
  });

  it("changes with each of them", () => {
    expect(decisionLine({ obs: obs(["play:1", "endTurn", "play:2"], 40, 9), key: "play:1" })).not.toBe(base);
    expect(decisionLine({ obs: obs(["play:1", "endTurn"], 40, 9), key: "endTurn" })).not.toBe(base);
    expect(decisionLine({ obs: obs(["play:1", "endTurn"], 39, 9), key: "play:1" })).not.toBe(base);
    expect(decisionLine({ obs: obs(["play:1", "endTurn"], 40, 8), key: "play:1" })).not.toBe(base);
  });

  it("reads Augie's health alone off a fight", () => {
    expect(healthOf({ run: { hp: 5, maxHp: 70 }, screen: { view: "board" } } as unknown as Observation)).toBe("5/70");
  });
});

describe("comparing two digests", () => {
  it("lists the items that differ and the labels on one side only", () => {
    const d = compareDigests(["run a: x 1", "run b: y 2", "run c: z"], ["run a: x 1", "run b: y 3", "run d: w"]);
    expect(d.differ).toEqual([{ label: "run b", was: "run b: y 2", now: "run b: y 3" }]);
    expect(d.missing).toEqual(["run c"]);
    expect(d.extra).toEqual(["run d"]);
    expect(sameBehaviour(d)).toBe(false);
    expect(sameBehaviour(compareDigests(["run a: x"], ["run a: x"]))).toBe(true);
  });
});
