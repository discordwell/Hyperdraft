// The first lesson (../lesson/waters.ts): every play of each water, by the game's own rules.
// From yard/: node_modules/.bin/vitest run --config games/mothlight/client/vitest.config.ts test/lesson.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { Step } from "../../../../packages/shell/src/lesson/lead.ts";
import { opens, played, told } from "../../../../packages/shell/src/lesson/lead.ts";
import { lessonLeft, playLesson } from "../../../../packages/shell/src/lesson/play.ts";
import { NO_PAST, withRun } from "../../../../packages/shell/src/session/past.ts";
import { memoryStore, writePast } from "../../../../packages/shell/src/session/save.ts";
import { writeGuide } from "../../../../packages/shell/src/wiki/Tutorial.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { Shape } from "../engine.tsx";
import { WICK_TUNING } from "../../mechanics/wick.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { isDue } from "../lesson/page.tsx";
import type { Water } from "../lesson/waters.ts";
import { lesson } from "../lesson/waters.ts";

/** Every way to play a water to its end, by the names of what is played, and how each ends. */
function ways(step: Step<Water>): Readonly<Record<string, boolean>> {
  const out: Record<string, boolean> = {};
  const go = (state: GameState, way: readonly string[]): void => {
    const obs = engine.observe(state), now = lesson.at(obs)!;
    if (played(step, now)) return void (out[way.join(", ")] = step.good(now, step.state));
    const open = engine.legal(obs).filter(({ key }) => { const order = lesson.order(key); return order !== null && opens(step, now, order); });
    // Nobody is left with nothing to press.
    expect(open.length).toBeGreaterThan(0);
    for (const { key, action } of open) {
      const r = engine.step(state, key as ActionKey);
      if (!r.ok) throw new Error(r.reason);
      go(r.state, [...way, action.t === "play" && obs.screen.view === "encounter" ? obs.screen.hand.find((c) => c.uid === action.card)!.name : "End turn"]);
    }
  };
  go(lesson.run(step.state), []);
  return out;
}
const words = (say: string): number => say.trim().split(/\s+/).length;

describe("the first lesson", () => {
  const steps = lesson.steps();

  it("is right one way in each water, and every other way comes to an end that is wrong", () => {
    expect(steps.map(ways)).toEqual([
      { "Afterglow, First Light": false, "First Light, Afterglow": true },
      {
        "End turn": false, "First Light, End turn": false, "Cocoon, End turn": false,
        "First Light, Cocoon, End turn": true, "Cocoon, First Light, End turn": true, "Cocoon, Cocoon, End turn": true,
        "First Light, Cocoon, Cocoon, End turn": false, "Cocoon, First Light, Cocoon, End turn": false, "Cocoon, Cocoon, First Light, End turn": false,
      },
      { "First Light": false, "Cocoon, First Light": true },
    ]);
  });

  it("shows the Flame of the second water on the card that hits: 2 more than it did", () => {
    let state = lesson.run(steps[1]!.state);
    const hits = (): string | undefined => { const { screen } = engine.observe(state); return screen.view === "encounter" ? screen.hand.map((c) => /Deal (\d+)/.exec(c.text)?.[1]).find((n) => n !== undefined) : undefined; };
    const before = Number(hits());
    for (const what of [/^play:/, /^play:/, /^endTurn:/]) { const r = engine.step(state, engine.legal(engine.observe(state)).find((l) => what.test(l.key))!.key); if (!r.ok) throw new Error(r.reason); state = r.state; }
    expect(Number(hits())).toBe(before + WICK_TUNING.spark);
  });

  it("says eight words at most, and after a wrong move something that helps", () => {
    for (const step of lesson.steps()) {
      const start = step.state, first = told(step, start).text;
      const wrong = told({ ...step, given: () => true, good: () => false }, start).text, then = told(step, start).text;
      const right = told({ ...step, given: () => true, good: () => true }, start).text;
      expect([first, wrong, right].map(words).filter((n) => n > 8)).toEqual([]);
      expect(wrong).not.toBe(first);
      expect(then).toBe(wrong);
    }
  });

  it("knows its own waters from a fight of the run, which it leaves alone", () => {
    const run = engine.newRun({ seed: 3, difficulty: "regular", variant: null }, engine.profiles.fresh);
    let state = run;
    for (let i = 0; i < 20 && state.screen.screen !== "encounter"; i++) {
      const r = engine.step(state, engine.legal(engine.observe(state))[0]!.key);
      if (r.ok) state = r.state;
    }
    expect(state.screen.screen).toBe("encounter");
    expect(lesson.at(engine.observe(state))).toBeNull();
    expect(steps.map((s) => lesson.at(engine.observe(lesson.run(s.state)))?.turn)).toEqual([1, 1, 1]);
  });
});

