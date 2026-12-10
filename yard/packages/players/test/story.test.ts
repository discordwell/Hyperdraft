// The text game's story (office-and-city.md §9.3): a day's passages as lines, the close scene first with its speaker,
// the what it handed on under it, then each passage that reached the office; nothing on a day with none.

import { describe, expect, it } from "vitest";
import type { LeadId } from "@yard/core";
import { noir } from "@yard/content-noir";
import { noStoryYet, storyText } from "../src/index.ts";

describe("the story in the text game", () => {
  it("sets the close scene, its handed-on what and the office's passages as lines, without the page's italics", () => {
    const lead = "a1_7_tar_street" as LeadId;
    const lines = storyText({
      scene: { where: "scene", speaker: "bust/lottie", lines: ["Lottie came out the window."], under: ["Wrapped in my coat, she told me one more thing.", "Sorkin keeps a copy."], leads: [lead] },
      office: [{ where: "office", speaker: "paper", lines: ["The evening *Ledger*, thrown up the stairs:", "Two hoods leaned on the newsstand."], leads: [lead] }],
    });
    expect(lines).toEqual([
      "The story:",
      "  Lottie: Lottie came out the window.",
      "    Wrapped in my coat, she told me one more thing. Sorkin keeps a copy.",
      "  At the office. The evening Ledger, thrown up the stairs: Two hoods leaned on the newsstand.",
    ]);
  });

  // T5-chassis-text (the second game's slice, 2026-12-09): "it starts when the first case closes" is the first game's.
  it("says, before any passage, when the game's story starts, in the game's words, and no other game's", () => {
    expect(noStoryYet({})).toBe("No story yet.");
    expect(noStoryYet(noir)).toBe("No story yet: it starts when the first case closes.");
    expect(noStoryYet({ words: { storyStarts: "once the first night's dig is done" } as never })).toBe("No story yet: it starts once the first night's dig is done.");
  });

  it("prints nothing on a day nothing told", () => {
    expect(storyText(null)).toEqual([]);
    expect(storyText({ scene: null, office: [] })).toEqual([]);
  });
});
