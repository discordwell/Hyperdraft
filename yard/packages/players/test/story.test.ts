// The text game's story (office-and-city.md §9.3): a day's passages that hold words, as lines, the close scene first
// with its speaker, what it handed on under it, then a line said in the office beside its speaker; nothing on a day
// with none. An arrival in the office is a picture with no words (BUILD-WORDS W4), so it prints nothing.

import { describe, expect, it } from "vitest";
import type { LeadId } from "@yard/core";
import { storyText } from "../src/index.ts";

describe("the story in the text game", () => {
  it("sets the close scene, its handed-on lead and the office's spoken line as lines, without the page's italics", () => {
    const lead = "a1_7_tar_street" as LeadId;
    const lines = storyText({
      scene: { where: "scene", speaker: "bust/lottie", lines: ["Lottie came out the *window*."], under: ["Wrapped in my coat, she told me one more thing."], leads: [lead] },
      office: [
        { where: "office", speaker: "bust/road_kid", lines: ["Old Tuesday sent me."], leads: [] },
        { where: "office", speaker: "paper", lines: [], leads: [lead] },
      ],
    });
    expect(lines).toEqual([
      "The story:",
      "  Lottie: Lottie came out the window.",
      "    Wrapped in my coat, she told me one more thing.",
      "  At the office, Road Kid: Old Tuesday sent me.",
    ]);
  });

  it("prints nothing on a day nothing told in words: an arrival alone, or a day off's close with no words", () => {
    expect(storyText(null)).toEqual([]);
    expect(storyText({ scene: null, office: [] })).toEqual([]);
    const lead = "a1_7_tar_street" as LeadId;
    expect(storyText({ scene: { where: "scene", speaker: "augie", lines: [], leads: [] }, office: [{ where: "office", speaker: "door", lines: [], leads: [lead] }] })).toEqual([]);
  });
});
