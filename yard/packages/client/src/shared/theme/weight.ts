// The figures' weight classes on the fight stage (yard/notes/motion-design.md 4.2) and the beats a class lengthens
// (4.10). The owner, 2026-12-07 (BRIEF 5.16): "I'd like better animations for the detective game that I have: some
// light idle animations and reaction animations for when they're being hit. Make it feel a little bit more alive, and
// the same for attacking." A rat, a man, Big Sal and the Ragman breathe, wind up, reach and take a hit each in their
// own way. Shared, because the timeline times a heavy enemy's act and a boss's fall from the same table the stage
// moves them by.

import type { Fells } from "../timeline/blows.ts";
import { hitStop, skin } from "./skin.ts";

export type Weight = "small" | "medium" | "heavy" | "boss";

/** By the figure's id (an enemy's, or the art it is drawn as); anyone not named is medium, a boss or a swarm by role. */
const BY_ID: Readonly<Record<string, Weight>> = {
  sewer_rat: "small",
  pale_crawler: "small",
  big_sal: "heavy",
  bouncer: "heavy",
  picket_captain: "heavy",
  peacoat: "heavy",
  gus: "heavy",
  penhallow: "heavy",
  sandhog: "heavy",
  ragman: "boss",
  dunne: "boss",
  hale: "boss",
  // Act 2's (Her Mark 4b): its Hale and Pale Crawler as the kinds they are drawn as; the diver lumbers in his brass.
  mayor_hale: "boss",
  pale_crawler_act2: "small",
  diver: "heavy",
  augie_diver: "heavy",
  // Act 3's (Her Mark 4c, W13): Graves is the butler's weight, a big man in service; Ashworth and his Reflection bosses.
  graves: "heavy",
  ashworth: "boss",
  ashworths_reflection: "boss",
};

export function weightOf(id: string, role = ""): Weight {
  return BY_ID[id] ?? (role === "boss" ? "boss" : role === "swarm" ? "small" : "medium");
}

/** How long each class winds up a blow, ms at Normal: the lead of an enemy's act that strikes. */
export const ACT_LEAD: Readonly<Record<Weight, number>> = { small: 160, medium: 160, heavy: 240, boss: 300 };

/** From this many points a blow is a hard one, whoever strikes it. */
export const HARD = 15;

/** The wind-up of a hard blow by anyone, and of a shot: the arm comes level and is still before it. */
export const HARD_LEAD = 240;

/** The lead of an act that strikes nobody: a step into the light and a brace. */
export const BRACE_LEAD = 120;

/** Augie winds up while his card flies into his hand (durations.ts `CARD_TO_HAND`); a hard blow of his takes this much longer. */
export const AUGIE_HARD = 90;

/** An act's lead by its actor's class and the points of its first blow; null for an act that strikes nobody. */
export function actLead(w: Weight, points: number | null): number {
  return points === null ? BRACE_LEAD : Math.max(ACT_LEAD[w], points >= HARD ? HARD_LEAD : 0);
}

/**
 * An enemy whose blow cannot reach Augie from where it stands steps out of the row to striking distance as its act
 * begins, strikes, and walks home (2026-12-07, the owner's ask, BRIEF 5.16: "the same for attacking"; BRIEF 5.4: staging
 * must make sense. The second pass's look found blows from the back of the row landing 300 to 700 px short of Augie).
 * Its act's lead grows by the steps' time, named here by class: `base` ms for any step out, and one ms for every `pace`
 * px it covers at 1440 wide: a dash in two or three steps, as Augie goes to the enemy his Attack is aimed at (about 170
 * ms for 300 to 500 px). A man covers 300 px in 143 ms and 700 in 254; a heavy 300 in 180; a boss 300 in 197; a rat
 * scurries. A blow that reaches from where it stands grows nothing.
 */
