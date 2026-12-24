// A control whose action changes what the facts give, which no claim on its page names, is found (ask A1-says-unclaimed:
// the second game's trader drew "Take it out of your deck for N gold." on every card of the deck, Hard's Rubble among
// them, which the engine never removes, and declared no claim, so the page was held to nothing). Pelagic's fight deals no
// choice from the hand; each card the hand plays says it leaves the hand, so drawn without that claim, every play is named,
// each moving its card from the hand. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/unclaimed.test.tsx

import { describe, expect, it } from "vitest";
import { renderFrame, unclaimedOn } from "../../../../packages/shell/node/sweep.tsx";
import client from "../index.tsx";

const fightFrame = () => {
  const f = client.frames.scripted().find((x) => x.id === "fight");
  if (f === undefined) throw new Error("Pelagic scripts no frame of a fight's first turn");
  return f;
};

describe("a control no claim names", () => {
  it("is none on the fight's first turn, whose plays each say they leave the hand", () => {
    const f = fightFrame();
    expect(unclaimedOn(client, f.id, f.save as never, renderFrame(client, f, [1024, 768]))).toEqual([]);
  });

  it("is each play of the hand when the page draws none of those claims", () => {
    const f = fightFrame();
    const bare = renderFrame(client, f, [1024, 768]).replace(/\sdata-says(-[a-z]+)?="[^"]*"/g, "");
    const plays = unclaimedOn(client, f.id, f.save as never, bare).filter((u) => u.key.startsWith("play:"));
    expect(plays.length).toBeGreaterThan(0);
    expect(plays.every((u) => u.changes.some((c) => / from hand to /.test(c)))).toBe(true);
  });
});
