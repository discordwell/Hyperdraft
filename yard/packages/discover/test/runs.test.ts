// Whole runs on the planted game: recorded, forced, and read into a gauntlet and bounds.

import { describe, expect, it } from "vitest";
import { makeBot } from "@yard/sim";
import { noir } from "@yard/content-noir";
import { plantGame } from "@yard/content-plant";
import { legalActions, newRun, seed } from "@yard/core";
import { boundsFrom, decoyReadings, estimate, gauntletFrom, kindOf, numbers, plantVerdict, recordRun, shrink, startOf } from "../src/index.ts";
import type { Finding, Force, Report, RunRecord } from "../src/index.ts";

const { game, answers } = plantGame(1);
const spec = { bot: "greedy" as const };
const bot = makeBot(game, spec);
const play = (force: readonly Force[], s = 11): RunRecord => recordRun(game, bot, spec, { difficulty: "regular", act: 1, force, guide: null, uses: true }, s);

describe("a recorded run", () => {
  const plain = play([]);

  it("records every fight with the build and HP it was entered with", () => {
    expect(plain.fights.length).toBeGreaterThan(3);
    expect(plain.fights[0]!.build.deck).toHaveLength(startOf(game, "regular").build.deck.length);
    for (const f of plain.fights) {
      expect(f.hpStart).toBeGreaterThan(0);
      expect(Object.values(f.uses).reduce((n, u) => n + u.drawn, 0)).toBeGreaterThan(0);
    }
  });

  it("records each choice between fights by kind, with no content id in a kind", () => {
    const ids = new Set([...Object.keys(game.content.cards), ...Object.keys(game.content.leads), ...Object.keys(game.content.cases)]);
    expect(plain.decisions.length).toBeGreaterThan(5);
    for (const d of plain.decisions) {
      expect(d.kinds).toContain(d.chosen);
      for (const k of d.kinds) for (const part of k.split(":")) expect(ids.has(part), k).toBe(false);
    }
    const taken = plain.decisions.filter((d) => d.view === "reward" && d.took.length > 0);
    expect(taken.length).toBeGreaterThan(0);
    for (const d of taken) expect(d.offered).toEqual(expect.arrayContaining([...d.took]));
  });

  // Promise: the same seed and player give the same run (2026-12-06).
  it("is the same run for the same seed", () => {
    expect(play([])).toEqual(plain);
  });

  it("never taking a kind of action takes it nowhere", () => {
    const kind = plain.decisions.find((d) => d.view === "reward" && d.took.length > 0)!.chosen;
    const never = play([{ kind, mode: "never" }]);
    expect(never.decisions.filter((d) => d.chosen === kind && d.kinds.length > 1)).toEqual([]);
    expect(never.fights[never.fights.length - 1]!.build.deck.length).toBe(startOf(game, "regular").build.deck.length);
  });

  it("taking a kind instead of its siblings changes only choices of that type", () => {
    const day = plain.decisions.find((d) => d.kinds.filter((k) => k.split(":")[0] === d.chosen.split(":")[0]).length > 1 && d.chosen.includes(":"));
    expect(day).toBeDefined();
    const type = day!.chosen.split(":")[0]!;
    const other = day!.kinds.find((k) => k !== day!.chosen && k.split(":")[0] === type)!;
    const run = play([{ kind: other, mode: "instead" }]);
    const first = run.decisions.find((d) => d.kinds.includes(other) && d.chosen.split(":")[0] === type)!;
    expect(first.chosen).toBe(other);
    // A choice of another type is left alone until the runs part ways.
    expect(run.decisions[0]!.chosen).toBe(plain.decisions[0]!.chosen);
  });
});

describe("kinds on the noir game", () => {
  it("names a lead by its own kind, a day off by what it is, and a card by its id", () => {
    let state = newRun(noir, { seed: seed(5), difficulty: "hard" });
    const kinds = new Set<string>();
    const bot2 = makeBot(noir, { bot: "greedy" });
    const record = recordRun(noir, bot2, { bot: "greedy" }, { difficulty: "hard", act: 1, force: [], guide: null, uses: false }, 5);
    for (const d of record.decisions) for (const k of d.kinds) kinds.add(k);
    expect([...kinds].some((k) => k.startsWith("follow:"))).toBe(true);
    expect([...kinds].filter((k) => k.startsWith("offDuty:")).length).toBeGreaterThanOrEqual(2);
    for (const k of kinds) for (const part of k.split(":")) expect(Object.hasOwn(noir.content.leads, part) || Object.hasOwn(noir.content.cards, part), k).toBe(false);
    void legalActions(noir, state);
    void kindOf;
  });
});

