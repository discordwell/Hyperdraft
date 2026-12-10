// A line with no words is no line of the telling (the HO check, 2026-12-10). The first game's bible closes some scenes
// on a line with empty text (a scene that ends on a picture), and the stop page's telling printed eleven of them as a
// speaker with nothing after the colon, or an empty line, and counted them among the lines.

import { describe, expect, it } from "vitest";
import { toldOf } from "../story.ts";

const cast = [
  { id: "p-keeper", name: "the Keeper", role: "detective" },
  { id: "p-ally", name: "Ida", role: "ally" },
];
const bible = {
  cast,
  scenes: [
    { key: "k-a1-intro", act: 1, day: 0, slot: "intro", title: "Nine O'Clock", opening: { by: "p-ally", text: "Will you light it?" }, close: { by: "p-ally", text: "" } },
    { key: "k-a1-boss", act: 1, day: 12, slot: "boss", title: "The Lamp Room", lines: [{ by: "narrator", text: "  " }] },
  ],
};

describe("a line with no words", () => {
  const t = toldOf({ title: "The Lamp", hook: "A lamp goes out." }, bible as never, new Map(), "x");
  if ("missing" in t) throw new Error(t.missing);

  it("is not told, nor counted", () => {
    const lines = t.text.split("\n");
    expect(lines.filter((l) => /:\s*$/.test(l) || /^\s+$/.test(l))).toEqual([]);
    expect(t.lines).toBe(1);
  });

  it("leaves a scene with no other line told by its pictures", () => {
    const lines = t.text.split("\n");
    expect(lines[lines.indexOf("The Lamp Room") + 1]).toBe("  No line: its pictures tell it.");
  });
});
