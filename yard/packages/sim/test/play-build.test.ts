// The command that plays builds (bin/play-build.ts), run whole on this tree with a fixture game: its rows are the runs the
// sim's own command plays; a run already in the file is not played again, one cut short is; a log gives its start back;
// and a salt is another player's luck, the same each time.

import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readManifest } from "../../core/node/manifest.ts";
import { stateHash } from "../../protocol/src/index.ts";
import { loadShellClient } from "../../shell/node/load.ts";
import type { KitRow } from "../src/kit-row.ts";
import { readRows } from "../src/kit-row.ts";
import { testDir } from "../../tmp/src/test.ts";
import { ownLock } from "./own-lock.ts";

ownLock();

const YARD = join(import.meta.dirname, "../../..");
const dir = testDir("yard-play-build-");
const GAME = ["--game", "stub-map"];
/** A game whose page runs an engine of its own, with the run's state inside that engine's. */
const PAGED = "bench";

const play = (out: string, ...flags: string[]): { readonly code: number | null; readonly said: string } => {
  const r = spawnSync(process.execPath, ["packages/sim/bin/play-build.ts", ...(flags.includes("--game") ? [] : GAME), "--tree", "--workers", "2", "--out", join(dir, out), ...flags], { cwd: YARD, encoding: "utf8" });
  return { code: r.status, said: `${r.stdout}${r.stderr}` };
};
const rowsOf = (out: string): KitRow[] => readRows(readFileSync(join(dir, out), "utf8"));
/** Rows by run, without what may differ between two plays of one run. */
const same = (rows: readonly KitRow[]) => rows.map(({ seconds: _s, ...r }) => r).sort((a, b) => a.seed - b.seed || a.salt - b.salt);

