// The sign the fight draws for each word a foe says to the train (mechanics/types.ts `TrainEnemyEv`), whether the word's
// number stands beside it, and what each sign is called (`SIGN_SAYS`). The plate over the foe (table.tsx), the page's own
// account of it (facts.tsx), the glyphs' titles (glyphs.tsx) and the wiki's page of the foe, on its site (wiki/index.ts)
// and in the game (`moveSigns`), all read it here.
//
// No number for a word whose number is a hit's: while that hit lands, the core gives the word as an ordinary hit, with
// what it lands for (foe-words/rows.ts `hit`). Regression (played, 2026-12-22): a foe about to kick a carriage off showed
// the 48 it throws the brake for, which it does only from the front carriage.

import type { Content, EnemyDef } from "../../../packages/core/src/index.ts";
import type { HitGlyph, MechChips } from "../../../packages/wiki/src/intents.ts";
import { actionChips } from "../../../packages/wiki/src/intents.ts";
import type { BetOn } from "../mechanics/train/foe-words/bets.ts";
import type { FoeTrait, FoeWord } from "../mechanics/train/foe-words/rows.ts";
import type { FoeData } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";

/** What each sign of a foe's move is called, and what it means in a line. No two share a name: the wiki finds a sign's page by it. */
export const SIGN_SAYS = {
  hit: { title: "Hit", line: "It hits you for the number beside it. Your Block takes the hit first." },
  "car-hit": { title: "Hits a carriage", line: "It hits the carriage with the number on it. If any of the hit gets past your Block, the carriage is destroyed." },
  guard: { title: "Block", line: "It gains the number beside it in Block." },
  drag: { title: "Drag", line: "It adds the number beside it to your Drag." },
  board: { title: "Climbs aboard", line: "It climbs aboard one of your carriages, which then sits out." },
  hook: { title: "Hooks a carriage", line: "It takes one of your carriages off the train and holds it." },
  pull: { title: "Destroys your hardest hitter", line: "It destroys the carriage that hits hardest." },
  light: { title: "Sets a carriage alight", line: "It sets one of your carriages alight. That carriage activates twice next turn, then burns up, and its card comes back to your hand." },
  build: { title: "Builds a model", line: "It builds a model out of its own health, and hits you and your back carriage for the number beside it." },
  freeze: { title: "Makes a carriage sit out", line: "One of your carriages sits out once, as your next turn starts." },
  turn: { title: "Turns your train round", line: "Your back carriage becomes your front one, and the rest follow." },
  rob: { title: "Takes money", line: "It takes the number beside it from your money, if any of its damage reaches you." },
  halve: { title: "Halves your Heat", line: "You lose half of your Heat." },
  cast: { title: "Copies your carriages", line: "It casts a copy of each of your carriages. On its next turn each copy hits you for half the damage its carriage deals." },
  ash: { title: "Gives you Cinders", line: "It puts the number beside it in Cinders in your discard pile." },
  tip: { title: "Destroys the carriage under it", line: "It destroys the carriage it stands on." },
  cut: { title: "Destroys your back carriage", line: "It destroys your back carriage, if you Highball or go Wide open this turn." },
  kick: { title: "Destroys a carriage and moves up", line: "It destroys the carriage it stands on and climbs aboard the one ahead. From your front carriage it hits you instead." },
  bet: { title: "Bets on your damage", line: "Deal her as much damage this turn as she bets, and she loses that much health again and doesn't hit you. Deal less, and she hits you for what she bet." },
  "bet-block": { title: "Bets on your Block", line: "Have as much Block as she bets when your turn ends, and she loses that much health and doesn't hit you. Have less, and she hits you for what she bet." },
  bottle: { title: "Drinks what you leave", line: "Each bottle you drink makes him do this turn's act once more. Each one you leave he drinks himself: the number beside it is the Strength he gets, for the rest of the fight." },
  arrive: { title: "Calls in a helper", line: "While the helper stands, it hits you instead." },
} as const satisfies Readonly<Record<string, { readonly title: string; readonly line: string }>>;

export type SignName = keyof typeof SIGN_SAYS;

export type FoeSign = { readonly glyph: SignName; readonly number: boolean };

const SIGNS: Readonly<Record<FoeWord, FoeSign>> = {
  drag: { glyph: "drag", number: true },
  board: { glyph: "board", number: false },
  light: { glyph: "light", number: false },
  hook: { glyph: "hook", number: false },
  pull: { glyph: "pull", number: false },
  town: { glyph: "build", number: true },
  freeze: { glyph: "freeze", number: false },
  turn: { glyph: "turn", number: false },
  bill: { glyph: "hit", number: true },
  pack: { glyph: "hit", number: true },
  crash: { glyph: "hit", number: true },
  rob: { glyph: "rob", number: true },
  halve: { glyph: "halve", number: false },
  ash: { glyph: "ash", number: true },
  cast: { glyph: "cast", number: true },
  copies: { glyph: "hit", number: true },
  serve: { glyph: "hit", number: true },
  tip: { glyph: "tip", number: false },
  cut: { glyph: "cut", number: false },
  kick: { glyph: "kick", number: false },
  call: { glyph: "arrive", number: false },
  bet: { glyph: "bet", number: true },
  cure: { glyph: "guard", number: true },
  drinks: { glyph: "bottle", number: true },
};

/** A word's sign, whatever carriage it names after its colon ("board:rear"); null for a word that is no foe's. */
export const foeSign = (ev: string): FoeSign | null => (SIGNS as Readonly<Record<string, FoeSign | undefined>>)[ev.split(":")[0]!] ?? null;

