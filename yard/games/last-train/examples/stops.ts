// The train between fights (A1 unit examples-ash-stops): the chart's stops and row scene that act on the train (content
// map.ts; core `StopDoes` mech and `RowScene.does`), played by the module example's `stop` and `scene` actions after a
// fight won (core examples/types.ts `MechAction`). Owed, by id:
// - pick-up (train.cars, promise 22: a Pick-up stop brings one carriage, 3 to 4, carried);
// - pick-up-cap (train.pick-up-cap, promise 22: at eight carriages it brings none, and its riders pay 15 money);
// - back-car-taken (train.back-car, promise 23: the scene The Back Car takes the back carriage, carried as taken);
// - back-car-home (train.back-car, promise 23: with it taken the Hangman Express's fight starts a carriage short, and
//   beating it brings the carriage home);
// - offer-pays (train.offer, promise 24: The Offer names each card with its price; the card left on the siding is gone
//   for the run and its price paid);
// - offer-left (train.offer: The Offer can be left, travelling on, with no card taken and nothing paid).
//
// Each wins its fight on its first turn with one hand (`QUICK`): Blowdown pays for it, two Coal Shovels+ make 16 Heat,
// Runaway Boiler+ makes it 48, and Firebox Blast+ spends it all for 5 damage a Heat, which fells the Yard Bull, the Rail
// Gang or the Hangman Express, whose Hook Car leaves with it. A plain fight pays 10 to 20 money and the Hangman Express 95
// to 105 (content index.ts `economy.gold` and `goldSpread`); each example states its fight's gold roll at the range's
// middle (`MID_GOLD`), 15 and 100, since a stop, not the fight's pay, is what it shows. The run's numbers are the train's
// tuning (mechanics/train/tuning.ts): three carriages at the start, eight at the cap, the riders' fare at the cap. Every
// check of what the run carries reads `run.mech.train` (types.ts `TrainRun`): `flatcars`, and `backCar`, "home" or
// "taken".

import type { DeckEntry, ExampleSetup, ModuleExample } from "../../../packages/core/src/index.ts";
import type { CardKey } from "../content/keys.ts";
import { card, fight } from "../content/keys.ts";
import { TRAIN_TUNING } from "../mechanics/train/tuning.ts";
import { offerOffer } from "../mechanics/train/offers.ts";

/** A deck card at its better face (tier 1), or its first. */
const better = (label: string, key: CardKey): DeckEntry => ({ label, card: card(key), upgraded: true });
const plain = (label: string, key: CardKey): DeckEntry => ({ label, card: card(key), upgraded: false });

/** The hand that wins the fight, then a second Firebox Blast+ and four Headbutts. */
const QUICK: readonly DeckEntry[] = [
  plain("Steam", "blowdown"), better("Shovel1", "coal_shovel"), better("Shovel2", "coal_shovel"), better("Boiler", "runaway_boiler"), better("Blast", "firebox_blast"),
  better("Blast2", "firebox_blast"), plain("H1", "headbutt"), plain("H2", "headbutt"), plain("H3", "headbutt"), plain("H4", "headbutt"),
];

/** The fight's gold roll (core rngKeys.gold, `gold/<encounter>`) at index 5 of a range 5 each side of its middle: the middle. */
const MID_GOLD = { key: "gold/{enc}", index: 5 } as const;

const base = { difficulty: "regular", hp: 80, gold: 0, relics: [], flags: [], picks: [], rolls: [MID_GOLD], deck: QUICK, shuffles: [QUICK.map((d) => d.label)] } as const;
/** The Yard Bull. */
const GATE = { ...base, case: fight("a1_gate"), enemies: { Bull: 1 } } as const satisfies ExampleSetup;
/** Act 2's cold open, the Rail Gang. */
const GANG = { ...base, case: fight("a2_gang"), act: 2, enemies: { Gang: 1 } } as const satisfies ExampleSetup;

/** The train carried into a fight: its carriages, the back one home or taken, no Berth. */
const trainRun = (flatcars: number, backCar: "home" | "taken") => ({ train: { flatcars, backCar, berths: {} } });

