// The command that plays builds (bin/play-build.ts), run whole on this tree with a fixture game: its rows are the runs the
// sim's own command plays; a run already in the file is not played again, one cut short is; a log gives its start back; a
// salt is another player's luck, the same each time; its players are who they are said to be; a commit is played as it was
// committed; and a command told how long it may take ends then, with what it has.

import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { describe, expect, it } from "vitest";
import { measuringRung } from "../../../harness/jobs/ladder.ts";
import { linkModules } from "../../../harness/run/on-build.ts";
import { readManifest } from "../../core/node/manifest.ts";
import { stateHash } from "../../protocol/src/index.ts";
import { loadShellClient } from "../../shell/node/load.ts";
import type { KitRow } from "../src/kit-row.ts";
import { readRows } from "../src/kit-row.ts";
import { testDir } from "../../tmp/src/test.ts";
import { ownLock } from "./own-lock.ts";
import { COMMITTED } from "./committed.ts";

ownLock();

const YARD = join(import.meta.dirname, "../../..");
const dir = testDir("yard-play-build-");
const GAME = ["--game", "stub-map"];
/** A game whose page runs an engine of its own, with the run's state inside that engine's. */
const PAGED = "bench";

type Played = { readonly code: number | null; readonly said: string };
const playIn = (yard: string, out: string, flags: readonly string[]): Played => {
  const r = spawnSync(process.execPath, ["packages/sim/bin/play-build.ts", ...(flags.includes("--game") ? [] : GAME), "--workers", "2", "--out", join(dir, out), ...flags], { cwd: yard, encoding: "utf8", env: { ...process.env, YARD_BUILDS: join(dir, "builds") } });
  return { code: r.status, said: `${r.stdout}${r.stderr}` };
};
const play = (out: string, ...flags: string[]): Played => playIn(YARD, out, ["--tree", ...flags]);
const rowsOf = (out: string): KitRow[] => readRows(readFileSync(join(dir, out), "utf8"));
/** Rows by run, without what may differ between two plays of one run. */
const same = (rows: readonly KitRow[]) => rows.map(({ seconds: _s, ...r }) => r).sort((a, b) => a.seed - b.seed || a.salt - b.salt);

