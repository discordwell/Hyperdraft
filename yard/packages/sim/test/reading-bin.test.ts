// The reading command (bin/reading.ts) run whole on this tree with a fixture game, as the watch over hosted builds runs it:
// it plays for the time it is given, writes the page and its facts, and ends; read again, it plays no more.

import { spawn } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { testDir } from "../../tmp/src/test.ts";
import type { Facts } from "../src/reading.ts";
import { COMMITTED } from "./committed.ts";

const YARD = join(import.meta.dirname, "../../..");
const dir = testDir("yard-reading-");
const { YARD_LOCK_COVER: _cover, YARD_LOCK_KIND: _kind, ...rest } = process.env;

const reading = (rows: string, minutes: number): Promise<{ readonly code: number | null; readonly said: string }> => {
  const flags = ["--game", "stub-map", "--tree", "--minutes", String(minutes), "--workers", "2", "--rows", join(dir, rows), "--to", join(dir, `${rows}-page`)];
  const child = spawn(process.execPath, [join(YARD, "packages/sim/bin/reading.ts"), ...flags], { cwd: YARD, env: { ...rest, YARD_LOCK_DIR: join(dir, "lock") }, stdio: ["ignore", "ignore", "pipe", "ipc"] });
  let said = "";
  child.stderr!.on("data", (b: Buffer) => void (said += b.toString("utf8")));
  return new Promise((done) => child.on("close", (code) => done({ code, said })));
};

describe.skipIf(!COMMITTED)("reading", () => {
  it("plays a build for the time it is given, writes its page and facts, and ends", async () => {
    expect(await reading("a", 0.25)).toMatchObject({ code: 0 });
    const facts = JSON.parse(readFileSync(join(dir, "a-page/stub-map.json"), "utf8")) as Facts;
    expect(facts.players.map((p) => p.who)).toEqual(["strongest", "habits"]);
    const page = readFileSync(join(dir, "a-page/stub-map.md"), "utf8");
    expect(page).toContain(`- How: ${facts.runs} runs on Hard`);
    expect(page).toMatch(/\n- For this game's lead: .*`Game\.deckKinds`.*\n$/);
    // Given no more time, it reads the same runs again.
    const files = readdirSync(join(dir, "a"));
    expect(await reading("a", 0)).toMatchObject({ code: 0 });
    expect(readdirSync(join(dir, "a"))).toEqual(files);
    expect(readFileSync(join(dir, "a-page/stub-map.md"), "utf8")).toBe(page);
  }, 120_000);

  it("writes no page where no run was played, and says so", async () => {
    const r = await reading("b", 0);
    expect(r.code).toBe(1);
    expect(r.said).toContain("no run was played in the time");
    expect(existsSync(join(dir, "b-page/stub-map.md"))).toBe(false);
  }, 60_000);
});
