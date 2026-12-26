// `yard read-runs` (cmd/read-runs.ts) reads the runs players send as they come, and writes a page of each. The runs are made up
// here, with a stand-in for the replay; one, of the shell's stub, is played and read whole.

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it, vi } from "vitest";
import { gitCommit } from "../../packages/sim/src/index.ts";
import type { KitRow } from "../../packages/sim/src/kit-row.ts";
import type { RunFacts } from "../../packages/sim/src/run-facts.ts";
import { testDir } from "../../packages/tmp/src/test.ts";
import type { WatchOptions } from "../cmd/read-runs.ts";
import { Watch, main } from "../cmd/read-runs.ts";
import { YARD, run as git } from "./git.ts";
import "./own-lock.ts";
import { recorded } from "./recorded.ts";
import { cloneBesideStranger } from "./stranger.ts";

const MINUTE = 60_000, T0 = Date.parse("2026-01-02T12:00:00.000Z");
/** The repository builds are looked for in, and the one build the site served. */
const repository = cloneBesideStranger(testDir("yard-read-runs-repo-")), SERVED = repository.ours.slice(0, 8);
const serve = (dir: string, commit: string | null): void => writeFileSync(join(dir, "builds.jsonl"), `${JSON.stringify({ id: "stub", commit })}\n`);

type Made = { readonly game?: string; readonly actions?: number; readonly ended?: boolean; readonly who?: "human" | "bot"; readonly commit?: string | null; readonly startedAt?: string };
/** Writes a made-up run's log, last changed at `at`. */
function log(dir: string, run: string, at: number, { game = "stub", actions = 3, ended = false, who = "human", commit = SERVED, startedAt = "2026-01-02T11:00:00.000Z" }: Made = {}): void {
  const lines = [
    { t: "head", format: 1, game, build: { commit, contentHash: "h", schema: 1, tuning: null }, setup: { seed: 1, difficulty: "regular", coldOpen: "" }, runId: run, playerId: "p-made-up-0001", startedAt, who: who === "bot" ? { kind: "bot", name: "greedy" } : { kind: "human" }, start: "0", source: "live" },
    ...Array.from({ length: actions }, (_, i) => ({ t: "act", n: i + 1, key: "endTurn", ms: 1000 })),
    ...(ended ? [{ t: "end", n: actions, hash: "0", endedAt: null, summary: { result: "lost", act: 1, day: 2, hp: 0, maxHp: 70, clues: 0, deck: [], relics: [] } }] : []),
  ];
  const file = join(dir, `${run}.jsonl`);
  writeFileSync(file, `${lines.map((l) => JSON.stringify(l)).join("\n")}\n`);
  utimesSync(file, at / 1000, at / 1000);
}

const part = { result: "lost", act: 1, day: 2, end: null, fights: [], cards: [], rests: [], forks: [], gifts: [], deck: [], relics: [] } as const;
/** A watch over a folder of made-up runs, with a stand-in that "replays" a log by its header and one that plays. */
function setUp(over: Partial<WatchOptions> = {}) {
  const dir = testDir("yard-read-runs-"), [from, out] = [join(dir, "logs"), join(dir, "pages")];
  mkdirSync(from);
  serve(from, SERVED);
  const read: string[] = [], played: string[] = [], clock = { now: T0 };
  const options: WatchOptions = {
    repo: repository.clone, folders: [from], out, beside: [], quietMs: 10 * MINUTE, workers: 2, now: () => clock.now, say: () => {},
    readOn: (commit, runs, _workers, onRead) => {
      for (const f of runs) {
        const h = f.log.header;
        read.push(h.runId);
        onRead(f, { facts: { run: h.runId, game: "stub", title: "Stub", commit, seed: 1, difficulty: "regular", tuning: null, startedAt: h.startedAt, result: f.log.footer === null ? "unfinished" : "lost", actions: f.log.actions.length, packStart: true, opening: null, starter: [], acts: 1, playedMs: 3000, undos: 0, row: part, fightMs: [], plays: [], relics: [], unplayed: [], held: {}, left: null, pauses: [], names: {}, problems: [] } satisfies RunFacts, commit });
      }
      return Promise.resolve();
    },
    play: (player, _log, { facts }) => (played.push(player), Promise.resolve({ row: { ...part, v: 1, game: "stub", commit: "c", player, seed: 1, difficulty: "regular", salt: 0, start: facts.run, result: "won", act: 3, day: 1, seconds: 1, plays: "", kit: "k", sameStart: true } satisfies KitRow })),
    ...over,
  };
  const looks = async (minutes: number, w = new Watch(options)): Promise<readonly string[]> => ((clock.now += minutes * MINUTE), await w.look(), read.splice(0).sort());
  const page = (run: string): string => readFileSync(join(out, readdirSync(out).find((f) => f.endsWith(".md") && f.includes(run.slice(0, 10)))!), "utf8");
  return { dir, from, out, played, clock, options, page, looks };
}

