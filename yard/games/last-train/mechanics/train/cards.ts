// A card kind as the content writes it (`CardRow`), and what is made of it: the kind with what its acts say of it (whether
// it attacks, whether it is aimed), and the chassis card, whose face hands the card to the train. The rows are content/
// cards/, one file for each build; words.ts says them, worth.ts prices them.
//
// What every card keeps: its Play is worth two to three activations of its Couple side, so a card laid on turn 1 or 2 pays
// more than the card played; a payoff that reads a stock spends it; an upgrade changes what multiplies.
//
// The owner's eight (LN216, LN217) keep his sentences on their Couple sides at tier 0: `OWNER_WORDS`. A number of his
// moves only on evidence, with the reason beside it.

import type { ActionCardDef, CardFace, JunkCardDef } from "../../../../packages/core/src/index.ts";
import type { Act, ActKind, ActOf, ByTier, CardData } from "../types.ts";
import { TRAIN, flatActs, heldBy } from "../types.ts";
import type { CardKey } from "../../content/keys.ts";
import { BOTTLES, BOTTLE_KEYS, BOXCAR, CARDS, CARD_KEYS, CINDER, bottle, card } from "../../content/keys.ts";
import type { BottleKey } from "../../content/keys.ts";

/** A card as the content writes it: its name and rarity ("special": no run is offered it any more, and whoever holds one keeps it), its cost at each tier, and its train data (types.ts `CardData`) but for its key, which is the row's. */
export type CardRow = Omit<CardData, "key"> & { readonly name: string; readonly rarity: "starter" | "common" | "uncommon" | "rare" | "special"; readonly cost: ByTier<number> };
export type CardRows = Readonly<Record<string, CardRow>>;

/** A kind: its row, whether it is an attack (its Play side hits), and whether its Play side is aimed at a foe at each tier. */
export type Kind = CardRow & { readonly attack: boolean; readonly aimed: ByTier<boolean> };

/** An act that needs the foe the player picks on a Play side: what it does to one foe that is not a hit, for a hit with none lands where the train aims. */
export const needsTarget = (a: Act): boolean => ((a.do === "flag" || a.do === "rattle" || a.do === "strength" || a.do === "throwOff") && a.to === undefined) || a.do === "again";
/** An act a Play side does to its target. */
export const aimsAtTarget = (a: Act): boolean => needsTarget(a) || (a.do === "hit" && a.to === undefined);

/** The acts a Play side does as it is played, those inside another included: what it leaves to hear later (`on`) is none of them. */
export const doneAsPlayed = (acts: readonly Act[]): Act[] => acts.flatMap((a) => (a.do === "on" ? [] : [a, ...doneAsPlayed(heldBy(a))]));

function kindOf(row: CardRow): Kind {
  const [base, upgraded] = [doneAsPlayed(row.played[0]), doneAsPlayed(row.played[1])];
  return { ...row, attack: base.some((a) => a.do === "hit"), aimed: [base.some(aimsAtTarget), upgraded.some(aimsAtTarget)] };
}

/** The game's card kinds. */
export const KINDS: Readonly<Record<CardKey, Kind>> = Object.fromEntries(CARD_KEYS.map((key) => [key, kindOf(CARDS[key])])) as Record<CardKey, Kind>;

/**
 * The first act of a kind on a side of a card, those inside another act included: where a page, an example or a test reads
 * a number of the card. `tier`: as printed, or upgraded. A card that has none of it fails by name.
 */
export function actOf<K extends ActKind>(key: CardKey, side: "played" | "coupled", kind: K, tier: 0 | 1 = 0): ActOf<K> {
  const found = flatActs(KINDS[key][side][tier]).find((a) => a.do === kind);
  if (found === undefined) throw new Error(`${key}'s ${side} side has no ${kind}`);
  return found as ActOf<K>;
}

/**
 * The owner's words for his eight cards' Coupled faces at tier 0, exactly as he gave them (LN216, LN217). The train's
 * words (words.ts) give these sides these words, and promise 14's example holds them to this table.
 */
