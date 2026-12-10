// What Her Mark gives the harness's wiki: its glossary, the player's text of every rule, and the page that says
// how it differs from the genre (types in @yard/core wiki.ts).

import type { WikiData } from "@yard/core";
import { differ } from "./differ.ts";
import { glossary } from "./glossary.ts";
import { playerRules, playerSectionTitles } from "./rules.ts";

export const wiki: WikiData = {
  // The owner, 2026-12-08 (BRIEF 5.17): the hook is Ida's carbon, and the title follows it (story v3, title.md).
  title: "Her Mark",
  tagline: "Harrow, 1931. A detective deckbuilder in three acts: you play Augie Sloane.",
  terms: glossary,
  rules: playerRules,
  sectionTitles: playerSectionTitles,
  // The story's two people no case lists (bible 02-story.md): the detective you play, and the client who hires him.
  people: [
    { id: "augie", name: "Augie Sloane", also: ["Augie"], line: "You play him: a former policeman, now a private detective." },
    { id: "ida", name: "Ida Pruitt", also: [], line: "Your client. She asks you to bring her daughter, Dot, home." },
  ],
  differ,
};
