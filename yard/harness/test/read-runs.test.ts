// `pnpm yard read-runs` (harness/cmd/read-runs.ts): a run a person played is read once it has ended or been still for
// ten minutes, again when it grew, and its page lands outside the repository; the test players' runs come beside it
// without holding up the reading, and a watch that was stopped goes on where it was. The runs are made up: headers and
// actions written here with a stand-in for the replay, and one run of the shell's stub played here and read whole, in a
// scratch copy of this checkout's commit.

import { existsSync, mkdirSync, readFileSync, readdirSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { gitCommit } from "../../packages/sim/src/index.ts";
import type { KitRow } from "../../packages/sim/src/kit-row.ts";
import type { RunFacts } from "../../packages/sim/src/run-facts.ts";
import type { ActionKey } from "../../packages/shell/src/engine.ts";
import { loadShellClient } from "../../packages/shell/node/load.ts";
import { RunRecord } from "../../packages/shell/src/session/record.ts";
import { testDir } from "../../packages/tmp/src/test.ts";
import type { WatchOptions } from "../cmd/read-runs.ts";
import { Watch, inCheckout, main, runsIn } from "../cmd/read-runs.ts";
import "./own-lock.ts";
import { YARD } from "./toy.ts";

const MINUTE = 60_000;
const T0 = Date.parse("2026-01-02T12:00:00.000Z");

type Made = { readonly actions?: number; readonly ended?: boolean; readonly who?: "human" | "bot"; readonly commit?: string | null; readonly startedAt?: string };
/** Writes a made-up run's log, last changed at `at`. */
function log(dir: string, run: string, at: number, { actions = 3, ended = false, who = "human", commit = gitCommit(), startedAt = "2026-01-02T11:00:00.000Z" }: Made = {}): void {
  const lines = [
    { t: "head", format: 1, game: "stub", build: { commit, contentHash: "h", schema: 1, tuning: null }, setup: { seed: 1, difficulty: "regular", coldOpen: "" }, runId: run, playerId: "p-made-up-0001", startedAt, who: who === "bot" ? { kind: "bot", name: "greedy" } : { kind: "human" }, start: "0", source: "live" },
    ...Array.from({ length: actions }, (_, i) => ({ t: "act", n: i + 1, key: "endTurn", ms: 1000 })),
    ...(ended ? [{ t: "end", n: actions, hash: "0", endedAt: null, summary: { result: "lost", act: 1, day: 2, hp: 0, maxHp: 70, clues: 0, deck: [], relics: [] } }] : []),
  ];
  const file = join(dir, `${run}.jsonl`);
  writeFileSync(file, `${lines.map((l) => JSON.stringify(l)).join("\n")}\n`);
  utimesSync(file, at / 1000, at / 1000);
}

const part = { result: "lost", act: 1, day: 2, end: null, fights: [], cards: [], rests: [], forks: [], gifts: [], deck: [], relics: [] } as const;
const row = (player: string, start: string): KitRow => ({ ...part, v: 1, game: "stub", commit: "c", player, seed: 1, difficulty: "regular", salt: 0, start, result: "won", act: 3, day: 1, seconds: 1, plays: "", kit: "k", sameStart: true });

/** A watch over a folder of made-up runs, with a stand-in that "replays" a log by its header and one that plays. */
function setUp(over: Partial<WatchOptions> = {}) {
  const dir = testDir("yard-read-runs-");
  const [from, out] = [join(dir, "logs"), join(dir, "pages")];
  mkdirSync(from);
  const read: string[] = [];
  const played: string[] = [];
  const clock = { now: T0 };
  const options: WatchOptions = {
    folders: [from], out, beside: [], quietMs: 10 * MINUTE, workers: 2, now: () => clock.now, say: () => {},
    readOn: (commit, runs, _workers, onRead) => {
      for (const f of runs) {
        const h = f.log.header;
        read.push(h.runId);
        const facts: RunFacts = { run: h.runId, game: "stub", title: "Stub", commit, seed: 1, difficulty: "regular", startedAt: h.startedAt, result: f.log.footer === null ? "unfinished" : "lost", actions: f.log.actions.length, packStart: true, playedMs: 3000, undos: 0, row: part, fightMs: [], relics: [], unplayed: [], left: null, pauses: [], names: {}, problems: [] };
        onRead(f, { facts, commit });
      }
      return Promise.resolve();
    },
    play: (player, _log, { facts }) => (played.push(`${facts.run} ${player}`), Promise.resolve({ row: row(player, facts.run) })),
    ...over,
  };
  const page = (run: string): string => readFileSync(join(out, readdirSync(out).find((f) => f.endsWith(".md") && f.includes(run.slice(0, 10)))!), "utf8");
  const finish = async (w: Watch): Promise<void> => {
    do await w.look();
    while (await w.played());
  };
  return { dir, from, out, read, played, clock, options, page, finish };
}

describe("when a run is read", () => {
  it("once it has ended, or has been still for ten minutes; and not again until it grows", async () => {
    const t = setUp();
    log(t.from, "r-ended-0001", T0, { ended: true });
    log(t.from, "r-going-0001", T0 - 4 * MINUTE);
    log(t.from, "r-still-0001", T0 - 11 * MINUTE);
    const w = new Watch(t.options);
    await w.look();
    expect(t.read.splice(0).sort()).toEqual(["r-ended-0001", "r-still-0001"]);
    t.clock.now += 5 * MINUTE;
    await w.look();
    expect(t.read).toEqual([]);
    // The one still going has now been still for ten minutes; the one read before has gone on, and is still being played.
    t.clock.now += 2 * MINUTE;
    log(t.from, "r-still-0001", t.clock.now, { actions: 9 });
    await w.look();
    expect(t.read.splice(0)).toEqual(["r-going-0001"]);
    expect(t.page("r-still-0001")).toContain("3 actions");
    t.clock.now += 11 * MINUTE;
    await w.look();
    expect(t.read.splice(0)).toEqual(["r-still-0001"]);
    expect(t.page("r-still-0001")).toContain("9 actions");
    // Its last line comes with no action more: how it ended is news.
    log(t.from, "r-still-0001", t.clock.now, { actions: 9, ended: true });
    await w.look();
    expect(t.read).toEqual(["r-still-0001"]);
    expect(readFileSync(join(t.out, "index.md"), "utf8").match(/^- /gm)).toHaveLength(3);
  });

  it("when it is still, though the same log is copied into the folder again and again", async () => {
    const t = setUp();
    const w = new Watch(t.options);
    for (const minute of [0, 5, 11]) {
      t.clock.now = T0 + minute * MINUTE;
      expect(t.read).toEqual([]);
      log(t.from, "r-going-0001", t.clock.now);
      await w.look();
    }
    expect(t.read).toEqual(["r-going-0001"]);
  });

  it("not a bot's run, one with no action, or one that began before --since; a run in two folders is read once, as its longest log", async () => {
    const t = setUp();
    log(t.from, "r-bot-000001", T0, { ended: true, who: "bot" });
    log(t.from, "r-empty-0001", T0 - 20 * MINUTE, { actions: 0 });
    log(t.from, "r-old-000001", T0, { ended: true, startedAt: "2025-12-31T11:00:00.000Z" });
    log(t.from, "r-twice-0001", T0, { actions: 4 });
    const other = join(t.dir, "more");
    mkdirSync(other);
    log(other, "r-twice-0001", T0, { actions: 7, ended: true });
    writeFileSync(join(t.from, "notes.jsonl"), "not a run\n");
    expect(runsIn([t.from, other]).find((f) => f.log.header.runId === "r-twice-0001")!.log.actions).toHaveLength(7);
    await new Watch({ ...t.options, folders: [t.from, other], since: "2026-01-01T00:00:00.000Z" }).look();
    expect(t.read).toEqual(["r-twice-0001"]);
  });

  it("again after an hour when it could not be read, then after two; its page says why and what its log says", async () => {
    let tries = 0;
    const t = setUp({ readOn: (_c, runs, _w, onRead) => (tries++, runs.forEach((f) => onRead(f, { why: "its build is gone" })), Promise.resolve()) });
    log(t.from, "r-lost-00001", T0, { ended: true });
    const w = new Watch(t.options);
    const after = async (minutes: number): Promise<number> => ((t.clock.now += minutes * MINUTE), await w.look(), tries);
    expect([await after(0), await after(30), await after(31), await after(61), await after(60)]).toEqual([1, 1, 2, 2, 3]);
    expect(t.page("r-lost-00001")).toMatch(/could not be replayed: its build is gone\.\n\nIts own log says: lost, Act 1, day 2, 0 of 70 health\./);
  });

  it("says so when a log names no commit", async () => {
    const t = setUp();
    log(t.from, "r-nobuild-01", T0, { ended: true, commit: null });
    await new Watch(t.options).look();
    expect(t.read).toEqual([]);
    expect(t.page("r-nobuild-01")).toContain("names no commit");
  });
});

describe("the test players beside a run", () => {
  it("are played after its page is there, and set on it one by one, or why one did not play", async () => {
    const waits: (() => void)[] = [];
    const t = setUp({ beside: ["strongest", "habits"] });
    const w = new Watch({ ...t.options, play: (player, _l, { facts }) => new Promise((done, fail) => waits.push(() => (player === "habits" ? fail(new Error("no such player")) : done({ row: row(player, facts.run) })))) });
    log(t.from, "r-first-0001", T0, { ended: true });
    await w.look();
    expect(t.page("r-first-0001")).toMatch(/the strongest player: still to play\n- the player with habits: still to play/);
    // Another run comes while they play: it is read at once.
    log(t.from, "r-later-0001", T0, { ended: true });
    await w.look();
    expect(t.read).toEqual(["r-first-0001", "r-later-0001"]);
    for (const go of waits.splice(0)) go();
    await w.played();
    await w.played();
    expect(t.page("r-first-0001")).toContain("| the strongest player | won |");
    expect(t.page("r-first-0001")).toContain("- the player with habits: did not play it (no such player)");
    expect(t.page("r-later-0001")).toContain("the strongest player: still to play");
  });

  it("go on where a stopped watch left them, and are not played again for a run that grew", async () => {
    const t = setUp({ beside: ["strongest", "habits"] });
    log(t.from, "r-first-0001", T0 - 11 * MINUTE);
    // Stopped while both played: nothing of theirs was kept.
    await new Watch({ ...t.options, play: () => new Promise(() => {}) }).look();
    await t.finish(new Watch(t.options));
    expect(t.read).toEqual(["r-first-0001"]);
    expect(t.played.splice(0).sort()).toEqual(["r-first-0001 habits", "r-first-0001 strongest"]);
    log(t.from, "r-first-0001", T0, { actions: 20, ended: true });
    await t.finish(new Watch(t.options));
    expect(t.read).toHaveLength(2);
    expect(t.played).toEqual([]);
    expect(t.page("r-first-0001")).toMatch(/20 actions[^]*\| the strongest player \| won \|/);
  });

  it("are left out with none asked for", async () => {
    const t = setUp();
    log(t.from, "r-first-0001", T0, { ended: true });
    await t.finish(new Watch(t.options));
    expect(t.played).toEqual([]);
    expect(t.page("r-first-0001")).not.toContain("Beside the test players");
  });
});

describe("the command", () => {
  afterEach(() => void vi.unstubAllEnvs());

  it("writes nothing inside a git checkout, in a folder that is not there yet either", async () => {
    const t = setUp();
    log(t.from, "r-first-0001", T0, { ended: true });
    const inside = join(YARD, "no-such-folder", "pages");
    expect(inCheckout(inside)).toBe(true);
    expect(inCheckout(t.out)).toBe(false);
    expect(await main(["--from", t.from, "--out", inside, "--once", "--beside", "none"])).toBe(2);
    expect(existsSync(join(YARD, "no-such-folder"))).toBe(false);
  });

  it("reads a run of a game the shell draws, whole, on the commit that wrote it, and plays test players from its start", async () => {
    const t = setUp();
    const e = (await loadShellClient(readManifest("stub"))).engine;
    const setup = { seed: 7, difficulty: "regular", variant: null } as const;
    let state = e.newRun(setup, e.profiles.fresh);
    let ms = 0;
    const rec = RunRecord.start({ id: "stub", engine: e }, { runId: "r-whole-000001", playerId: "p-made-up-0001", commit: gitCommit(), startedAt: "2026-01-02T03:04:05.000Z", setup, client: { speed: "normal", input: "mouse", width: 1440, height: 900, dpr: 1 } }, state, e.profiles.fresh, () => (ms += 900));
    let ended: string | null = null;
    let n = 0;
    for (; n < 3000 && ended === null; n++) {
      const key = e.legal(e.observe(state))[0]!.key as ActionKey;
      const s = e.step(state, key);
      if (!s.ok) throw new Error(s.reason);
      rec.commit(key, s.state, false);
      ended = e.ended(s.log);
      state = s.state;
    }
    rec.finish(state, ended as "won" | "lost", null);
    writeFileSync(join(t.from, "r-whole-000001.jsonl"), rec.allLines().map((l) => `${JSON.stringify(l)}\n`).join(""));
    vi.stubEnv("YARD_BUILDS", join(t.dir, "builds"));
    expect(await main(["--from", t.from, "--out", t.out, "--once", "--beside=--bot greedy,nobody"])).toBe(0);
    const text = t.page("r-whole-000001");
    expect(text.split("\n")[0]).toMatch(ended === "won" ? /^# Stub, Regular: won$/ : /^# Stub, Regular: lost in Act \d to /);
    expect(text).toContain(` ${n} actions in `);
    expect(text).toMatch(/\| 1, 1 \| [^|]+ \| \d+ to \d+ of \d+/);
    expect(text).toContain("## The longest pauses before a choice");
    // The plain player met the run's first fight too, from the very same start; one that is no player says so in a line.
    expect(text).toContain("| Act, day | Fight | Health | Turns | Time | Lost by --bot greedy |");
    expect(text).toMatch(/\| 1, 1 \|[^\n]*\| \d+(, lost)? \|\n/);
    expect(text).toMatch(/\| --bot greedy \| (won|lost in Act \d to )/);
    expect(text).not.toContain("not from the same start");
    expect(text).toMatch(/- nobody: did not play it \([^\n]*nobody[^\n]*\)/);
  }, 240_000);
});