/** The sign of a bet, by what it is on (foe-words/bets.ts). */
export const BET_SIGNS: Readonly<Record<BetOn, SignName>> = { damage: "bet", block: "bet-block" };

/** The number that stands beside a word's sign, or null for none. */
export const signNumber = (ev: string, n: number): number | null => (n > 0 && (foeSign(ev)?.number ?? true) ? n : null);

/** The core's own parts of a move by the signs the fight draws them with; a status goes by its id. */
export const PART_GLYPHS: Readonly<Record<string, string>> = { hit: "hit", block: "guard" };

/** What follows the number of a word that hits once for that much of each thing it counts. */
export const FOR_EACH: Readonly<Record<string, string>> = { bill: " a carriage", pack: " each", copies: " and the copies", serve: " a place", drinks: " a bottle" };

/** The chips the wiki draws for a foe's word to the train: the fight's sign and its number. */
export const mechChips: MechChips = (op) => {
  const sign = op.id === TRAIN ? foeSign(op.ev) : null;
  if (sign === null) return [];
  const n = signNumber(op.ev, typeof op.n === "number" ? op.n : 0);
  return [{ glyph: sign.glyph, n: n === null ? "" : `${n}${FOR_EACH[op.ev] ?? ""}`, family: sign.glyph === "build" ? "board" : "harm" }];
};

/** A hit on a carriage has a sign of its own (`car:rear`, `car:front`, `car:mine`). */
export const hitGlyph: HitGlyph = (flags) => (flags.some((f) => f.startsWith("car:")) ? "car-hit" : null);

/** Each move of a foe by its name, with its signs and their numbers as the fight draws them: the wiki's page of the foe in the game; `hard`, with Hard's numbers. */
export const moveSigns = (content: Content, foe: EnemyDef, hard = false): readonly { readonly of: string; readonly signs: readonly { readonly glyph: string; readonly n: string }[] }[] =>
  foe.pattern.actions.map((a) => ({
    of: a.name,
    signs: actionChips(content, hard && a.hardEffect !== undefined ? { ...a, effect: a.hardEffect } : a, mechChips, hitGlyph).map(({ part, n }) => ({ glyph: part.part === "mech" ? part.glyph : part.part === "status" ? part.status : (PART_GLYPHS[part.part] ?? "act"), n })),
  }));

/** The moon behind a foe, dark, half and full: the light his hits taken count by (types.ts `FoeData.moon`). */
export type MoonGlyph = "moon-dark" | "moon-half" | "moon-full";
const MOONS: readonly { readonly glyph: MoonGlyph; readonly title: string }[] = [
  { glyph: "moon-dark", title: "Dark moon" },
  { glyph: "moon-half", title: "Half moon" },
  { glyph: "moon-full", title: "Full moon" },
];

/** The badge of each thing a foe has of its own, on its plate for as long as it stands: its sign and its name. Its rule is the row's (foe-words/rows.ts `FoeTraitRow`). */
export const TRAIT_SIGNS: Readonly<Record<FoeTrait, { readonly glyph: "in-the-way" | "unread" | "air" | "pricks" | "twice" | "quick" | "parting" | "sings" | "behind" | "past" | "mends" | "mad" | "cows" | "arrive" | "then" | "house" | "hook" | "bursts" | "flee" | "beside" | MoonGlyph; readonly title: string }>> = {
  inWay: { glyph: "in-the-way", title: "In the way" },
  smoke: { glyph: "unread", title: "In the smoke" },
  air: { glyph: "air", title: "In the air" },
  pricks: { glyph: "pricks", title: "Pricks" },
  flees: { glyph: "flee", title: "Won't fight alone" },
  twice: { glyph: "twice", title: "Two moves a turn" },
  quick: { glyph: "quick", title: "Moves before a Highball" },
  parting: { glyph: "parting", title: "Moves before it falls" },
  sings: { glyph: "sings", title: "Never falls while it sings" },
  behind: { glyph: "behind", title: "More wait behind" },
  past: { glyph: "past", title: "Strength gets past Block" },
  mends: { glyph: "mends", title: "Mends its models" },
  mad: { glyph: "mad", title: "Goes mad" },
  herd: { glyph: "cows", title: "Don't hurt them" },
  calls: { glyph: "arrive", title: "Calls for help" },
  then: { glyph: "then", title: "Fights on" },
  // On its bar at half, not among its badges (table.tsx `barMarkOf`).
  throws: { glyph: "house", title: "Throws a house" },
  keeps: { glyph: "hook", title: "Keeps carriages" },
  bursts: { glyph: "bursts", title: "Bursts" },
  beside: { glyph: "beside", title: "Beside you" },
  // As it is drawn off a fight; in one, the moon as it stands (`traitSign`).
  moon: { glyph: "moon-full", title: "The moon behind him" },
};

/** What stands beside the sign of a thing a foe has of its own, as it is now: its number, or what a hit on it counts by; null for one with none. */
export const traitNumber = (t: FoeTrait, data: FoeData): number | string | null => (t === "bursts" ? data.bursts!.at : t === "sings" ? data.sings!.health : t === "behind" ? data.behind! : t === "beside" ? data.beside!.n : t === "moon" && data.moon!.now !== undefined ? `×${data.moon!.now}` : null);

/** The sign of a thing a foe has of its own, as it is now: the moon's by its light. */
export const traitSign = (t: FoeTrait, data: FoeData): (typeof TRAIT_SIGNS)[FoeTrait] => (t === "moon" && data.moon!.now !== undefined ? MOONS[data.moon!.now]! : TRAIT_SIGNS[t]);
