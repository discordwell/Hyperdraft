// What Four Dollars gives the harness's wiki: its glossary, the player's text of every rule, and the page that says
// how it differs from the genre (types in @yard/core wiki.ts).

import type { WikiData } from "@yard/core";
import { differ } from "./differ.ts";
import { glossary } from "./glossary.ts";
import { playerRules, playerSectionTitles } from "./rules.ts";

export const wiki: WikiData = {
  title: "Four Dollars",
  tagline: "Harrow, 1931. A detective deckbuilder in three acts: you play Augie Sloane.",
  terms: glossary,
  rules: playerRules,
  sectionTitles: playerSectionTitles,
  // The story's two people no case lists (bible 02-story.md): the detective you play, and the client who hires him.
  people: [
    { id: "augie", name: "Augie Sloane", also: ["Augie"], line: "You: an ex-cop working as a detective." },
    { id: "ida", name: "Ida Pruitt", also: [], line: "Your client. She pays you four dollars to find her daughter Dot." },
  ],
  differ,
};
