// The train between fights (A1 unit examples-ash-stops): the chart's stops and row scene that act on the train (content
// map.ts; core `StopDoes` mech and `RowScene.does`), played by the module example's `stop` and `scene` actions after a
// fight won (core examples/types.ts `MechAction`). Owed, by id:
// - pick-up (train.cars, promise 22: a Pick-up stop brings one flatcar, 3 to 4, carried);
// - pick-up-cap (train.pick-up-cap, promise 22: at eight flatcars it brings none, and its riders pay 15 scrip);
// - back-car-taken (train.back-car, promise 23: the scene The Back Car takes the back car, carried as taken);
// - back-car-home (train.back-car, promise 23: with the back car taken the Hangman Express's fight starts a flatcar
//   short, and beating it brings the car home);
// - offer-pays (train.offer, promise 24: The Offer names each card with its price; the card left on the siding is gone
//   for the run and its price paid);
// - offer-left (train.offer: The Offer can be left, travelling on, with no card taken and nothing paid).
//
// Each wins its fight on its first turn or two with one deck (`QUICK`): Bellows+ makes 6 Heat, each Runaway Boiler+
// doubles it for no energy, and Firebox Blast+ spends it all for 4 damage a Heat. With one Boiler that is 48 damage, the
// Yard Bull's 44 (Act 1's cold open); with two, 96, the Rail Gang's 75 (Act 2's) or the Hangman Express's engine's 75.
// The Hook Car's 25 falls to the second turn's 48. A plain fight pays 10 to 20 scrip and the Hangman Express 95 to 105
// (content index.ts `economy.gold` and `goldSpread`); each example states its fight's gold roll at the range's middle
// (`MID_GOLD`), 15 and 100, since a stop, not the fight's pay, is what it shows. The run's numbers are the train's tuning (mechanics/train/tuning.ts): three flatcars at the
// start, eight at the cap, the riders' fare at the cap. Every check of what the run carries reads `run.mech.train`
// (types.ts `TrainRun`): `flatcars`, and `backCar`, "home" or "taken".

import type { DeckEntry, ExampleSetup, ModuleExample } from "../../../packages/core/src/index.ts";
import type { CardKey } from "../content/keys.ts";
import { card, fight } from "../content/keys.ts";
import { TRAIN_TUNING } from "../mechanics/train/tuning.ts";
import { offerOffer } from "../mechanics/train/words.ts";

/** A deck card at its better face (tier 1), or its first. */
const better = (label: string, key: CardKey): DeckEntry => ({ label, card: card(key), upgraded: true });
const plain = (label: string, key: CardKey): DeckEntry => ({ label, card: card(key), upgraded: false });

/** Bellows+, three Runaway Boilers+, two Firebox Blasts+, a second Bellows+ and three Headbutts, dealt in this order. */
const QUICK: readonly DeckEntry[] = [
  better("Bellows", "bellows"), better("Boiler1", "runaway_boiler"), better("Boiler2", "runaway_boiler"), better("Blast", "firebox_blast"), plain("H1", "headbutt"),
  better("Bellows2", "bellows"), better("Boiler3", "runaway_boiler"), better("Blast2", "firebox_blast"), plain("H2", "headbutt"), plain("H3", "headbutt"),
];

/** The fight's gold roll (core rngKeys.gold, `gold/<encounter>`) at index 5 of a range 5 each side of its middle: the middle. */
const MID_GOLD = { key: "gold/{enc}", index: 5 } as const;

const base = { difficulty: "regular", hp: 80, gold: 0, relics: [], flags: [], picks: [], rolls: [MID_GOLD], deck: QUICK, shuffles: [QUICK.map((d) => d.label)] } as const;
/** Act 1's cold open, the Yard Bull. */
const GATE = { ...base, case: fight("a1_gate"), enemies: { Bull: 1 } } as const satisfies ExampleSetup;
/** Act 2's cold open, the Rail Gang. */
const GANG = { ...base, case: fight("a2_gang"), act: 2, enemies: { Gang: 1 } } as const satisfies ExampleSetup;

/** The train carried into a fight: `flatcars`, the back car home or taken, no Berth. */
const trainRun = (flatcars: number, backCar: "home" | "taken") => ({ train: { flatcars, backCar, berths: {} } });

