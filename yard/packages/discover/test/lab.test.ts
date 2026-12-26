// The lab plays what it says it plays: the same fights twice, no card it holds out, every boss, an answer the page does
// not list, and a fight without an end as one without an end.

import { describe, expect, it } from "vitest";
import type { CaseDef, EnemyDef, Game, Observation } from "@yard/core";
import { actionId, actionKey, cardUid, enemyId, indexById } from "@yard/core";
import { noir } from "@yard/content-noir";
import { PLANT_FIGHTS, plantGame } from "@yard/content-plant";
import type { Bot, Decision, PublicModel } from "@yard/sim";
import { STALL_TURNS, SearchBot, makeBot } from "@yard/sim";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { BUDGETS, Pool, add, fightStart, gauntletFor, gauntletOf, labJob, playOut, recordRun, referenceOf, startOf } from "../src/index.ts";
import type { FightRecord, HarvestJob, LabJob, RunRecord } from "../src/index.ts";

const { game, answers } = plantGame(1);
const start = startOf(game, "regular").build;
const spec = { bot: "greedy" as const };
const job = (over: Partial<LabJob> = {}): LabJob => ({
  game: { module: "@yard/content-plant", export: "plant1" },
  shape: { masks: [], stress: 1 },
  pilot: { bot: spec, rules: [] },
  build: start,
  gauntlet: { fights: PLANT_FIGHTS.slice(0, 2).map((c) => ({ case: c, difficulty: "regular", hp: 40 })), shuffles: 2, seedBase: 1000, death: 20 },
  ...over,
});
const run = (g: Game, force: HarvestJob["force"] = []) => recordRun(g, makeBot(g, spec), spec, { difficulty: "regular", act: 1, force, guide: null, uses: true }, 11);

