// The signs the fight draws that are no word of the game's and no part of a foe's move (the wiki lists those by itself):
// what a foe has of its own, on its plate, and how the turn will go. Each with what it is called, what it says, where the
// rest of it stands, and in two to five words what somebody sees who does not know it (`looks`; those of the other signs
// are entries.ts `SIGN_LOOKS`). Regression (a stranger's look, 2026-12-24): the wing over the Vulture and the hourglass on
// a carriage were in the wiki under no name.

import type { SignEntry } from "../../../packages/wiki/src/entries.ts";
import { SIGN_SAYS, TRAIT_SIGNS } from "../client/foe-signs.ts";
import type { FoeKey } from "../content/keys.ts";
import { FOE_KEYS } from "../content/keys.ts";
import type { FoeTrait } from "../mechanics/train/foe-words/rows.ts";
import { traitsOf } from "../mechanics/train/foe-words/table.ts";
import { HARD } from "../content/foes.ts";
import { traitOnBoth } from "./parts.ts";

/** What each drawing of a thing a foe has of its own looks like. Absent: it is the drawing of a word or of a move, and found by that. */
const TRAIT_LOOKS: Readonly<Partial<Record<FoeTrait, string>>> = {
  air: "a wing, a feather",
  pricks: "barbed wire, an asterisk",
  flees: "an arrow and a bar",
  twice: "two horseshoes, two arches",
  mends: "a hammer, a mallet",
  mad: "a jaw, sharp teeth",
  then: "two hearts",
  throws: "a building with a chimney",
  bursts: "lightning in an open ring",
  beside: "two boxes, one filled",
  quick: "a horseshoe, a signal ball",
  parting: "a horseshoe and a skull",
  sings: "two notes of music",
  behind: "a paw, a dog's foot",
};

/** The first foe that has it, as the acts bring them. Hard has every one; a few are Hard's alone. */
const whose = (t: FoeTrait): FoeKey => FOE_KEYS.find((k) => traitsOf(HARD[k].data).includes(t))!;
const under = (head: string, all: readonly SignEntry[]): SignEntry[] => all.map((s) => ({ ...s, under: head }));
const MOON = `e:${whose("moon")}` as const;

export const signs: readonly SignEntry[] = [
  { sign: "bet-block", name: SIGN_SAYS["bet-block"].title, line: SIGN_SAYS["bet-block"].line, to: "e:riverboat_queen", looks: "a shield in a wheel" },
  ...under("What a foe has of its own", [
    ...Object.entries(TRAIT_LOOKS).map(([t, looks]): SignEntry => {
      const foe = whose(t as FoeTrait);
      return { sign: TRAIT_SIGNS[t as FoeTrait].glyph, name: TRAIT_SIGNS[t as FoeTrait].title, line: traitOnBoth(foe, t as FoeTrait), to: `e:${foe}`, looks };
    }),
    { sign: "moon-dark", name: "Dark moon", line: "Nothing can hurt him this turn.", to: MOON, looks: "a ring with two dots" },
    { sign: "moon-half", name: "Half moon", line: "He takes your damage as it is.", to: MOON, looks: "a circle, left side filled" },
    { sign: "moon-full", name: "Full moon", line: "He takes double damage.", to: MOON, looks: "a disc with two holes" },
  ]),
  ...under("How the turn will go", [
    { sign: "falls", name: "Falls", line: "End your turn now, and the foe it is on falls.", to: "t:end-of-turn", looks: "a skull, a bull's head" },
    { sign: "later", name: "Next turn", line: "What stands beside it is for your next turn, not for this one.", to: "t:next-turn", looks: "an hourglass, a sand timer" },
    { sign: "ever", name: "Every turn", line: "What stands beside it is so in every turn from the next one on.", to: "t:start-of-turn", looks: "a figure eight, infinity" },
    { sign: "hand", name: "Hand", line: "That many cards come to your hand, or come back to it.", to: "t:extra-card", looks: "a fan of three cards" },
    { sign: "no-hand", name: "No hand", line: "You draw no hand as your next turn starts.", to: "t:start-of-turn", looks: "three cards crossed out" },
    { sign: "passes", name: "Passes", line: "Your train activates that many times as your next turn starts.", to: "t:pass", looks: "a curved arrow over wheels" },
    { sign: "play-line", name: "Play line", line: "The carriage it is on does its card's Play line.", to: "t:play", looks: "a torn card, a ticket" },
    { sign: "change", name: "Hand and train change places", line: "Your hand and your train change places.", to: "t:swap", looks: "arrows up and down, wheels" },
    { sign: "label", name: "Stays for the next fight", line: "When you win, the carriage it is on starts the next fight coupled.", to: "c:carry_on", looks: "a luggage label" },
    { sign: "hire", name: "Joins your train", line: "When the foe it is on falls, it joins your train and hits for you.", to: "c:youre_hired", looks: "a cap, a hat" },
  ]),
];
