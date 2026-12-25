// Bug (seen on film, 2026-12-25): the Tutorial stood there finished, its bears in the hall and its cards in his hand, where
// every fight has them come in. From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/lesson-opens.test.tsx

import { expect, it } from "vitest";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";

/** What stands on the page as a fight opens, picture by picture, and how long it takes. */
function opening(opens: (store: Store<Shape>) => void) {
  const clock = new ManualClock(), store = new Store<Shape>({ randomSeed: () => 7, strict: true, game: client, clock, storage: null, replayer: createReplayer });
  opens(store);
  const seen = new Set<string>();
  let ms = 0;
  for (; ms < 9000 && store.replayer.busy(); ms += 10, clock.advance(10)) seen.add(((e) => `${e?.enemies.length ?? 0} and ${e?.hand.length ?? 0}`)(store.getSnapshot().model!.view!.encounter));
  return { seen: [...seen], ms };
}

it("opens the lesson as a fight: foes come into an empty hall, then cards, one by one, and no longer than in a run's first", () => {
  const lesson = opening((s) => s.openTutorial());
  expect(lesson.seen).toEqual(["0 and 0", "1 and 0", "2 and 0", "3 and 0", "3 and 1", "3 and 2", "3 and 3", "3 and 4", "3 and 5"]);
  expect(lesson.ms).toBeLessThanOrEqual(opening((s) => (s.newRun("regular"), s.closeIntro())).ms);
});
