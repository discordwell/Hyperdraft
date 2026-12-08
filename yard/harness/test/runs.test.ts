// `pnpm yard runs` (harness/cmd/runs.ts; docs/yard/site/DESIGN.md 5) on two fixture sets: the owner's three recorded
// runs (yard/playtests/runlogs), and bot runs played on this build when the test runs. Each run is read on the build
// that wrote it or listed with why; the same run under two ids counts once; a well-formed log that does not replay is
// never counted; every rate carries its count, and one from fewer than --least runs is not printed.

import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Game } from "../../packages/core/src/index.ts";
import { legalAction, observe, step } from "../../packages/core/src/index.ts";
import type { RunLogSetup } from "../../packages/protocol/src/index.ts";
import { runLogFromActions, runLogText, startState } from "../../packages/protocol/src/index.ts";
import { gitCommit, makeBot, publicModel } from "../../packages/sim/src/index.ts";
import { loadGame } from "../cmd/check.ts";
import { digestsReader, readRuns } from "../cmd/runs.ts";
import { runOnBuild } from "../run/on-build.ts";
import { topOf } from "../run/lanes.ts";
import { rateText, runsHtml, runsText } from "../run/site-runs.ts";
import { YARD } from "./toy.ts";

const OWNER = join(YARD, "playtests", "runlogs");

describe("the owner's three recorded runs", () => {
  it("reads the run this build wrote, and hands the others to their own build, which is older than the reader", async () => {
    const r = await readRuns({ folders: [OWNER], root: YARD, least: 1, reference: "expert", workers: 1 });
    expect(r.read).toBe(1);
    const [c] = r.corpora;
    expect(c).toMatchObject({ game: "noir", tuning: "extra-loose", runs: 1 });
    expect(c!.by.difficulty).toEqual({ hard: { runs: 1, won: 1, lost: 0, abandoned: 0, unfinished: 0 } });
    expect(c!.by.act).toEqual({ "act 3": { runs: 1, won: 1, lost: 0, abandoned: 0, unfinished: 0 } });
    expect(c!.biggest[0]).toMatchObject({ dealt: 385, case: "Sluice Gate Nine", act: 2 });
    // The expert was asked at every card offer the owner saw.
    expect(c!.cards.every((x) => x.expert.of === x.offered)).toBe(true);
    expect(r.notReplayed.map((x) => x.file).sort()).toEqual(["playtests/runlogs/r-c97019de-354e-4aa9-872a-0f90c3580c50.jsonl", "playtests/runlogs/r-ef5d21e2-11f4-4c76-98fa-eb386267a727.jsonl"]);
    for (const x of r.notReplayed) expect(x.reason).toBe("its build, 096dab53, is older than the site's run reader (harness/cmd/runs.ts), so nothing there can read it");
    expect(runsText(r)).toContain("| hard | 1 | 1 | 0 | 0 | 0 | 100% (1 of 1) |");
  }, 120_000);
});

/** A bot's run on this build, recorded as a client records one (actions with their times). */
function botRun(game: Game, seed: number, difficulty: "regular" | "hard", n: number): string {
  const setup: RunLogSetup = { seed, difficulty, coldOpen: "somebodys_been_in_her_room" };
  const bot = makeBot(game, { bot: "greedy" });
  bot.reset();
  let state = startState(game, { kind: "run", setup });
  const keys: { key: string; ms: number }[] = [];
  for (let i = 0; i < 4000 && state.screen.screen !== "over"; i++) {
    const d = bot.decide(observe(game, state), publicModel(game, state));
    const legal = legalAction(game, state, d.key)!;
    const r = step(game, state, legal.action);
    if (!r.ok) throw new Error(r.rejected.reason);
    keys.push({ key: d.key, ms: 1000 + (i % 7) * 100 });
    state = r.state;
  }
  const id = `r-bot-${String(n).padStart(8, "0")}`;
  const built = runLogFromActions(game, { runId: id, playerId: "p-bot-greedy", who: { kind: "bot", name: "greedy" }, commit: gitCommit(), startedAt: null, setup }, "live", keys, { abandoned: state.screen.screen !== "over" });
  if (!built.ok) throw new Error(built.reason);
  return runLogText(built.log);
}

