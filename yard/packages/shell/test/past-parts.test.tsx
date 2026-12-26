// The runs a browser remembers, as the store counts them (app/store.ts) and the shell's own pages show them (ui/Past.tsx):
// the title, the new-run page and the ending (the owner, 2026-12-22: "I want to try streaking on these runs.").

import { describe, expect, it } from "vitest";
import type { Difficulty } from "../src/game.ts";
import type { Store } from "../src/app/store.ts";
import type { Past } from "../src/session/past.ts";
import { NO_PAST, withRun } from "../src/session/past.ts";
import { memoryStore, writePast } from "../src/session/save.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { newRun } from "./fixture/engine.ts";
import { driveTo, tiny } from "./fixture/game.tsx";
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
});

describe("the title", () => {
  it("says his wins in a row and marks his last runs, the newest at the right, each with a tooltip", () => {
    const { store } = page(holding(past("WWLWWW")));
    const markup = render(store);
    expect(said(markup, "streak")).toBe("3 in a row on Hard. Your best.");
    expect(marks(markup)).toEqual(["won", "won", "lost", "won", "won", "won"]);
    expect(tagsWith(markup, { "data-past-run": "lost", "data-tip": "Lost on Hard" })[0]).toContain("The foe beat you.");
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
});
