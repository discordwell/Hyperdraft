// The picture of any card, by its id: its own where it is drawn, else an emblem read off what it does (emblem.ts), so a
// card added to the pack has a decent picture the day it is written.
//
// To draw one, add it under its id to the file of its plan. The kit's pen (kit.ts) keeps it in the style of the rest, and
// says where in the window the thing itself has to stand.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { ash } from "./ash.ts";
import { brine } from "./brine.ts";
import { emblem } from "./emblem.ts";
import { drawn, type Picture, type Plan } from "./kit.ts";
import { junk, start } from "./start.ts";
import { tide } from "./tide.ts";
import { wall } from "./wall.ts";
import { wick } from "./wick.ts";
import { wings } from "./wings.ts";

const plans: Readonly<Record<Plan, Readonly<Record<string, Picture>>>> = { wick, wall, ash, brine, tide, wings, start, junk };

/** Every card with a picture of its own, by the card's key: the id without `moth_`. */
export const pictures: ReadonlyMap<string, () => string> = new Map(
  Object.entries(plans).flatMap(([plan, shelf]) => Object.entries(shelf).map(([key, paint]) => [key, () => drawn(key, plan as Plan, paint)] as const)),
);

export function cardArt(card: CardDef): string {
  return pictures.get(card.id.replace("moth_", ""))?.() ?? emblem(card);
}
