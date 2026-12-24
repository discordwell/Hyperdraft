// The ash's examples. Owed, by id:
// - cinders-in-pan (ash.throw, promise 10: a Highball that activates three carriages drops three Cinders into the ash pan,
//   and the next hand is five real cards);
// - pan-shuffled-in (ash.shuffle's `shuffle`: as the discard pile is shuffled into the draw pile, the pan's Cinders go in with
//   it, and the draw may take them);
// - pan-after-hand (ash.hand: a card that burns a Cinder takes the hand's, and with none there the pan's);
// - cinder-burns (ash.burn, promise 10: a Cinder in the hand as the turn ends burns away for 2 health);
// - cinders-gone (ash.gone, promise 10: Cinders are gone from the deck when the fight ends);
// - ash-apart (ash.apart, promise 11: a Highball's Cinders change no carriage, no Heat and no Drag).
//
// Each plays the Yard Bull's fight (content/foes.ts: a hit, then 1 Drag and a hit, then a harder hit, each 1 harder than
// the last), on Regular through the real `step`, at the pack's numbers, the deck dealt in its listed order. A Cinder
// that comes out of the pan has no label: a check names it by its uid ("#14"), the next uid after the deck's. The ash's numbers are mechanics/ash/tuning.ts's; a Highball costs 1 energy
// (mechanics/train/tuning.ts).
//
// What the ash does is read by its events (`dropped` into the pan, `tipped` out of it by a shuffle, `burned` as the turn
// ends), by its view (`observed ash pan` and `held`: the Cinders in the pan and in the hand), and by the piles.

import type { DeckEntry, ModuleExample } from "../../../packages/core/src/index.ts";
import type { CardKey } from "../content/keys.ts";
import { CINDER, card, fight } from "../content/keys.ts";
import { FOES } from "../content/foes.ts";
import { ASH_TUNING } from "../mechanics/ash/tuning.ts";

/** A deck card: its label and its kind, at its first face. */
const deal = (label: string, key: CardKey): DeckEntry => ({ label, card: card(key), upgraded: false });

/** The health a held Cinder burns for. */
const BURN = ASH_TUNING.burn;

const base = { difficulty: "regular", hp: 80, gold: 0, relics: [], flags: [], picks: [] } as const;
/** The Yard Bull alone. */
const GATE = { ...base, case: fight("a1_gate"), enemies: { Bull: 1 } } as const;

/** The starter: five Braces, then five Headbutts. */
const TEN: readonly DeckEntry[] = [
  deal("B1", "brace"), deal("B2", "brace"), deal("B3", "brace"), deal("B4", "brace"), deal("B5", "brace"),
  deal("H1", "headbutt"), deal("H2", "headbutt"), deal("H3", "headbutt"), deal("H4", "headbutt"), deal("H5", "headbutt"),
];
/** The starter and five Headbutts more: three hands, with no shuffle. */
const FIFTEEN: readonly DeckEntry[] = [...TEN, deal("H6", "headbutt"), deal("H7", "headbutt"), deal("H8", "headbutt"), deal("H9", "headbutt"), deal("H10", "headbutt")];

/** The starter with two Cinders on top. */
const BURN_DECK: readonly DeckEntry[] = [{ label: "Ash1", card: CINDER, upgraded: false }, { label: "Ash2", card: CINDER, upgraded: false }, ...TEN];
/** What the Yard Bull's three moves take with no Block: each hit 1 harder than its row says for each move before it. */
const BULL_HITS = [0, 1, 2].map((i) => FOES.yard_bull.cycle[i]!.does.flatMap((d) => ("hit" in d ? [d.hit] : []))[0]! + i) as unknown as readonly [number, number, number];

