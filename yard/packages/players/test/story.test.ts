// The text game's story (office-and-city.md §9.3): a day's passages that hold words, as lines, the close scene's
// speeches first, each with its speaker, then a line said in the office beside its speaker; nothing on a day with none.
// A lead a close hands on is on the board, not in the story (BUILD-WORDS W6), and an arrival in the office is a picture
// with no words (W4), so it prints nothing.

import { describe, expect, it } from "vitest";
import type { LeadId } from "@yard/core";
import { noir } from "@yard/content-noir";
import { noStoryYet, storyText } from "../src/index.ts";

describe("the story in the text game", () => {
  it("sets the close scene's speeches and the office's spoken line as lines, without the page's italics", () => {
    const lead = "a1_7_tar_street" as LeadId;
    const lines = storyText({
      scene: { where: "scene", speaker: "augie", lines: ["He didn't say a word until his *mother's* stop."], answer: { speaker: "bust/stanley", lines: ["You won't tell my ma about the wallets, will you?"] }, handed: { lead }, leads: [lead] },
      office: [
        { where: "office", speaker: "bust/road_kid", lines: ["Old Tuesday sent me."], leads: [] },
        { where: "office", speaker: "paper", lines: [], leads: [lead] },
      ],
    });
    expect(lines).toEqual([
      "The story:",
      "  Augie: He didn't say a word until his mother's stop.",
      "  Stanley: You won't tell my ma about the wallets, will you?",
      "  At the office, Road Kid: Old Tuesday sent me.",
    ]);
  });

  it("prints no speech for a close its picture carries", () => {
    expect(storyText({ scene: { where: "scene", speaker: "bust/bridget", lines: [], leads: [] }, office: [] })).toEqual([]);
  });

  // T5-chassis-text (the second game's slice, 2026-12-09): "it starts when the first case closes" is the first game's.
  it("says, before any passage, when the game's story starts, in the game's words, and no other game's", () => {
    expect(noStoryYet({})).toBe("No story yet.");
    expect(noStoryYet(noir)).toBe("No story yet: it starts when the first case closes.");
    expect(noStoryYet({ words: { storyStarts: "once the first night's dig is done" } as never })).toBe("No story yet: it starts once the first night's dig is done.");
  });

  it("prints nothing on a day nothing told in words: an arrival alone, or a day off's close with no words", () => {
    expect(storyText(null)).toEqual([]);
    expect(storyText({ scene: null, office: [] })).toEqual([]);
    const lead = "a1_7_tar_street" as LeadId;
    expect(storyText({ scene: { where: "scene", speaker: "augie", lines: [], leads: [] }, office: [{ where: "office", speaker: "door", lines: [], leads: [lead] }] })).toEqual([]);
  });
});
