// Cards no reward offers: pushed into his hand by what stands in the way, or given at a desk.

import type { ActionCardDef, CardDef, CardFace } from "../../../packages/core/src/index.ts";
import { cardId } from "../../../packages/core/src/index.ts";
import { limit } from "./words.ts";

export const LETTER = cardId("letter");
/** What the phishing mail slips in: it looks good, and says what it costs. */
export const PARCEL = cardId("parcel");
const given = (id: string, name: string, base: CardFace, upgraded = base, type: ActionCardDef["type"] = "skill"): ActionCardDef => ({ type, id: cardId(id), name, rarity: "special", archetype: "neutral", symbols: [], base, upgraded });
const skip = (...more: CardFace["effect"]): CardFace => ({ cost: 0, keywords: ["exhaust"], effect: [limit("later", 0), { op: "changeIntent", target: { sel: "chosen" }, to: "hesitate" }, ...more] });
const both = (f: CardFace): [CardFace, CardFace] => [f, f];
export const GIVEN: readonly CardDef[] = [
  given("letter", "Your Sleigh's Warranty", { cost: 1, keywords: ["exhaust"], effect: [] }),
  given("parcel", "You Have Won", ...both({ cost: 0, keywords: ["exhaust"], effect: [{ op: "damage", amount: 24, times: 1, target: { sel: "chosen" } }, limit("minutes", 6)] }), "attack"),
  // Out of the drawer: it stays until a vending machine takes it.
  { type: "junk", id: cardId("later"), name: "Later", rarity: "special", leaves: "shop" },
  { ...given("notest", "Take Out the Test", skip(), skip({ op: "draw", n: 1 })), mech: { limit: { says: ["A foe does nothing this turn. Next turn it does both moves.", "A foe does nothing this turn. Next turn it does both moves. Draw 1 card."] } as never } },
];

/** Putri's: every rare card once more, as one that stays as it is and stays in the deck. */
export const FOR_NOW = "_fornow";
export const forNow = (cards: readonly CardDef[]): CardDef[] => cards.filter((c) => c.rarity === "rare").map((c) => ({ ...c, id: cardId(`${c.id}${FOR_NOW}`), rarity: "special", kept: "every", oneForm: true }) as CardDef);
export const isForNow = (id: string): boolean => id.endsWith(FOR_NOW);
