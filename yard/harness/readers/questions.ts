// The questions readers are asked. The first look at a pending choice (DESIGN 7.4; L100, the owner 2026-12-06: "when
// I play two cards why does my turn end?"): whose turn it is and what is asked, whether the hand is in sight, whether
// the screen reads at a glance. The answer is graded against what the engine knows of the frame, never against
// another reader.

import { screenOf } from "../checks/screen/screen.ts";
import type { Answer, FrameFacts, Grade, Question } from "./types.ts";

/** The choices a fight can leave pending (packages/core/src/state.ts, the encounter's pending choice), in words. */
export const CHOICES: Readonly<Record<string, string>> = {
  scryPlace: "put cards seen from the top of the draw pile in order, or discard them",
  topdeck: "put cards from the hand on top of the draw pile",
  exhaustFromHand: "remove cards from the hand for the rest of the fight",
};

const pendingInFight = (f: FrameFacts): boolean => {
  const s = screenOf(f);
  return s.pending !== null && s.fight;
};

export const FIRST_LOOK: Question = {
  id: "first-look",
  rows: ["L100"],
  ask:
    "This is one frame of a deckbuilder's fight, as the player sees it. At first look, before reading anything closely: whose turn is it, what is the screen asking the player to do, can the player see the cards in their hand, and does the screen read at a glance, or is it crowded with words, or are its words too small to read? Pick one option for each field.",
  fields: {
    turn: { yours: "the player's turn: they can act", theirs: "the enemies are acting", over: "the player's turn looks finished", unclear: "cannot tell" },
    asked: { play: "play cards or end the turn", ...CHOICES, unclear: "cannot tell" },
    hand: { seen: "the hand's cards are in sight", hidden: "something covers or darkens the hand so its cards cannot be read, or it is not drawn" },
    glance: { clear: "it reads at a glance", crowded: "too many words to take in at a glance", small: "the words are too small to read at this size" },
  },
  applies: pendingInFight,
  // A game whose choice is not among these has no right answer to pick: the stage says so and asks no reader.
  unaskable(f: FrameFacts): string | null {
    const pending = screenOf(f).pending;
    return pending === null || Object.hasOwn(CHOICES, pending) ? null : `the question has no words for the pending choice ${pending}: add them to CHOICES in harness/readers/questions.ts`;
  },
  grade(a: Answer, f: FrameFacts): Grade {
    const wrong: string[] = [];
    const pending = screenOf(f).pending;
    if (a["turn"] !== "yours") wrong.push(`it reads as "${a["turn"] ?? "no answer"}" for whose turn, during the player's ${pending} choice`);
    if (a["asked"] !== pending) wrong.push(`it reads as asking "${a["asked"] ?? "no answer"}", the engine asks ${pending}`);
    if (a["hand"] !== "seen") wrong.push("the hand reads as hidden");
    if (a["glance"] !== "clear") wrong.push(a["glance"] === "small" ? "its words read as too small" : "it reads as crowded");
    return { reads: wrong.length === 0, why: wrong.length === 0 ? "reads" : wrong.join("; ") };
  },
};

export const QUESTIONS: Readonly<Record<string, Question>> = { [FIRST_LOOK.id]: FIRST_LOOK };
