// `yard status --for final` (DESIGN 2.8; F6's job asked for it and refused by name): the grade first, then every band of
// the tuning stage's one reading of the frozen seeds, with its value and interval, a value within its interval of an
// edge "near the edge", the core bands that decide the grade apart from the rest; and it fails a reading that was not
// on the frozen seeds, or none.

import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { Check, Verdict } from "../checks/types.ts";
import { TARGETS, LIMITS } from "../targets.ts";
import { type Scorecard, nearEdge, scorecard, scorecardLines } from "../run/scorecard.ts";
import { initRun, readState } from "../run/state.ts";
import type { VerdictFile } from "../run/verdict.ts";
import { main } from "../cmd/status.ts";
import { checkFiles, row, toyHarness } from "./toy.ts";

const root = mkdtempSync(join(tmpdir(), "yard-scorecard-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

const FROZEN: number = LIMITS["seeds.frozen"].value;
const stamp = (seeds: number) => ({ player: "reference", difficulty: "hard", acts: "1-3", seeds: String(seeds), mechanicsHash: "m", contentHash: "c", commit: "abc1234", load: 0 });
const verdict = (check: string, state: Verdict["state"], value: number, interval: [number, number], seeds = FROZEN): Verdict => ({ check, state, value, interval, examined: seeds, stamp: stamp(seeds), evidence: "" });
const checks = new Map<string, Check>([
  ["balance.hard-beatable", { id: "balance.hard-beatable", cls: "band", target: "hard.beatable" } as unknown as Check],
  ["balance.poor-start", { id: "balance.poor-start", cls: "advisory", target: "luck.poor-start" } as unknown as Check],
]);
const file = (verdicts: readonly Verdict[]): VerdictFile => ({ game: "g", ran: { stage: "F3" }, at: "2026-12-09T00:00:00.000Z", machine: { mechanicsHash: "m", contentHash: "c", commit: "abc1234", load: 0 }, plan: { source: "t", counts: {} }, classes: { "balance.hard-beatable": "band", "balance.poor-start": "advisory" }, verdicts, refused: [], blocking: [] });

describe("the frozen-seed scorecard", () => {
  const dir = join(root, "runs", "g");
  initRun(dir, { game: "g", theme: "a test", stops: [], created: "2026-12-09T00:00:00.000Z" });
  const state = readState(dir);

  it("prints the grade first, then each band: the deciding ones, near an edge marked, and a proposed number apart", () => {
    const card: Scorecard = scorecard({ game: "g", state, frozen: file([verdict("balance.hard-beatable", "pass", 26, [23, 29]), verdict("balance.poor-start", "pass", 0.6, [0.5, 0.7])]), checks, targets: TARGETS, frozenSeeds: FROZEN });
    expect(card.lacks).toEqual([]);
    expect(card.read?.frozen).toBe(true);
    expect(card.rows.map((r) => [r.check, r.stands, r.decides, r.proposed, r.nearEdge])).toEqual([
      ["balance.hard-beatable", "holds", true, false, true],
      ["balance.poor-start", "holds", false, true, true],
    ]);
    const lines = scorecardLines(card);
    expect(lines[0]).toBe("Grade: complete, untuned");
    expect(lines.join("\n")).toMatch(/Read on 1 deciding bands; 1 more read on a proposed number: inside\./);
    expect(lines.join("\n")).toMatch(/holds  balance\.hard-beatable: 26 \[23, 29\], its line 25% or more, near the edge; decides/);
  });

  it("is near an edge only within its own interval's half-width", () => {
    expect(nearEdge(31, [28, 34], TARGETS["hard.beatable"])).toBe(false);
    expect(nearEdge(27, [24, 30], TARGETS["hard.beatable"])).toBe(true);
    expect(nearEdge(27, null, TARGETS["hard.beatable"])).toBe(false);
  });

  it("lacks a reading that was not on the frozen seeds, and a run whose tuning stage never read", () => {
    const confirm = scorecard({ game: "g", state, frozen: file([verdict("balance.hard-beatable", "pass", 40, [35, 45], LIMITS["seeds.confirm"].value)]), checks, targets: TARGETS, frozenSeeds: FROZEN });
    expect(confirm.lacks).toEqual([expect.stringMatching(/is not the frozen read/)]);
    const none = scorecard({ game: "g", state, frozen: null, checks, targets: TARGETS, frozenSeeds: FROZEN });
    expect(none.lacks).toEqual([expect.stringMatching(/no reading of the tuning stage/)]);
  });

  it("as a command: exits 1 with no reading, 0 on the frozen read with a deciding band, and writes the scorecard as JSON", async () => {
    const runs = join(root, "runs");
    expect(await main(["--for", "final", "--game", "g", "--runs", runs])).toBe(1);
    expect(await main(["--for", "nothing", "--game", "g"])).toBe(2);
    // A harness whose one band reads the grade's first core band, on the frozen seeds.
    const toy = toyHarness([row("T1")], {
      "targets.ts": `export const TARGETS = { "hard.beatable": ${JSON.stringify(TARGETS["hard.beatable"])} };\nexport const LIMITS = { "seeds.frozen": ${JSON.stringify(LIMITS["seeds.frozen"])} };\n`,
      ...checkFiles({ id: "balance.beatable", cls: "band", target: "hard.beatable", rows: ["T1"] }),
    });
    try {
      mkdirSync(join(runs, "g", "verdicts"), { recursive: true });
      writeFileSync(join(runs, "g", "verdicts", "F3.json"), JSON.stringify({ ...file([verdict("balance.beatable", "pass", 40, [37, 43])]), classes: { "balance.beatable": "band" } }));
      const out = join(root, "card.json");
      expect(await main(["--for", "final", "--game", "g", "--runs", runs, "--harness", toy.dir, "--json", out])).toBe(0);
      const card = JSON.parse(readFileSync(out, "utf8")) as Scorecard;
      expect(card.rows.map((r) => [r.check, r.decides, r.stands])).toEqual([["balance.beatable", true, "holds"]]);
    } finally {
      toy.remove();
    }
  });
});
