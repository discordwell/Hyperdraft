// `pnpm yard runs` (harness/cmd/runs.ts; docs/yard/site/DESIGN.md 5) on four fixture sets: the owner's three recorded
// runs (yard/playtests/runlogs), bot runs played on this build when the test runs, two runs the hosted site recorded,
// and runs of the two games the shell draws (the stub and the bench) recorded as the shell records them. Each run is
// read on the build that wrote it or listed with its game and why; with builds.jsonl, runs go only to the builds it
// names; a run with a hole is counted apart; the same run under two ids counts once, among the runs that replayed; a
// well-formed log that does not replay is never counted; every table is split by difficulty and has a table per
// fight; every rate carries its count, and one from fewer than --least runs is not printed.

import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Game } from "../../packages/core/src/index.ts";
import { legalAction, observe, step } from "../../packages/core/src/index.ts";
import { readManifest } from "../../packages/core/node/manifest.ts";
import type { RunLogSetup } from "../../packages/protocol/src/index.ts";
import { runLogFromActions, runLogText, startState } from "../../packages/protocol/src/index.ts";
import { gitCommit, makeBot, publicModel } from "../../packages/sim/src/index.ts";
import type { ActionKey } from "../../packages/shell/src/engine.ts";
import { loadShellClient } from "../../packages/shell/node/load.ts";
import { RunRecord } from "../../packages/shell/src/session/record.ts";
import { shown } from "../cmd/owner-runs.ts";
import { loadGame } from "../run/load-game.ts";
import { buildsFilesBeside, digestsReader, readRuns, servedBuilds } from "../cmd/runs.ts";
import { runOnBuild } from "../run/on-build.ts";
import { topOf } from "../run/lanes.ts";
import { corporaOf, fightsFromMarks, rateText, runsHtml, runsText, sections, shellDigest } from "../run/site-runs.ts";
import { testDir } from "../../packages/tmp/src/test.ts";
import { YARD } from "./git.ts";

const OWNER_LOGS = [
  "r-5dd89281-4974-4a26-ad27-9f13534d77c1.jsonl",
  "r-c97019de-354e-4aa9-872a-0f90c3580c50.jsonl",
  "r-ef5d21e2-11f4-4c76-98fa-eb386267a727.jsonl",
];

