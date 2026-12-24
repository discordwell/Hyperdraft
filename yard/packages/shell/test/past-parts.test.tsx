// The runs a browser remembers, as the store counts them (app/store.ts) and the shell's own pages show them (ui/Past.tsx):
// the title, the new-run page and the ending (the owner, 2026-12-22: "I want to try streaking on these runs.").

import { describe, expect, it } from "vitest";
import type { Difficulty } from "../src/game.ts";
import { KEY, storageKey } from "../src/game.ts";
import type { Store } from "../src/app/store.ts";
import type { Past } from "../src/session/past.ts";
import { NO_PAST, withRun } from "../src/session/past.ts";
import { memoryStore, storedPast, writePast } from "../src/session/save.ts";
import type { TinyShape, TinyState } from "./fixture/engine.ts";
import { newRun } from "./fixture/engine.ts";
import { driveTo, stepped, tiny } from "./fixture/game.tsx";
import { foeFrame } from "../src/ui/Foe.tsx";
import { paged, render, tagsWith, testStore } from "./helpers.ts";

type Opts = NonNullable<Parameters<typeof testStore>[0]>;

/** A page over `storage`, and what a player does on it. */
function page(storage: ReturnType<typeof memoryStore> | null, opts: Opts = {}) {
  const { store, clock } = testStore({ storage, ...opts });
  const press = (key: string) => {
    expect(store.press(key)).toBeNull();
    // Past the moment after a replay the player did not start, when presses are not taken.
    clock.advance(1_000);
  };
  const o = () => store.getSnapshot().obs!;
  const start = (difficulty: Difficulty = "hard", variant: string | null = null) => store.send({ kind: "newRun", difficulty, variant });
  const lose = () => {
    while (o().page !== "over") press(o().page === "reward" ? "skip" : "end");
    expect(o().result).toBe("lost");
  };
  /** Wins the run on the page: a hit while there is one, a guard before the foe's blow, a card when both are out. */
  const win = () => {
    for (let i = 0; i < 400 && o().page !== "over"; i++) {
      if (o().page === "reward") press("take:hit");
      else {
        const card = o().hand.find((h) => h.card === "hit") ?? o().hand[0];
        press(card !== undefined ? `play:${card.uid}` : o().pile > 0 && o().hand.length === 0 ? "draw" : "end");
      }
    }
    expect(o().result).toBe("won");
  };
  const title = () => store.send({ kind: "title" });
  return { store, clock, press, start, lose, win, title, o };
}

/** What a browser holds after runs on Hard, W won and L lost, oldest first. */
const past = (runs: string, difficulty: Difficulty = "hard", from: Past = NO_PAST): Past => [...runs].reduce((p, x) => withRun(p, { won: x === "W", difficulty, at: null, where: "in fight 1", by: x === "W" ? null : "The foe" }).past, from);
const holding = (p: Past) => {
  const storage = memoryStore();
  writePast(storage, tiny.ns, p);
  return storage;
};
const row = (store: Store<TinyShape>, d: Difficulty = "hard") => store.past.streaks[d].now;
/** The words of a region, or null where it is not drawn. */
const said = (markup: string, region: string): string | null => new RegExp(`<([a-z]+)[^>]*data-region="${region}"[^>]*>(.*?)</\\1>`).exec(markup)?.[2]?.replace(/<[^>]*>/g, "") ?? null;
const marks = (markup: string) => [...markup.matchAll(/data-past-run="([a-z]+)"/g)].map((m) => m[1]);

