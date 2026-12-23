// The ash's examples. Owed, by id:
// - cinders-on-top (ash.throw, promise 10: a Highball that activates three carriages throws two Cinders, on top of the
//   next draw);
// - cinders-shuffle (ash.throw's `shuffle`: Cinders that land on an empty draw pile are drawn first, and the reshuffle
//   that fills the rest of the hand holds none of them);
// - cinder-burns (ash.burn, promise 10: a Cinder in the hand as the turn ends burns away for 2 health);
// - cinders-gone (ash.gone, promise 10: Cinders are gone from the deck when the fight ends);
// - ash-apart (ash.apart, promise 11: a Highball's Cinders change no carriage, no Heat and no Drag).
//
// Each plays the Yard Bull's fight (content/foes.ts: a hit, then 1 Drag and a hit, then a harder hit, each 1 harder than
// the last), on Regular through the real `step`, at the pack's numbers, the deck dealt in its listed order. A Cinder
// thrown in the fight has no label: a check names it by its uid ("#14"), the next uid after the deck's, and the one made
// last lands on top. The ash's numbers are mechanics/ash/tuning.ts's; a Highball costs 1 energy
// (mechanics/train/tuning.ts).
//
// What the ash bills is read by its events (`burned` and `thrown` as the turn ends, `landed` at the next start), by its
// count on the screen (`observed ash cinders`: the Cinders in the draw pile and the hand), and by the piles.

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
/** The starter and three Headbutts more, so the draw pile still holds cards when the Cinders land. */
const THIRTEEN: readonly DeckEntry[] = [...TEN, deal("H6", "headbutt"), deal("H7", "headbutt"), deal("H8", "headbutt")];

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

// ash.throw (promise 10): turn 2's Highball activates the three carriages. Two Cinders are owed as the turn ends and land
// at turn 3's start, on top of the draw pile, before the draw: turn 3's hand is the two Cinders and H6 to H8.
const CINDERS_ON_TOP: ModuleExample = {
  id: "cinders-on-top",
  title: "A Highball that activates three carriages throws two Cinders: they land on top of your draw pile as the next turn starts, so two of the five cards you draw are Cinders",
  teaches: [],
  setup: { ...GATE, deck: THIRTEEN, shuffles: [["B1", "B2", "B3", "H1", "H2", "B4", "B5", "H3", "H4", "H5", "H6", "H7", "H8"]] },
  script: [
    LAY_THREE,
    {
      expect: [
        { check: "forecast", payload: ":hb", fires: THREE_RUN },
        { check: "pile", pile: "draw", is: ["H6", "H7", "H8"] },
        { check: "observed", id: "ash", at: "cinders", is: 0 },
      ],
    },
    HIGHBALL,
    {
      expect: [
        { check: "events", id: "ash", are: ["thrown:2", "landed:2"] },
        { check: "observed", id: "ash", at: "cinders", is: 2 },
        { check: "pile", pile: "draw", is: [] },
        { check: "canPlay", card: "H6", is: true },
        { check: "canPlay", card: "H7", is: true },
        { check: "canPlay", card: "H8", is: true },
        { check: "observed", id: "ash", at: "owed", is: 0 },
      ],
    },
  ],
};

