// The page he is on stays until what he sees first of the next one is here (src/shared/app/hold.ts).
import { describe, expect, it } from "vitest";
import type { HoldWorld, Needs } from "../../src/shared/app/hold.ts";
import { holdPages } from "../../src/shared/app/hold.ts";
import type { Snapshot } from "../../src/shared/app/store.ts";

const settle = () => new Promise((r) => setTimeout(r, 0));

/** A page that is a word, and the files each needs. */
function stage(needs: Record<string, readonly string[]>, script: { readonly got: () => unknown; readonly load: () => Promise<unknown> } | null = null) {
  let at = { screen: "office" } as unknown as Snapshot, back = false;
  const ears = new Set<() => void>(), here = new Set<string>(), come = new Map<string, () => void>(), log: string[] = [];
  let late = () => {};
  const world: HoldWorld = {
    now: () => 0,
    has: (url) => here.has(url),
    get: (url) => new Promise((r) => void come.set(url, () => { here.add(url); r(); })),
    after: () => new Promise((r) => void (late = r)),
    back: () => back,
    stand: () => (log.push("stands"), () => void log.push("goes")),
    marks: () => (log.push("fills"), () => void log.push("bright")),
    onTitle: () => ({ lacks: (n) => void log.push(`lacks ${n}`), ends: () => void log.push("bright") }),
  };
  const of = (s: Snapshot): Needs => ({ parts: script === null ? [] : [script as Needs["parts"][number]], files: () => needs[s.screen] ?? [] });
  const view = holdPages({ subscribe: (fn) => (ears.add(fn), () => ears.delete(fn)), getSnapshot: () => at }, (s) => s.screen, of, world);
  const goes = (screen: string, isBack = false) => { back = isBack; at = { screen, busy: false } as unknown as Snapshot; for (const fn of ears) fn(); };
  return { view, goes, log, lands: async (url: string) => { come.get(url)?.(); await settle(); }, late: async () => { late(); await settle(); }, asked: () => [...come.keys()], shown: () => view.getSnapshot().screen as string };
}

describe("a page he goes to", () => {
  // Regression (75 KB a second, 2026-12-24): the study came at once, its cards empty frames for nine seconds.
  it("comes whole: the one before it stays, time standing and what he pressed filling, until all of it is here", async () => {
    const p = stage({ study: ["room", "card"] });
    p.goes("study");
    expect([p.shown(), p.view.blocks(), p.view.atWork(), p.asked()]).toEqual(["office", true, true, ["room", "card"]]);
    await p.lands("room");
    expect(p.shown()).toBe("office");
    await p.lands("card");
    expect([p.shown(), p.view.blocks()]).toEqual(["study", false]);
    expect(p.log).toEqual(["stands", "fills", "bright", "goes"]);
    p.goes("office");
    p.goes("study");
    expect(p.shown()).toBe("study");
  });

  it("comes after five seconds with what there is", async () => {
    const p = stage({ map: ["wall"] });
    p.goes("map");
    await p.late();
    expect(p.shown()).toBe("map");
  });

  it("is not waited for where he goes back, and a press of UNDO ends the wait", async () => {
    const p = stage({ map: ["wall"], study: ["room"] });
    p.goes("map");
    p.goes("office", true);
    expect([p.shown(), p.view.blocks()]).toEqual(["office", false]);
    await p.lands("wall");
    expect(p.shown()).toBe("office");
    p.goes("study", true);
    expect(p.shown()).toBe("study");
  });

  it("waits for its part of the script however long that takes, and knows its pictures by it", async () => {
    let got: unknown = null, come = (): void => {};
    const p = stage({ map: ["wall"] }, { got: () => got, load: () => new Promise((r) => void (come = () => { got = {}; r(got); })) });
    p.goes("map");
    await p.late();
    expect([p.shown(), p.asked()]).toEqual(["office", []]);
    come();
    await settle();
    expect(p.asked()).toEqual(["wall"]);
    await p.lands("wall");
    expect(p.shown()).toBe("map");
  });

  it("is waited for before the press is made where his way there begins with it, and the page he is on goes on meanwhile", async () => {
    const p = stage({ office: [] });
    let followed = 0;
    p.view.first({ parts: [], files: () => ["place"] }, () => void followed++);
    p.goes("office");
    expect([followed, p.view.blocks(), p.log]).toEqual([0, true, ["fills"]]);
    await p.lands("place");
    expect([followed, p.view.blocks()]).toEqual([1, false]);
    p.view.first({ parts: [], files: () => ["place"] }, () => void followed++);
    expect(followed).toBe(2);
    p.view.first({ parts: [], files: () => ["other"] }, () => void followed++);
    p.goes("map");
    await p.lands("other");
    expect(followed).toBe(2);
  });

  it("leaves the title's other choices to him: the last he pressed is what comes", async () => {
    const p = stage({ title: [], encounter: ["place"], board: ["wall"] });
    p.goes("title");
    p.goes("encounter");
    expect([p.shown(), p.view.waits(), p.view.blocks()]).toEqual(["title", true, false]);
    p.goes("board");
    await p.lands("place");
    expect(p.shown()).toBe("title");
    await p.lands("wall");
    expect([p.shown(), p.view.waits()]).toEqual(["board", false]);
  });
});