describe("what the store counts", () => {
  it("adds a run won and ends the row at a run lost, on that run's difficulty alone, and keeps it for the next page", () => {
    const storage = memoryStore();
    const p = page(storage);
    p.start("regular");
    p.win();
    for (let i = 0; i < 2; i++) {
      p.start("hard");
      p.win();
    }
    expect([row(p.store, "regular"), row(p.store)]).toEqual([1, 2]);
    p.start("hard");
    p.lose();
    expect(p.store.past.streaks).toEqual({ regular: { now: 1, best: 1, wins: 1, runs: 1 }, hard: { now: 0, best: 2, wins: 2, runs: 3 } });
    expect(p.store.past.last[0]).toMatchObject({ won: false, difficulty: "hard", where: "in fight 1", by: "The foe" });
    expect(page(storage).store.past).toEqual(p.store.past);
  });

  it("counts a run once, though its ending is opened again", () => {
    const storage = memoryStore();
    const p = page(storage);
    p.start();
    p.win();
    const again = page(storage);
    expect(again.store.continueRun()).toBe(true);
    expect(again.store.ended()).toMatchObject({ won: true, end: { row: 1, record: true } });
    again.title();
    again.start();
    expect(row(again.store)).toBe(1);
    expect(again.store.past.last).toHaveLength(1);
  });

  it("counts a run given up for a new one as lost once its first fight has begun, from its page or from its save, and not one left before", () => {
    const storage = holding(past("WWW"));
    const p = page(storage);
    p.start();
    p.start();
    expect(row(p.store)).toBe(0);
    expect(p.store.past.last[0]).toMatchObject({ won: false, left: true, where: "in fight 1", by: null });

    const reloaded = page(holding(past("WWW")));
    reloaded.start();
    reloaded.title();
    expect(row(reloaded.store)).toBe(3);
    reloaded.start("regular");
    // The run given up was on Hard: that row ends, though the new run is on Regular.
    expect(reloaded.store.past.streaks.hard).toMatchObject({ now: 0, best: 3, runs: 4 });
    expect(reloaded.store.past.streaks.regular.runs).toBe(0);

    // A game whose run opens before its first fight: here, on its reward page.
    const before = driveTo(newRun({ seed: 1, difficulty: "hard", variant: null }), "reward");
    const opensLater = { ...tiny, engine: { ...tiny.engine, newRun: () => before } };
    const q = page(holding(past("WWW")), { game: opensLater });
    q.start();
    q.start();
    expect(row(q.store)).toBe(3);
    q.press("take:hit");
    q.start();
    expect(row(q.store)).toBe(0);
  });

  it("counts neither way a save a new build cannot open", () => {
    const storage = holding(past("WWW"));
    page(storage).start();
    const p = page(storage, { game: { ...tiny, engine: { ...tiny.engine, contentHash: () => "another build" } } });
    expect(p.store.getSnapshot().shell.save.kind).toBe("stale");
    expect(p.store.givesUp()).toBeNull();
    p.start();
    expect(p.store.past.streaks.hard).toMatchObject({ now: 3, runs: 3 });
  });

  it("counts neither way a run of a variant, a frame's, or one played under the hooks", () => {
    const lost = (make: () => ReturnType<typeof page>, open: (p: ReturnType<typeof page>) => void) => {
      const p = make();
      open(p);
      p.lose();
      return p.store.past;
    };
    const kept = past("WWW");
    expect(lost(() => page(holding(kept), { variant: "sharp" }), (p) => p.start())).toEqual(kept);
    expect(lost(() => page(holding(kept), { uncounted: true }), (p) => p.start())).toEqual(kept);
    expect(lost(() => page(holding(kept)), (p) => p.store.loadFixture(newRun({ seed: 1, difficulty: "hard", variant: null })))).toEqual(kept);
    expect(lost(() => page(holding(kept)), (p) => p.start()).streaks.hard.now).toBe(0);
  });

  it("plays on where the store throws or holds nonsense", () => {
    const broken = { getItem: () => { throw new Error("no"); }, setItem: () => { throw new Error("no"); }, removeItem: () => undefined };
    const p = page(broken as never);
    p.start();
    p.win();
    // It remembers for this page only.
    expect(row(p.store)).toBe(1);
    const storage = memoryStore();
    storage.setItem(storageKey(tiny.ns, KEY.past), '{"streaks":');
    const q = page(storage);
    expect(q.store.past).toEqual(NO_PAST);
    expect(render(q.store)).not.toContain('data-region="past"');
    q.start();
    q.lose();
    expect(storedPast(storage, tiny.ns)?.last).toHaveLength(1);
  });
});