describe("bot runs played on this build", () => {
  const dir = mkdtempSync(join(tmpdir(), "yard-runs-"));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  beforeAll(async () => {
    const game = await loadGame("four-dollars");
    for (let i = 0; i < 12; i++) writeFileSync(join(dir, `r-bot-${String(i).padStart(8, "0")}.jsonl`), botRun(game, 1000 + i, i % 3 === 0 ? "hard" : "regular", i));
    // The same run again under another id: counted once.
    const again = readFileSync(join(dir, "r-bot-00000000.jsonl"), "utf8").replaceAll("r-bot-00000000", "r-copy-00000000");
    writeFileSync(join(dir, "r-copy-00000000.jsonl"), again);
    // A well-formed log that does not replay (its start is not the game's): never counted.
    const forged = readFileSync(join(dir, "r-bot-00000001.jsonl"), "utf8").replaceAll("r-bot-00000001", "r-forged-0001").replace(/"start":"[0-9a-f]+"/, '"start":"0000000000000000"');
    writeFileSync(join(dir, "r-forged-0001.jsonl"), forged);
    // A file with no header, and one naming no build.
    writeFileSync(join(dir, "r-headless-01.jsonl"), '{"t":"act","n":1,"key":"endTurn"}\n');
  }, 120_000);

  it("counts each run that replays once, by who, difficulty and build, and lists the rest with why", async () => {
    const r = await readRuns({ folders: [dir], root: YARD, least: 10, reference: null, workers: 1 });
    expect(r.read).toBe(12);
    expect(r.same).toHaveLength(1);
    const reasons = r.notReplayed.map((x) => `${x.file.split("/").pop()}: ${x.reason}`).join("\n");
    expect(reasons).toMatch(/r-forged-0001\.jsonl: .*start/);
    expect(reasons).toMatch(/r-headless-01\.jsonl: no header line/);
    const [c] = r.corpora;
    expect(c!.runs).toBe(12);
    expect(c!.by.who["bot"]!.runs).toBe(12);
    expect(c!.by.difficulty["hard"]!.runs + c!.by.difficulty["regular"]!.runs).toBe(12);
    const t = c!.by.who["bot"]!;
    expect(t.won + t.lost + t.abandoned + t.unfinished).toBe(12);
  }, 120_000);

  it("prints every rate with its count, and none from fewer than --least runs", async () => {
    const r = await readRuns({ folders: [dir], root: YARD, least: 10, reference: null, workers: 1 });
    const c = r.corpora[0]!;
    const rare = c.cards.find((x) => x.pick.runs > 0 && x.pick.runs < 10)!;
    expect(rateText(rare.pick, 10)).toBe("fewer than 10 runs");
    const common = c.cards.find((x) => x.pick.runs >= 4)!;
    expect(rateText(common.pick, 4)).toBe(`${Math.round((100 * common.pick.n) / common.pick.of)}% (${common.pick.n} of ${common.pick.of})`);
    const text = runsText(r);
    expect(text).toContain("A rate or a time from fewer than 10 runs is not printed.");
    // No percentage in the text stands on fewer than 10 runs' worth: each is printed as "n% (a of b)".
    for (const m of text.matchAll(/(\d+)% \((\d+) of (\d+)\)/g)) expect(Number(m[1])).toBe(Math.round((100 * Number(m[2])) / Number(m[3])));
    const html = runsHtml(r);
    expect(html).not.toMatch(/<script|https?:\/\//);
    expect(html).toContain("<svg");
  }, 120_000);
});

// Two runs the site recorded (the browser check of 2026-12-08 on scripts/roguelike/local-site.sh), written by the
// pinned build d15f1c0a: read here while this tree's content is the same, and on d15f1c0a's own `yard runs --digests`
// once it is not. Either way both are counted.
describe("runs the hosted site recorded", () => {
  const SITE_RUNS = join(YARD, "harness", "test", "fixtures", "site-runs");

  it("are read, each on the build that wrote it", async () => {
    const r = await readRuns({ folders: [SITE_RUNS], root: YARD, least: 10, reference: null, workers: 1 });
    expect(r.notReplayed).toEqual([]);
    expect(r.read).toBe(2);
    expect(r.corpora[0]!.by.build).toEqual({ d15f1c0a: { runs: 2, won: 0, lost: 0, abandoned: 1, unfinished: 1 } });
    // Their times (a browser measures them; the bot runs above carry none) stand on 2 runs, so none is printed (site
    // check, 2026-12-08: a time printed from fewer than --least runs passed every test).
    const c = r.corpora[0]!;
    expect(c.time.length).toBeGreaterThan(0);
    const text = runsText(r);
    for (const t of c.time) expect(text).toContain(`| ${t.what} | fewer than 10 runs |`);
  }, 120_000);

  it("are read on d15f1c0a by that build's own reader, in a scratch copy", async () => {
    const files = readdirSync(SITE_RUNS).map((f) => join(SITE_RUNS, f));
    const b = await runOnBuild({ repo: topOf(YARD), commit: "d15f1c0a", gameId: "", files, shown: (p) => p.slice(YARD.length + 1), players: ["none"], workers: 1, yard: YARD, floor: 0 }, digestsReader(null));
    expect(b.refused).toEqual([]);
    expect(b.read.map((d) => [d.file, d.commit, d.result]).sort()).toEqual([
      ["harness/test/fixtures/site-runs/r-30d4f2ad-849c-47d7-be2e-dfd3340f3921.jsonl", "d15f1c0a", "abandoned"],
      ["harness/test/fixtures/site-runs/r-990d9e9a-a6da-4ecc-b10d-5a3b771a437a.jsonl", "d15f1c0a", "unfinished"],
    ]);
  }, 120_000);
});