/** The Yard Bull felled on turn 1: 6 Heat, doubled to 12, blasted for 48. */
const GATE_WON = [
  { act: { do: "play", card: "Bellows", target: null } },
  { act: { do: "play", card: "Boiler1", target: null } },
  { act: { do: "play", card: "Blast", target: "Bull" } },
  { expect: [{ check: "ended", result: "victory" }, { check: "gold", is: 15 }] },
] as const;

/** The Rail Gang felled on turn 1: 6 Heat, doubled twice to 24, blasted for 96. */
const GANG_WON = [
  { act: { do: "play", card: "Bellows", target: null } },
  { act: { do: "play", card: "Boiler1", target: null } },
  { act: { do: "play", card: "Boiler2", target: null } },
  { act: { do: "play", card: "Blast", target: "Gang" } },
  { expect: [{ check: "ended", result: "victory" }, { check: "gold", is: 15 }] },
] as const;

const { cap: CAP, pickUpAtCap: FARE, startFlatcars: START } = TRAIN_TUNING;

// train.cars (promise 22): the run carries three flatcars out of its first fight; a Pick-up stop takes its one act as
// it is entered, and the run carries four.
const PICK_UP: ModuleExample = {
  id: "pick-up",
  title: `A Pick-up brings one more flatcar: the run carries ${START} out of the fight and ${START + 1} once the stop is entered`,
  teaches: [],
  setup: GATE,
  script: [
    ...GATE_WON,
    { expect: [{ check: "carried", id: "train", at: "flatcars", is: START }] },
    { act: { do: "stop", kind: "pickup" } },
    {
      expect: [
        { check: "events", id: "train", are: [`pickUp:${START + 1}`] },
        { check: "carried", id: "train", at: "flatcars", is: START + 1 },
        // Its one act is taken: nothing of it is left to choose.
        { check: "offered", are: [] },
        { check: "gold", is: 15 },
      ],
    },
  ],
};

// train.pick-up-cap (promise 22): the same stop with the train at eight flatcars. It brings none, and the riders pay
// their fare of 15 scrip.
const PICK_UP_CAP: ModuleExample = {
  id: "pick-up-cap",
  title: `A Pick-up at ${CAP} flatcars brings no flatcar, and its riders pay you ${FARE} scrip instead`,
  teaches: [],
  setup: { ...GATE, mech: trainRun(CAP, "home") },
  script: [
    ...GATE_WON,
    { expect: [{ check: "carried", id: "train", at: "flatcars", is: CAP }] },
    { act: { do: "stop", kind: "pickup" } },
    {
      expect: [
        { check: "events", id: "train", are: [`pickUp:${CAP}`] },
        { check: "carried", id: "train", at: "flatcars", is: CAP },
        { check: "gold", is: 15 + FARE },
        { check: "offered", are: [] },
      ],
    },
  ],
};

// train.back-car (promise 23): Act 1's row scene The Back Car (a1-late) takes the back car. The run still counts three
// flatcars, and carries the back car as taken: the next fight starts a flatcar short (back-car-home).
const BACK_CAR_TAKEN: ModuleExample = {
  id: "back-car-taken",
  title: "The Back Car takes your back car: the run carries it as taken, and still counts its three flatcars",
  teaches: [],
  setup: GATE,
  script: [
    ...GATE_WON,
    { expect: [{ check: "carried", id: "train", at: "backCar", is: "home" }] },
    { act: { do: "scene", id: "a1-late" } },
    { expect: [{ check: "carried", id: "train", at: "backCar", is: "taken" }, { check: "carried", id: "train", at: "flatcars", is: START }] },
  ],
};

// train.back-car (promise 23): the Hangman Express's fight with the back car taken. The train has two flatcars of the
// run's three. Turn 1's blast fells the engine and turn 2's the Hook Car; beating the Hangman Express brings the back car
// home, and the run carries its three flatcars whole.
const BACK_CAR_HOME: ModuleExample = {
  id: "back-car-home",
  title: "With your back car taken, the Hangman Express's fight starts a flatcar short; beating the Hangman Express brings the car home",
  teaches: [],
  setup: { ...base, case: fight("a1_hangman"), enemies: { Hangman: 1, Hook: 2 }, mech: trainRun(START, "taken") },
  script: [
    {
      expect: [
        { check: "observed", id: "train", at: "free", is: START - 1 },
        { check: "observed", id: "train", at: `flatcars.${START - 1}`, is: null },
        { check: "carried", id: "train", at: "backCar", is: "taken" },
      ],
    },
    { act: { do: "play", card: "Bellows", target: null } },
    { act: { do: "play", card: "Boiler1", target: null } },
    { act: { do: "play", card: "Boiler2", target: null } },
    { act: { do: "play", card: "Blast", target: "Hangman" } },
    { expect: [{ check: "enemies", are: ["Hook"] }, { check: "carried", id: "train", at: "backCar", is: "taken" }] },
    { act: { do: "endTurn", payload: "" } },
    { act: { do: "play", card: "Bellows2", target: null } },
    { act: { do: "play", card: "Boiler3", target: null } },
    { act: { do: "play", card: "Blast2", target: "Hook" } },
    {
      expect: [
        { check: "ended", result: "victory" },
        { check: "carried", id: "train", at: "backCar", is: "home" },
        { check: "carried", id: "train", at: "flatcars", is: START },
      ],
    },
  ],
};

