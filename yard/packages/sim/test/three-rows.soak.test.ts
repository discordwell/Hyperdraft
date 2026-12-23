// The command beside a change (bin/three-rows.ts) run whole, on two builds of the made-up game of the map: about two
// minutes. It plays three players on both builds, finds what the cards are worth once, whoever else is finding it, and
// goes on from what is there.

import { spawn, spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import type { KitRow } from "../src/kit-row.ts";
import { readRows } from "../src/kit-row.ts";
import { FIND } from "../src/find-cards.ts";
import { seedsOf } from "../src/index.ts";
import { testDir } from "../../tmp/src/test.ts";

const YARD = join(import.meta.dirname, "../../..");
const dir = testDir("yard-three-rows-");
const { YARD_LOCK_COVER: _cover, YARD_LOCK_KIND: _kind, ...rest } = process.env;
const env = { ...rest, YARD_LOCK_DIR: join(dir, "lock"), YARD_BUILDS: join(dir, "builds") };

const argv = (flags: readonly string[]): string[] => ["packages/sim/bin/three-rows.ts", "--game", "stub-map", "--commit", "HEAD", "--was", "HEAD~1", "--workers", "2", "--out", join(dir, "rows"), ...flags];
const ask = (...flags: string[]): { readonly code: number | null; readonly out: string; readonly err: string } => {
  const r = spawnSync(process.execPath, argv(flags), { cwd: YARD, encoding: "utf8", env });
  return { code: r.status, out: r.stdout, err: r.stderr };
};
const files = (): string[] => readdirSync(join(dir, "rows")).filter((f) => f.endsWith(".jsonl")).sort();
const texts = (): string[] => files().map((f) => readFileSync(join(dir, "rows", f), "utf8"));
/** The two lines of a player in a table. */
const linesOf = (out: string, player: string): readonly [before: string, after: string] => {
  const lines = out.split("\n");
  const at = lines.findIndex((l) => l.startsWith(`${player} `) && l.includes(" before "));
  return [lines[at]!, lines[at + 1]!];
};

it("prints three players before and after, plays the same seeds for all, and plays nothing twice", () => {
  const first = ask("--runs", "4");
  expect([first.code, first.err]).toEqual([0, expect.stringContaining("finding out which cards are good")]);
  for (const player of ["blind", "habits", "careful"]) {
    const [before, after] = linesOf(first.out, player);
    expect(before).toContain("of 4");
    expect(after).toMatch(/^ +after +\d of 4/);
    expect(first.out).toContain(`\n${player}: `);
  }
  expect(first.out).toContain(`from ${FIND.runs} runs on each side`);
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
  const none = ask("--runs", "4", "--good", " , ");
  expect([none.code, none.err]).toEqual([1, "--good names no card\n"]);
}, 400_000);

it("says of the build before what its rows say, and of the build after what its own do", () => {
  // The rows of the last test, with every run of the build before won and every run of the other lost.
  const made = join(dir, "made");
  mkdirSync(made);
  const git = (rev: string): string => spawnSync("git", ["rev-parse", rev], { cwd: YARD, encoding: "utf8" }).stdout.slice(0, 9);
  for (const f of files()) {
    copyFileSync(join(dir, "rows", f), join(made, f));
    const won = f.startsWith(git("HEAD~1"));
    if (!won && !f.startsWith(git("HEAD"))) throw new Error(`${f} is of neither build`);
    const rows = readRows(readFileSync(join(made, f), "utf8")).map((r): KitRow => (won ? { ...r, result: "won", end: null } : { ...r, result: "lost" }));
    writeFileSync(join(made, f), rows.map((r) => `${JSON.stringify(r)}\n`).join(""));
  }
  const { code, out } = ask("--runs", "4", "--out", made);
  expect(code).toBe(0);
  for (const player of ["blind", "habits", "careful"]) {
    const [before, after] = linesOf(out, player);
    expect([before, after]).toEqual([expect.stringMatching(/ before +4 of 4 /), expect.stringMatching(/ after +0 of 4 /)]);
  }
}, 200_000);

it("waits where another command is finding the cards, and tells the careful player what all the runs say, never what there is so far", async () => {
  // A finding under way: runs enough for some worths, and the file held by a process that lives (this one).
  const cards = join(dir, "cards");
  const drawn = readdirSync(cards).find((f) => f.endsWith(".drawn.jsonl"))!;
  const some = readRows(readFileSync(join(cards, drawn), "utf8")).slice(0, FIND.least + 20);
  for (const f of readdirSync(cards)) rmSync(join(cards, f));
  writeFileSync(join(cards, drawn), some.map((r) => `${JSON.stringify(r)}\n`).join(""));
  writeFileSync(join(cards, `${drawn}.lock`), String(process.pid));

  const child = spawn(process.execPath, argv(["--runs", "4"]), { cwd: YARD, env, stdio: ["ignore", "pipe", "pipe"] });
  let out = "";
  const ended = new Promise<number | null>((done) => child.on("close", done));
  child.stdout.on("data", (b: Buffer) => void (out += b.toString("utf8")));
  await new Promise<void>((waits, fail) => {
    let err = "";
    child.stderr.on("data", (b: Buffer) => {
      err += b.toString("utf8");
      if (err.includes("waiting for it")) waits();
    });
    void ended.then((code) => fail(new Error(`it did not wait (code ${code}): ${err}`)));
  });
  expect(readdirSync(cards).sort()).toEqual([drawn, `${drawn}.lock`]);

  rmSync(join(cards, `${drawn}.lock`));
  expect(await ended).toBe(0);
  expect(out).toContain(`from ${FIND.runs} runs on each side`);
}, 400_000);