describe("the lab", () => {
  // Promise: the same seed and player give the same fights and the same run (2026-12-06).
  it("plays the same twice", async () => {
    expect(await labJob(job())).toEqual(await labJob(job()));
    expect(run(game)).toEqual(run(game));
  });

  // Promise: a card taken out of play for a reading is not played in it (2026-12-06).
  it("never plays a card it holds out, by the game's shape or by the player's rule", async () => {
    const build = add(start, answers.spend, 3);
    const held = [{ card: answers.spend, mode: "noPlay" as const }];
    const played = async (over: Partial<LabJob>): Promise<number> => (await labJob(job({ build, ...over }))).reduce((n, o) => n + (o.uses[answers.spend]?.played ?? 0), 0);
    expect(await played({})).toBeGreaterThan(0);
    expect(await played({ shape: { masks: held, stress: 1 } })).toBe(0);
    expect(await played({ pilot: { bot: spec, rules: held } })).toBe(0);
  });

  // Promise: what a choice between fights is worth is read on runs that make it, or never do (2026-12-06).
  it("never makes a choice it is told not to make, where there is another", () => {
    const kind = run(game).decisions.find((d) => d.view === "reward" && d.took.length > 0)!.chosen;
    const left = run(game, [{ kind, mode: "never" }]).decisions.filter((d) => d.kinds.includes(kind) && d.kinds.length > 1);
    expect(left.length).toBeGreaterThan(0);
    expect(left.filter((d) => d.chosen === kind)).toEqual([]);
  });

  // Bug 2026-12-07: the fights a deck is read on missed the boss where 16 of 31 runs died.
  it("reads a deck on every boss and on the fights runs die in most, at the health they came with", () => {
    const fight = (c: string, tier: string, hpStart: number, hpEnd: number) => ({ case: c, tier, act: 1, hpStart, hpEnd, won: hpEnd > 0 }) as FightRecord;
    const runs = [
      [fight("cellar", "normal", 60, 0)],
      [fight("cellar", "normal", 50, 0)],
      [fight("gate", "elite", 66, 40), fight("roof", "boss", 40, 20)],
    ].map((fights, seed) => ({ seed, survived: fights.every((f) => f.won), fights }) as unknown as RunRecord);
    const two = { ...noir, content: { ...noir.content, acts: [{ ...noir.content.acts[0], boss: { variants: [{ when: [], case: "roof" }], fallback: "cage" }, others: undefined }] } } as unknown as Game;
    expect(gauntletOf(two, 1, "hard", runs, 1, 70).map((f) => [f.case, f.hp])).toEqual([["cage", 40], ["cellar", 55], ["roof", 40]]);
  });

  // Bug 2026-12-07: which fights those are moved with the seed, so two readings of one deck were of two things.
  it("reads it on the same fights at every seed", async () => {
    const at = (seed: number) => gauntletFor(new Pool(0), { game: job().game, difficulty: "regular", act: 1, reference: spec, second: null, workers: 0, budget: { ...BUDGETS.small, harvest: 3 }, seed }, game);
    expect(await at(1)).toEqual(await at(2));
  });

  // Bug 2026-12-21: the lab drafted a game's runs by a table that weighs none of its cards.
  it("plays the player fitted to a game, where the game has one", () => {
    expect(referenceOf("delve")).toEqual({ bot: "t2", policy: expect.stringMatching(/games\/delve\/players\/run-policy\.json$/) });
    expect(referenceOf("probe")).toEqual({ bot: "t2" });
  });

  // Bug 2026-12-07: the lab stopped a fight at an answer to a scry the page does not list.
  it("plays a scry's answer that the page does not list", () => {
    let unlisted = 0;
    const inner = new SearchBot(noir, undefined, true);
    const bot: Bot = {
      name: "answers off the list",
      reset: () => inner.reset(),
      decide(obs: Observation, model: PublicModel): Decision {
        const pending = obs.screen.view === "encounter" ? obs.screen.pending : null;
        if (pending?.choice !== "scryPlace") return inner.decide(obs, model);
        const shown = [...pending.window, ...pending.revealed].map((c) => cardUid(c.uid as number)).reverse();
        const key = shown.map((_, n) => actionKey({ t: "scryPlace", window: shown.slice(0, n + 1) })).find((k) => !obs.legal.some((l) => l.key === k));
        if (key === undefined) return inner.decide(obs, model);
        unlisted++;
        return { key, steps: 0, search: null };
      },
    };
    const fight = { case: noir.content.acts[0].coldOpens[0]!, difficulty: "regular" as const, hp: 70 };
    for (let seed = 1; seed <= 6 && unlisted === 0; seed++) playOut(noir, fightStart(noir, startOf(noir, "regular").build, fight, seed), bot);
    expect(unlisted).toBeGreaterThan(0);
  });

  // Bug 2026-12-11: a fight that never ends was told as lost, and a run caught in one as survived.
  it("tells a fight that does not end as that: neither won nor lost, and the run not survived", () => {
    const wall: EnemyDef = {
      ...Object.values(scaffold.content.enemies)[0]!,
      id: enemyId("wall"),
      pattern: { actions: [{ id: actionId("wall"), name: "Wall", effect: [{ op: "gainBlock", amount: 200, target: { sel: "self" } }], how: "fist" }], opener: [], then: { kind: "cycle", order: [actionId("wall")] }, swaps: [] },
    };
    const goal = (c: CaseDef): CaseDef["beats"] => c.beats.map((b) => ({ ...b, steps: b.steps.map((s) => ({ ...s, goals: [{ goal: "defeat" as const, enemy: wall.id }] })) })) as unknown as CaseDef["beats"];
    const walled: Game = { ...scaffold, content: { ...scaffold.content, enemies: indexById([wall]), cases: indexById(Object.values(scaffold.content.cases).map((c): CaseDef => ({ ...c, beats: goal(c), enemies: [{ enemy: wall.id, cast: null, ownStep: null }] }))) } };
    const s = startOf(walled, "regular");
    const out = playOut(walled, fightStart(walled, s.build, { case: Object.keys(walled.content.cases)[0]!, difficulty: "regular", hp: s.hp }, 7), makeBot(walled, spec));
    expect(out).toMatchObject({ won: false, stopped: true, cut: "stalled", turns: STALL_TURNS, hpLost: 0 });
    expect(run(walled)).toMatchObject({ survived: false, cut: { end: "stalled" } });
  });
});