/** The fight won on turn 1 with `QUICK`'s hand, and what it paid. */
const wonBy = (target: string, gold: number) =>
  [
    { act: { do: "play", card: "Steam", target: null } },
    { act: { do: "play", card: "Shovel1", target: null } },
    { act: { do: "play", card: "Shovel2", target: null } },
    { act: { do: "play", card: "Boiler", target: null } },
    { act: { do: "play", card: "Blast", target } },
    { expect: [{ check: "ended", result: "victory" }, { check: "gold", is: gold }] },
  ] as const;
const GATE_WON = wonBy("Bull", 15);
const GANG_WON = wonBy("Gang", 15);

const { cap: CAP, pickUpAtCap: FARE, startFlatcars: START } = TRAIN_TUNING;

// train.cars (promise 22): the run carries three carriages out of its first fight; a Pick-up stop takes its one act as
// it is entered, and the run carries four.
const PICK_UP: ModuleExample = {
  id: "pick-up",
  title: `A Pick-up brings one more carriage: the run carries ${START} out of the fight and ${START + 1} once the stop is entered`,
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

// train.pick-up-cap (promise 22): the same stop with the train at eight carriages. It brings none, and the riders pay
// their fare of 15 money.
const PICK_UP_CAP: ModuleExample = {
  id: "pick-up-cap",
  title: `A Pick-up at ${CAP} carriages brings no more, and its riders pay you ${FARE} instead`,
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

// train.back-car (promise 23): Act 1's row scene The Back Car (a1-late) takes the back carriage. The run still counts
// three, and carries the back one as taken: the next fight starts a carriage short (back-car-home).
const BACK_CAR_TAKEN: ModuleExample = {
  id: "back-car-taken",
  title: "The Hangman takes your back carriage between two fights: the run carries it as taken, and still counts three",
  teaches: [],
  setup: GATE,
  script: [
    ...GATE_WON,
    { expect: [{ check: "carried", id: "train", at: "backCar", is: "home" }] },
    { act: { do: "scene", id: "a1-late" } },
    { expect: [{ check: "carried", id: "train", at: "backCar", is: "taken" }, { check: "carried", id: "train", at: "flatcars", is: START }] },
  ],
};

// train.back-car (promise 23): the Hangman Express's fight with the back carriage taken. The train has two of the run's
// three. Beating the Hangman Express brings the back one home, and the run carries its three whole.
const BACK_CAR_HOME: ModuleExample = {
  id: "back-car-home",
  title: "With your back carriage taken, the Hangman Express's fight starts a carriage short; beating it brings the carriage home",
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
    ...wonBy("Hangman", 100),
    { expect: [{ check: "carried", id: "train", at: "backCar", is: "home" }, { check: "carried", id: "train", at: "flatcars", is: START }] },
  ],
};

/**
 * The Offer's list for the quick deck, best first: one of each card by name and tier, each with the shop's price for its
 * rarity (content index.ts `economy.cardPrice`; a starter is priced as a common). The page names each by its offer's
 * words (mechanics/train/words.ts `offerOffer`).
 */
const OFFERS = [
  { label: "Runaway Boiler+", price: 150 },
  { label: "Blowdown", price: 75 },
  { label: "Firebox Blast+", price: 75 },
  { label: "Coal Shovel+", price: 50 },
  { label: "Headbutt", price: 50 },
] as const;
const OFFERED = OFFERS.map((o) => offerOffer(o.label, o.price, "money").name);
/** Firebox Blast+'s price: an uncommon's. */
const BLAST_PRICE = OFFERS[2].price;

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
// gone for the run, 75 money is paid, and nothing else of the stop is left to take. The second Firebox Blast+ stays.
const OFFER_PAYS: ModuleExample = {
  id: "offer-pays",
  title: `The Offer pays the shop's price for the card you leave on the siding: Firebox Blast+ for ${BLAST_PRICE}, and it is gone for the run`,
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
  title: "The Offer can be left: you travel on with every card and no money from it",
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
        { check: "inDeck", card: "Boiler", is: true },
        { check: "inDeck", card: "Shovel1", is: true },
        { check: "inDeck", card: "H1", is: true },
        { check: "can", do: { do: "hub", id: "train", payload: "offer:{Blast}" }, is: false },
        { check: "carried", id: "train", at: "flatcars", is: START + 1 },
      ],
    },
  ],
};

export const STOP_EXAMPLES: readonly ModuleExample[] = [PICK_UP, PICK_UP_CAP, BACK_CAR_TAKEN, BACK_CAR_HOME, OFFER_PAYS, OFFER_LEFT];
