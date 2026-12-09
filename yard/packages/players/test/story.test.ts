// The text game's story (office-and-city.md §9.3): a day's passages as lines, the close scene's speeches first, each
// with its speaker, then each passage that reached the office; nothing on a day with none. A lead a close hands on is on
// the board, not in the story (BUILD-WORDS W6).

import { describe, expect, it } from "vitest";
import type { LeadId } from "@yard/core";
import { storyText } from "../src/index.ts";

describe("the story in the text game", () => {
  it("sets the close scene's speeches and the office's passages as lines, without the page's italics", () => {
    const lead = "a1_7_tar_street" as LeadId;
    const lines = storyText({
      scene: { where: "scene", speaker: "augie", lines: ["He didn't say a word until his mother's stop."], answer: { speaker: "bust/stanley", lines: ["You won't tell my ma about the wallets, will you?"] }, handed: { lead }, leads: [lead] },
      office: [{ where: "office", speaker: "paper", lines: ["The evening *Ledger*, thrown up the stairs:", "Two hoods leaned on the newsstand."], leads: [lead] }],
    });
    expect(lines).toEqual([
      "The story:",
      "  Augie: He didn't say a word until his mother's stop.",
      "  Stanley: You won't tell my ma about the wallets, will you?",
      "  At the office. The evening Ledger, thrown up the stairs: Two hoods leaned on the newsstand.",
    ]);
  });

  it("prints no speech for a close its picture carries", () => {
    expect(storyText({ scene: { where: "scene", speaker: "bust/bridget", lines: [], leads: [] }, office: [] })).toEqual([]);
  });

  it("prints nothing on a day nothing told", () => {
    expect(storyText(null)).toEqual([]);
    expect(storyText({ scene: null, office: [] })).toEqual([]);
  });
});
