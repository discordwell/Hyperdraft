// A new run is begun on the build that is live, in this client's own pages (src/shared/app/newest.ts; the shell's own way
// is packages/shell/test/newest.test.ts). Regression (the owner's evening, 2026-12-23): a tab that stayed open began every
// run on the build it was opened with, so a rule he had asked for, and that was on the site thirty-five minutes later, was
// not in the run he then began.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { noir } from "@yard/content-noir";
import { parseSpendPayload } from "@yard/core";
import type { BuildFile } from "../../../shell/src/app/build.ts";
import { GOES_MS, HOLDS_MS, LINGERS_MS, WAIT_MS, newestBuild } from "../../../shell/src/app/newest.ts";
import { namespaceOf } from "../../../shell/src/game.ts";
import { legalOf } from "../../src/shared/app/legal.ts";
import { beginLeft, idle, looksAhead } from "../../src/shared/app/newest.ts";
import { Store } from "../../src/shared/app/store.ts";
import { storedPast } from "../../src/shared/session/past.ts";
import { memoryStore } from "../../src/shared/session/save.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";

const A: BuildFile = { commit: "aaaaaaaa", page: "assets/index-aaaaaaaa.js" };
const B: BuildFile = { commit: "bbbbbbbb", page: "assets/index-bbbbbbbb.js" };

/** A browser and one tab in it: what they keep is there after a reload, and `site.live` is what the address answers (null: no answer; undefined: none in time). */
function browser() {
  const storage = memoryStore();
  const tab = memoryStore();
  const site: { live: BuildFile | null | undefined; asked: number } = { live: A, asked: 0 };
  /** The page as the tab has it on `build`. */
  const open = (build: BuildFile) => {
    const clock = new ManualClock();
    const reload = vi.fn<() => void>();
    const newest = newestBuild({
      ns: namespaceOf("noir"),
      tab,
      there: () => (site.asked++, site.live === undefined ? new Promise<never>(() => {}) : Promise.resolve(site.live)),
      isOther: (there) => there.page !== build.page,
      bring: async () => {},
      reload,
      stay: () => {},
      idle: () => idle(store.getSnapshot(), false),
      now: () => Date.now(),
      after: (ms, then) => {
        const at = setTimeout(then, ms);
        return () => clearTimeout(at);
      },
    });
    const store: Store = new Store({ game: noir, clock, storage, strict: true, randomSeed: () => 1, newest: newest.begin });
    store.setSettings({ speed: "instant" });
    const win = new EventTarget();
    const doc = Object.assign(new EventTarget(), { visibilityState: "visible" });
    const begun = beginLeft(store, tab);
    looksAhead(store, newest, win, doc);
    /** He comes back to the tab. */
    const back = () => {
      doc.dispatchEvent(new Event("visibilitychange"));
      win.dispatchEvent(new Event("focus"));
    };
    return { store, clock, reload, back, begun };
  };
  return { storage, site, open };
}
type Page = ReturnType<ReturnType<typeof browser>["open"]>;

/** Loses the run on the page: every turn ends with nothing spent. */
function lose({ store, clock }: Page): void {
  for (let i = 0; i < 5; i++) store.advancePrologue(true);
  for (let i = 0; i < 3000 && store.getSnapshot().screen !== "room9"; i++) {
    clock.advance(400);
    const o = store.getSnapshot().obs!;
    const key = legalOf(o, "endTurn").find((l) => parseSpendPayload(l.action.payload)!.spend.length === 0)?.key ?? legalOf(o, "follow")[0]?.key ?? legalOf(o, "takeCard")[0]?.key ?? o.legal[0]!.key;
    expect(store.press(key)).toBeNull();
  }
  expect(store.getSnapshot().screen).toBe("room9");
}

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());
const pass = (ms = 0) => vi.advanceTimersByTimeAsync(ms);

/** A tab on build A, in Room 9 after a run on Hard as Dot tells it. */
async function lostOnA() {
  const b = browser();
  const page = b.open(A);
  page.store.callWitness("deal-dot");
  await pass();
  lose(page);
  await pass(HOLDS_MS);
  return { ...b, page };
}