describe("the title", () => {
  it("says his wins in a row and marks his last runs, the newest at the right, each with a tooltip", () => {
    const { store } = page(holding(past("WWLWWW")));
    const markup = render(store);
    expect(said(markup, "streak")).toBe("3 in a row on Hard. Your best.");
    expect(marks(markup)).toEqual(["won", "won", "lost", "won", "won", "won"]);
    expect(tagsWith(markup, { "data-past-run": "lost", "data-tip": "Lost on Hard" })[0]).toContain("The foe beat you.");
  });

  it("shows nothing of it to a browser that never finished a run", () => {
    const p = page(memoryStore());
    p.start();
    p.title();
    for (const region of ["past", "streak", "last-runs"]) expect(render(p.store)).not.toContain(`data-region="${region}"`);
  });

  it("speaks of the difficulty he started last, and of the other where that one has nothing to say", () => {
    const p = page(holding(past("WW", "hard", past("L", "regular"))));
    expect(said(render(p.store), "streak")).toBe("2 in a row on Hard. Your best.");
    const q = page(holding(past("WW", "hard", past("WWW", "regular"))));
    q.start("regular");
    q.title();
    expect(said(render(q.store), "streak")).toBe("3 in a row on Regular. Your best.");
  });
});

describe("the new-run page", () => {
  it("says before he presses what a new run gives up, and the row it ends", () => {
    const p = page(holding(past("WWW")), { game: paged() });
    p.start();
    p.title();
    p.store.send({ kind: "newRunPage" });
    expect(said(render(p.store), "replaces-save")).toBe("You have a run in fight 1. A new one gives it up, and ends your 3 in a row on Hard.");
    const q = page(memoryStore(), { game: paged() });
    q.start();
    q.title();
    q.store.send({ kind: "newRunPage" });
    expect(said(render(q.store), "replaces-save")).toBe("You have a run in fight 1. A new one gives it up.");
  });

  it("says nothing of a won run in the slot: nothing of it is given up", () => {
    const p = page(memoryStore(), { game: paged() });
    p.start();
    p.win();
    p.title();
    p.store.send({ kind: "newRunPage" });
    expect(render(p.store)).not.toContain('data-region="replaces-save"');
  });
});

describe("the foe that beat you", () => {
  // Regression (Last Train, 2026-12-22): a hound on a sheet three times as wide as high was 28 by 11 px beside its name.
  it("fills its picture's height or length with the painted part, wherever that stands on the sheet", () => {
    const hound = { w: 1900, h: 630, box: [0, 170, 1240, 624] } as const;
    const { w, h, img } = foeFrame(hound, 44);
    const k = (img.width as number) / hound.w;
    expect(Math.round(1240 * k)).toBe(w);
    expect(Math.abs(img.left as number)).toBeLessThan(1);
    expect(454 * k).toBeGreaterThan(h * 0.8);
    const man = { w: 600, h: 700, box: [100, 50, 400, 650] } as const;
    const f = foeFrame(man, 44);
    expect(f.w).toBe(44);
    expect((f.img.top as number) + (50 * 44) / 600).toBeCloseTo(0, 5);
    expect((f.img.left as number) + (250 * 44) / 600).toBeCloseTo(22, 5);
  });
});

describe("the ending", () => {
  const { ending: _, ...views } = tiny.views;
  const game = { ...tiny, views };

  it("is the shell's own where the game gives none: what the run did to his row, what beat him, and one main control for the next run on the difficulty just played", () => {
    const p = page(holding(past("WWWWWLWWW")), { game });
    p.start("hard");
    p.lose();
    const markup = render(p.store);
    expect(said(markup, "run-count")).toBe("Your 3 in a row ends here. Best 5.");
    expect(tagsWith(markup, { "data-region": "beat-by", "data-tip": "The foe" })).toHaveLength(1);
    expect(tagsWith(markup, { "data-control": "again" })).toHaveLength(1);
    const won = page(holding(past("WWW")), { game });
    won.start("hard");
    won.win();
    expect(said(render(won.store), "run-count")).toBe("4 in a row on Hard. Your best yet.");
    expect(render(won.store)).not.toContain('data-region="beat-by"');
  });

  it("draws a frame's ending without a count", () => {
    const p = page(holding(past("WWW")), { game });
    let s: TinyState = newRun({ seed: 1, difficulty: "hard", variant: null });
    while (s.page !== "over") s = stepped(s, s.page === "reward" ? "skip" : "end");
    p.store.loadFixture(s);
    const markup = render(p.store);
    expect(markup).toContain("The run is over.");
    expect(markup).not.toContain('data-region="run-count"');
  });
});