/** Three Braces laid on carriages 1 to 3 at the end of turn 1: the train the Highballs activate. */
const LAY_THREE = { act: { do: "endTurn", payload: "{B1}@1,{B2}@2,{B3}@3" } } as const;
/** An end of the turn with a Highball and no lay. */
const HIGHBALL = { act: { do: "endTurn", payload: ":hb" } } as const;
/** What a Highball of the three Braces activates, carriage 1 first. */
const THREE_RUN = ["B1@0:0", "B2@1:0", "B3@2:0"];

// ash.throw (promise 10): turn 2's Highball activates the three carriages. Three Cinders drop into the pan, and turn 3's hand
// is the five cards left in the draw pile.
const CINDERS_IN_PAN: ModuleExample = {
  id: "cinders-in-pan",
  title: "A Highball that activates three carriages drops three Cinders into your ash pan, and your next hand is five cards of your own",
  teaches: [],
  setup: { ...GATE, deck: FIFTEEN, shuffles: [["B1", "B2", "B3", "H1", "H2", "B4", "B5", "H3", "H4", "H5", "H6", "H7", "H8", "H9", "H10"]] },
  script: [
    LAY_THREE,
    {
      expect: [
        { check: "forecast", payload: ":hb", fires: THREE_RUN },
        { check: "pile", pile: "draw", is: ["H6", "H7", "H8", "H9", "H10"] },
        { check: "observed", id: "ash", at: "pan", is: 0 },
      ],
    },
    HIGHBALL,
    {
      expect: [
        { check: "events", id: "ash", are: ["dropped:3"] },
        { check: "observed", id: "ash", at: "pan", is: 3 },
        { check: "observed", id: "ash", at: "held", is: 0 },
        { check: "hand", is: ["H6", "H7", "H8", "H9", "H10"] },
        { check: "pile", pile: "draw", is: [] },
      ],
    },
  ],
};

// ash.shuffle's shuffle: the same Highball with the draw pile spent. As turn 3's draw begins the discard pile is shuffled into
// the draw pile, and the three Cinders go in with it: one is drawn, and two lie among the cards left.
const PAN_SHUFFLED_IN: ModuleExample = {
  id: "pan-shuffled-in",
  title: "When your discard pile is shuffled into your draw pile, the Cinders in your ash pan go in with it, and you may draw them",
  teaches: [],
  setup: { ...GATE, deck: TEN, shuffles: [["B1", "B2", "B3", "H1", "H2", "B4", "B5", "H3", "H4", "H5"], ["H1", "#11", "H2", "B4", "B5", "H3", "#12", "H4", "#13", "H5"]] },
  script: [
    LAY_THREE,
    { expect: [{ check: "pile", pile: "draw", is: [] }, { check: "pile", pile: "discard", is: ["H1", "H2"] }] },
    HIGHBALL,
    {
      expect: [
        { check: "events", id: "ash", are: ["dropped:3", "tipped:3"] },
        { check: "observed", id: "ash", at: "pan", is: 0 },
        { check: "observed", id: "ash", at: "held", is: 1 },
        { check: "hand", is: ["H1", "#11", "H2", "B4", "B5"] },
        { check: "pile", pile: "draw", is: ["H3", "#12", "H4", "#13", "H5"] },
        { check: "pile", pile: "discard", is: [] },
      ],
    },
  ],
};

/** The starter, two Clinker's Rakes, a Cinder, and Headbutts enough that no Rake's draw shuffles. */
const RAKE_DECK: readonly DeckEntry[] = [...TEN, deal("R1", "clinkers_rake"), deal("R2", "clinkers_rake"), { label: "Ash", card: CINDER, upgraded: false }, ...["H6", "H7", "H8", "H9", "H10"].map((l) => deal(l, "headbutt"))];

