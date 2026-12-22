// Who comes to the whale (T4 unit hunts, 2026-12-19): the seven kit pieces of content/keys.ts `KIT`, each a content
// card keyed by its piece (the floor reads a piece's face from it, floor.ts `faceOfFollower`), as draft-2 11.4 writes
// them and synthesis 12 keeps them: they stand on Maren's side as Carmine's fight opens, up to the floor's six, and the
// rest join as places open (promise 30). Each is drawn as itself and named as the story names it (bible/story.ts
// `collectible`; LN2016).
//
// A piece is never in a deck: it costs nothing, has one face at both tiers, and its rarity is core's "special" (the
// cards a case adds), which no offer, shelf or lean deals. Two pieces are more than one body: the first ones there are
// three, the sea pigs two (`KIT_BODIES`), so the whole kit is nine.

import type { CardDef } from "../../../packages/core/src/index.ts";
import { cardDefOf } from "../mechanics/fall/data.ts";
import type { FallCard, FallFace, Keyword, Trigger } from "../mechanics/types.ts";
import type { NamedCard } from "./cards.ts";
import { KIT, STATUS } from "./keys.ts";

export type KitPiece = (typeof KIT)[number];

const shoal: Keyword = { kw: "shoal" };
const gulp = (n: number): Keyword => ({ kw: "gulp", n });
const shell = (n: number): Keyword => ({ kw: "shell", n });
/** When it joins, the biggest kin is Dazzled this round: the firefly squid's flash as the fight opens. */
const dazzles: Trigger = { when: "joins", does: [{ do: "daze", status: STATUS.dazzled, to: "biggestKin", n: 1 }] };

/** A follower that costs nothing, the same at both tiers (a piece is never practised). */
function body(power: number, toughness: number, more: Omit<FallFace, "cost" | "body"> = {}): FallCard {
  const face: FallFace = { cost: { generic: 0, pips: {} }, body: { power, toughness }, ...more };
  return { kind: "follower", faces: [face, face] };
}

const piece = (name: string, data: FallCard): NamedCard => ({ name, rarity: "special", line: "own", data });

/** The seven pieces, by key, as named cards (draft-2 11.4). */
export const KIT_CARDS: Readonly<Record<KitPiece, NamedCard>> = {
  // The crab and the bottom's crowd (fixed, every run from Act 3): three 1/1s with Gulp 1.
  "kit-first": piece("The First Ones There", body(1, 1, { keywords: [gulp(1)] })),
  "kit-freed": piece("The Fish from the Net", body(2, 2, { keywords: [shell(1)] })),
  "kit-sparks": piece("The Firefly Squid", body(1, 1, { keywords: [shoal], triggers: [dazzles] })),
  // Fed in Act 2 (The Slow One), he comes 3/3; the one who stays from Act 3's frozen pack comes 1/1 (LN2042).
  "kit-deserter": piece("The Squid Left Behind", body(3, 3, { keywords: [shoal] })),
  "kit-deserter-late": piece("The Squid Left Behind", body(1, 1, { keywords: [shoal] })),
  "kit-unfed": piece("The One That Hasn't Eaten", body(2, 4, { keywords: [gulp(4)] })),
  // Two 1/3s with Gulp 2.
  "kit-pigs": piece("The Sea Pigs", body(1, 3, { keywords: [gulp(2)] })),
};

/** How many bodies each piece stands as (draft-2 11.4): the first ones there three, the sea pigs two, the rest one. */
export const KIT_BODIES: Readonly<Record<KitPiece, number>> = {
  "kit-first": 3,
  "kit-freed": 1,
  "kit-sparks": 1,
  "kit-deserter": 1,
  "kit-deserter-late": 1,
  "kit-unfed": 1,
  "kit-pigs": 2,
};

/** The pieces' chassis cards, keyed by piece as the floor reads them. */
export const KIT_DEFS: readonly CardDef[] = KIT.map((k) => cardDefOf(k, KIT_CARDS[k]));