// ash.throw's shuffle: the same Highball with the draw pile spent. The two Cinders land on the empty draw pile at turn
// 3's start, before the draw; the draw takes them, then the discard pile is shuffled into a new draw pile for the last
// three cards. The Cinders are drawn, never shuffled in: the new draw pile holds the shuffled cards less the three drawn.
const CINDERS_SHUFFLE: ModuleExample = {
  id: "cinders-shuffle",
  title: "Cinders that land on an empty draw pile are drawn first; the discard pile is then shuffled into a new draw pile for the rest of the hand, with no Cinder in it",
  teaches: [],
  setup: { ...GATE, deck: TEN, shuffles: [["B1", "B2", "B3", "H1", "H2", "B4", "B5", "H3", "H4", "H5"], ["H1", "H2", "B4", "B5", "H3", "H4", "H5"]] },
  script: [
    LAY_THREE,
    { expect: [{ check: "pile", pile: "draw", is: [] }, { check: "pile", pile: "discard", is: ["H1", "H2"] }] },
    HIGHBALL,
    {
      expect: [
        { check: "events", id: "ash", are: ["thrown:2", "landed:2"] },
        { check: "observed", id: "ash", at: "cinders", is: 2 },
        { check: "pile", pile: "draw", is: ["B5", "H3", "H4", "H5"] },
        { check: "pile", pile: "discard", is: [] },
        { check: "canPlay", card: "H1", is: true },
        { check: "canPlay", card: "H2", is: true },
        { check: "canPlay", card: "B4", is: true },
      ],
    },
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
        { check: "observed", id: "ash", at: "cinders", is: 0 },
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
// drawn with the one dealt with the deck, and the pass leaves the Bull at 6. Three Cinders are in the fight when a
// Headbutt fells him. The fight won, Ash is out of the deck, while the Headbutt and the coupled cards are still in it. A
// check names a card by its label, and only a card dealt with the deck has one: the two thrown are the same card, made
// for the fight, and leave with it as Ash does.
const CINDERS_GONE: ModuleExample = {
  id: "cinders-gone",
  title: "Cinders are gone from your deck when the fight ends, even one that was in it as the fight began; your other cards stay",
  teaches: [],
  setup: { ...GATE, deck: GONE_DECK, shuffles: [["S1", "S2", "S3", "H1", "B1", "S4", "H2", "H3", "B2", "B3", "H4", "H5", "Ash"]] },
  script: [
    { act: { do: "endTurn", payload: "{S1}@1,{S2}@2,{S3}@3" } },
    { act: { do: "play", card: "S4", target: "Bull" } },
    HIGHBALL,
    {
      expect: [
        { check: "events", id: "ash", are: ["thrown:2", "landed:2"] },
        { check: "observed", id: "ash", at: "cinders", is: 3 },
        { check: "pile", pile: "draw", is: [] },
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
// Highballs. Two Cinders are drawn on turn 3, which holds both and Highballs again: the two burn (4 health) and two more
// land. Through both bills the Heat stays at the Shovel's 5, the Drag is only what the Bull lays (his 1 after the first
// Highball, none after the second), and the three carriages stand where they were laid.
/** Health after turn 2, whose hit the Braces stop, and after turn 3, where they give 10 Block. On turn 1 they gave 6 as they coupled. */
const APART_HP = [80 - (BULL_HITS[0] - 6), 80 - (BULL_HITS[0] - 6) - 2 * BURN - (BULL_HITS[2] - 10)] as const;
const ASH_APART: ModuleExample = {
  id: "ash-apart",
  title: "The ash never touches the train: Cinders that land and burn change no carriage, no Heat and no Drag",
  teaches: [],
  setup: { ...GATE, deck: APART_DECK, shuffles: [["B1", "B2", "B3", "H1", "H2", "Shovel", "B4", "B5", "H3", "H4", "H5", "H6", "H7"]] },
  script: [
    LAY_THREE,
    { act: { do: "play", card: "Shovel", target: null } },
    { expect: [{ check: "observed", id: "train", at: "heat", is: 5 }, { check: "observed", id: "train", at: "drag", is: 0 }, ...BRACES] },
    HIGHBALL,
    {
      expect: [
        { check: "events", id: "ash", are: ["thrown:2", "landed:2"] },
        { check: "hp", is: APART_HP[0] },
        { check: "observed", id: "train", at: "heat", is: 5 },
        { check: "observed", id: "train", at: "drag", is: 1 },
        ...BRACES,
      ],
    },
    HIGHBALL,
    {
      expect: [
        // The two held burn as the turn ends; the Highball's own land at the next start.
        { check: "events", id: "ash", are: ["burned:2/#14", "thrown:2", "landed:2"] },
        { check: "hp", is: APART_HP[1] },
        { check: "observed", id: "train", at: "heat", is: 5 },
        { check: "observed", id: "train", at: "drag", is: 0 },
        { check: "observed", id: "train", at: "free", is: 0 },
        ...BRACES,
      ],
    },
  ],
};

export const ASH_EXAMPLES: readonly ModuleExample[] = [CINDERS_ON_TOP, CINDERS_SHUFFLE, CINDER_BURNS, CINDERS_GONE, ASH_APART];
