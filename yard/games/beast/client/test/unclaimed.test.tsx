// A control whose action changes what the facts give, which no claim on its page names, is found (ask A1-says-unclaimed:
// the second game's trader drew "Take it out of your deck for N gold." on every card of the deck, Hard's Rubble among
// them, which the engine never removes, and declared no claim, so the page was held to nothing). The template's hand
// choice says each card picked leaves the hand; drawn without that claim, every pick is named.

import { describe, expect, it } from "vitest";
import { renderFrame, unclaimedOn } from "../../../../packages/shell/node/sweep.tsx";
import client from "../index.tsx";
import { script } from "./scripted.ts";

const choiceFrame = () => {
  const f = script().frames.find((x) => x.id === "fight-choice");
  if (f === undefined) throw new Error("the template scripts no frame of a choice from the hand");
  return f;
};

describe("a control no claim names", () => {
  it("is none on the template's hand choice, whose picks each say they leave the hand", () => {
    const f = choiceFrame();
    expect(unclaimedOn(client, f.id, f.save as never, renderFrame(client, f, [1024, 768]))).toEqual([]);
  });

  it("is each pick of the choice when the page draws none of those claims", () => {
    const f = choiceFrame();
    const bare = renderFrame(client, f, [1024, 768]).replace(/\sdata-says(-[a-z]+)?="[^"]*"/g, "");
    const got = unclaimedOn(client, f.id, f.save as never, bare);
    expect(got.length).toBeGreaterThan(0);
    expect(got.every((u) => u.changes.some((c) => / from hand to /.test(c)))).toBe(true);
  });
});
