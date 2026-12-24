// A new run is begun on the newest build (app/newest.ts). Regression (the owner's evening, 2026-12-23): a tab that stayed
// open began every run on the build it was opened with, so a rule he had asked for, and that was on the site thirty-five
// minutes later, was not in the run he then began.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BuildFile } from "../src/app/build.ts";
import type { NewestWorld, NextRun } from "../src/app/newest.ts";
import { GOES_MS, HOLDS_MS, LINGERS_MS, NEXT_MS, WAIT_MS, isOther, newestBuild, nextRun } from "../src/app/newest.ts";
import { Store } from "../src/app/store.ts";
import { KEY, storageKey } from "../src/game.ts";
import { RunLogBox } from "../src/session/runlog.ts";
import { memoryStore } from "../src/session/save.ts";
import { tiny } from "./fixture/game.tsx";
import { ManualClock, fakeReplayer } from "./fixture/replayer.ts";

const A: BuildFile = { commit: "aaaaaaaa", page: "assets/index-aaaaaaaa.js" };
const B: BuildFile = { commit: "bbbbbbbb", page: "assets/index-bbbbbbbb.js" };
const HARD: NextRun = { difficulty: "hard", variant: null, again: false };

/** A page opened on build A in a tab, beside a file that says `site.now` (never answers: undefined). */
function page(tab = memoryStore()) {
  const site: { now: BuildFile | null | undefined; asked: number } = { now: A, asked: 0 };
  const did = { reload: vi.fn<() => void>(), stay: vi.fn<() => void>(), bring: vi.fn<() => Promise<void>>(async () => {}) };
  const at = { idle: true };
  const world: NewestWorld = {
    ns: tiny.ns,
    tab,
    there: () => (site.asked++, site.now === undefined ? new Promise<never>(() => {}) : Promise.resolve(site.now)),
    isOther: (there) => there.page !== A.page,
    idle: () => at.idle,
    now: () => Date.now(),
    after: (ms, then) => {
      const t = setTimeout(then, ms);
      return () => clearTimeout(t);
    },
    ...did,
  };
  const newest = newestBuild(world);
  const here = vi.fn<() => void>();
  return { tab, site, did, at, newest, here, left: () => nextRun(tab, tiny.ns, Date.now()) };
}

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());
const pass = (ms = 0) => vi.advanceTimersByTimeAsync(ms);

