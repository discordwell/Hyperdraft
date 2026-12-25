// The owner, 25 December 2026: an SCP that is not taken is caged before his eyes, "for like half a second". The promise with
// it: the page goes on after the bars, whatever is pressed. From yard/:
// node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/caged.test.tsx

import { expect, it } from "vitest";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { stopNow } from "../stop-moves.ts";
import { overOf } from "../views.tsx";

const FRAME = 16;

/** From three lockers with one SCP in them, `key` pressed, and `then` after so many frames: whether bars were due, and how long until the next page can be played. */
function chosen(key: ActionKey, then: ActionKey | null, after = 0) {
  const clock = new ManualClock();
  const store = new Store<Shape>({ randomSeed: () => 7, strict: true, game: client, clock, storage: memoryStore(), replayer: createReplayer });
  store.openStart("lockers");
  store.settleNow();
  store.send({ kind: "act", key });
  let bars = false, frames = 0;
  const { obs } = store.getSnapshot().model;
  for (; store.getSnapshot().shell.busy; frames++) {
    if (frames > 400) throw new Error(`${key}, then ${then}: the page never goes on`);
    const stop = stopNow(store.getSnapshot().model);
    bars ||= stop !== null && "left" in stop && stop.left.scps > 0;
    if (then !== null && frames === after) store.send({ kind: "act", key: then });
    // The painted pages that follow are gone on from, as a press does it.
    if (overOf(store.getSnapshot().model) === "scene") store.send({ kind: "local", msg: { t: "scene", to: 99 } });
    clock.advance(FRAME);
  }
  const at = store.getSnapshot();
  return { bars, ms: frames * FRAME, page: client.views.route(at.model, at.shell).view, same: at.model.obs === obs, moves: at.model.legal.length };
}

it("shuts bars round the SCP he leaves, and goes on to the next page by itself, or sooner at any press", () => {
  const [hat, hawk, light, none] = ["takeRelic:beast_hard_hat", "takeRelic:beast_feedback_loop", "takeRelic:beast_ring_light", "leaveRelic"] as unknown as [ActionKey, ActionKey, ActionKey, ActionKey];
  for (const [key, bars] of [[hat, true], [light, true], [none, true], [hawk, false]] as const) {
    const alone = chosen(key, null);
    expect(alone, key).toMatchObject({ bars, page: "run", same: true });
    expect(alone.moves, key).toBeGreaterThan(0);
    for (const then of [hat, hawk, none]) for (const after of [1, 12, 30]) {
      const pressed = chosen(key, then, after);
      // What is pressed goes to nothing but the time it takes.
      expect(pressed, `${key}, then ${then} after ${after} frames`).toMatchObject({ page: "run", same: true, moves: alone.moves });
      if (after * FRAME < alone.ms) expect(pressed.ms).toBeLessThan(alone.ms);
    }
  }
});
