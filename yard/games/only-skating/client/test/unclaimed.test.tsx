// A control whose action changes what the facts give, which no claim on its page names, is found (ask A1-says-unclaimed:
// the second game's trader drew "Take it out of your deck for N gold." on every card of the deck, Hard's Rubble among
// them, which the engine never removes, and declared no claim, so the page was held to nothing). No card of this pack
// opens a choice from the hand, so the page read is the cold open's first turn: each card of the hand says what playing
// it costs, and a play moves its card from the hand to the discard pile (a trick goes there as it joins the line). Drawn
// without those claims, every play is named. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/unclaimed.test.tsx

import { describe, expect, it } from "vitest";
import { renderFrame, unclaimedOn } from "../../../../packages/shell/node/sweep.tsx";
import client from "../index.tsx";

const coldOpen = () => {
  const f = client.frames.scripted().find((x) => x.id === "fight");
  if (f === undefined) throw new Error("the client scripts no frame of the cold open's first turn");
  return f;
};

describe("a control no claim names", () => {
  it("is none on the cold open's first turn, whose cards each say what playing them costs", () => {
    const f = coldOpen();
    expect(unclaimedOn(client, f.id, f.save as never, renderFrame(client, f, [1024, 768]))).toEqual([]);
  });

  it("is each play of the hand when the page draws none of its claims", () => {
    const f = coldOpen();
    const bare = renderFrame(client, f, [1024, 768]).replace(/\sdata-says(-[a-z]+)?="[^"]*"/g, "");
    const got = unclaimedOn(client, f.id, f.save as never, bare);
    expect(got.length).toBeGreaterThan(0);
    expect(got.every((u) => u.key.startsWith("play:") && u.changes.some((c) => / from hand to discard/.test(c)))).toBe(true);
  });
});
