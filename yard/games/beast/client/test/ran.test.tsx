// The Beast's runs as the browser remembers them (ran.tsx; the shell's session/past.ts; the owner, 2026-12-22: "I want to
// try streaking on these runs."): what beat him on a lost run's pages, what the run did to his wins in a row, and the
// line and the marks by New Run on the cover.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Committed, Envelope, GameShape, Size } from "../../../../packages/shell/src/game.ts";
import { ENVELOPE_VERSION, KEY, storageKey } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { Past } from "../../../../packages/shell/src/session/past.ts";
import { NO_PAST, withRun } from "../../../../packages/shell/src/session/past.ts";
import { memoryStore, writePast } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { DARE } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { givesUpQuestion } from "../../../../packages/shell/src/app/starts.ts";
import { LOST_DARE, goesOn, runSaid } from "../ran.tsx";
import type { BeastState, Shape } from "../shape.tsx";
import { WON_WORDS, endingPagesOf } from "../views.tsx";
import { script } from "./scripted.ts";

const DESK: Size = { w: 1440, h: 900 };
const PHONE: Size = { w: 750, h: 340 };
const LOW: Size = { w: 712, h: 300 };

const past = (runs: string): Past => [...runs].reduce((p, x) => withRun(p, { won: x === "W", difficulty: "hard", at: null, where: null, by: null }).past, NO_PAST);

/** A page over a browser that holds `kept` and, where given, a save. */
function page(kept: Past, save: Envelope<Shape> | null = null) {
  const storage = memoryStore();
  writePast(storage, client.ns, kept);
  if (save !== null) storage.setItem(storageKey(client.ns, KEY.save), JSON.stringify(save));
  const clock = new ManualClock();
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  return { store, clock };
}

function draw(store: Store<Shape>, size: Size): string {
  const b = boxFor(size, size.h < 500 ? "phone" : "desk");
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
}

/** The markup from one mark on, up to another. */
const between = (m: string, from: string, to: string): string => m.slice(m.indexOf(from), m.indexOf(to, m.indexOf(from)));
const next = (store: Store<Shape>) => store.send({ kind: "local", msg: { t: "scene" } });

/** A run on Hard with nothing played, every turn ended, until it is lost. */
function lost(kept: Past) {
  const { store, clock } = page(kept);
  store.newRun("hard", { seed: 1, intro: false });
  for (let i = 0; i < 80 && store.getSnapshot().legal.length > 0; i++) {
    const s = store.getSnapshot();
    store.press((s.legal.find((l) => (l.key as string) === "endTurn:press") ?? s.legal[0]!).key);
    clock.advance(1_000);
  }
  expect(store.ended()?.won).toBe(false);
  return store;
}

describe("a lost run", () => {
  it("shows what beat him, by its picture and its name, and what it did to his wins in a row, over the picture of its first page", () => {
    const store = lost(past("WWWWWLWWW"));
    const by = store.ended()!.by!;
    expect(game.content.enemies[by.foe as never]).toBeDefined();
    for (const size of [DESK, PHONE]) {
      const pinned = between(draw(store, size), 'data-region="scene-picture"', "data-scene-lines=");
      expect(pinned).toContain('data-region="beat-by"');
      expect(pinned).toContain(`data-foe-picture="${by.foe}"`);
      expect(pinned).toContain(by.name);
      expect(pinned).toContain("Your 3 in a row ends here. Best 5.");
    }
  });

  it("calls a lost dare what beat him where its forfeit took the last of his health", () => {
    const o = engine.observe(engine.newRun({ seed: 1, difficulty: "regular", variant: null }, engine.profiles.fresh));
    const hurt = { e: "hp", unit: { unit: "player" }, delta: -4, after: 0, cause: "hit" };
    const end = (shown: unknown[]) => ({ before: o, after: o, shown }) as unknown as Committed<Shape>;
    expect(runSaid(o, end([{ block: "turnStart", label: "Turn 3", children: [{ e: "mech", by: DARE, ev: "forfeit", n: 4 }, hurt] }])).by).toEqual({ name: LOST_DARE, foe: null });
    const foe = o.screen.view === "encounter" ? o.screen.enemies[0]! : null;
    expect(runSaid(o, end([{ e: "mech", by: DARE, ev: "forfeit", n: 4 }, { block: "enemyAct", label: foe!.name, children: [hurt] }])).by).toEqual({ name: foe!.name, foe: foe!.enemy });
  });
});