export const STEP_OUT: Readonly<Record<Weight, { readonly base: number; readonly pace: number }>> = {
  small: { base: 50, pace: 4 },
  medium: { base: 60, pace: 3.6 },
  heavy: { base: 80, pace: 3 },
  boss: { base: 90, pace: 2.8 },
};

/** How long a figure of class `w` takes to step out `px` (at 1440 wide) toward its victim, in ms at Normal; 0 for none. */
export function stepOutMs(w: Weight, px: number): number {
  return px <= 0 ? 0 : Math.round(STEP_OUT[w].base + px / STEP_OUT[w].pace);
}

/** A heavy blow: a hard one, or any blow by a heavy or boss attacker. It gets the longer stop, the stage punch and dust. */
export function heavyBlow(amount: number, attacker: Weight | null): boolean {
  return amount >= HARD || attacker === "heavy" || attacker === "boss";
}

/** What else a blow is, beside its points and its striker's class. */
export type Struck = { readonly whole?: boolean; readonly shot?: boolean; readonly fells?: Fells | null };

/** The stop at contact, ms: never under `least`; a heavy blow's from `heavy` to `most`; `kill` more for one that fells a foe. */
export const STOP = { least: 80, heavy: 120, most: 140, kill: 40, last: 200, huge: 200, augie: 220 } as const;

/** From this many points a blow is as large as one gets: everything stops, and the lamp dips under it. */
export const HUGE = 40;

/** How far a blow of `amount` is from a hard one to the largest, 0 to 1: what it jolts, throws and marks grows by it. */
export const beyondHard = (amount: number): number => Math.min(1, Math.max(0, (amount - HARD) / (HUGE - HARD)));

/**
 * How long striker and struck hold still at contact: 40 ms and 6 a point (skin.ts `hitStop`), longer for a heavy
 * blow or a shot, longest for the one that ends the fight or fells Augie. One wholly stopped by Block is shorter.
 */
export function stopOf(amount: number, attacker: Weight | null, of: Struck = {}): number {
  if (of.fells === "augie") return STOP.augie;
  if (of.fells === "last") return STOP.last;
  if (amount >= HUGE && of.whole !== true) return STOP.huge;
  const { hitStopBase, hitStopPerPoint } = skin.motion;
  const stop = attacker === "boss" ? STOP.most : heavyBlow(amount, attacker) || of.shot === true ? Math.min(STOP.most, Math.max(STOP.heavy, hitStopBase + hitStopPerPoint * amount)) : hitStop(amount);
  return Math.max(STOP.least, of.whole === true ? 0.7 * stop : stop) + (of.fells === "foe" ? STOP.kill : 0);
}

/** A hit of this much or more that gets through puts Augie on one knee, where his stagger is painted (art top-up 4); a lost fight puts him there, and he is down in so long. */
export const STAGGER_AT = 15;
export const KNEE_MS = 120;

/** How far the picture jolts at a blow, px at 1440 wide: nothing for a small one, and from a hard one on the more the harder. */
export function joltOf(amount: number, attacker: Weight | null, of: Struck = {}): number {
  const hard = 8 + 8 * beyondHard(amount);
  if (attacker === "boss" || of.fells === "augie") return Math.max(10, hard);
  if (heavyBlow(amount, attacker) || of.shot === true || of.fells === "last") return hard;
  return amount >= 10 ? 4 : 0;
}

/** How large the number of a loss stands at the chest it was struck from, px at 1440 wide. Augie's own is a third larger: 4 of his 70 is worth more than 4 of a thug's 32. */
export const lossSize = (n: number, his = false): number => Math.min(110, 34 + 1.5 * n) * (his ? 1.35 : 1);

/**
 * When one who goes down is on the floor, in ms at Normal from the start of his fall: a figure goes over by its joints
 * this long (stage/director.ts). The thud of it falls there (audio/cues.ts).
 */
export const FALL_LANDS_MS = 340;

/** A boss is beaten and does not go down at once: he hangs, his knees giving, and then goes; he lands this long after the stop. */
export const BOSS_LANDS_MS = 700;
