// A run's first fight as it is first seen (packages/shell/src/app/store.ts `comesIn`): behind START, behind the last picture
// of the story, and as the lesson over it is left. Its foes come in and its cards are dealt one by one, as in every later fight.
// From yard/: node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/first-fight.test.tsx

import { describe, expect, it } from "vitest";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { lessonDue, lessonKey, playLesson } from "../../../../packages/shell/src/lesson/play.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";

const FRAME = 10;

function browser(opts: { readonly motion?: "full" | "reduced"; readonly taught?: boolean } = {}) {
  const clock = new ManualClock(), storage = memoryStore();
  if (opts.taught !== false) storage.setItem(lessonKey(client.ns), "done");
  const store = new Store<Shape>({ randomSeed: () => 7, strict: true, game: client, clock, storage, replayer: createReplayer });
  store.setSettings({ motion: opts.motion ?? "full" });
  const cards = (): number => store.getSnapshot().model!.view!.encounter?.hand.length ?? 0;
  /** How many cards lie in her hand, picture by picture, until the page is still. */
  const dealt = (): number[] => {
    const seen = [cards()];
    for (let at = 0; store.replayer.busy() && at < 8000; at += FRAME) {
      clock.advance(FRAME);
      seen.push(cards());
    }
    expect(store.replayer.busy()).toBe(false);
    expect(store.errors).toEqual([]);
    return seen;
  };
  return { store, dealt };
}
const ONE_BY_ONE = [0, 1, 2, 3, 4, 5];
const steps = (seen: readonly number[]): number[] => seen.filter((n, i) => n !== seen[i - 1]);

// Regression (2026-12-23, filmed by somebody who had no part in the game): all five cards lay there in the fight's first picture.
describe("the first fight's cards", () => {
  it("are dealt one by one behind START, where no story is told", () => {
    const { store, dealt } = browser();
    store.newRun("regular", { intro: false });
    expect(steps(dealt())).toEqual(ONE_BY_ONE);
  });

  it("are dealt as the story is over, and not under it", () => {
    const { store, dealt } = browser();
    store.newRun("regular");
    expect(store.replayer.busy()).toBe(false);
    store.closeIntro();
    expect(steps(dealt())).toEqual(ONE_BY_ONE);
  });

  it("are dealt as the lesson is left, and not before it", () => {
    const { store, dealt } = browser({ taught: false });
    const any = store as unknown as Store<GameShape>;
    store.newRun("regular");
    store.closeIntro();
    expect([store.replayer.busy(), lessonDue(any, store.obs()!)]).toEqual([false, true]);
    playLesson(any);
    store.lesson()!.buttons.find((b) => b.is === "skip")!.go();
    expect(store.lesson()).toBeNull();
    expect(steps(dealt())).toEqual(ONE_BY_ONE);
  });

  it("lie there at once with motion off, and in a run gone on with", () => {
    const still = browser({ motion: "reduced" });
    still.store.newRun("regular", { intro: false });
    expect(steps(still.dealt())).toEqual([5]);
    const { store, dealt } = browser();
    store.newRun("regular", { intro: false });
    store.toTitle();
    store.continueRun();
    expect(steps(dealt())).toEqual([5]);
  });
});