describe("play-build", () => {
  it("plays the runs the sim's own command plays, writes each once, and goes on where a killed command stopped", () => {
    const flags = ["--bot", "random", "--hard", "--seeds", "dev", "--from", "2", "--runs", "6"];
    execFileSync(process.execPath, ["packages/sim/bin/sim-runs.ts", ...GAME, ...flags, "--workers", "0", "--out", join(dir, "sim.json")], { cwd: YARD, stdio: "ignore" });
    const sim = (JSON.parse(readFileSync(join(dir, "sim.json"), "utf8")) as { rows: { seed: number; result: string; act: number; day: number; fightHp: number[] }[] }).rows;
    const mine = ["--player", "--bot random", "--from", "2", "--runs", "6"];
    expect(play("a.jsonl", ...mine).code).toBe(0);
    const whole = rowsOf("a.jsonl");
    expect(same(whole).map((r) => [r.seed, r.result, r.act, r.day, r.fights.map((f) => f.hpOut)])).toEqual(sim.map((r) => [r.seed, r.result, r.act, r.day, r.fightHp]));
    // Killed as it wrote its fifth row: four whole rows and a piece of one.
    const lines = readFileSync(join(dir, "a.jsonl"), "utf8").split("\n");
    writeFileSync(join(dir, "b.jsonl"), `${lines.slice(0, 4).join("\n")}\n${lines[4]!.slice(0, 200)}`);
    const again = play("b.jsonl", ...mine);
    expect(again.said).toContain("4 of 6 runs are in");
    expect(same(rowsOf("b.jsonl"))).toEqual(same(whole));
    // Nothing left to play: nothing is written.
    const text = readFileSync(join(dir, "b.jsonl"), "utf8");
    expect(play("b.jsonl", ...mine).code).toBe(0);
    expect(readFileSync(join(dir, "b.jsonl"), "utf8")).toBe(text);
    expect(existsSync(join(dir, "b.jsonl.lock"))).toBe(false);
  }, 120_000);

  it("starts a run where a log started it, and leaves out another game's logs and those too short", () => {
    execFileSync(process.execPath, ["packages/sim/bin/sim-runs.ts", ...GAME, "--bot", "greedy", "--runs", "3", "--workers", "0", "--out", join(dir, "logged.json"), "--runlog", join(dir, "logs")], { cwd: YARD, stdio: "ignore" });
    const head = { t: "head", format: 1, game: "another", runId: "r-1", setup: { seed: 5, difficulty: "hard" } };
    writeFileSync(join(dir, "logs/other.jsonl"), `${JSON.stringify(head)}\n`);
    writeFileSync(join(dir, "logs/short.jsonl"), `${JSON.stringify({ ...head, game: "stub-map", runId: "r-2" })}\n`);
    writeFileSync(join(dir, "logs/broken.jsonl"), "{");
    const r = play("s.jsonl", "--player", "--bot greedy", "--starts", join(dir, "logs"), "--min-actions", "5");
    expect(r.said).toContain("3 starts; left out: 1 of another game, 1 under 5 actions, 1 not a run log");
    const rows = rowsOf("s.jsonl");
    expect(rows.map((x) => [x.difficulty, x.sameStart, x.start?.startsWith("r-")])).toEqual([1, 2, 3].map(() => ["regular", true, true]));
    const sim = (JSON.parse(readFileSync(join(dir, "logged.json"), "utf8")) as { rows: { seed: number; act: number; day: number }[] }).rows;
    expect(same(rows).map((x) => [x.seed, x.act, x.day])).toEqual(sim.map((x) => [x.seed, x.act, x.day]));
  }, 120_000);

  it("knows a run that began where its log did, for a game whose page has an engine of its own", async () => {
    const { engine } = await loadShellClient(readManifest(PAGED));
    const setup = { seed: 5, difficulty: "hard", coldOpen: "", profile: engine.profiles.fresh };
    const began = stateHash(engine.newRun({ seed: 5, difficulty: "hard", variant: null }, engine.profiles.fresh));
    mkdirSync(join(dir, "paged"));
    for (const [runId, start] of [["r-1", began], ["r-2", "0123456789abcdef"]] as const) writeFileSync(join(dir, `paged/${runId}.jsonl`), `${JSON.stringify({ t: "head", format: 1, game: PAGED, runId, setup, start })}\n`);
    const r = play("p.jsonl", "--game", PAGED, "--player", "--bot random", "--starts", join(dir, "paged"));
    expect(rowsOf("p.jsonl").map((x) => [x.start, x.sameStart]).sort()).toEqual([["r-1", true], ["r-2", false]]);
    expect(r.said).toContain("1 of 2 began in the state their log did");
  }, 120_000);

  it("plays each start once a salt: 0 as the sim plays it, another with other luck of its own, the same every time", () => {
    const mine = ["--player", "--bot random", "--runs", "4", "--salts", "3", "--regular"];
    expect(play("c.jsonl", ...mine).code).toBe(0);
    expect(play("d.jsonl", ...mine).code).toBe(0);
    const rows = same(rowsOf("c.jsonl"));
    expect(rows).toEqual(same(rowsOf("d.jsonl")));
    expect(rows.map((r) => r.salt)).toEqual([0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2]);
    const hp = (salt: number) => rows.filter((r) => r.salt === salt).map((r) => r.fights.map((f) => f.hpOut));
    expect(hp(1)).not.toEqual(hp(0));
    expect(hp(2)).not.toEqual(hp(1));
  }, 120_000);

  it("plays a route by the numbers read from its own rows, as the sim's own command does, and says which numbers", () => {
    const random = ["--player", "--bot random", "--runs", "150"];
    expect(play("own.jsonl", ...random).code).toBe(0);
    const numbers = join(dir, "numbers.json");
    const read = (...more: string[]) => execFileSync(process.execPath, ["packages/sim/bin/route-numbers.ts", join(dir, "own.jsonl"), "--out", numbers, ...more], { cwd: YARD, encoding: "utf8", env });
    expect(read()).toMatch(/--bot random on stub-map .*150 runs\nact 1: a bad hard fight/);
    const route = ["--route", "priced-rests", "--route-numbers", numbers];
    expect(play("priced.jsonl", ...random, ...route).code).toBe(0);
    const rows = same(rowsOf("priced.jsonl"));
    expect(rows[0]).toMatchObject({ player: "--bot random --route priced-rests", plays: expect.stringMatching(/^--bot random --route priced-rests by the numbers of \w{8}\/150$/) as string });
    expect(rows.map((r) => r.fights)).not.toEqual(same(rowsOf("own.jsonl")).map((r) => r.fights));
    execFileSync(process.execPath, ["packages/sim/bin/sim-runs.ts", ...GAME, "--bot", "random", "--hard", "--runs", "150", "--workers", "0", "--out", join(dir, "sim-priced.json"), ...route], { cwd: YARD, stdio: "ignore", env });
    const sim = (JSON.parse(readFileSync(join(dir, "sim-priced.json"), "utf8")) as { rows: { fightHp: number[] }[] }).rows;
    expect(rows.map((r) => r.fights.map((f) => f.hpOut))).toEqual(sim.map((r) => r.fightHp));
    // The same file name by other numbers is another player.
    read("--reserve", "0.5");
    expect(play("priced.jsonl", ...random.slice(0, 2), "--runs", "151", ...route).said).toContain("write to a new file");
    expect(play("none.jsonl", ...random, "--route", "priced").said).toContain("--route-numbers FILE");
  }, 120_000);

  it("refuses a file whose runs under that name were another player's, and flags that are no player's", () => {
    expect(play("e.jsonl", "--player", "strongest", "--runs", "1").code).toBe(0);
    const row = rowsOf("e.jsonl")[0]!;
    writeFileSync(join(dir, "e.jsonl"), `${JSON.stringify({ ...row, plays: "--bot greedy" })}\n`);
    const r = play("e.jsonl", "--player", "strongest", "--runs", "2");
    expect(r.code).toBe(1);
    expect(r.said).toContain("write to a new file");
    expect(rowsOf("e.jsonl").length).toBe(1);
    expect(play("f.jsonl", "--player", "--bot greedy --hard", "--runs", "1").said).toContain("--hard says which runs to play");
    expect(play("f.jsonl", "--player", "strongest", "--habits", "none", "--runs", "1").said).toContain("--habits takes");
  }, 120_000);
});
