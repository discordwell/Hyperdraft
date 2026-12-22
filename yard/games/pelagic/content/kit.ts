// Who comes to the whale: the run's kit, as followers with no card. What Maren did on the way down decides who is there:
// each piece stands on her side as Carmine's fight opens, in the order she met them, and those the floor has no room for
// join as places come free. A piece is worded and played as a card is, and is never in a deck, an offer or the shop.

import type { CardDef } from "../../../packages/core/src/index.ts";
import { cardDefOf } from "../mechanics/fall/data.ts";
import type { NamedCard } from "./cards.ts";
import { KIT } from "./keys.ts";
import { cost, follower } from "./pool/form.ts";

export type KitPiece = (typeof KIT)[number];
type Follower = Parameters<typeof follower>[0];

/** A follower that costs nothing and is the same at both tiers. */
const piece = (name: string, animal: string, body: Follower["body"], text: string, more: Pick<Follower, "keywords"> & { readonly rule?: readonly string[] } = {}): NamedCard => {
  const { rule = [], ...keywords } = more;
  const side = { text, rule };
  return follower({ name, animal, rarity: "special", cost: cost(0), body, ...keywords, plain: side, practised: side });
};

export const KIT_CARDS: Readonly<Record<KitPiece, NamedCard>> = {
  "kit-first": piece("The First Ones There", "grenadier", [1, 1], "Gulp 1.", { keywords: ["Gulp 1"] }),
  "kit-freed": piece("The Fish from the Net", "rockfish", [2, 2], "Each hit on it is 1 smaller.", { rule: ["static shell: 1"] }),
  "kit-sparks": piece("The Firefly Squid", "firefly squid", [1, 1], "Shoal. When it joins, Dazzle the biggest kin.", { keywords: ["Shoal"], rule: ["joins: dazzle(big_kin)"] }),
  // Fed in Act 2 he comes 3/3; the one who stays from Act 3's frozen pack comes 1/1.
  "kit-deserter": piece("The Squid Left Behind", "squid", [3, 3], "Shoal.", { keywords: ["Shoal"] }),
  "kit-deserter-late": piece("The Squid Left Behind", "squid", [1, 1], "Shoal.", { keywords: ["Shoal"] }),
  "kit-unfed": piece("The One That Hasn't Eaten", "giant isopod", [2, 4], "Gulp 4.", { keywords: ["Gulp 4"] }),
  "kit-pigs": piece("The Sea Pigs", "sea pigs", [1, 3], "Gulp 2.", { keywords: ["Gulp 2"] }),
};

/** How many bodies each piece stands as. */
export const KIT_BODIES: Readonly<Record<KitPiece, number>> = {
  "kit-first": 3,
  "kit-freed": 1,
  "kit-sparks": 1,
  "kit-deserter": 1,
  "kit-deserter-late": 1,
  "kit-unfed": 1,
  "kit-pigs": 2,
};

/** The pieces as core's cards, which is how the floor finds their data. */
export const KIT_DEFS: readonly CardDef[] = KIT.map((k) => cardDefOf(k, KIT_CARDS[k]));
