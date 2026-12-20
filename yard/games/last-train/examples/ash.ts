// The ash's examples (A1 unit examples-ash-stops). Owed, by id:
// - cinders-on-top (ash.throw, promise 10: a highball of three cars throws three Cinders, on top of the next draw);
// - cinders-shuffle (ash.throw's `shuffle`: Cinders that land on an empty draw pile are drawn first, and the reshuffle
//   that fills the rest of the hand holds none of them);
// - cinder-burns (ash.burn, promise 10: a Cinder held at the whistle burns away at the next turn's start for 2 health);
// - cinders-gone (ash.gone, promise 10: Cinders are gone from the deck when the fight ends);
// - ash-apart (ash.apart, promise 11: a highball's Cinders change no car, no Heat and no Drag).
//
// Each plays Act 1's cold open, the Yard Bull (44 health; *Shut the Gate*, Drag 2 and a hit of 5, then *Bull Rush*, a hit
// of 10, each hit 1 harder than the last: content/foes.ts), on Regular through the real `step`, at the pack's numbers,
// the deck dealt in its listed order. A Cinder is made in the fight, so it has no label: a check names it by its uid
// ("#14"), the next uid after the deck's, and the Cinder made last lands on top. The ash's numbers are
// mechanics/ash/tuning.ts's; a highball costs 2 energy (mechanics/train/tuning.ts).
//
// What the ash bills is read by its events (`thrown` at the whistle, `burned` and `landed` at the next start), by its
// count on the screen (`observed ash cinders`: the Cinders in the draw pile and the hand), and by the piles.

import type { DeckEntry, ModuleExample } from "../../../packages/core/src/index.ts";
import type { CardKey } from "../content/keys.ts";
import { CINDER, card, fight } from "../content/keys.ts";
import { ASH_TUNING } from "../mechanics/ash/tuning.ts";

/** A deck card: its label and its kind, at its first face. */
const deal = (label: string, key: CardKey): DeckEntry => ({ label, card: card(key), upgraded: false });

/** The health a held Cinder burns for. */
const BURN = ASH_TUNING.burn;

const base = { difficulty: "regular", hp: 80, gold: 0, relics: [], flags: [], picks: [] } as const;
/** Act 1's cold open: the Yard Bull alone. */
const GATE = { ...base, case: fight("a1_gate"), enemies: { Bull: 1 } } as const;

/** The starter: five Braces, then five Headbutts. */
const TEN: readonly DeckEntry[] = [
  deal("B1", "brace"), deal("B2", "brace"), deal("B3", "brace"), deal("B4", "brace"), deal("B5", "brace"),
  deal("H1", "headbutt"), deal("H2", "headbutt"), deal("H3", "headbutt"), deal("H4", "headbutt"), deal("H5", "headbutt"),
];
/** The starter and three Headbutts more, so the draw pile still holds cards when the Cinders land. */
const THIRTEEN: readonly DeckEntry[] = [...TEN, deal("H6", "headbutt"), deal("H7", "headbutt"), deal("H8", "headbutt")];

/** Three Braces laid on flatcars 1 to 3 at the end of turn 1: the train the highballs run. */
const LAY_THREE = { act: { do: "endTurn", payload: "{B1}@1,{B2}@2,{B3}@3" } } as const;
/** An end of the turn with a highball and no lay. */
const HIGHBALL = { act: { do: "endTurn", payload: ":hb" } } as const;
/** What a highball of the three Braces fires, flatcar 1 first. */
const THREE_RUN = ["B1@0:0", "B2@1:0", "B3@2:0"];

