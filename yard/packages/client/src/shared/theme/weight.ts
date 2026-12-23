// The figures' weight classes on the fight stage (yard/notes/motion-design.md 4.2) and the beats a class lengthens
// (4.10). The owner, 2026-12-07 (BRIEF 5.16): "I'd like better animations for the detective game that I have: some
// light idle animations and reaction animations for when they're being hit. Make it feel a little bit more alive, and
// the same for attacking." A rat, a man, Big Sal and the Ragman breathe, wind up, reach and take a hit each in their
// own way. Shared, because the timeline times a heavy enemy's act and a boss's fall from the same table the stage
// moves them by.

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

/** An enemy act's lead, its wind-up (ms at Normal): today's 100, a heavy enemy's 180 and a boss's 220 (named, 4.10). */
export const ACT_LEAD: Readonly<Record<Weight, number>> = { small: 100, medium: 100, heavy: 180, boss: 220 };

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

/** The hit pause a blow's attacker gives, against today's `hitStop` (4.2). */
const PAUSE_K: Readonly<Record<Weight, number>> = { small: 0.8, medium: 1, heavy: 1.2, boss: 1.25 };

/** A heavy blow's pause may run this long (named, 4.10: today's longest is 100). */
export const HEAVY_PAUSE_MAX = 140;

/** A heavy blow: 15 or more, or any blow by a heavy or boss attacker. It gets the longer pause, the stage punch and dust. */
export function heavyBlow(amount: number, attacker: Weight | null): boolean {
  return amount >= 15 || attacker === "heavy" || attacker === "boss";
}

/** How long attacker and victim hold at contact (4.7): today's `hitStop`, a small attacker's shorter, a heavy blow's up to 140. */
export function hitPause(amount: number, attacker: Weight | null): number {
  const m = skin.motion;
  if (heavyBlow(amount, attacker)) return Math.min(HEAVY_PAUSE_MAX, (m.hitStopBase + m.hitStopPerPoint * Math.max(0, amount)) * PAUSE_K[attacker ?? "medium"]);
  return hitStop(amount) * PAUSE_K[attacker ?? "medium"];
}

/** The pause a hit's window holds (durations.ts `hit`: 220 plus it): today's, or a heavy blow's longer one. Never shorter than today. */
export function windowPause(amount: number, attacker: Weight | null): number {
  return Math.max(hitStop(amount), hitPause(amount, attacker));
}

/** A killed enemy's fall (§8.5 `defeated` 400); a boss holds its defeat painting before it goes, 800 (named, 4.10). */
export function defeatMs(how: "killed" | "fled", w: Weight | null): number {
  return how === "fled" ? 350 : w === "boss" ? 800 : 400;
}

/**
 * When one who goes down is on the floor, in ms at Normal from the start of his fall: a figure goes over by its joints
 * this long (stage/director.ts). The thud of it falls there (audio/cues.ts).
 */
export const FALL_LANDS_MS = 340;
