// His first fight as the Tutorial over it ends (packages/shell/src/app/store.ts `endCoached`): the lesson's things are gone, the hall is
// empty, and then its foes and cards come in one by one, as in every later fight.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/first-fight.test.tsx

import { describe, expect, it } from "vitest";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { CLEARS } from "../../../../packages/shell/src/stage/timing.ts";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { NEW_PROFILE, foldEvents, newRun, observe, playerEvents, playerView, runBegins, seed, statusTableOf } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";

const FRAME = 10;

/** A run at its first fight, and the Tutorial opened over it before a step is taken. */
function lessonOpen(motion: "full" | "reduced" = "full") {
  const clock = new ManualClock();
  const store = new Store<Shape>({ randomSeed: () => 7, strict: true, game: client, clock, storage: memoryStore(), replayer: createReplayer });
  store.setSettings({ motion });
  store.newRun("hard");
  store.closeIntro();
  store.openTutorial();
  expect(store.getSnapshot().shell.coached).not.toBeNull();
  const seen = () => {
    const { model, shell } = store.getSnapshot();
    const e = model!.view!.encounter;
    return { page: client.views.route(model as never, shell).view, foes: e?.enemies.length ?? 0, cards: e?.hand.length ?? 0 };
  };
  return { store, clock, seen };
}

describe("the run's first fight, as the lesson ends", () => {
  it("finds its hall empty, and then foes and cards come in one by one", () => {
    const { store, clock, seen } = lessonOpen();
    store.endCoached();
    const t: { at: number; foes: number; cards: number; clears: boolean }[] = [];
    for (let at = 0; store.replayer.busy() && at < 5000; at += FRAME) {
      const { page, ...there } = seen();
      expect(page).toBe("fight");
      t.push({ at, ...there, clears: store.clears() });
      clock.advance(FRAME);
    }
    const gap = CLEARS.offMs + CLEARS.emptyMs;
    expect(t.filter((x) => x.at < gap).every((x) => x.foes === 0 && x.cards === 0 && x.clears)).toBe(true);
    expect(t.filter((x) => x.at > gap).some((x) => x.clears)).toBe(false);
    const foe = t.find((x) => x.foes > 0)!, first = t.find((x) => x.cards > 0)!;
    expect(foe.at).toBeLessThanOrEqual(gap + FRAME);
    expect(first.at).toBeGreaterThan(foe.at + 200);
    // Never two cards in one picture.
    for (const [i, x] of t.entries()) if (i > 0) expect(x.cards - t[i - 1]!.cards).toBeLessThanOrEqual(1);
    expect(seen().cards).toBe(5);
    expect(store.errors).toEqual([]);
  });

  it("stands there at once with motion off", () => {
    const { store, seen } = lessonOpen("reduced");
    store.endCoached();
    expect(store.replayer.busy()).toBe(false);
    expect(seen()).toMatchObject({ cards: 5 });
  });

  it("stands as he left it when the lesson was opened again over a fight under way", () => {
    const { store, clock, seen } = lessonOpen();
    store.endCoached();
    while (store.replayer.busy()) clock.advance(FRAME);
    clock.advance(1000);
    store.send({ kind: "act", key: "endTurn:press" as never });
    while (store.replayer.busy()) clock.advance(FRAME);
    const stood = seen();
    store.openCoached();
    expect(store.getSnapshot().shell.coached).not.toBeNull();
    store.endCoached();
    expect(store.replayer.busy()).toBe(false);
    expect(seen()).toEqual(stood);
  });
});

it("is told as the run was made: its log, folded, ends on the run", () => {
  const setup = { seed: seed(7), difficulty: "hard", profile: NEW_PROFILE } as const;
  const { before, log } = runBegins(game, setup);
  const run = newRun(game, setup);
  expect(before.screen.screen).toBe("board");
  expect(foldEvents(playerView(before), playerEvents(log, observe(game, before), observe(game, run)), statusTableOf(game))).toEqual(playerView(run));
});
