// The readers of people's runs read a shell game's run through the game's own engine, taking the game from the run's
// header when no --game is given (the X5 check, 2026-12-08: `pnpm sim:runlog` read a stub run as the first game's and
// refused it with "replay it with the same commit", the wrong remedy; owner-runs' hint line left --game out).

import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { afterAll, describe, expect, it } from "vitest";
import type { GameClient } from "../src/game.ts";
import type { RecordChunk } from "../src/session/record.ts";
import { RunLogBox } from "../src/session/runlog.ts";
import { memoryStore } from "../src/session/save.ts";
import { Session } from "../src/session/session.ts";
import type { Shape } from "../../../harness/scaffold/client/engine.tsx";

const YARD = join(import.meta.dirname, "../../..");
// The stub's client: the template, under the stub's id (as its build names it).
const template = ((await import(/* @vite-ignore */ join(YARD, "harness/scaffold/client/index.tsx"))) as { readonly default: GameClient<Shape> }).default;
const stub: GameClient<Shape> = { ...template, id: "stub", ns: "stub" as GameClient<Shape>["ns"] };

const tmp = mkdtempSync(join(tmpdir(), "yard-readers-"));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

/** A person's stub run as a play server's folder holds it: the chunks' lines, one file a run. */
async function stubRun(dir: string): Promise<string> {
  const chunks: RecordChunk[] = [];
  let t = 1_700_000_000_000;
  const box = new RunLogBox({ ns: stub.ns, storage: memoryStore(), url: "http://play.test/runlog", transport: { post: (_u, b) => (chunks.push(JSON.parse(b) as RecordChunk), Promise.resolve(200)), beacon: () => true }, commit: null, now: () => (t += 800), randomId: () => "0000-readers-0001", enabled: true });
  const s = Session.newRun(stub, { seed: 21, difficulty: "regular", variant: null }, { mode: "run", store: memoryStore(), profile: stub.engine.profiles.fresh, runlog: box });
  for (let i = 0; i < 40 && s.legal().length > 0; i++) {
    const keys = s.legal().map((l) => l.key as string);
    s.act(keys.find((k) => k.startsWith("play")) ?? keys[0]!);
  }
  s.abandon();
  await box.flush();
  const file = join(dir, `${chunks[0]!.runId}.jsonl`);
  writeFileSync(file, chunks.flatMap((c) => c.lines).map((l) => `${JSON.stringify(l)}\n`).join(""));
  return file;
}

const run = (cmd: string, args: readonly string[]) => spawnSync(cmd, args, { cwd: YARD, encoding: "utf8", env: { ...process.env, YARD_HUMAN_RUNS: "" } });

describe("the readers take a shell game's run through its own engine", () => {
  it("pnpm sim:runlog reads it as the game its header names, and with another --game refuses it naming the --game that reads it", async () => {
    const dir = join(tmp, "logs");
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    const file = await stubRun(dir);
    const read = run("node", ["packages/sim/bin/runlog.ts", dir, "--bot", "none", "--out", join(tmp, "report")]);
    expect(read.stdout, read.stderr).toMatch(/^1 run read, \d+ decisions, 0 refused/m);
    expect(readdirSync(join(tmp, "report")).some((f) => f.endsWith(".turns.md"))).toBe(true);
    expect(readFileSync(join(tmp, "report", "summary.md"), "utf8")).toMatch(/Runs of games the shell draws: 1 read/);
    const other = run("node", ["packages/sim/bin/runlog.ts", dir, "--bot", "none", "--out", join(tmp, "report2"), "--game", "four-dollars"]);
    expect(other.stdout, other.stderr).toContain(`it is a run of stub, not four-dollars: read it with pnpm sim:runlog ${file} --game stub`);
    expect(other.stdout).not.toMatch(/Replay it with/);
  }, 120_000);

  it("pnpm yard owner-runs --game stub counts it first and records it", async () => {
    const dir = join(tmp, "owner");
    mkdirSync(dir, { recursive: true });
    await stubRun(dir);
    const r = run("node", ["harness/bin/yard.ts", "owner-runs", "--game", "stub", "--from", dir, "--runs", join(tmp, "runs")]);
    expect(r.stdout, r.stderr).toMatch(/^Runs of games the shell draws: 1 read/m);
    expect(r.stdout).toMatch(/every action, and what each did: pnpm sim:runlog \S+\.jsonl$/m);
    const record = JSON.parse(readFileSync(join(tmp, "runs", "stub", "players", "owner-runs.json"), "utf8")) as { readonly n: number };
    expect(record.n).toBe(1);
  }, 120_000);
});