// ash.hand: turn 3 holds two Clinker's Rakes and a Cinder, with three in the pan. The first Rake burns the one in the hand,
// the second one out of the pan.
const PAN_AFTER_HAND: ModuleExample = {
  id: "pan-after-hand",
  title: "A card that burns a Cinder takes one in your hand first, and with none there one out of your ash pan",
  teaches: [],
  setup: { ...GATE, deck: RAKE_DECK, shuffles: [["B1", "B2", "B3", "H1", "H2", "B4", "B5", "H3", "H4", "H5", "R1", "R2", "Ash", "H6", "H7", "H8", "H9", "H10"]] },
  script: [
    LAY_THREE,
    HIGHBALL,
    { expect: [{ check: "observed", id: "ash", at: "pan", is: 3 }, { check: "observed", id: "ash", at: "held", is: 1 }] },
    { act: { do: "play", card: "R1", target: "Bull" } },
    { expect: [{ check: "observed", id: "ash", at: "pan", is: 3 }, { check: "observed", id: "ash", at: "held", is: 0 }] },
    { act: { do: "play", card: "R2", target: "Bull" } },
    { expect: [{ check: "observed", id: "ash", at: "pan", is: 2 }] },
  ],
};

// ash.burn (promise 10): two Cinders dealt with the hand. One is laid on carriage 1, for 1 energy, and the other is still
// in the hand as the turn ends: it burns away for 2 health, and then the Bull hits for 5. The laid one stays on the train
// and burns nothing, that turn or the next.
const CINDER_BURNS: ModuleExample = {
  id: "cinder-burns",
  title: `A Cinder still in your hand as your turn ends burns away for ${BURN} health; a Cinder laid on a carriage burns nothing`,
  teaches: [],
  setup: { ...GATE, deck: BURN_DECK, shuffles: [BURN_DECK.map((d) => d.label)] },
  script: [
    { act: { do: "endTurn", payload: "{Ash1}@1" } },
    {
      expect: [
        { check: "events", id: "ash", are: ["burned:1/Ash2"] },
        { check: "hp", is: 80 - BURN - BULL_HITS[0] },
        { check: "observed", id: "ash", at: "held", is: 0 },
        { check: "observed", id: "train", at: "flatcars.0.card.key", is: "cinder" },
      ],
    },
    { act: { do: "endTurn", payload: "" } },
    { expect: [{ check: "events", id: "ash", are: [] }, { check: "hp", is: 80 - BURN - BULL_HITS[0] - BULL_HITS[1] }, { check: "observed", id: "train", at: "flatcars.0.card.key", is: "cinder" }] },
  ],
};

/** Four Buckshots, the starter less two Braces, and a Cinder dealt last. */
const GONE_DECK: readonly DeckEntry[] = [
  deal("S1", "buckshot"), deal("S2", "buckshot"), deal("S3", "buckshot"), deal("S4", "buckshot"),
  deal("H1", "headbutt"), deal("H2", "headbutt"), deal("H3", "headbutt"), deal("H4", "headbutt"), deal("H5", "headbutt"),
  deal("B1", "brace"), deal("B2", "brace"), deal("B3", "brace"),
  { label: "Ash", card: CINDER, upgraded: false },
];

// ash.gone (promise 10): three Buckshots laid at turn 1's end; turn 2 plays the fourth and Highballs, so two Cinders are
// shuffled in and drawn with the one dealt with the deck, and the pass leaves the Bull at 6. Three Cinders are in the hand
// when a Headbutt fells him. The fight won, Ash is out of the deck, while the Headbutt and the coupled cards are still in it. A
// check names a card by its label, and only a card dealt with the deck has one: the two from the pan are the same card, made
// for the fight, and leave with it as Ash does.
const CINDERS_GONE: ModuleExample = {
  id: "cinders-gone",
  title: "Cinders are gone from your deck when the fight ends, even one that was in it as the fight began; your other cards stay",
  teaches: [],
  setup: { ...GATE, deck: GONE_DECK, shuffles: [["S1", "S2", "S3", "H1", "B1", "S4", "H2", "H3", "B2", "B3", "H4", "H5", "Ash"], ["#14", "#15", "H1", "B1", "S4", "H2", "H3", "B2", "B3", "#16"]] },
  script: [
    { act: { do: "endTurn", payload: "{S1}@1,{S2}@2,{S3}@3" } },
    { act: { do: "play", card: "S4", target: "Bull" } },
    HIGHBALL,
    {
      expect: [
        { check: "events", id: "ash", are: ["dropped:3", "tipped:3"] },
        { check: "observed", id: "ash", at: "held", is: 3 },
        { check: "enemyHp", enemy: "Bull", is: 6 },
      ],
    },
    { act: { do: "play", card: "H4", target: "Bull" } },
    {
      expect: [
        { check: "ended", result: "victory" },
        { check: "inDeck", card: "Ash", is: false },
        { check: "inDeck", card: "H4", is: true },
        { check: "inDeck", card: "S1", is: true },
      ],
    },
  ],
};