// The owner's runs were written by builds whose content this tree no longer has (the trunk's Her Mark changed it), so
// none replays here: each needs its own build, and only builds.jsonl may name one.
describe("the owner's three recorded runs", () => {
  // Other playtests share this directory. Only the three versioned logs belong to this replay fixture.
  const dir = testDir("yard-owner-logs-");
  beforeAll(() => {
    for (const name of OWNER_LOGS) copyFileSync(join(YARD, "playtests", "runlogs", name), join(dir, name));
  });

  it("with no builds.jsonl, hands no run to another build, and lists each with its game and why", async () => {
    const asked: string[] = [];
    const r = await readRuns({ folders: [dir], root: YARD, least: 1, reference: null, workers: 1, builds: null, onBuild: async (commit) => (asked.push(commit), { commit, read: [], refused: [], text: "" }) });
    expect(asked).toEqual([]);
    expect(r.read).toBe(0);
    expect(r.notReplayed.map((x) => x.file).sort()).toEqual(OWNER_LOGS.map(name => shown(YARD, join(dir, name))));
    // Refused by content hash or by schema, whichever this tree has moved on, or (the run played on extra loose) by its
    // tuning, which the game no longer names since the one tuning (2026-12-08): either way no other build is asked.
    for (const x of r.notReplayed) expect(x).toMatchObject({ game: "noir", reason: expect.stringMatching(/^refused: (its (content hash|state schema) |it was played on the tuning "extra-loose", which this build cannot make ).*; no builds\.jsonl names the builds the site served, so no other build is asked/) });
    expect(runsText(r)).toMatch(/Not replayed: 2 runs of noir: refused: its (content hash|state schema) is /);
  }, 120_000);

  it("hands a run to its own build only when builds.jsonl names that build", async () => {
    const asked: string[] = [];
    const r = await readRuns({
      folders: [dir],
      root: YARD,
      least: 1,
      reference: null,
      workers: 1,
      builds: ["096dab53-dirty"],
      onBuild: async (commit, files) => {
        asked.push(commit);
        return { commit, read: [], refused: files.map((f) => ({ file: f.slice(YARD.length + 1), reason: `read on ${commit}` })), text: "" };
      },
    });
    expect(asked).toEqual(["096dab53"]);
    expect(r.notReplayed.map((x) => x.reason).sort()).toEqual(["its build, 1e20a942-dirty, is not one the site served (builds.jsonl names 096dab53-dirty)", "read on 096dab53", "read on 096dab53"]);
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

const lines = (text: string): string[] => text.split("\n").filter((l) => l !== "");

describe("bot runs played on this build", () => {
  const dir = testDir("yard-runs-");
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
    // A longer copy of a real run, its last action one the game never offers: it fails its replay. Folded before the
    // replay, it displaced the real run, which was then lost (site check, 2026-12-08).
    const real = lines(readFileSync(join(dir, "r-bot-00000002.jsonl"), "utf8").replaceAll("r-bot-00000002", "r-longer-0002")).filter((l) => !l.startsWith('{"t":"end"'));
    const acts = real.filter((l) => l.startsWith('{"t":"act"')).length;
    writeFileSync(join(dir, "r-longer-0002.jsonl"), `${[...real, JSON.stringify({ t: "act", n: acts + 1, key: "nothing:offered" })].join("\n")}\n`);
    // A run with a hole (action 5 lost): counted apart, never as a whole run, and never folded into the real one.
    const holed = lines(readFileSync(join(dir, "r-bot-00000003.jsonl"), "utf8").replaceAll("r-bot-00000003", "r-holed-0003")).filter((l) => !l.startsWith('{"t":"act","n":5,'));
    writeFileSync(join(dir, "r-holed-0003.jsonl"), `${holed.join("\n")}\n`);
    // A file with no header.
    writeFileSync(join(dir, "r-headless-01.jsonl"), '{"t":"act","n":1,"key":"endTurn"}\n');
    // Twelve whole runs played: 40 s of one core's work, which took over 120 s on a machine at load 300 (2026-12-21).
  }, 600_000);

  it("counts each run that replays once, folded only among the runs that replayed, and lists the rest with why", async () => {
    const r = await readRuns({ folders: [dir], root: YARD, least: 10, reference: null, workers: 1, builds: null });
    expect(r.read).toBe(12);
    expect(r.same).toHaveLength(1);
    expect(r.same[0]).toMatch(/r-(bot|copy)-00000000\.jsonl$/);
    const reasons = r.notReplayed.map((x) => `${x.file.split("/").pop()}: ${x.reason}`).join("\n");
    expect(reasons).toMatch(/r-forged-0001\.jsonl: .*start/);
    expect(reasons).toMatch(/r-longer-0002\.jsonl: /);
    expect(reasons).toMatch(/r-headless-01\.jsonl: no header line/);
    expect(r.same.some((f) => f.includes("r-bot-00000002"))).toBe(false);
    expect(r.short.map((x) => x.file.split("/").pop())).toEqual(["r-holed-0003.jsonl"]);
    expect(r.short[0]!.reason).toMatch(/action 5 is missing/);
    expect(runsText(r)).toContain("With a hole, counted apart: 1 run of noir: action 5 is missing");
    // Every table is split by difficulty: one corpus a difficulty, never pooled.
    expect(r.corpora.map((c) => c.difficulty).sort()).toEqual(["hard", "regular"]);
    expect(r.corpora.reduce((a, c) => a + c.runs, 0)).toBe(12);
    for (const c of r.corpora) {
      expect(c.by.who["bot"]!.runs).toBe(c.runs);
      const t = c.by.who["bot"]!;
      expect(t.won + t.lost + t.abandoned + t.unfinished).toBe(c.runs);
      // A table per fight, each from the runs of this difficulty alone.
      expect(c.fightRuns).toBe(c.runs);
      expect(c.fights.length).toBeGreaterThan(0);
      for (const f of c.fights) expect(f.met).toBe(f.won + f.lost + f.left);
      expect(c.fights.reduce((a, f) => a + f.lost, 0)).toBe(c.by.who["bot"]!.lost);
    }
  }, 120_000);

  it("with builds.jsonl, refuses a run whose header names any other build, and hands it to no build", async () => {
    const gated = testDir("yard-runs-gated-");
    try {
      for (const f of ["r-bot-00000004.jsonl", "r-bot-00000005.jsonl"]) writeFileSync(join(gated, f), readFileSync(join(dir, f), "utf8"));
      // The same run as r-bot-00000006, its header naming a build the site never served.
      writeFileSync(join(gated, "r-forged-build.jsonl"), readFileSync(join(dir, "r-bot-00000006.jsonl"), "utf8").replaceAll("r-bot-00000006", "r-forged-build").replace(/"commit":"[^"]*"/, '"commit":"deadbeef"'));
      writeFileSync(join(gated, "builds.jsonl"), `${JSON.stringify({ at: "2026-12-08T00:00:00.000Z", id: "four-dollars", game: "noir", commit: gitCommit(), date: null, contentHash: null })}\n`);
      const builds = servedBuilds(buildsFilesBeside([gated]));
      expect(builds).toEqual([gitCommit()!.toLowerCase()]);
      const asked: string[] = [];
      const r = await readRuns({ folders: [gated], root: YARD, least: 10, reference: null, workers: 1, builds, onBuild: async (commit) => (asked.push(commit), { commit, read: [], refused: [], text: "" }) });
      expect(r.read).toBe(2);
      expect(asked).toEqual([]);
      expect(r.notReplayed).toEqual([{ file: expect.stringMatching(/r-forged-build\.jsonl$/), game: "noir", reason: `its build, deadbeef, is not one the site served (builds.jsonl names ${gitCommit()!.toLowerCase()})` }]);
      // builds.jsonl is the service's list of builds, never read as a run.
      expect(r.notReplayed.some((x) => x.file.endsWith("builds.jsonl"))).toBe(false);
    } finally {
      rmSync(gated, { recursive: true, force: true });
    }
  }, 120_000);

  // Site check 2 (2026-12-08): every run begins in a fight no step opens, and the table left that fight out.
  it("counts the fight every run begins in", async () => {
    const game = await loadGame("four-dollars");
    const first = observe(game, startState(game, { kind: "run", setup: { seed: 1000, difficulty: "hard", coldOpen: "somebodys_been_in_her_room" } }));
    expect(first.screen.view).toBe("encounter");
    const opening = first.screen.view === "encounter" ? first.screen.case.id : "";
    const r = await readRuns({ folders: [dir], root: YARD, least: 10, reference: null, workers: 1, builds: null });
    for (const c of r.corpora) expect(c.fights.find((f) => f.id === opening)?.met ?? 0, c.difficulty).toBeGreaterThanOrEqual(c.runs);
  }, 120_000);

  it("prints every rate with its count, and none from fewer than --least runs", async () => {
    const r = await readRuns({ folders: [dir], root: YARD, least: 10, reference: null, workers: 1, builds: null });
    const c = r.corpora.find((x) => x.difficulty === "regular")!;
    const rare = c.cards.find((x) => x.pick.runs > 0 && x.pick.runs < 10)!;
    expect(rateText(rare.pick, 10)).toBe("fewer than 10 runs");
    const common = c.cards.find((x) => x.pick.runs >= 4)!;
    expect(rateText(common.pick, 4)).toBe(`${Math.round((100 * common.pick.n) / common.pick.of)}% (${common.pick.n} of ${common.pick.of})`);
    const text = runsText(r);
    expect(text).toContain("A rate or a time from fewer than 10 runs is not printed.");
    // No percentage in the text stands on fewer than 10 runs' worth: each is printed as "n% (a of b)".
    for (const m of text.matchAll(/(\d+)% \((\d+) of (\d+)\)/g)) expect(Number(m[1])).toBe(Math.round((100 * Number(m[2])) / Number(m[3])));
    // A fight's health and turns stand on fewer than 10 runs at each difficulty here: not printed.
    for (const f of c.fights) expect(text).toContain(`| ${f.name} | ${f.id} |`);
    expect(text).toMatch(/\| fewer than 10 runs \| fewer than 10 runs \| [^|]+ \|/);
    const html = runsHtml(r);
    expect(html).not.toMatch(/<script|https?:\/\//);
    expect(html).toContain("<svg");
    expect(html).toContain("<h3>Fights</h3>");
  }, 120_000);
});

// Two runs the site recorded (the browser check of 2026-12-08 on scripts/roguelike/local-site.sh), written by the
// pinned build d15f1c0a, fetched with the builds.jsonl that names it: read here while this tree's content is the same,
// and on d15f1c0a's own `yard runs --digests` once it is not. Either way both are counted.
describe("runs the hosted site recorded", () => {
  const SITE_RUNS = join(YARD, "harness", "test", "fixtures", "site-runs");

  it("are read, each on the build that wrote it, which builds.jsonl names", async () => {
    const builds = servedBuilds(buildsFilesBeside([SITE_RUNS]));
    expect(builds).toEqual(["d15f1c0a"]);
    const r = await readRuns({ folders: [SITE_RUNS], root: YARD, least: 10, reference: null, workers: 1, builds });
    expect(r.notReplayed).toEqual([]);
    expect(r.read).toBe(2);
    expect(r.corpora[0]!.by.build).toEqual({ d15f1c0a: { runs: 2, won: 0, lost: 0, abandoned: 1, unfinished: 1 } });
    // Their times (a browser measures them; the bot runs above carry none) stand on 2 runs, so none is printed (site
    // check, 2026-12-08: a time printed from fewer than --least runs passed every test).
    const c = r.corpora[0]!;
    expect(c.time.length).toBeGreaterThan(0);
    const text = runsText(r);
    for (const t of c.time) expect(text).toContain(`| ${t.what} | fewer than 10 runs |`);
    // Its fights, from the reader of the build that read them: met, won and left are there whichever build it was.
    expect(c.fights.length).toBeGreaterThan(0);
    expect(c.fights.reduce((a, f) => a + f.won, 0)).toBeGreaterThan(0);
  }, 300_000);

  it("are read on d15f1c0a by that build's own reader, in a scratch copy", async () => {
    const files = readdirSync(SITE_RUNS)
      .filter((f) => f.startsWith("r-"))
      .map((f) => join(SITE_RUNS, f));
    const b = await runOnBuild({ repo: topOf(YARD), commit: "d15f1c0a", gameId: "", files, shown: (p) => p.slice(YARD.length + 1), players: ["none"], workers: 1, yard: YARD, floor: 0 }, digestsReader(null));
    expect(b.refused).toEqual([]);
    expect(b.read.map((d) => [d.file, d.commit, d.result]).sort()).toEqual([
      ["harness/test/fixtures/site-runs/r-30d4f2ad-849c-47d7-be2e-dfd3340f3921.jsonl", "d15f1c0a", "abandoned"],
      ["harness/test/fixtures/site-runs/r-990d9e9a-a6da-4ecc-b10d-5a3b771a437a.jsonl", "d15f1c0a", "unfinished"],
    ]);
  }, 300_000);
});

/**
 * A run of a game the shell draws, played by a seeded random choice through its client's engine and recorded as the
 * shell's session records one (packages/shell/src/session/record.ts), with a browser's client and times.
 */
async function shellRun(id: string, seed: number, difficulty: "regular" | "hard", n: number): Promise<string> {
  const client = await loadShellClient(readManifest(id));
  const e = client.engine;
  const setup = { seed, difficulty, variant: null };
  let state = e.newRun(setup, e.profiles.fresh);
  let t = 0;
  const rec = RunRecord.start({ id: client.id, engine: e }, { runId: `r-${id}-${String(n).padStart(6, "0")}`, playerId: "p-shell-test", commit: gitCommit(), startedAt: "2026-12-08T12:00:00.000Z", setup, client: { speed: "normal", input: "mouse", width: 1440, height: 900, dpr: 1 } }, state, e.profiles.fresh, () => (t += 900));
  let r = seed;
  const next = () => ((r = (r * 1103515245 + 12345) >>> 0) / 2 ** 32);
  let ended: "won" | "lost" | null = null;
  for (let i = 0; i < 3000 && ended === null; i++) {
    const legal = e.legal(e.observe(state));
    if (legal.length === 0) break;
    const key = legal[Math.floor(next() * legal.length)]!.key;
    const s = e.step(state, key as ActionKey);
    if (!s.ok) throw new Error(s.reason);
    rec.commit(key as ActionKey, s.state, false);
    ended = e.ended(s.log);
    state = s.state;
  }
  rec.finish(state, ended ?? "abandoned", null);
  return rec.allLines().map((l) => `${JSON.stringify(l)}\n`).join("");
}

describe("runs of the games the shell draws", () => {
  const dir = testDir("yard-runs-shell-");
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  beforeAll(async () => {
    mkdirSync(dir, { recursive: true });
    for (let i = 0; i < 4; i++) {
      writeFileSync(join(dir, `r-stub-${i}.jsonl`), await shellRun("stub", 7 + i, i % 2 === 0 ? "regular" : "hard", i));
      writeFileSync(join(dir, `r-bench-${i}.jsonl`), await shellRun("bench", 70 + i, "regular", i));
    }
    // A game this checkout has no client for: counted by game, with why, never dropped.
    for (let i = 0; i < 2; i++) writeFileSync(join(dir, `r-gone-${i}.jsonl`), readFileSync(join(dir, `r-stub-${i}.jsonl`), "utf8").replaceAll('"game":"stub"', '"game":"no-such-game"').replaceAll(`r-stub-${String(i).padStart(6, "0")}`, `r-gone-${String(i).padStart(6, "0")}`));
  }, 300_000);

  it("are replayed through each game's own engine, each game's runs split by difficulty, with a table per fight", async () => {
    const r = await readRuns({ folders: [dir], root: YARD, least: 1, reference: null, workers: 1, builds: null });
    expect(r.read).toBe(8);
    const of = (game: string, difficulty: string) => r.corpora.find((c) => c.game === game && c.difficulty === difficulty)!;
    expect(of("stub", "regular").runs).toBe(2);
    expect(of("stub", "hard").runs).toBe(2);
    expect(of("bench", "regular").runs).toBe(4);
    for (const c of r.corpora) {
      expect(c.fightRuns).toBe(c.runs);
      expect(c.fights.length).toBeGreaterThan(0);
      for (const f of c.fights) expect(f.met).toBe(f.won + f.lost + f.left);
      expect(c.fights.some((f) => f.played.length > 0)).toBe(true);
      expect(c.fights.some((f) => f.turns.median !== null)).toBe(true);
    }
    // The bench's FIRE plays the cards on its bench: they are counted as played.
    expect(of("bench", "regular").fights.some((f) => f.played.length > 0)).toBe(true);
    expect(r.notReplayed.filter((x) => x.game === "no-such-game")).toHaveLength(2);
    expect(runsText(r)).toContain('Not replayed: 2 runs of no-such-game: it names the game "no-such-game", which this build does not have');
    expect(runsText(r)).toContain("# stub · hard · 2 runs");
  }, 300_000);

  // Site check 2 (2026-12-08): a run begins in a fight no step opens, so every run's first fight was missing from the
  // table (a stub run of two fights showed one). The opening comes from the run's first observation.
  it("count the fight a run begins in", async () => {
    for (const id of ["stub", "bench"]) {
      const client = await loadShellClient(readManifest(id));
      const e = client.engine;
      const opening = e.opening!(e.observe(e.newRun({ seed: id === "stub" ? 7 : 70, difficulty: "regular", variant: null }, e.profiles.fresh)));
      expect(opening, id).not.toBeNull();
      const one = testDir("yard-runs-opening-");
      try {
        // The run's header and its first two actions: a run left in the fight it began in, which no step opened.
        const all = lines(readFileSync(join(dir, `r-${id}-0.jsonl`), "utf8"));
        writeFileSync(join(one, `r-${id}-0.jsonl`), `${[all[0]!, ...all.filter((l) => l.startsWith('{"t":"act"')).slice(0, 2)].join("\n")}\n`);
        const r = await readRuns({ folders: [one], root: YARD, least: 1, reference: null, workers: 1, builds: null });
        expect(r.read, id).toBe(1);
        const c = r.corpora.find((x) => x.game === id)!;
        expect(c.fights.map((f) => [f.id, f.met, f.left]), id).toEqual([[opening!.id, 1, 1]]);
      } finally {
        rmSync(one, { recursive: true, force: true });
      }
    }
  }, 300_000);

  it("opens a run's first fight from its opening, and closes it at the first step's end", () => {
    const names: Record<string, string> = {};
    const steps = [{ act: 1, marks: [{ t: "play", card: "jab", name: "Jab" }, { t: "fought", result: "won", hp: 31, turns: 3 }] as const }, { act: 1, marks: [{ t: "fight", id: "second", name: "Second", hp: 31 }] as const }];
    expect(fightsFromMarks(steps, names)).toEqual([{ id: "second", name: "Second", act: 1, result: "left", hpLost: null, turns: null, played: {} }]);
    expect(fightsFromMarks(steps, names, { act: 1, mark: { t: "fight", id: "first", name: "First", hp: 40 } })).toEqual([
      { id: "first", name: "First", act: 1, result: "won", hpLost: 9, turns: 3, played: { jab: 1 } },
      { id: "second", name: "Second", act: 1, result: "left", hpLost: null, turns: null, played: {} },
    ]);
    expect(names).toEqual({ jab: "Jab" });
  });

  it("count a foe that got away in a column of its own, and no run as ended there", () => {
    const header = { t: "head", format: 1, game: "plain", build: { commit: "abcdef12", contentHash: "h", schema: 1, tuning: null }, setup: { seed: 1, difficulty: "regular", coldOpen: "" }, runId: "r-plain-000001", playerId: "p-plain-0001", startedAt: null, who: { kind: "human" }, start: "s", source: "live" } as const;
    const fights = (result: "won" | "away") => {
      const steps = [{ entry: { key: "go" }, marks: [{ t: "fight", id: "whale", name: "Whale", hp: 40 }, { t: "fought", result, hp: 31, turns: 3 }] }];
      const run = { log: { header, actions: [], footer: null }, start: null, final: null, steps, result: "abandoned" } as unknown as Parameters<typeof shellDigest>[0];
      const d = shellDigest(run, "r-plain-000001.jsonl", true);
      expect(d.endedIn).toBe("(between fights)");
      const t = sections(corporaOf([d])[0]!, 1).find((x) => x.title === "Fights")!;
      return Object.fromEntries(t.head.map((h, i) => [h, t.rows[0]![i]]));
    };
    expect(fights("away")).toMatchObject({ met: 1, won: 0, "deaths there": 0, "got away": 1, "left in it": 0 });
    expect(fights("won")).not.toHaveProperty("got away");
  });

  it("say so when a game's engine marks no fights, and count its runs all the same", () => {
    const header = { t: "head", format: 1, game: "plain", build: { commit: "abcdef12", contentHash: "h", schema: 1, tuning: null }, setup: { seed: 1, difficulty: "regular", coldOpen: "" }, runId: "r-plain-000001", playerId: "p-plain-0001", startedAt: null, who: { kind: "human" }, start: "s", source: "live" } as const;
    const run = { log: { header, actions: [], footer: null }, start: null, final: null, steps: [], result: "unfinished" } as unknown as Parameters<typeof shellDigest>[0];
    const d = shellDigest(run, "r-plain-000001.jsonl", false);
    expect(d.fights).toBeNull();
    const [c] = corporaOf([d]);
    expect(c).toMatchObject({ game: "plain", difficulty: "regular", runs: 1, fightRuns: 0, fights: [] });
    expect(sections(c!, 1).find((x) => x.title === "Fights")?.note).toMatch(/marks no fights/);
  });
});