// ash.throw (promise 10): turn 2's highball runs the three cars, ignoring the Bull's Drag 2. Three Cinders are owed at
// the whistle and land at turn 3's start, on top of the draw pile, before the draw: turn 3's hand is the three Cinders,
// H6 and H7, and H8 is left on the draw pile.
const CINDERS_ON_TOP: ModuleExample = {
  id: "cinders-on-top",
  title: "A highball that runs three cars throws three Cinders: they land on top of your draw pile at the next turn's start, so three of the five cards you draw are Cinders",
  teaches: [],
  setup: { ...GATE, deck: THIRTEEN, shuffles: [["B1", "B2", "B3", "H1", "H2", "B4", "B5", "H3", "H4", "H5", "H6", "H7", "H8"]] },
  script: [
    LAY_THREE,
    {
      expect: [
        { check: "observed", id: "train", at: "drag", is: 2 },
        { check: "forecast", payload: ":hb", fires: THREE_RUN },
        { check: "pile", pile: "draw", is: ["H6", "H7", "H8"] },
        { check: "observed", id: "ash", at: "cinders", is: 0 },
      ],
    },
    HIGHBALL,
    {
      expect: [
        { check: "events", id: "ash", are: ["thrown:3", "landed:3"] },
        { check: "observed", id: "ash", at: "cinders", is: 3 },
        { check: "pile", pile: "draw", is: ["H8"] },
        { check: "canPlay", card: "H6", is: true },
        { check: "canPlay", card: "H7", is: true },
        { check: "observed", id: "ash", at: "owed", is: 0 },
      ],
    },
  ],
};

// ash.throw's shuffle: the same highball with the draw pile spent. The three Cinders land on the empty draw pile at turn
// 3's start, before the draw; the draw takes them, then the discard pile is shuffled into a new draw pile for the last
// two cards. The Cinders are drawn, never shuffled in: the new draw pile holds the shuffled cards less the two drawn.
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
        { check: "events", id: "ash", are: ["thrown:3", "landed:3"] },
        { check: "observed", id: "ash", at: "cinders", is: 3 },
        { check: "pile", pile: "draw", is: ["B4", "B5", "H3", "H4", "H5"] },
        { check: "pile", pile: "discard", is: [] },
        { check: "canPlay", card: "H1", is: true },
        { check: "canPlay", card: "H2", is: true },
      ],
    },
  ],
};

// ash.burn (promise 10): two cars run in turn 2's highball, so two Cinders land at turn 3's start, #15 on top of #14. At
// turn 3's end #15 is laid on flatcar 3 as a dead car, for 1 energy, and #14 is held. At turn 4's start the held one
// burns away, after the Bull's hit, for 2 health; the laid one stays on the train and burns nothing.
const CINDER_BURNS: ModuleExample = {
  id: "cinder-burns",
  title: `A Cinder held at the end of your turn burns away at the start of the next one for ${BURN} health; a Cinder laid on a flatcar burns nothing`,
  teaches: [],
  setup: { ...GATE, deck: THIRTEEN, shuffles: [["B1", "B2", "H1", "H2", "H3", "B3", "B4", "B5", "H4", "H5", "H6", "H7", "H8"]] },
  script: [
    { act: { do: "endTurn", payload: "{B1}@1,{B2}@2" } },
    HIGHBALL,
    {
      expect: [
        { check: "events", id: "ash", are: ["thrown:2", "landed:2"] },
        { check: "observed", id: "ash", at: "cinders", is: 2 },
        { check: "observed", id: "ash", at: "burns", is: true },
      ],
    },
    // #15, the Cinder on top, laid on flatcar 3; #14 held.
    { act: { do: "endTurn", payload: "15@3" } },
    { afterEnemyTurn: [{ check: "hp", is: 69 }] },
    {
      expect: [
        { check: "events", id: "ash", are: [`burned:${BURN}/#14`] },
        { check: "hp", is: 69 - BURN },
        { check: "observed", id: "ash", at: "cinders", is: 0 },
        { check: "observed", id: "train", at: "flatcars.2.card.uid", is: 15 },
      ],
    },
  ],
};

/** Four Rivet Guns, the starter less two Braces, and a Cinder dealt last. */
const GONE_DECK: readonly DeckEntry[] = [
  deal("R1", "rivet_gun"), deal("R2", "rivet_gun"), deal("R3", "rivet_gun"), deal("R4", "rivet_gun"),
  deal("H1", "headbutt"), deal("H2", "headbutt"), deal("H3", "headbutt"), deal("H4", "headbutt"), deal("H5", "headbutt"),
  deal("B1", "brace"), deal("B2", "brace"), deal("B3", "brace"),
  { label: "Ash", card: CINDER, upgraded: false },
];