describe("a new run", () => {
  it("goes with the page where another build stands there, and is the next page's to begin", async () => {
    const p = page();
    p.site.now = B;
    p.newest.begin(HARD, p.here);
    await pass();
    expect(p.did.reload).toHaveBeenCalledTimes(1);
    expect(p.here).not.toHaveBeenCalled();
    expect(p.left()).toEqual(HARD);
    await pass(NEXT_MS + 1);
    expect(p.left()).toBeNull();
  });

  it("begins here where the page is the newest, no file answers, or none answers in time", async () => {
    for (const now of [A, null]) {
      const p = page();
      p.site.now = now;
      p.newest.begin(HARD, p.here);
      await pass();
      expect(p.here).toHaveBeenCalledTimes(1);
    }
    const p = page();
    p.site.now = undefined;
    p.newest.begin(HARD, p.here);
    await pass(WAIT_MS - 1);
    expect(p.here).not.toHaveBeenCalled();
    await pass(1);
    expect(p.here).toHaveBeenCalledTimes(1);
    expect(p.did.reload).not.toHaveBeenCalled();
  });

  it("is not kept waiting where the page asked ahead", async () => {
    const p = page();
    p.at.idle = false;
    void p.newest.look();
    await pass(HOLDS_MS - 1);
    p.newest.begin(HARD, p.here);
    expect(p.here).toHaveBeenCalledTimes(1);
    expect(p.site.asked).toBe(1);
    // An answer of a while ago does not say what stands there now.
    p.site.now = B;
    await pass(1);
    p.newest.begin(HARD, p.here);
    await pass();
    expect(p.did.reload).toHaveBeenCalledTimes(1);
  });

  // Regression (Harrow's page proved with two real builds, 2026-12-23): on a line that took 0.6 s to answer, the run began
  // on the old build though the page had known of the newer one since the last run's end.
  it("waits for a slow line where a newer build is known of, and begins here only where none answers at all", async () => {
    const p = page();
    p.at.idle = false;
    p.site.now = B;
    void p.newest.look();
    await pass(HOLDS_MS);
    let answer = (_: BuildFile | null): void => {};
    p.site.now = new Promise<BuildFile | null>((on) => (answer = on)) as never;
    p.newest.begin(HARD, p.here);
    await pass(WAIT_MS + 200);
    expect(p.here).not.toHaveBeenCalled();
    answer(B);
    await pass();
    expect(p.did.reload).toHaveBeenCalledTimes(1);
    expect(p.left()).toEqual(HARD);
    const gone = page();
    gone.at.idle = false;
    gone.site.now = B;
    void gone.newest.look();
    await pass(HOLDS_MS);
    gone.site.now = undefined;
    gone.newest.begin(HARD, gone.here);
    await pass(GOES_MS);
    expect(gone.here).toHaveBeenCalledTimes(1);
    expect(gone.did.reload).not.toHaveBeenCalled();
  });

  it("is taken back by what he presses next, whether the page still asks or has begun to go", async () => {
    const p = page();
    p.site.now = B;
    p.newest.begin(HARD, p.here)();
    await pass(WAIT_MS);
    expect(p.did.reload).not.toHaveBeenCalled();
    const back = p.newest.begin(HARD, p.here);
    await pass();
    back();
    expect(p.left()).toBeNull();
    await pass(GOES_MS);
    expect(p.here).not.toHaveBeenCalled();
  });

  it("begins here after all where the newer page does not answer, and the next one asks for it again", async () => {
    const p = page();
    p.site.now = B;
    p.newest.begin(HARD, p.here);
    await pass(GOES_MS);
    expect(p.did.stay).toHaveBeenCalledTimes(1);
    expect(p.here).toHaveBeenCalledTimes(1);
    expect(p.left()).toBeNull();
    p.newest.begin(HARD, p.here);
    await pass();
    expect(p.did.reload).toHaveBeenCalledTimes(2);
  });

  it("begins here on a page loaded anew for that build in vain, and in a browser that keeps nothing", async () => {
    const tab = memoryStore();
    const first = page(tab);
    first.site.now = B;
    first.newest.begin(HARD, first.here);
    await pass();
    // The same page came again, from a copy on the way.
    const again = page(tab);
    again.site.now = B;
    again.newest.begin(HARD, again.here);
    await pass();
    expect(again.here).toHaveBeenCalledTimes(1);
    void again.newest.look();
    await pass(LINGERS_MS);
    expect(again.did.reload).not.toHaveBeenCalled();
    const blocked = page({ ...memoryStore(), setItem: () => { throw new Error("full"); } });
    blocked.site.now = B;
    blocked.newest.begin(HARD, blocked.here);
    await pass();
    expect(blocked.here).toHaveBeenCalledTimes(1);
    expect(blocked.did.reload).not.toHaveBeenCalled();
  });
});

describe("the title left open", () => {
  it("loads itself anew once the browser has the newer build", async () => {
    const p = page();
    p.site.now = B;
    let has = (): void => {};
    p.did.bring.mockImplementation(() => new Promise((on) => (has = on)));
    void p.newest.look();
    await pass(LINGERS_MS);
    expect(p.did.reload).not.toHaveBeenCalled();
    has();
    await pass(LINGERS_MS);
    expect(p.did.reload).toHaveBeenCalledTimes(1);
    expect(p.left()).toBeNull();
  });

  it("stays with a run to go on with, or once he has gone on, and the run he begins there goes with the page", async () => {
    const p = page();
    p.site.now = B;
    void p.newest.look();
    await pass(LINGERS_MS - 1);
    p.at.idle = false;
    await pass(1);
    expect(p.did.reload).not.toHaveBeenCalled();
    p.newest.begin(HARD, p.here);
    expect(p.did.reload).toHaveBeenCalledTimes(1);
    expect(p.did.bring).toHaveBeenCalledTimes(1);
  });

  it("goes on as it is where he presses NEW RUN as it goes, and START goes with the page", async () => {
    const p = page();
    p.site.now = B;
    void p.newest.look();
    await pass(LINGERS_MS);
    expect(p.did.reload).toHaveBeenCalledTimes(1);
    p.at.idle = false;
    void p.newest.look();
    expect(p.did.stay).toHaveBeenCalledTimes(1);
    await pass();
    p.newest.begin(HARD, p.here);
    expect(p.did.reload).toHaveBeenCalledTimes(2);
    expect(p.left()).toEqual(HARD);
  });
});

