// A control whose action changes what the facts give, which no claim on its page names, is found (ask A1-says-unclaimed:
// the second game's trader drew "Take it out of your deck for N gold." on every card of the deck, Hard's Rubble among
// them, which the engine never removes, and declared no claim, so the page was held to nothing). On this client's fight
// each hand card that plays says what it costs and that it leaves the hand, and a laid card, drawn on its
// flatcar as the control that takes it back, says it goes back to the hand (B5.29-page-says); drawn without those
// claims, each such control is named. Runs green at the join (it draws the joined client). From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/unclaimed.test.tsx --maxWorkers 2

import { describe, expect, it } from "vitest";
import { renderFrame, unclaimedOn } from "../../../../packages/shell/node/sweep.tsx";
import client from "../index.tsx";
import type { LtState } from "../shape.tsx";
import { liftKey } from "../shape.tsx";

const frameOf = (id: string) => {
  const f = client.frames.scripted().find((x) => x.id === id);
  if (f === undefined) throw new Error(`this client scripts no frame ${id}`);
  return f;
};

/**
 * The frames read: the fight as it opens, the same turn with a card laid, and a card picked up (its flatcars
 * drawn as the presses that lay it: page.says-true named them with no claim, the early slice's gate, 2026-12-14).
 */
const FRAMES = ["fight", "fight-lay", "fight-aim"] as const;

describe("a control no claim names", () => {
  it("is none on the fight's hand or its laid card, each of whose controls says what it does", () => {
    for (const id of FRAMES) {
      const f = frameOf(id);
      expect(unclaimedOn(client, f.id, f.save as never, renderFrame(client, f, [1024, 768])), id).toEqual([]);
    }
  });

  it("is each play and the lift when the page draws none of those claims", () => {
    // A play's control is the press that plays a picked card at its foe (T7 r1 p1, first-timer 3: a press on a hand card
    // picks it up), so the plays are read on the frame with a card picked up, the lift on the frame with a card laid.
    const bareOf = (id: string) => {
      const f = frameOf(id);
      return unclaimedOn(client, f.id, f.save as never, renderFrame(client, f, [1024, 768]).replace(/\sdata-says(-[a-z]+)?="[^"]*"/g, ""));
    };
    const f = frameOf("fight-lay");
    const lay = client.engine.observe(f.save as LtState).lays[0]!;
    const got = [...bareOf("fight-aim"), ...bareOf("fight-lay")];
    expect(got.some((u) => u.key.startsWith("play:"))).toBe(true);
    expect(got.map((u) => u.key)).toContain(liftKey(lay.card));
    // Each one moves its own card: a play out of the hand, the lift off its flatcar back to the hand.
    expect(got.every((u) => u.changes.some((c) => /^card:\d+ from (hand|lay:\d+) to /.test(c)))).toBe(true);
  });
});