// As asked, 2026-12-24, in these words.
it("says under CONTINUE at which stop of how many he stands, and his health of how much, and says that place so before it gives the run up", () => {
  const o = engine.observe(engine.newRun({ seed: 1, difficulty: "regular", variant: null }, engine.profiles.fresh)), map = o.run.map!;
  const rows = Math.max(...map.stops.map((s) => s.row)) + 1;
  const at = (row: number | null) => ({ ...o, run: { ...o.run, act: 1, hp: 58, maxHp: 70, map: { ...map, at: row === null ? null : map.stops.find((s) => s.row === row)!.id } } }) as typeof o;
  expect([goesOn(at(3)), goesOn(at(null))]).toEqual([`Act 1, stop 4 of ${rows}. 58 of 70 health.`, "Act 1. 58 of 70 health."]);
  expect(givesUpQuestion({ where: runSaid(at(3), null).where, difficulty: "regular", ends: 0 })).toBe(`You have a run in act 1, stop 4 of ${rows} on Regular. Press again to give it up`);
});

describe("the ending's last page", () => {
  const frames = script(null).frames;
  const state = (id: string) => frames.find((f) => f.id === id)!.save as BeastState;
  const last = (s: BeastState, end: { readonly won: boolean }) => {
    const env: Envelope<Shape> = { v: ENVELOPE_VERSION, game: client.ns, schema: engine.schema, contentHash: engine.contentHash(null)!, variant: null, state: s, profile: engine.profiles.fresh, kept: null, rec: null, undo: null, ...(end.won ? { won: true } : {}), run: { difficulty: "hard", fought: true, end: { won: end.won, difficulty: "hard", row: 4, best: 4, wins: 9, record: end.won } } };
    const { store } = page(past("WWWW"), end.won ? env : null);
    if (end.won) store.continueRun();
    else store.loadFixture(s);
    for (let i = 1; i < endingPagesOf(engine.observe(s)).length; i++) next(store);
    return store;
  };

  it("says under a won run what it made of his wins in a row", () => {
    const store = last(state("ending-won"), { won: true });
    for (const size of [DESK, PHONE]) {
      const lines = draw(store, size).split("data-scene-lines=")[1]!;
      expect(lines.indexOf(WON_WORDS)).toBeGreaterThan(-1);
      expect(lines.indexOf("4 in a row on Hard. Your best yet.")).toBeGreaterThan(lines.indexOf(WON_WORDS));
    }
  });

  // Regression (webkit, 712 by 300, 2026-12-22): the ways on stood in two rows, and a deal lay over TITLE SCREEN.
  it("stands every way on under the deals he holds out on a phone, clear of them, with what the win did beside them", () => {
    const s = state("ending-won");
    const store = last({ ...s, run: { ...s.run, difficulty: "hard" } }, { won: true });
    store.openDeals(true);
    for (const size of [PHONE, LOW]) {
      const m = draw(store, size);
      const px = (region: string, side: string): number => Number(new RegExp(`data-region="${region}"[^>]*style="[^"]*[;"]?${side}:(\\d+)px`).exec(m)![1]);
      expect(px("deals", "bottom")).toBeGreaterThan(px("ending-ways", "bottom") + px("ending-ways", "height"));
      // Regression (2026-12-23): nothing on that page said the run was won. It stands over them, clear of them.
      const won = new RegExp(`data-ending="won"[^>]*?top:(\\d+)px[^>]*><span[^>]*?font-size:(\\d+)px[^>]*?padding:(\\d+)px[^>]*>${WON_WORDS}<`).exec(m);
      expect(won).not.toBeNull();
      expect(Number(won![1]) + Number(won![2]) + 2 * Number(won![3])).toBeLessThanOrEqual(px("deals", "top"));
      const ways = between(m, 'data-region="ending-ways"', 'data-region="deals"');
      for (const at of ["to-title", "new-regular", "again"]) {
        expect(ways, at).toContain(`data-control="${at}"`);
        expect(m.split(`data-control="${at}"`).length - 1, at).toBe(1);
      }
      expect(ways).toContain("4 in a row on Hard. Your best yet.");
    }
  });

  // Regression (webkit, 712 by 300, 2026-12-22): the picture steps down to a narrower share of the window on a phone where
  // a page's lines need the room, and his block was placed by the widest, so it stood over TITLE SCREEN.
  it("pins his block on the picture itself, whatever share of the window the picture takes", () => {
    const store = last(state("ending-lost-caged"), { won: false });
    for (const size of [DESK, PHONE]) expect(between(draw(store, size), 'data-region="scene-picture"', "data-scene-lines=")).toContain('data-region="ending-block"');
  });
});

describe("the cover", () => {
  it("says his wins in a row and marks his last runs by his ways to begin, and nothing to a browser that never finished one", () => {
    for (const size of [DESK, PHONE]) {
      const m = draw(page(past("WWWWWLWWW")).store, size);
      expect(m).toContain("3 in a row on Hard. Best 5.");
      expect(m.split('data-past-run="').length - 1).toBe(size === PHONE ? 4 : 9);
      expect(draw(page(NO_PAST).store, size)).not.toContain('data-region="past"');
    }
  });
});