describe("the first lesson on the page", () => {
  const box = boxFor({ w: 1440, h: 900 }, "desk");
  if (!box.ok) throw new Error("no box");
  /** A run just begun, by whoever this device remembers. */
  const begun = (storage = memoryStore()) => {
    const clock = new ManualClock(), store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage, replayer: fakeReplayer }), any = store as unknown as Store<GameShape>;
    store.setSettings({ speed: "instant" });
    store.newRun("regular", { seed: 1, intro: false });
    const press = async (what: RegExp) => {
      store.press(store.getSnapshot().legal.find((l) => what.test(l.key))!.key);
      clock.advance(1_000);
      await Promise.resolve();
    };
    const draw = () => renderToStaticMarkup(createElement(StoreContext.Provider, { value: any }, createElement(BoxContext.Provider, { value: box.box }, createElement(Page, { box: box.box }))));
    return { store, any, press, draw };
  };

  it("comes to a first run before its lanterns, and to nobody who has played or met the guide", async () => {
    const first = begun();
    expect(isDue(first.any)).toBe(true);
    expect(first.draw()).not.toContain("Choose your lantern");
    await first.press(/^takeRelic:/);
    expect(isDue(first.any)).toBe(false);

    const played = memoryStore(), met = memoryStore();
    writePast(played, client.ns, withRun(NO_PAST, { won: false, difficulty: "regular", at: null, where: null, by: null }).past);
    writeGuide(met, client.ns, 1);
    for (const known of [played, met]) {
      const again = begun(known);
      expect(isDue(again.any)).toBe(false);
      expect(again.draw()).toContain("Choose your lantern");
    }
  });

  it("goes through its waters, gives one back that went wrong, and leaves the run as it stood", async () => {
    const { store, any, press, draw } = begun(), run = store.obs();
    const go = (word: string) => store.lesson()!.buttons.find((b) => b.word === word)!.go();
    playLesson(any);
    const start = store.obs(), hand = start?.screen.view === "encounter" ? start.screen.hand.map((c) => c.uid) : [];
    const plays = (n: number) => press(new RegExp(`^play:${hand[n]}(:|$)`));
    await plays(0);
    await plays(1);
    expect(store.lesson()).toMatchObject({ at: 0, good: false });
    go("Again");
    expect(store.obs()).toEqual(start);
    await plays(1);
    await plays(0);
    expect(store.lesson()).toMatchObject({ at: 0, good: true });
    // The foe is down, and nothing is offered for it.
    expect(draw()).not.toMatch(/data-action-key/);
    go("Next");
    await press(/^play:/);
    await press(/^play:/);
    await press(/^endTurn:/);
    expect(store.lesson()).toMatchObject({ at: 1, good: true });
    go("Next");
    await press(/^play:\d+$/);
    await press(/^play:/);
    expect(store.lesson()).toMatchObject({ at: 2, good: true });
    go("Done");
    expect([store.lesson(), store.obs()]).toEqual([null, run]);
    expect([lessonLeft(any), isDue(any)]).toEqual([true, false]);
    expect(draw()).toContain("Choose your lantern");
  });
});