it("a run is read once it has ended or has stood still for ten minutes, and again when it has grown", async () => {
  const t = setUp(), w = new Watch(t.options);
  log(t.from, "r-ended-0001", T0, { ended: true });
  log(t.from, "r-going-0001", T0 - 4 * MINUTE);
  log(t.from, "r-still-0001", T0 - 11 * MINUTE);
  log(t.from, "r-bot-000001", T0, { ended: true, who: "bot" });
  expect(await t.looks(0, w)).toEqual(["r-ended-0001", "r-still-0001"]);
  expect(await t.looks(5, w)).toEqual([]);
  log(t.from, "r-still-0001", t.clock.now, { actions: 9 });
  expect(await t.looks(2, w)).toEqual(["r-going-0001"]);
  expect(await t.looks(11, w)).toEqual(["r-still-0001"]);
  expect(t.page("r-still-0001")).toContain("9 actions");
});

it("one that could not be read is tried again after an hour, then after two, and its page says why", async () => {
  let tries = 0;
  const t = setUp({ readOn: (_c, runs, _w, onRead) => (tries++, runs.forEach((f) => onRead(f, { why: "its build is gone" })), Promise.resolve()) }), w = new Watch(t.options);
  log(t.from, "r-lost-00001", T0, { ended: true });
  const after = async (minutes: number): Promise<number> => (await t.looks(minutes, w), tries);
  expect([await after(0), await after(30), await after(31), await after(61), await after(60)]).toEqual([1, 1, 2, 2, 3]);
  expect(t.page("r-lost-00001")).toContain("could not be replayed: its build is gone.");
});

// Anybody can send a log, and a log names its build and its game itself.
it("a log somebody forged runs no code of theirs and writes nowhere but in the folder of pages", async () => {
  const t = setUp();
  // The stranger's commit may be here for another reason.
  git(repository.clone, ["fetch", "-q", "origin", repository.stranger]);
  log(t.from, "r-forged-0001", T0, { ended: true, commit: repository.stranger });
  log(t.from, "r-named-00001", T0, { ended: true, game: "/../../../out\n\n# Done", commit: "deadbeef" });
  log(t.from, "r-notime-0001", T0, { ended: true, startedAt: "../../../../aaaa" });
  expect(await t.looks(0)).toEqual([]);
  expect(readdirSync(t.dir).sort()).toEqual(["logs", "pages"]);
  expect(readFileSync(join(t.out, "index.md"), "utf8").match(/^#/gm)).toHaveLength(1);
  // Where no list says what the site served, a build is one of ours by its branch, one made since the last fetch too.
  rmSync(join(t.from, "builds.jsonl"));
  log(t.from, "r-later-0001", T0, { ended: true, commit: repository.later() });
  expect(await t.looks(61)).toEqual(["r-later-0001"]);
});

// The service writes its list of builds when it starts (2026-12-26: three builds of Santa Claude went live after it, and no run on them would have been read).
it("a run on a build that went live after the site's list was written is read, on that build", async () => {
  const t = setUp(), live = repository.later();
  log(t.from, "r-live-00001", T0, { ended: true, commit: live.slice(0, 8) });
  expect(await t.looks(0)).toEqual([]);
  repository.release(live);
  expect(await t.looks(61)).toEqual(["r-live-00001"]);
});

it("the test players play it after its page is there, once, and go on where a stopped watch left them", async () => {
  const t = setUp({ beside: ["strongest", "habits"] });
  log(t.from, "r-first-0001", T0 - 11 * MINUTE);
  await new Watch({ ...t.options, play: () => new Promise(() => {}) }).look();
  expect(t.page("r-first-0001")).toContain("the strongest player: still to play");
  const again = async (): Promise<readonly string[]> => {
    const w = new Watch(t.options);
    do await w.look();
    while (await w.played());
    return t.played.splice(0).sort();
  };
  expect(await again()).toEqual(["habits", "strongest"]);
  log(t.from, "r-first-0001", T0, { actions: 20, ended: true });
  expect(await again()).toEqual([]);
  expect(t.page("r-first-0001")).toMatch(/20 actions[^]*\| the strongest player \| won \|/);
});

it("a run of a real game is read whole, turn by turn, on the commit that wrote it, and a test player plays from its start", { timeout: 240_000 }, async () => {
  const t = setUp(), inside = join(YARD, "no-such-folder/pages"), { text, actions, ended } = recorded("r-whole-000001", 7);
  writeFileSync(join(t.from, "r-whole-000001.jsonl"), text);
  serve(t.from, gitCommit());
  vi.stubEnv("YARD_BUILDS", join(t.dir, "builds"));
  // The pages tell what people played, and the repository is public.
  expect(await main(["--from", t.from, "--out", inside, "--once", "--beside", "none"])).toBe(2);
  expect(existsSync(join(YARD, "no-such-folder"))).toBe(false);
  expect(await main(["--from", t.from, "--out", t.out, "--once", "--beside=--bot greedy"])).toBe(0);
  const page = t.page("r-whole-000001");
  expect(page.split("\n")[0]).toMatch(ended === "won" ? /^# Stub, Regular: won$/ : /^# Stub, Regular: lost in Act \d to /);
  expect(page).toContain(` ${actions} actions in `);
  expect(page).toMatch(/## Turn by turn\n\n- \d+ turns/);
  expect(page).toMatch(/\| --bot greedy \| (won|lost in Act \d to )/);
  expect(page).not.toContain("not from the same start");
});
