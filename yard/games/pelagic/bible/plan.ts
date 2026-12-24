// The game's plan as data, for the checks that read one (packages/lint/src/types.ts `Plan`): its rules as promises, the words
// a card says each count with, and how much of everything there is. What the pack holds is counted from the pack.

import type { Plan } from "../../../packages/lint/src/types.ts";
import { NAMED_CARDS } from "../content/cards.ts";
import { FOE_DEFS } from "../content/foes.ts";
import { FIGHTS, STATUS } from "../content/keys.ts";
import { SLICE_KEEPSAKES } from "../content/keepsakes.ts";
import { sliceCards } from "../content/pool.ts";
import type { Build } from "../mechanics/types.ts";
import { COLOURS } from "../mechanics/types.ts";

/** The rules (docs/yard/pelagic/anew/rules.md), each as one promise a fight or a run keeps. */
export const PROMISES = [
  "A card is one play, young, whole or aboard a host, and everything it can do is said before she lets go of it.",
  "One thing happens at a time: an event is finished before the next begins, and those who hear it answer in one order: her arms, her floor as it joined, her keepsakes, her piles.",
  "Six stand on her floor. A follower she plays or a ghost she inks on a full floor takes the place of the one she says; for one that comes by itself, one makes room as the screen says.",
  "What sinks leaves food, at most 3; both sides eat from one heap, and nothing else comes back in a fight.",
  "Shoal, Gulp, Through, Quick, Rise, Young and Guest each mean one thing, wherever they come from.",
  "Every growth stays until the fight ends; power for a turn goes with the turn.",
  "Sting does its damage as its side's turn begins, then is one less; a dazzled kin does nothing for a round.",
  "An ink takes one card more than the last, costs no mana and no health, and its colour says what it does.",
  "She lays two sources on turn 1 and one on each later turn, and each gives its mana at once unless it says otherwise. Mana not spent is gone.",
  "She opens on six cards with two or three sources among them, and never starts a turn without a source to lay or a card to play while her deck has one.",
  "The hunter circles, hunts and frenzies on the turns its plate names, and no card moves them.",
  "The hunter at 0 loses the fight and its kin flee, but Carmine, who rises once more where the fight says he does.",
  "Every number on the screen is what will happen, and says what makes it so.",
  "Her plain sources follow her deck: six, then seven, in its colours, a special source in a plain one's place.",
  "Every card she takes is hers. Her deck holds ten, twelve and fourteen of them at least, by act.",
  "In Act 1 one of three cards offered starts a build. Once she owns three of one build, a page in two holds another.",
] as const;

/**
 * The words a card says it grows with, for each count the fall's `scales` names (mechanics/fall/counts.ts): said by every
 * card that reads the count, and by no other.
 */
const SCALES_SAID: Readonly<Record<string, string | RegExp>> = {
  sources: "for each of your sources",
  "tricks this turn": /\bfor each trick you (?:have )?played\b/i,
  "cards played this turn": "if it is not your first card this turn",
  "sank this turn": "if anything sank this turn",
  "of yours sank this turn": /\b(?:for each follower that (?:joined or )?sank|if a follower sank) this turn\b/i,
  "of yours sank this fight": "for each follower that sank this fight",
  "sank this fight": "for everything that sank this fight",
  "joined this turn": /\bfor each (?:follower )?that joined\b/i,
  "joined last turn": "for each that joined this turn or last turn",
  "times it has joined this fight": /\bfor each time it has\b/i,
  "food you dropped this turn": "all the food you dropped this turn",
  "food eaten": /\bGulp \d/i,
  "other followers that strike this turn": /\bShoal\./i,
  "Bristlemouth on your floor": "for each other Bristlemouth",
};

const BUILDS: readonly Build[] = ["shoal", "gulp", "vent", "rise", "bones", "sting", "ink"];

export const plan: Plan = {
  source: "yard/games/pelagic/bible/plan.ts",
  counts: {
    acts: 3,
    colours: COLOURS.length,
    cards: Object.keys(sliceCards(NAMED_CARDS)).length,
    relics: Object.keys(SLICE_KEEPSAKES).length,
    enemies: FOE_DEFS.length,
    encounters: FIGHTS.length,
    bosses: FIGHTS.filter((f) => f.tier === "boss").length,
    statuses: Object.keys(STATUS).length,
    archetypes: BUILDS.length,
    promises: PROMISES.length,
  },
  mechanics: { defining: "fall" },
  growth: [
    "sources: one laid a turn, each a mana of its colour every turn, and a mana stone more in each act after the first",
    "the floor: followers that stay, six of them",
    "growth: what a follower eats and what cards give it stays on it for the fight",
    "the deck: the cards she takes, and which of them she brings",
    "practice: a practised card does something its plain one does not",
    "keepsakes: each changes a rule for the run",
  ],
  scalesSaid: SCALES_SAID,
  archetypes: BUILDS,
  hub: ["the shop", "the Unknowns"],
  promises: [...PROMISES],
};
