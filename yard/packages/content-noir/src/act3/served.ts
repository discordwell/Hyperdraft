// What became of the court papers Sloane takes up to Mr. Ashworth as the act begins. Each case the act may open on has him serve them, so each of
// them closes on the man who got them, in his own words; the ending's front page (client run/Ledger.tsx) says where they were found.

import type { CaseStory } from "../story/types.ts";

/** Regression (a stranger, 28 December 2026): two of the three closed without a word, and no page of his run said whether Ashworth ever had the papers. */
export const served = {
  speaker: "bust/ashworth", knows: ["hill", "press"],
  picture: { cracked: "close/papers_served" },
  cracked: ["Thank you, Mr. Sloane. I've been served before. I simply outlive the paper."],
  hands: {},
} as const satisfies Omit<CaseStory, "case">;
