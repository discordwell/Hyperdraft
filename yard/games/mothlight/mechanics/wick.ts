import type { CardDef, CardUid, EncSim, Mechanic } from "../../../packages/core/src/index.ts";
import { changeStacks, toHandOrDiscard } from "../../../packages/core/src/index.ts";
import { fireAtOnce } from "../../../packages/mechanics/src/case/steps.ts";

export const wickRule = "End your turn with exactly 1 energy to gain 2 Grit (+2 damage per hit for this fight).";
const options = () => [""];

/**
 * The card words the wick does (moth-pool-plan.md section 9): Relight takes back the card last Exhausted, Ebb Tide the
 * top of the discard pile, each into the hand (the discard pile when the hand is full). The card playing them is still
 * resolving, so neither finds itself.
 */
const TAKES: Readonly<Record<string, { readonly from: (es: EncSim) => CardUid | undefined; readonly says: string }>> = {
  relight: { from: es => es.enc.piles.exhausted.at(-1), says: "put the card you last Exhausted into your hand" },
  ebb: { from: es => es.enc.piles.discard.at(-1), says: "put the top card of your discard pile into your hand" },
};
const takeOf = (ev: string) => {
  const take = TAKES[ev];
  if (take === undefined) throw new Error(`the wick has no card word ${ev}`);
  return take;
};

/**
 * Words for the faces the renderer says badly, base and upgraded (moth-pool-plan.md section 4). They replace the face
 * everywhere, the hand too, so only a face with no number that changes in hand is worded here. Echo Chamber is not
 * (2026-12-13, the pool's check): worded, its hand number stopped showing the plays and the Grit before it.
 */
const WORDS: Readonly<Record<string, readonly [string, string]>> = {
  // Shorter than the renderer's 111 letters, which ran 39 px past the face in an eight-card hand at 1024 by 768
  // (2026-12-13, the pool's check).
  moth_pyre: [
    "Exhaust up to 2 cards from your hand. Gain 1 Grit for each Exhausted card. Exhaust.",
    "Exhaust up to 3 cards from your hand. Gain 1 Grit for each Exhausted card. Exhaust.",
  ],
  moth_shatter: ["Add 2 temporary Flashbulbs to your hand.", "Add 2 temporary upgraded Flashbulbs to your hand."],
  moth_tallow: ["Gain 5 Block. If you have no energy, gain 1 energy.", "Gain 8 Block. If you have no energy, gain 1 energy."],
};

export const wick: Mechanic = {
  id: "wick", role: "defining", secondWay: false, writes: ["statuses", "hand", "discard"], tuning: {},
  rules: [{ id: "wick.spark", text: wickRule }], check: () => [],
  hooks: {
    turnEnd(sim) {
      if (sim.enc.player.energy === 1) changeStacks(sim, { unit: "player" }, "grit", 2);
      // The chassis leaves "at the end of your turn" to the defining module; it fires after the wick's own check.
      fireAtOnce(sim, { on: "turnEnd" });
    },
  },
  cardOp: {
    apply(sim, _s, ev) {
      const uid = takeOf(ev).from(sim);
      if (uid !== undefined) toHandOrDiscard(sim, uid);
    },
    text: ev => takeOf(ev).says,
  },
  scales: () => [],
  cardText: (_game, card: CardDef, tier) => WORDS[card.id]?.[tier > 0 ? 1 : 0] ?? null,
  endTurn: {
    none: () => "", menu: options, cards: () => [], search: { seeds: options },
    problem: (_, payload) => payload === "" ? null : "The wick lights automatically.",
    name: () => "end turn (keep exactly 1 energy for +2 Grit)",
  },
};
