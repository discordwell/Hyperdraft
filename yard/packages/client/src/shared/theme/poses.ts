// Augie's poses as theme data (SPEC §8.2): which pose a moment shows, read from
// the card's content definition. The stage asks for `char/augie/<pose>`; the
// catalog swaps in a stand-in until the pose is drawn.
//
// owner 2026-12-02, BRIEF §1.6: playing a card shows the character acting;
// enemies have a couple of attack frames.

import type { AugiePose, CardDef } from "@yard/core";

export type { AugiePose };

/**
 * Every pose core names (content.ts `AugiePose`), the ninth, `force`, his shoulder to a door for a boot step on an
 * object (the maintainer's ruling 4, 2026-12-04), the tenth, `look`, standing and watching (art top-up 3). The record
 * makes a pose core adds fail the typecheck here.
 */
const POSE_ORDER: { readonly [P in AugiePose]: number } = { idle: 0, boot: 1, lens: 2, lips: 3, key: 4, book: 5, drink: 6, hurt: 7, force: 8, look: 9 };
export const AUGIE_POSES: readonly AugiePose[] = (Object.keys(POSE_ORDER) as AugiePose[]).sort((a, b) => POSE_ORDER[a] - POSE_ORDER[b]);

/** The pose a played card shows (SPEC §8.2's first five rows). */
export function playPose(def: CardDef, aimed: boolean): AugiePose {
  if (def.type === "attack") return "boot";
  if (def.type === "junk") return "idle";
  const ops = def.base.effect;
  if (ops.some((op) => op.op === "drink")) return "drink";
  if (aimed) return "lips";
  if (ops[0]?.op === "scry") return "lens";
  return "book";
}

/** What he strikes with where it is not his fist (stage/things.ts). */
export type ThingId = "gun" | "sap" | "bottle" | "plank" | "book" | "chair" | "cue" | "stick" | "candlestick" | "leg";

/** The cards he strikes with something in his hand, as their paintings have it (audio/blows.ts `CARD_BLOWS` has their sound). */
export const THING_OF: Readonly<Record<string, ThingId>> = {
  smoking_gun: "gun",
  blackjack: "sap",
  double_cross: "sap",
  needle_beer: "bottle",
  burned_bridges: "plank",
  bar_brawl: "chair",
  called_shot: "cue",
  lit_stick: "stick",
  the_murder_weapon: "candlestick",
  come_on_in: "leg",
  throw_the_book: "book",
  by_the_book: "book",
  paper_trail: "book",
  public_record: "book",
};

/** What he strikes with where the blow of a card lands on a later turn than it was played: Called Shot's is the one. */
export const OWED_THING: ThingId = "cue";