/**
 * The Offer's list for the quick deck, best first: one of each card by name and tier, each with the shop's price for its
 * rarity (content index.ts `economy.cardPrice`; a starter is priced as a common). The page names each by its offer's
 * words (mechanics/train/words.ts `offerOffer`).
 */
const OFFERS = [
  { label: "Runaway Boiler+", price: 150 },
  { label: "Firebox Blast+", price: 75 },
  { label: "Bellows+", price: 50 },
  { label: "Headbutt", price: 50 },
] as const;
const OFFERED = OFFERS.map((o) => offerOffer(o.label, o.price, "scrip").name);
/** Firebox Blast+'s price: an uncommon's. */
const BLAST_PRICE = OFFERS[1].price;

/** At The Offer: every card is listed, none is taken by entering, and nothing is paid. */
const AT_THE_OFFER = [
  { act: { do: "stop", kind: "deal" } },
  {
    expect: [
      { check: "offered", are: OFFERED },
      { check: "gold", is: 15 },
      { check: "inDeck", card: "Blast", is: true },
      { check: "can", do: { do: "hub", id: "train", payload: "offer:{Blast}" }, is: true },
    ],
  },
] as const;

// train.offer (promise 24): Act 2's The Offer, after the Rail Gang. It lists each card of the deck once by name and tier,
// best first, each at the shop's price for its rarity. Firebox Blast+ is left on the siding: the first Firebox Blast+ is
// gone for the run, 75 scrip is paid, and nothing else of the stop is left to take. The second Firebox Blast+ stays.
const OFFER_PAYS: ModuleExample = {
  id: "offer-pays",
  title: `The Offer pays the shop's price for the card you leave on the siding: Firebox Blast+ for ${BLAST_PRICE} scrip, and it is gone for the run`,
  teaches: [],
  setup: GANG,
  script: [
    ...GANG_WON,
    ...AT_THE_OFFER,
    { act: { do: "hub", id: "train", payload: "offer:{Blast}" } },
    {
      expect: [
        { check: "gold", is: 15 + BLAST_PRICE },
        { check: "inDeck", card: "Blast", is: false },
        { check: "inDeck", card: "Blast2", is: true },
        { check: "offered", are: [] },
      ],
    },
  ],
};

// train.offer: the same Offer left. The run travels on to a Pick-up (the example's `stop`, which walks the run to the
// first Pick-up of the act's map): The Offer's list is gone and can no longer be taken, no card has left the deck, and
// nothing is paid; the Pick-up takes its own act.
const OFFER_LEFT: ModuleExample = {
  id: "offer-left",
  title: "The Offer can be left: you travel on with every card and no scrip from it",
  teaches: [],
  setup: GANG,
  script: [
    ...GANG_WON,
    ...AT_THE_OFFER,
    { act: { do: "stop", kind: "pickup" } },
    {
      expect: [
        { check: "offered", are: [] },
        { check: "gold", is: 15 },
        { check: "inDeck", card: "Blast", is: true },
        { check: "inDeck", card: "Boiler1", is: true },
        { check: "inDeck", card: "Bellows", is: true },
        { check: "inDeck", card: "H1", is: true },
        { check: "can", do: { do: "hub", id: "train", payload: "offer:{Blast}" }, is: false },
        { check: "carried", id: "train", at: "flatcars", is: START + 1 },
      ],
    },
  ],
};

export const STOP_EXAMPLES: readonly ModuleExample[] = [PICK_UP, PICK_UP_CAP, BACK_CAR_TAKEN, BACK_CAR_HOME, OFFER_PAYS, OFFER_LEFT];