describe("AGAIN in a tab left open", () => {
  it("begins the run on the build that is live now, as he asked for it, at one press and once", async () => {
    const { storage, site, open, page } = await lostOnA();
    site.live = B;
    page.store.again();
    await pass();
    expect(page.reload).toHaveBeenCalledTimes(1);
    expect(page.store.getSnapshot().screen).toBe("room9");

    const come = open(B);
    expect(come.begun).toBe(true);
    const { obs, prologue, mode } = come.store.getSnapshot();
    expect(obs!.run).toMatchObject({ difficulty: "hard", act: 1, day: 1, tuning: { name: "deal-dot" } });
    // Straight in on the black, as from Room 9 on one build.
    expect({ mode, prologue }).toEqual({ mode: "run", prologue: { phase: "black", straight: true } });
    // The lost run is counted, and the one that has just begun is no second one.
    expect(storedPast(storage)!.streaks.hard.runs).toBe(1);
    await pass(GOES_MS);
    expect(come.reload).not.toHaveBeenCalled();
    // The page loaded once more is the title, with the run to go on with.
    const later = open(B);
    expect(later.begun).toBe(false);
    expect(later.store.getSnapshot()).toMatchObject({ screen: "title", save: { kind: "ok" } });
  });

  it("begins it here where the page is the newest, no file answers, or none answers in time", async () => {
    for (const live of [A, null, undefined]) {
      const { site, page } = await lostOnA();
      site.live = live;
      page.store.again();
      await pass(WAIT_MS);
      expect(page.reload).not.toHaveBeenCalled();
      expect(page.store.getSnapshot()).toMatchObject({ screen: "encounter", prologue: { phase: "black", straight: true } });
      expect(page.store.getSnapshot().obs!.run).toMatchObject({ difficulty: "hard", tuning: { name: "deal-dot" } });
    }
  });

  it("is taken back by THE STATEMENT and by TITLE, while the page still asks", async () => {
    for (const leave of [(s: Store) => s.dismissRoom9(), (s: Store) => s.toTitle()]) {
      const { site, page } = await lostOnA();
      site.live = undefined;
      page.store.again();
      leave(page.store);
      const { screen } = page.store.getSnapshot();
      await pass(WAIT_MS);
      expect(page.store.getSnapshot().screen).toBe(screen);
    }
  });
});

describe("REGULAR and HARD on the new-run page", () => {
  it("go with the page, and the run opens there as a new one does", async () => {
    for (const difficulty of ["regular", "hard"] as const) {
      const { site, open } = browser();
      const page = open(A);
      page.store.openNewRun();
      await pass(HOLDS_MS);
      site.live = B;
      page.store.startRun(difficulty);
      await pass();
      expect(page.reload).toHaveBeenCalledTimes(1);
      const { obs, prologue } = open(B).store.getSnapshot();
      expect(obs!.run).toMatchObject({ difficulty, tuning: { name: "as-told" } });
      expect(prologue).toEqual({ phase: "freeze" });
    }
  });
});

describe("a tab he comes back to", () => {
  it("stays as it is in a run, and asks nothing", async () => {
    const { site, open } = browser();
    const page = open(A);
    page.store.openNewRun();
    page.store.startRun("hard");
    await pass(HOLDS_MS);
    const { asked } = site;
    const { session, revision } = page.store.getSnapshot();
    site.live = B;
    page.back();
    await pass(LINGERS_MS);
    expect(site.asked).toBe(asked);
    expect(page.reload).not.toHaveBeenCalled();
    expect(page.store.getSnapshot()).toMatchObject({ mode: "run", session, revision });
  });

  it("is the newer build's by itself on the title, but not with a run to go on with nor with a page over it", async () => {
    const { site, open } = browser();
    const page = open(A);
    await pass(LINGERS_MS);
    site.live = B;
    page.store.openDrawer("settings");
    page.back();
    await pass(LINGERS_MS);
    expect(page.reload).not.toHaveBeenCalled();
    page.store.openDrawer(null);
    page.back();
    await pass(LINGERS_MS);
    expect(page.reload).toHaveBeenCalledTimes(1);

    const other = browser();
    other.open(A).store.newRun("regular");
    const title = other.open(A);
    other.site.live = B;
    title.back();
    await pass(LINGERS_MS);
    expect(title.store.getSnapshot().save.kind).toBe("ok");
    expect(title.reload).not.toHaveBeenCalled();
  });

  it("is the newer build's on a title that holds only a finished run", async () => {
    const { site, page } = await lostOnA();
    page.store.toTitle();
    await pass(LINGERS_MS);
    expect(page.store.getSnapshot().save.kind).toBe("ok");
    site.live = B;
    page.back();
    await pass(LINGERS_MS);
    expect(page.reload).toHaveBeenCalledTimes(1);
  });
});