describe("the gauntlet and the bounds come from the reference's runs", () => {
  const runs = [11, 12, 13, 14, 15, 16].map((s) => play([], s));

  it("takes the costliest cases of each tier but the commonest", () => {
    const g = gauntletFrom(runs, "regular", 1);
    const tiers = new Map<string, number>();
    for (const r of runs) for (const f of r.fights) tiers.set(f.tier, (tiers.get(f.tier) ?? 0) + 1);
    const common = [...tiers].sort((a, b) => b[1] - a[1])[0]![0];
    expect(g.length).toBeGreaterThan(0);
    for (const f of g) {
      expect((game.content.cases as Record<string, { tier: string }>)[f.case]!.tier).not.toBe(common);
      expect(f.hp).toBeGreaterThan(0);
    }
    expect(new Set(g.map((f) => (game.content.cases as Record<string, { tier: string }>)[f.case]!.tier)).size).toBe(g.length);
    expect(gauntletFrom(runs, "regular", 2).length).toBeGreaterThanOrEqual(g.length);
  });

  it("bounds a build by what the runs held", () => {
    const b = boundsFrom(game, "regular", runs);
    expect(b.adds).toBeGreaterThan(0);
    expect(b.adds).toBeLessThanOrEqual(12);
    expect(b.copies).toBeGreaterThanOrEqual(2);
  });
});

describe("statistics for many noisy estimates", () => {
  it("pulls a noisy estimate further toward the mean than a sharp one", () => {
    const sharp = { ...estimate([10, 10.2, 9.8, 10.1, 9.9]) };
    const noisy = { ...estimate([30, -10, 25, -5, 10]) };
    const rest = [0, 1, -1, 2, -2, 0.5].map((m) => ({ ...sharp, mean: m }));
    const out = shrink([sharp, noisy, ...rest]);
    const grand = [sharp, noisy, ...rest].reduce((a, e) => a + e.mean, 0) / 8;
    expect(Math.abs(out[0]! - sharp.mean)).toBeLessThan(0.5);
    expect(Math.abs(out[1]! - grand)).toBeLessThan(Math.abs(noisy.mean - grand) / 2);
  });

  it("lists every number of a nested table by path", () => {
    expect(numbers({ a: 1, b: { c: 2, d: { e: 3 } }, f: "x" })).toEqual([["a", 1], ["b.c", 2], ["b.d.e", 3]]);
  });
});

describe("reading a report against a planted game's answers", () => {
  const e = estimate([1, 2, 3]);
  const finding = (kind: Finding["kind"], subject: string[], holds = true): Finding => ({ kind, subject, claim: "", est: e, bar: null, confirm: e, second: null, holds, failed: holds ? null : "held-out" });
  const report = (findings: Finding[]): Report => ({ findings, cards: [] }) as unknown as Report;

  it("passes when the three plants hold and no decoy is called good", () => {
    const v = plantVerdict(report([finding("pair", [answers.pair[1], answers.pair[0]]), finding("spend", [answers.spend]), finding("upgrade", [answers.upgrade]), finding("card-low", [answers.decoys.loud]), finding("upgrade-null", [answers.decoys.flat])]), answers);
    expect(v.pass).toBe(true);
    expect(v.found).toEqual(["pair", "spend", "upgrade"]);
  });

  it("fails on a missed plant, on a claim that did not hold, and on a decoy called good", () => {
    expect(plantVerdict(report([finding("spend", [answers.spend]), finding("upgrade", [answers.upgrade])]), answers).missed).toEqual(["pair"]);
    expect(plantVerdict(report([finding("pair", [...answers.pair], false), finding("spend", [answers.spend]), finding("upgrade", [answers.upgrade])]), answers).pass).toBe(false);
    const v = plantVerdict(report([finding("pair", [...answers.pair]), finding("spend", [answers.spend]), finding("upgrade", [answers.upgrade]), finding("card-high", [answers.decoys.loud])]), answers);
    expect(v.pass).toBe(false);
    expect(v.decoysFlagged).toHaveLength(1);
  });

  it("reads each decoy against the median of its peers: a card value, an upgrade, a text on being spent", () => {
    const at = (mean: number) => estimate([mean - 1, mean, mean + 1]);
    const row = (card: string, weak: number, upgrade: number | null, spent: number | null) => ({ card, weak: at(weak), upgrade: upgrade === null ? null : at(upgrade), mode: spent === null ? null : { spent: at(spent) } });
    const cards = [row("a", 1, 0, null), row("b", 2, 1, 4), row("loud", -3, 2, null), row("flat", 5, -1, null), row("quiet", 3, null, 1)];
    const got = decoyReadings({ cards } as unknown as Report, { loud: "loud", flat: "flat", quiet: "quiet" });
    const of = (decoy: string, reading: string) => got.find((d) => d.decoy === decoy && d.reading === reading);
    expect(of("loud", "card")).toMatchObject({ value: -3, median: 2, below: true });
    expect(of("flat", "upgrade")).toMatchObject({ value: -1, median: 0.5, below: true });
    expect(of("quiet", "spent")).toMatchObject({ value: 1, median: 2.5, below: true });
    expect(of("flat", "card")).toMatchObject({ below: false });
    expect(of("quiet", "upgrade")).toBeUndefined();
  });
});
