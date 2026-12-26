// The reading command (bin/reading.ts) run whole on this tree with a fixture game, as the watch over hosted builds runs it.

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { testDir } from "../../tmp/src/test.ts";
import { COMMITTED } from "./committed.ts";
import { row } from "./reading-world.ts";

const YARD = join(import.meta.dirname, "../../..");
const dir = testDir("yard-reading-");
const { YARD_LOCK_COVER: _cover, YARD_LOCK_KIND: _kind, ...rest } = process.env;

const reading = (minutes: number): Promise<{ readonly code: number | null; readonly said: string }> => {
  const flags = ["--game", "stub-map", "--tree", "--minutes", String(minutes), "--workers", "2", "--rows", join(dir, "rows"), "--to", join(dir, "page")];
  const child = spawn(process.execPath, [join(YARD, "packages/sim/bin/reading.ts"), ...flags], { cwd: YARD, env: { ...rest, YARD_LOCK_DIR: join(dir, "lock") }, stdio: ["ignore", "ignore", "pipe", "ipc"] });
  let said = "";
  child.stderr!.on("data", (b: Buffer) => void (said += b.toString("utf8")));
  return new Promise((done) => child.on("close", (code) => done({ code, said })));
};

// 2026-12-22: a page was written from forced runs whose player had been mended since, and what it was surest of did not hold.
it.skipIf(!COMMITTED)("runs that an earlier version of the players left are owned up to where nothing is played, and else set aside and played again", async () => {
  const file = "plain-strongest-0", kept = join(dir, "rows", `${file}.jsonl`);
  const old = Array.from({ length: 30 }, (_, seed) => `${JSON.stringify(row({ seed, kit: "older" }))}\n`).join("");
  mkdirSync(join(dir, "rows"));
  writeFileSync(join(dir, "rows/given.jsonl"), `${JSON.stringify({ file, arm: { arm: "plain", who: "strongest", quick: false }, seeds: "confirm", from: 0, runs: 30 })}\n`);
  writeFileSync(kept, old);
  writeFileSync(join(dir, "rows/spent.json"), JSON.stringify({ ms: 60_000 }));
  expect(await reading(0)).toMatchObject({ code: 0 });
  expect(readFileSync(join(dir, "page/stub-map.md"), "utf8")).toContain("played by an earlier version of the test players");
  // Three seconds: enough to begin, whatever comes of it.
  expect((await reading(0.05)).said).toContain("they are set aside in earlier-1");
  expect(readFileSync(join(dir, "rows/earlier-1", `${file}.jsonl`), "utf8")).toBe(old);
  expect(existsSync(kept) && readFileSync(kept, "utf8").includes('"older"')).toBe(false);
}, 60_000);