describe("the run on the page that comes", () => {
  it("is the one he asked for, and its record begins with the newer build's commit", async () => {
    const storage = memoryStore();
    const p = page();
    p.site.now = B;
    const open = (commit: string, newest?: typeof p.newest) =>
      new Store({
        game: tiny,
        clock: new ManualClock(),
        storage,
        strict: true,
        randomSeed: () => 1,
        replayer: fakeReplayer,
        runlog: new RunLogBox({ ns: tiny.ns, storage, url: null, transport: null, commit, now: () => Date.now(), randomId: () => "1", enabled: true }),
        ...(newest === undefined ? {} : { newest: newest.begin }),
      });
    const old = open("aaaaaaaa", p.newest);
    old.send({ kind: "newRun", difficulty: "hard", variant: null });
    // The title again while the page asks: no run.
    old.send({ kind: "title" });
    await pass(WAIT_MS);
    expect(p.did.reload).not.toHaveBeenCalled();
    expect(old.getSnapshot().shell.screen).toBe("title");
    old.send({ kind: "newRun", difficulty: "hard", variant: null });
    await pass();
    expect(p.did.reload).toHaveBeenCalledTimes(1);
    expect(old.getSnapshot().shell.screen).toBe("title");
    const run = p.left()!;
    const come = open("bbbbbbbb");
    come.newRun(run.difficulty, { variant: run.variant, intro: !run.again });
    const { rec } = JSON.parse(storage.getItem(storageKey(tiny.ns, KEY.save))!) as { rec: { lines: readonly unknown[] } };
    expect(rec.lines[0]).toMatchObject({ build: { commit: "bbbbbbbb" }, setup: { difficulty: "hard" } });
  });
});

describe("another build", () => {
  const mine = { base: "https://a.example/play/game/", script: "https://a.example/play/game/assets/index-aaaaaaaa.js", commit: "aaaaaaaa" };
  it("is one whose first script is another, whatever commit made it", () => {
    expect(isOther(B, mine)).toBe(true);
    expect(isOther(A, mine)).toBe(false);
    expect(isOther({ ...A, commit: "cccccccc" }, mine)).toBe(false);
    // The browser brought the tab back as it had it, and the file is the newer build's.
    expect(isOther(B, { ...mine, commit: null })).toBe(true);
  });
  it("is the same one where its files come from a second place, named by the file or by the page's own script", () => {
    const from = (at: string, b: BuildFile) => ({ ...b, page: at + b.page });
    const there = "https://files.example/", mineThere = { ...mine, script: `${there}${A.page}` };
    for (const m of [mine, mineThere]) for (const f of [A, from(there, A)]) expect(isOther(f, m)).toBe(false);
    for (const m of [mine, mineThere]) for (const f of [B, from(there, B)]) expect(isOther(f, m)).toBe(true);
  });
  it("is told by its commit where an earlier build, live again, wrote the file", () => {
    expect(isOther({ commit: "99999999", page: null }, mine)).toBe(true);
    expect(isOther({ commit: "aaaaaaaa", page: null }, mine)).toBe(false);
    expect(isOther({ commit: "99999999", page: null }, { ...mine, commit: null })).toBe(false);
    expect(isOther({ commit: null, page: null }, mine)).toBe(false);
  });
});