/** A repository of its own under this name, with what a run is played from, committed. */
function aBuild(name: string): { readonly yard: string; readonly git: (...args: string[]) => string } {
  const repo = join(dir, name);
  const yard = join(repo, "yard");
  for (const d of ["package.json", "packages", "harness", "games/stub-map"]) cpSync(join(YARD, d), join(yard, d), { recursive: true, filter: (f) => !["node_modules", "public", "test"].includes(basename(f)) });
  const git = (...args: string[]): string => execFileSync("git", ["-c", "user.name=test", "-c", "user.email=test@example.com", ...args], { cwd: repo, encoding: "utf8", env: { ...process.env, GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1" } });
  git("init", "-q");
  writeFileSync(join(repo, ".gitignore"), "node_modules\n");
  git("add", "-A");
  git("commit", "-qm", "a build");
  linkModules(yard, YARD);
  return { yard, git };
}

describe.skipIf(!COMMITTED)("play-build", () => {
  const RANDOM = ["--player", "--bot random", "--from", "2", "--runs", "4"];
  const ends = (rows: readonly KitRow[]) => same(rows).map((r) => [r.seed, r.result, r.act, r.day, r.fights.map((f) => f.hpOut)]);

  // The promise: the runs of a build are the ones the sim itself plays, and a run is in the file once.
  it("plays the runs the sim's own command plays, writes each once, and goes on where a killed command stopped", () => {
    execFileSync(process.execPath, ["packages/sim/bin/sim-runs.ts", ...GAME, "--bot", "random", "--hard", "--seeds", "dev", ...RANDOM.slice(2), "--workers", "0", "--out", join(dir, "sim.json")], { cwd: YARD, stdio: "ignore" });
    const sim = (JSON.parse(readFileSync(join(dir, "sim.json"), "utf8")) as { rows: { seed: number; result: string; act: number; day: number; fightHp: number[] }[] }).rows;
    expect(play("a.jsonl", ...RANDOM)).toMatchObject({ code: 0 });
    expect(ends(rowsOf("a.jsonl"))).toEqual(sim.map((r) => [r.seed, r.result, r.act, r.day, r.fightHp]));
    // Killed as it wrote its third row: two whole rows and a piece of one.
    const lines = readFileSync(join(dir, "a.jsonl"), "utf8").split("\n");
    writeFileSync(join(dir, "b.jsonl"), `${lines.slice(0, 2).join("\n")}\n${lines[2]!.slice(0, 200)}`);
    expect(play("b.jsonl", ...RANDOM).said).toContain("2 of 4 runs are in");
    expect(same(rowsOf("b.jsonl"))).toEqual(same(rowsOf("a.jsonl")));
    const text = readFileSync(join(dir, "b.jsonl"), "utf8");
    expect(play("b.jsonl", ...RANDOM)).toMatchObject({ code: 0 });
    expect(readFileSync(join(dir, "b.jsonl"), "utf8")).toBe(text);
  });

  // The same runs, with more asked of them: another salt is other luck, and what is read along changes no run.
  it("plays salt 0 as the sim does and another salt with other luck; reads turns, goes through runs again and ends them early without playing them otherwise", () => {
    expect(play("salts.jsonl", ...RANDOM, "--salts", "2", "--acts")).toMatchObject({ code: 0 });
    const plain = ends(rowsOf("a.jsonl")), salted = rowsOf("salts.jsonl");
    const of = (salt: number) => ends(salted.filter((r) => r.salt === salt));
    expect(of(0)).toEqual(plain);
    expect(of(1)).not.toEqual(plain);
    for (const r of salted) expect(r.acts!.turns.filter((t) => t.turn === 1)).toHaveLength(r.fights.length);
    // Again by their own actions, whoever is named as the player.
    expect(play("again.jsonl", "--player", "--bot greedy", "--again", join(dir, "salts.jsonl"))).toMatchObject({ code: 0 });
    expect(ends(rowsOf("again.jsonl"))).toEqual(ends(salted));
    expect(play("two.jsonl", ...RANDOM, "--fights", "2")).toMatchObject({ code: 0 });
    const [whole, two] = [same(rowsOf("a.jsonl")), same(rowsOf("two.jsonl"))];
    expect(two.map((r) => [r.fights.map((f) => f.hpOut), r.result])).toEqual(whole.map((r) => [r.fights.slice(0, 2).map((f) => f.hpOut), r.fights.length > 2 ? "capped" : r.result]));
    expect(new Set(two.map((r) => r.player))).toEqual(new Set(["--bot random --fights 2"]));
  });

  // The promise a deck is measured by, 2026-12-25: a run gone on with from the turn of an act is that run.
  it("goes on from the turn of an act as the whole run went on, and on another seed meets another act", () => {
    const who = ["--game", "delve", "--player", "--bot greedy"], runs = ["--regular", "--runs", "4"];
    expect(play("whole.jsonl", ...who, ...runs)).toMatchObject({ code: 0 });
    expect(play("act.jsonl", ...who, ...runs, "--to-act", "1")).toMatchObject({ code: 0 });
    expect(play("on.jsonl", ...who, "--states", join(dir, "act.jsonl"))).toMatchObject({ code: 0 });
    expect(play("other.jsonl", ...who, "--states", join(dir, "act.jsonl"), "--runs", "1")).toMatchObject({ code: 0 });
    const later = (rows: readonly KitRow[]) => same(rows).map((r) => [r.seed, r.result, r.act, r.day, r.deck, r.fights.filter((f) => f.act > 1)]);
    const on = later(rowsOf("on.jsonl"));
    expect(on.length).toBeGreaterThan(0);
    expect(on).toEqual(later(rowsOf("whole.jsonl")).filter(([seed]) => on.some((r) => r[0] === seed)));
    expect(later(rowsOf("other.jsonl")).map((r) => r.at(-1))).not.toEqual(on.map((r) => r.at(-1)));
  }, 120_000);

  // 2026-12-22: in the games whose page has an engine of its own, every run was told to have begun elsewhere than its log.
  it("knows a run that began where its log did, for a game whose page has an engine of its own", async () => {
    const { engine } = await loadShellClient(readManifest(PAGED));
    const setup = { seed: 5, difficulty: "hard", coldOpen: "", profile: engine.profiles.fresh };
    const began = stateHash(engine.newRun({ seed: 5, difficulty: "hard", variant: null }, engine.profiles.fresh));
    mkdirSync(join(dir, "paged"));
    for (const [runId, start] of [["r-1", began], ["r-2", "0123456789abcdef"]] as const) writeFileSync(join(dir, `paged/${runId}.jsonl`), `${JSON.stringify({ t: "head", format: 1, game: PAGED, runId, setup, start })}\n`);
    expect(play("p.jsonl", "--game", PAGED, "--player", "--bot random", "--fights", "1", "--starts", join(dir, "paged"))).toMatchObject({ code: 0 });
    expect(rowsOf("p.jsonl").map((x) => [x.start, x.sameStart]).sort()).toEqual([["r-1", true], ["r-2", false]]);
  });

  // A player is who it is said to be: the strongest is the one the build's games are measured by, and a file holds one player's runs.
  it("plays the build's own measuring player as the strongest, and adds nothing to a file of another player's runs", () => {
    expect(play("e.jsonl", "--player", "strongest", "--runs", "1")).toMatchObject({ code: 0 });
    const row = rowsOf("e.jsonl")[0]!;
    expect(row.plays).toBe(measuringRung(readManifest("stub-map"))!.flags.join(" "));
    writeFileSync(join(dir, "e.jsonl"), `${JSON.stringify({ ...row, plays: "--bot greedy" })}\n`);
    expect(play("e.jsonl", "--player", "strongest", "--runs", "2")).toMatchObject({ code: 1, said: expect.stringContaining("write to a new file") });
    expect(rowsOf("e.jsonl")).toHaveLength(1);
  });

  // 2026-12-22: a setting that won more on one build was laid on every build and difficulty, measured there or not.
  it("has the strongest player take up what it was measured to win more by, and nobody else: flags where the build's sim takes them, a route on the build and the difficulty of its trial", () => {
    const { yard, git } = aBuild("routed");
    const commit = (what: string): string => (git("commit", "-qam", what), git("rev-parse", "HEAD").trim());
    // A build from before the sim had the flag, and one with it.
    const cli = join(yard, "packages/sim/src/cli.ts");
    const now = readFileSync(cli, "utf8");
    writeFileSync(cli, now.replace('case "--boss-c3":', 'case "--not-yet":'));
    const old = commit("before the flag");
    writeFileSync(cli, now);
    const build = commit("with the flag");
    const numbers = join(yard, "packages/sim/players/route/stub-map.json");
    mkdirSync(join(numbers, ".."), { recursive: true });
    const act = { hard: 30, plain: 6, boss: 20, from: { hard: 50, plain: 50, boss: 50 } };
    writeFileSync(numbers, JSON.stringify({ v: 1, game: "stub-map", commit: build, player: "strongest", difficulty: "hard", runs: 50, reserve: 0.25, acts: { 1: act, 2: act, 3: act } }));
    const flags = "--bot t2 --boss-c3 2,1,1";
    const trial = { laid: "--route priced-rests", on: `strongest ${flags}`, build, pairs: 40, own: 22, with: 32, points: 25, interval: [9.7, 40.3], p: 0.006, numbers: "route/stub-map.json" };
    writeFileSync(join(yard, "packages/sim/players/strongest.json"), JSON.stringify({ games: { "stub-map": { player: "strongest", flags, build, wins: { won: 1, of: 2 }, tried: [trial] } } }));
    const played = (name: string, ...more: string[]) => {
      const r = playIn(yard, `routed-${name}.jsonl`, ["--runs", "1", "--fights", "1", ...more]);
      expect(r, r.said).toMatchObject({ code: 0 });
      return { said: r.said, rows: same(rowsOf(`routed-${name}.jsonl`)) };
    };
    const laid = (rows: readonly Pick<KitRow, "plays">[]) => [...new Set(rows.map((r) => r.plays.match(/--route \S+|--boss-c3/g)?.join(" ") ?? "none"))];
    expect(laid(played("its", "--commit", build, "--player", "strongest").rows)).toEqual(["--boss-c3 --route priced-rests"]);
    expect(laid(played("habits", "--commit", build, "--player", "habits").rows)).toEqual(["none"]);
    expect(laid(played("regular", "--commit", build, "--player", "strongest", "--regular").rows)).toEqual(["--boss-c3"]);
    const before = played("old", "--commit", old, "--player", "strongest");
    expect(before.said).toContain(`its sim does not take ${flags}`);
    expect(laid(before.rows)).toEqual(["none"]);
  }, 180_000);

  // The promise the whole harness stands on: a named build is played as that build and no other.
  // Promise, 2026-12-24: the same start gives the same run. What it overlooks in a turn: overlooks.test.ts.
  it("plays a run that overlooks things the same twice, and another than the player that overlooks none", () => {
    const who = ["--player", "--bot greedy", "--habits", "full", "--runs", "3"];
    const played = [[], ["--overlooks", "2"], ["--overlooks", "2"]].map((more, i) => (play(`overlooks-${i}.jsonl`, ...who, ...more), same(rowsOf(`overlooks-${i}.jsonl`))));
    expect(played[2]).toEqual(played[1]);
    expect(played[1]!.map((r) => r.fights)).not.toEqual(played[0]!.map((r) => r.fights));
  }, 60_000);

  it("plays a commit as it was committed, whatever the tree holds now, and a tuning only of a build that has it", () => {
    const { yard, git } = aBuild("repo");
    const map = join(yard, "games/stub-map/content/index.ts");
    const list = `[{ name: "base", title: "Base", about: "", sets: {} }, { name: "poor", title: "Poor", about: "", measure: true, sets: { "economy.startGold": 1 } }]`;
    writeFileSync(map, readFileSync(map, "utf8").replace("rows: 6,", "rows: 3,").replace("{ ...scaffold, content };", `{ ...scaffold, content, tunings: { base: content, list: ${list} } } as unknown as Game;`));
    const head = git("rev-parse", "HEAD").trim();
    expect(playIn(yard, "commit.jsonl", ["--commit", "HEAD", ...RANDOM])).toMatchObject({ code: 0 });
    expect(playIn(yard, "changed.jsonl", ["--tree", ...RANDOM])).toMatchObject({ code: 0 });
    expect(ends(rowsOf("commit.jsonl"))).toEqual(ends(rowsOf("a.jsonl")));
    expect(ends(rowsOf("changed.jsonl"))).not.toEqual(ends(rowsOf("a.jsonl")));
    expect([...rowsOf("commit.jsonl").map((r) => r.commit), rowsOf("changed.jsonl")[0]!.commit]).toEqual([head, head, head, head, expect.stringMatching(new RegExp(`^${head}-dirty-`))]);
    // One file holds a run once a tuning.
    expect(playIn(yard, "changed.jsonl", ["--tree", ...RANDOM, "--tuning", "poor"])).toMatchObject({ code: 0 });
    const gold = rowsOf("changed.jsonl").map((r) => [r.tuning, r.fights[0]!.held!.gold > 1]);
    expect(gold).toEqual([...Array(4).fill([undefined, true]), ...Array(4).fill(["poor", false])]);
    expect(playIn(yard, "n.jsonl", ["--tree", ...RANDOM, "--tuning", "rich"])).toMatchObject({ code: 1, said: expect.stringContaining("it has base, poor") });
    // Regression (2026-12-28): a player of the game's own played without the tuning its rows named, forty runs twice.
    mkdirSync(join(yard, "games/stub-map/players"), { recursive: true });
    writeFileSync(join(yard, "games/stub-map/players/run.ts"), `const first = (_g: unknown, _s: unknown, o: { legal: readonly { key: string }[] }) => o.legal[0]!.key;\nexport const PILOTS = { first: () => ({ fight: first, road: first }) };\n`);
    for (const more of [[], ["--tuning", "poor"]]) expect(playIn(yard, "own.jsonl", ["--tree", "--player", "own:first", "--runs", "1", ...more])).toMatchObject({ code: 0 });
    expect(rowsOf("own.jsonl").map((r) => [r.tuning, r.fights[0]!.held!.gold > 1])).toEqual([[undefined, true], ["poor", false]]);
  }, 120_000);
});
