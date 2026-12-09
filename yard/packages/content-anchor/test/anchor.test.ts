// The anchor game (BUILD.md E2): the content of 17a6f39b, never tuned, playing on the trunk's engine; the tag's
// examples that still apply pass, and the ones the engine's changes broke are named with the change; the shipped
// expert pins every number the trunk's expert reads; and the baseline's reading against the build.

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Example, RunExample } from "@yard/core";
import { contentHash, runExample, runRunExample } from "@yard/core";
import { EVAL_WEIGHTS, RUN_TABLE, T2_DEFAULTS, loadTable } from "@yard/sim";
import { anchor, examples } from "../src/index.ts";
import { wikiExamples } from "../examples/index.ts";
import { shippedSpec } from "../bin/baseline.ts";
import { compare, tally, wilson } from "../bin/read.ts";

const index = JSON.parse(readFileSync(new URL("../../../harness/fixtures/index.json", import.meta.url), "utf8")) as {
  fixtures: { id: string; commit: string; contentHash: string; proof: { playerHash: string; measured: { seeds: { runs: number }; won: number; throughAct1: number }[] } }[];
};
const fixture = index.fixtures.find((f) => f.id === "anchor")!;

describe("the anchor's content", () => {
  it("is the tag's to the byte: its hash is the one that build stamped in every state", () => {
    expect(fixture.commit).toMatch(/^17a6f39b/);
    expect(contentHash(anchor.content)).toBe(fixture.contentHash);
  });
});

/**
 * The tag's examples that the trunk's engine no longer plays as written, each with the change that broke it
 * (harness/fixtures/anchor.md). Every one must still fail, so the list cannot outlive its reason.
 */
const NO_LONGER_APPLY: Readonly<Record<string, string>> = {
  "the-boss": "192a6eed the seam between acts (rule 186): the heal after a boss is the heal between acts, given when the day ends, so closing the boss's case leaves HP as the fight left it",
  "exposed-rounds-down": "5e0b7061 just in (rule 54): Big Sal, called in during your turn, sits the enemy turn out",
  "on-fill-and-swap": "5e0b7061 just in (rule 54): the yard bull who comes in as the room clears does not club at once",
  "scry-and-the-window": "3169ccba one-panel scry (rules 86 to 89): the tag's answer placed one card at a time",
  "scry-stacks": "3169ccba one-panel scry (rules 86 to 89): the tag's answer placed one card at a time",
  "empty-piles": "3169ccba short-pile shuffle (rule 90): a scry with no unseen card now shuffles the discard pile in",
  "grit-and-shaken": "d67b7e99 Shaken a third (rule 75, the retune): the Shaken Mugger's Swing reads 4, not 5",
};

describe("the tag's examples on the trunk's engine", () => {
  const all: readonly (Example | RunExample)[] = [...examples, ...wikiExamples];
  const run = (ex: Example | RunExample) => ("kind" in ex ? runRunExample(anchor, ex) : runExample(anchor, ex));

  it("holds the content's own and the wiki's, 58 in all", () => {
    expect(all.length).toBe(58);
    expect(new Set(all.map((e) => e.id)).size).toBe(all.length);
    for (const id of Object.keys(NO_LONGER_APPLY)) expect(all.map((e) => e.id)).toContain(id);
  });

  for (const ex of all) {
    const why = NO_LONGER_APPLY[ex.id];
    if (why === undefined) {
      it(`${ex.id} passes`, () => {
        const r = run(ex);
        expect(r.failures).toEqual([]);
        expect(r.ok).toBe(true);
      });
    } else {
      it(`${ex.id} no longer applies: ${why}`, () => {
        expect(run(ex).ok).toBe(false);
      });
    }
  }
});

/** Dotted paths to every number in an object, as BotSpec.eval names them. */
function paths(o: object, prefix = ""): string[] {
  return Object.entries(o).flatMap(([k, v]) => (typeof v === "object" && v !== null ? paths(v as object, `${prefix}${k}.`) : [`${prefix}${k}`]));
}

describe("the shipped expert", () => {
  const spec = shippedSpec();

  it("pins every leaf weight and search number the trunk's expert reads, so a later default moves nothing", () => {
    expect(Object.keys(spec.eval ?? {}).sort()).toEqual(paths(EVAL_WEIGHTS).sort());
    const { weights: _, ...search } = T2_DEFAULTS;
    expect(Object.keys(spec.t2 ?? {}).sort()).toEqual(Object.keys(search).sort());
  });

  it("plays by its own run policy table, with every weight and rate the trunk's table names", () => {
    const table = loadTable(spec.policy!);
    expect(Object.keys(table.weights).sort()).toEqual(Object.keys(RUN_TABLE.weights).sort());
    expect(Object.keys(table.rates).sort()).toEqual(Object.keys(RUN_TABLE.rates).sort());
  });

  it("is the expert of the tag: its Drunk look-ahead is 0.7, before 6eb2895b raised it to 0.9", () => {
    expect(spec.bot).toBe("t2");
    expect(spec.eval?.["drunkLater"]).toBe(0.7);
  });

  // Wave 1a's integrator tuned one leaf weight of expert-shipped.json (hp 1 to 1.2) and every fast test stayed green.
  // The file was checked number by number against the tag's EVAL_WEIGHTS, T2_DEFAULTS and policy/run-policy.json, and
  // its hash recorded beside the content's.
  it("is never tuned: the file's hash is the one the fixture records, as the tag's numbers", () => {
    const file = JSON.parse(readFileSync(new URL("../players/expert-shipped.json", import.meta.url), "utf8")) as unknown;
    expect(createHash("sha256").update(JSON.stringify(file)).digest("hex").slice(0, 16)).toBe(fixture.proof.playerHash);
  });
});

describe("the baseline's reading", () => {
  const measured = fixture.proof.measured;
  const then = { runs: measured.reduce((s, m) => s + m.seeds.runs, 0), won: measured.reduce((s, m) => s + m.won, 0), throughAct1: measured.reduce((s, m) => s + m.throughAct1, 0) };
  const runs = (won: number, act1: number, act2: number, act3: number) => [
    ...Array.from({ length: act1 }, (_, i) => ({ seed: i, result: "lost" as const, act: 1 })),
    ...Array.from({ length: act2 }, (_, i) => ({ seed: 1000 + i, result: "lost" as const, act: 2 })),
    ...Array.from({ length: act3 }, (_, i) => ({ seed: 2000 + i, result: i < won ? ("won" as const) : ("lost" as const), act: 3 })),
  ];

  it("reads the build as measured: 2 wins in 220, 155 through Act 1", () => {
    expect(then).toEqual({ runs: 220, won: 2, throughAct1: 155 });
    const w = wilson({ k: 2, n: 220 });
    expect([w.lo, w.hi].map((x) => Math.round(x * 10000) / 100)).toEqual([0.25, 3.25]);
  });

  it("passes a reading like the build's and fails one with no wins or a much easier Act 1", () => {
    const same = compare(tally(runs(2, 65, 135, 20)), then);
    expect(same.map((l) => l.inside)).toEqual([true, true]);
    const none = compare(tally(runs(0, 65, 135, 20)), then);
    expect(none.map((l) => l.inside)).toEqual([false, true]);
    const easy = compare(tally(runs(2, 20, 180, 20)), then);
    expect(easy.map((l) => l.inside)).toEqual([true, false]);
  });

  it("counts a won run as through Act 1 and ending in Act 3", () => {
    expect(tally(runs(3, 1, 2, 4))).toEqual({ runs: 7, won: 3, throughAct1: 6, reachedAct3: 4, endedIn: [1, 2, 4], capped: 0 });
  });
});
