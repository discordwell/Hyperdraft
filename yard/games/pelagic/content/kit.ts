// Who comes to the whale: the run's kit, as followers with no card. What Maren did on the way down decides who is there:
// each piece stands on her side as Carmine's fight opens, in the order she met them, and those the floor has no room for
// join as places come free. A piece is worded and played as a card is, and is never in a deck, an offer or the shop.

import type { CardDef } from "../../../packages/core/src/index.ts";
import { cardDefOf } from "../mechanics/fall/data.ts";
import type { NamedCard } from "./cards.ts";
import type { ActNumber, Kin } from "./foes.ts";
import { KIN_SPECS, kinKey } from "./foes.ts";
import type { KitPiece } from "./keys.ts";
import { ARM, KIN, KIT } from "./keys.ts";
import { cost, follower } from "./pool/form.ts";

type Follower = Parameters<typeof follower>[0];

/** A follower that costs nothing and is the same at both tiers. */
const piece = (name: string, animal: string, body: Follower["body"], text: string, more: Pick<Follower, "keywords"> & { readonly rule?: readonly string[] } = {}): NamedCard => {
  const { rule = [], ...keywords } = more;
  const side = { text, rule };
  return follower({ name, animal, rarity: "special", cost: cost(0), body, ...keywords, plain: side, practised: side });
};

export const KIT_CARDS: Readonly<Record<KitPiece, NamedCard>> = {
  "kit-first": piece("The First Ones There", "grenadier", [1, 1], ""),
  "kit-freed": piece("The Fish from the Net", "rockfish", [1, 2], "Each hit on it is 1 smaller.", { rule: ["static shell: 1"] }),
  "kit-sparks": piece("The Firefly Squid", "firefly squid", [1, 1], "Shoal. When it joins, Dazzle the biggest kin.", { keywords: ["Shoal"], rule: ["joins: dazzle(big_kin)"] }),
  // Fed in Act 2 he comes 1/2; the one who stays from Act 3's frozen pack comes 1/1.
  "kit-deserter": piece("The Squid Left Behind", "squid", [1, 2], "Shoal.", { keywords: ["Shoal"] }),
  "kit-deserter-late": piece("The Frozen Squid", "squid", [1, 1], "Shoal.", { keywords: ["Shoal"] }),
  "kit-unfed": piece("The One That Hasn't Eaten", "giant isopod", [1, 3], "Gulp 1.", { keywords: ["Gulp 1"] }),
  "kit-pigs": piece("The Sea Pigs", "sea pigs", [1, 2], ""),
};

/** The arm Maren gives (It Grows Back), as big as the trick makes it: who practised that has the practised one. */
const armSide = (bigger: string, rule: readonly string[]): { readonly text: string; readonly rule: readonly string[] } => ({
  text: `Quick. ${bigger}What hits Maren hits it too. Win while it stands, and she has it back.`,
  rule: [...rule, "reached: hurt(me,n)", "won: armback()"],
});
export const ARM_CARD: NamedCard = follower({
  name: "Maren's Arm", animal: "octopus", rarity: "special", cost: cost(0), body: [6, 6], keywords: ["Quick"],
  plain: armSide("", []),
  practised: armSide("2 bigger for each 10 health Maren lacks. ", ["static size: 2*(lacks//10)"]),
});

/** One of these is the same at both tiers, so there is nothing to practise. */
const oneForm = (def: CardDef): CardDef => (def.type === "junk" ? def : { ...def, oneForm: true });

/**
 * A kin that comes to her as a card: its body, and what a hit on it does, as it was with the hunt. What it did there round
 * and round it does not do for her: she gives it orders.
 */
const kinCard = (kin: Kin, act: ActNumber): CardDef => {
  const k = KIN_SPECS[kin];
  const words = [
    ...(k.shell === undefined ? [] : [{ text: `Each hit on it is ${k.shell} smaller.`, rule: [`static shell: ${k.shell}`] }]),
    ...(k.threads === undefined ? [] : [{ text: `What hits it or blocks it is Stung ${k.threads}.`, rule: [`struck: sting(it,${k.threads})`] }]),
  ];
  const card = piece(k.name, k.name.toLowerCase(), k.bodies[act - 1]!, words.map((w) => w.text).join(" "), { rule: words.flatMap((w) => w.rule) });
  return oneForm(cardDefOf(kinKey(kin, act), card));
};

/** The pieces of the kit and the kin as core's cards, a kin's under its own id: in no offer, no shop and no starting deck. */
export const KIT_DEFS: readonly CardDef[] = [
  ...KIT.map((k) => oneForm(cardDefOf(k, KIT_CARDS[k]))),
  oneForm(cardDefOf(ARM.key, ARM_CARD)),
  ...KIN.flatMap((k) => ([1, 2, 3] as const).map((act) => kinCard(k, act))),
];