// ash.gone (promise 10): three Rivet Guns laid at turn 1's end; turn 2 plays the fourth and highballs, so three Cinders
// land at turn 3's start and the train's run leaves the Bull at 5. The Cinder dealt with the deck is still on the draw
// pile: four Cinders are in the fight when a Headbutt fells the Bull. The fight won, Ash is out of the deck, while the
// Headbutt and the cars are still in it. A check names a card by its label, and only a card dealt with the deck has one:
// the three thrown are the same card, made for the fight, and leave with it as Ash does.
const CINDERS_GONE: ModuleExample = {
  id: "cinders-gone",
  title: "Cinders are gone from your deck when the fight ends, even one that was in it as the fight began; your other cards stay",
  teaches: [],
  setup: { ...GATE, deck: GONE_DECK, shuffles: [["R1", "R2", "R3", "H1", "B1", "R4", "H2", "H3", "B2", "B3", "H4", "H5", "Ash"]] },
  script: [
    { act: { do: "endTurn", payload: "{R1}@1,{R2}@2,{R3}@3" } },
    { act: { do: "play", card: "R4", target: "Bull" } },
    HIGHBALL,
    {
      expect: [
        { check: "events", id: "ash", are: ["thrown:3", "landed:3"] },
        { check: "observed", id: "ash", at: "cinders", is: 4 },
        { check: "pile", pile: "draw", is: ["Ash"] },
        { check: "enemyHp", enemy: "Bull", is: 5 },
      ],
    },
    { act: { do: "play", card: "H4", target: "Bull" } },
    {
      expect: [
        { check: "ended", result: "victory" },
        { check: "inDeck", card: "Ash", is: false },
        { check: "inDeck", card: "H4", is: true },
        { check: "inDeck", card: "R1", is: true },
      ],
    },
  ],
};

/** The starter, a Coal Shovel, and two Headbutts more. */
const APART_DECK: readonly DeckEntry[] = [...TEN, deal("Shovel", "coal_shovel"), deal("H6", "headbutt"), deal("H7", "headbutt")];

/** The three Braces on their flatcars, as the view shows them. */
const BRACES = [
  { check: "observed", id: "train", at: "flatcars.0.card.uid", is: 1 },
  { check: "observed", id: "train", at: "flatcars.1.card.uid", is: 2 },
  { check: "observed", id: "train", at: "flatcars.2.card.uid", is: 3 },
] as const;

// ash.apart (promise 11): three Braces, which make no Heat, on the train; turn 2 plays a Coal Shovel for 3 Heat and
// highballs. Three Cinders land at turn 3's start, and turn 3 holds all three and highballs again: at turn 4's start the
// three burn (6 health) and three more land. Through both bills the Heat stays at the Shovel's 3, the Drag is only what
// the Bull lays (none after the first highball, its 2 after the second), and the three cars stand where they were laid.
const ASH_APART: ModuleExample = {
  id: "ash-apart",
  title: "The ash never touches the train: Cinders that land and burn change no car, no Heat and no Drag",
  teaches: [],
  setup: { ...GATE, deck: APART_DECK, shuffles: [["B1", "B2", "B3", "H1", "H2", "Shovel", "B4", "B5", "H3", "H4", "H5", "H6", "H7"]] },
  script: [
    LAY_THREE,
    { act: { do: "play", card: "Shovel", target: null } },
    { expect: [{ check: "observed", id: "train", at: "heat", is: 3 }, { check: "observed", id: "train", at: "drag", is: 2 }, ...BRACES] },
    HIGHBALL,
    {
      expect: [
        { check: "events", id: "ash", are: ["thrown:3", "landed:3"] },
        { check: "observed", id: "train", at: "heat", is: 3 },
        { check: "observed", id: "train", at: "drag", is: 0 },
        ...BRACES,
      ],
    },
    HIGHBALL,
    { afterEnemyTurn: [{ check: "hp", is: 77 }] },
    {
      expect: [
        // Billed at turn 3's whistle; then, at turn 4's start, the three held burn before the three owed land.
        { check: "events", id: "ash", are: ["thrown:3", `burned:${BURN}/#16`, `burned:${BURN}/#15`, `burned:${BURN}/#14`, "landed:3"] },
        { check: "hp", is: 77 - 3 * BURN },
        { check: "observed", id: "train", at: "heat", is: 3 },
        { check: "observed", id: "train", at: "drag", is: 2 },
        { check: "observed", id: "train", at: "free", is: 0 },
        ...BRACES,
      ],
    },
  ],
};

export const ASH_EXAMPLES: readonly ModuleExample[] = [CINDERS_ON_TOP, CINDERS_SHUFFLE, CINDER_BURNS, CINDERS_GONE, ASH_APART];