/** The starter, a Coal Shovel, and two Headbutts more. */
const APART_DECK: readonly DeckEntry[] = [...TEN, deal("Shovel", "coal_shovel"), deal("H6", "headbutt"), deal("H7", "headbutt")];

/** The three Braces on their carriages, as the view shows them. */
const BRACES = [
  { check: "observed", id: "train", at: "flatcars.0.card.uid", is: 1 },
  { check: "observed", id: "train", at: "flatcars.1.card.uid", is: 2 },
  { check: "observed", id: "train", at: "flatcars.2.card.uid", is: 3 },
] as const;

// ash.apart (promise 11): three Braces, which make no Heat, on the train; turn 2 plays a Coal Shovel for 5 Heat and
// Highballs. The three Cinders are shuffled in and two are drawn on turn 3, which holds both and Highballs again: three more drop, and
// the two held burn (4 health). Through both bills the Heat stays at the Shovel's 5, the Drag is only what the Bull lays (his 1 after the first
// Highball, none after the second), and the three carriages stand where they were laid.
/** Health after turn 2, whose hit the Braces stop, and after turn 3, where they give 10 Block. On turn 1 they gave 6 as they coupled. */
const APART_HP = [80 - (BULL_HITS[0] - 6), 80 - (BULL_HITS[0] - 6) - 2 * BURN - (BULL_HITS[2] - 10)] as const;
const ASH_APART: ModuleExample = {
  id: "ash-apart",
  title: "The ash never touches the train: Cinders that drop, come back and burn change no carriage, no Heat and no Drag",
  teaches: [],
  setup: { ...GATE, deck: APART_DECK, shuffles: [["B1", "B2", "B3", "H1", "H2", "Shovel", "B4", "B5", "H3", "H4", "H5", "H6", "H7"], ["#14", "#15", "H1", "H2", "Shovel", "B4", "B5", "H3", "H4", "H5", "#16"]] },
  script: [
    LAY_THREE,
    { act: { do: "play", card: "Shovel", target: null } },
    { expect: [{ check: "observed", id: "train", at: "heat", is: 5 }, { check: "observed", id: "train", at: "drag", is: 0 }, ...BRACES] },
    HIGHBALL,
    {
      expect: [
        { check: "events", id: "ash", are: ["dropped:3", "tipped:3"] },
        { check: "hp", is: APART_HP[0] },
        { check: "observed", id: "train", at: "heat", is: 5 },
        { check: "observed", id: "train", at: "drag", is: 1 },
        ...BRACES,
      ],
    },
    HIGHBALL,
    {
      expect: [
        // The Highball's drop as its pass is done; the two held burn after it.
        { check: "events", id: "ash", are: ["dropped:3", "burned:2/#15"] },
        { check: "hp", is: APART_HP[1] },
        { check: "observed", id: "train", at: "heat", is: 5 },
        { check: "observed", id: "train", at: "drag", is: 0 },
        { check: "observed", id: "train", at: "free", is: 0 },
        ...BRACES,
      ],
    },
  ],
};

export const ASH_EXAMPLES: readonly ModuleExample[] = [CINDERS_IN_PAN, PAN_SHUFFLED_IN, PAN_AFTER_HAND, CINDER_BURNS, CINDERS_GONE, ASH_APART];