export const OWNER_WORDS: Readonly<Partial<Record<CardKey, string>>> = {
  // 2026-12-13, LN216 (example, loose; built first exactly as given): "Coal Shovel: Generate 2 Heat."
  // 2026-12-22: 3, not 2. At 2 and 12 the three cards of his pitch lost to a pile of plain ones (80 to 90 at the start of Act 2; 94 so).
  coal_shovel: "Generate 3 Heat.",
  // 2026-12-13, LN216: "Steam Hammer: Spend 2 Heat to deal 12 damage."
  // 2026-12-22: 16, not 12, as above.
  steam_hammer: "Spend 2 Heat to deal 16 damage.",
  // 2026-12-13, LN216: "Salvage Crew: Whenever a carriage deals damage, draw a card."
  salvage_crew: "Whenever a carriage deals damage, draw a card.",
  // 2026-12-13, LN217: "Double Shift: Activate the preceding carriage again."
  double_shift: "Activate the preceding carriage again.",
  // 2026-12-13, LN217: "Dead Man's Switch: When this carriage is destroyed, activate every other carriage."
  dead_mans_switch: "When this carriage is destroyed, activate every other carriage.",
  // 2026-12-13, LN217: "Runaway Boiler: Double your Heat. Take 1 damage for every 5 Heat remaining at end of turn."
  runaway_boiler: "Double your Heat. Take 1 damage for every 5 Heat remaining at end of turn.",
  // 2026-12-13, LN217: "Dining Car: Whenever you draw your third card this turn, gain 1 energy."
  dining_car: "Whenever you draw your third card this turn, gain 1 energy.",
  // 2026-12-13, LN217: "Coupling Rod: Swap two carriages. Activate both."
  coupling_rod: "Swap two carriages. Activate both.",
};

/** A kind's chassis face at a tier: its cost, and the one operation that hands the card to the train (aimed where its Play side is). */
function faceAt(k: Kind, tier: 0 | 1): CardFace {
  const op = { op: "mech" as const, id: TRAIN, ev: "play", n: 0 };
  return { cost: k.cost[tier], keywords: [], effect: [k.aimed[tier] ? { ...op, target: { sel: "chosen" as const } } : op] };
}

/** Whether an act makes Heat, grows it or answers for it, or only says when: a card of these alone does nothing until another spends Heat. */
const makesHeat = (a: Act): boolean =>
  a.do === "heat" || a.do === "boiler" || (a.do === "multiply" && a.what === "heat") || (a.do === "activate" && a.who === "heaters") || (a.do === "while" && a.what === "moreHeat") || a.do === "on" || a.do === "if" || a.do === "burn";
/** Whether an act is paid for by Heat: it spends some, or hits by what was made. */
const paysForHeat = (a: Act): boolean => (a.do === "spend" && a.what === undefined) || (a.do === "hit" && (a.per === "heatRun" || a.per === "heatTurn"));

/** What core's offers read of a kind (core CardDef `onlyMakes`, `spends`), from the acts of its faces: whether Heat is all it makes, and whether it is one that Heat is made for. */
function heatOf(k: Kind): Pick<ActionCardDef, "onlyMakes" | "spends"> {
  const acts = [...k.played, ...k.coupled].flatMap(flatActs);
  if (acts.some(paysForHeat)) return { spends: ["heat"] };
  return acts.every(makesHeat) ? { onlyMakes: "heat" } : {};
}

/** The card definition a row makes: both chassis faces, and its train data. */
export function cardOf(key: string, row: CardRow): ActionCardDef {
  const { name, rarity, cost: _cost, ...data } = row;
  const k = kindOf(row);
  return {
    id: card(key as CardKey),
    name,
    rarity,
    archetype: rarity === "starter" ? "starter" : "neutral",
    type: k.attack ? "attack" : "skill",
    symbols: [],
    base: faceAt(k, 0),
    upgraded: faceAt(k, 1),
    ...heatOf(k),
    mech: { [TRAIN]: { key, ...data } satisfies CardData },
  } as ActionCardDef;
}

/** The card definition of a kind of the game. */
export const cardDefOf = (key: CardKey): ActionCardDef => cardOf(key, CARDS[key]);

/** The Cinder (3.6): junk, gone when the fight ends. Its words are the train's (words.ts). */
export const CINDER_DEF: JunkCardDef = {
  type: "junk",
  id: CINDER,
  name: "Cinder",
  rarity: "special",
  leaves: "encounter",
};

/** An empty boxcar: made on the train as a fight starts, a dead carriage, and gone once it is off it (port.ts). Its words are the train's (words.ts). */
export const BOXCAR_DEF: JunkCardDef = {
  type: "junk",
  id: BOXCAR,
  name: "Boxcar",
  rarity: "special",
  leaves: "encounter",
};

/** The card definition of a bottle: free, the same at both tiers, never offered (`special`), and with nothing on its Couple side. */
function bottleDefOf(key: BottleKey): ActionCardDef {
  const { name, paint, played } = BOTTLES[key];
  const def = cardOf(key, { name, paint, played, rarity: "common", cost: [0, 0], coupled: [[], []] });
  return { ...def, id: bottle(key), rarity: "special", mech: { [TRAIN]: { ...(def.mech![TRAIN] as object), bottle: true } } };
}

/** Every card the pack deals, then those no deck holds: the Cinder, the boxcar and the bottles. */
export const CARD_DEFS: readonly (ActionCardDef | JunkCardDef)[] = [...CARD_KEYS.map(cardDefOf), CINDER_DEF, BOXCAR_DEF, ...BOTTLE_KEYS.map(bottleDefOf)];
