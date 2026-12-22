// The command beside a change (bin/three-rows.ts) run whole, on two builds of the made-up game of the map: about a
// minute. It plays three players on both builds, finds what the cards are worth once, and goes on from what is there.

import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { readRows } from "../src/kit-row.ts";
import { seedsOf } from "../src/index.ts";
import { testDir } from "../../tmp/src/test.ts";

const YARD = join(import.meta.dirname, "../../..");
const dir = testDir("yard-three-rows-");
const { YARD_LOCK_COVER: _cover, YARD_LOCK_KIND: _kind, ...rest } = process.env;
const env = { ...rest, YARD_LOCK_DIR: join(dir, "lock"), YARD_BUILDS: join(dir, "builds") };

const ask = (...flags: string[]): { readonly code: number | null; readonly out: string; readonly err: string } => {
  const r = spawnSync(process.execPath, ["packages/sim/bin/three-rows.ts", "--game", "stub-map", "--commit", "HEAD", "--was", "HEAD~1", "--workers", "2", "--out", join(dir, "rows"), ...flags], { cwd: YARD, encoding: "utf8", env });
  return { code: r.status, out: r.stdout, err: r.stderr };
};
const files = (): string[] => readdirSync(join(dir, "rows")).filter((f) => f.endsWith(".jsonl")).sort();
const texts = (): string[] => files().map((f) => readFileSync(join(dir, "rows", f), "utf8"));

it("prints three players before and after, plays the same seeds for all, and plays nothing twice", () => {
  const first = ask("--runs", "4");
  expect([first.code, first.err]).toEqual([0, expect.stringContaining("finding out which cards are good")]);
  const lines = first.out.split("\n");
  for (const player of ["blind", "habits", "careful"]) {
    const at = lines.findIndex((l) => l.startsWith(`${player} `) && l.includes(" before "));
    expect(lines[at]).toContain("of 4");
    expect(lines[at + 1]).toMatch(/^ +after +\d of 4/);
    expect(lines.filter((l) => l.startsWith(`${player}: `)).length).toBeGreaterThan(0);
  }
  expect(files().length).toBe(6);
  for (const t of texts()) expect(readRows(t).map((r) => r.seed).sort()).toEqual(seedsOf("dev", 4));

  const before = texts();
  const again = ask("--runs", "4");
  expect(again.out).toBe(first.out);
  expect(again.err).not.toContain("finding out");
  expect(texts()).toEqual(before);

  // With no count named these quick runs are forty each, the four among them, and good cards named by hand make another careful player.
  const whole = ask("--good", "scaffold_heavy");
  expect(whole.code).toBe(0);
  expect(whole.out.match(/ \d+ of 40 /g)?.length).toBe(6);
  expect(files().length).toBe(8);
  const wrong = ask("--runs", "4", "--good", "no_such_card");
  expect([wrong.code, wrong.err]).toEqual([1, "no card of stub-map is called no_such_card\n"]);
}, 400_000);
