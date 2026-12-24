// The train between fights (A1 unit examples-ash-stops): the chart's stops and row scene that act on the train (content
// map.ts; core `StopDoes` mech and `RowScene.does`), played by the module example's `stop` and `scene` actions after a
// fight won (core examples/types.ts `MechAction`). Owed, by id:
// - pick-up (train.cars and train.pick-up, promise 22: the train slows for one of two riders, who brings one carriage, 3 to 4,
//   carried, and rides with her from then on);
// - pick-up-cap (train.pick-up-cap, promise 22: at eight carriages she brings none, and 3 money comes with her);
// - fitting-cars (train.fitting-cars: with Flying Switch a full train fights with seven, and a rider still brings the money);
// - back-car-taken (train.back-car, promise 23: the scene The Back Car takes the back carriage, carried as taken);
// - back-car-home (train.back-car, promise 23: with it taken the Hangman Express's fight starts a carriage short, and
//   beating it brings the carriage home);
// - bill-nailed (train.bill, promise 24: the Devil's offer names the card his bill goes on and what it will cost before it is
//   taken, and gives what it says there and then);
// - offer-left (train.bill: "No." to him costs nothing and gives nothing);
// - wreck-loose, wreck-under (train.wreck: the loose fitting for nothing, or one of two better ones for health);
// - sell-back (train.sell-back: the shop buys one card a visit, for half its price).
//
// Each wins its fight on its first turn with one hand (`QUICK`): Second Wind pays for it, two Coal Shovels+ make 16 Heat,
// Runaway Boiler+ makes it 48, and Firebox Blast+ spends it all for 5 damage a Heat, which fells the Yard Bull, the Rail
// Gang or the Hangman Express, whose Hook Car leaves with it. A plain fight pays 2 to 4 money and the Hangman Express 19
// to 21 (content index.ts `economy.gold` and `goldSpread`); each example states its fight's gold roll at the range's
// middle (`MID_GOLD`), 3 and 20, since a stop, not the fight's pay, is what it shows. The run's numbers are the train's
// tuning (mechanics/train/tuning.ts): three carriages at the start, eight at the cap, the riders' fare at the cap. Every
// check of what the run carries reads `run.mech.train` (types.ts `TrainRun`): `flatcars`, and `backCar`, "home" or
// "taken".

import type { DeckEntry, ExampleSetup, ModuleExample } from "../../../packages/core/src/index.ts";
import { relicId } from "../../../packages/core/src/index.ts";
import type { CardKey } from "../content/keys.ts";
import { card, fight } from "../content/keys.ts";
import { TRAIN_TUNING } from "../mechanics/train/tuning.ts";

/** A deck card at its better face (tier 1), or its first. */
const better = (label: string, key: CardKey): DeckEntry => ({ label, card: card(key), upgraded: true });
const plain = (label: string, key: CardKey): DeckEntry => ({ label, card: card(key), upgraded: false });

/** The hand that wins the fight, then a second Firebox Blast+ and four Headbutts. */
const QUICK: readonly DeckEntry[] = [
  plain("Steam", "blowdown"), better("Shovel1", "coal_shovel"), better("Shovel2", "coal_shovel"), better("Boiler", "runaway_boiler"), better("Blast", "firebox_blast"),
  better("Blast2", "firebox_blast"), plain("H1", "headbutt"), plain("H2", "headbutt"), plain("H3", "headbutt"), plain("H4", "headbutt"),
];

/** The fight's gold roll (core rngKeys.gold, `gold/<encounter>`) at index 1 of a range 1 each side of its middle: the middle. */
const MID_GOLD = { key: "gold/{enc}", index: 1 } as const;
/** What it pays then. */
const PAID = 3;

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
const GATE_WON = wonBy("Bull", PAID);
const GANG_WON = wonBy("Gang", PAID);

/** Who stands at the first Pick-up of the examples' chart, and the one the train slows for. */
const RIDERS_THERE = ["Pick up Mabel", "Pick up the Old Milkers", "Keep rolling"];
const TAKES = "road:mabel";

const { cap: CAP, pickUpAtCap: FARE, startFlatcars: START } = TRAIN_TUNING;

// train.cars and train.pick-up (promise 22): the run carries three carriages out of its first fight. Two riders stand at a
// Pick-up; the one she stops for climbs aboard, and the run carries four.
const PICK_UP: ModuleExample = {
  id: "pick-up",
  title: `A Pick-up brings one of two riders and one more carriage: the run carries ${START} out of the fight and ${START + 1} once she is aboard`,
  teaches: [],
  setup: GATE,
  script: [
    ...GATE_WON,
    { expect: [{ check: "carried", id: "train", at: "flatcars", is: START }] },
    { act: { do: "stop", kind: "pickup" } },
    { expect: [{ check: "offered", are: RIDERS_THERE }, { check: "carried", id: "train", at: "flatcars", is: START }] },
    { act: { do: "hub", id: "train", payload: TAKES } },
    {
      expect: [
        { check: "events", id: "train", are: [`pickUp:${START + 1}`] },
        { check: "carried", id: "train", at: "flatcars", is: START + 1 },
        // One is aboard, and the train has rolled on from the other.
        { check: "offered", are: [] },
        { check: "gold", is: PAID },
      ],
    },
  ],
};

// train.pick-up-cap (promise 22): the same stop with the train at eight carriages. She brings none, and 3 money comes
// with her.
const PICK_UP_CAP: ModuleExample = {
  id: "pick-up-cap",
  title: `At ${CAP} carriages a rider brings no more, and you get ${FARE} money instead`,
  teaches: [],
  setup: { ...GATE, mech: trainRun(CAP, "home") },
  script: [
    ...GATE_WON,
    { expect: [{ check: "carried", id: "train", at: "flatcars", is: CAP }] },
    { act: { do: "stop", kind: "pickup" } },
    { act: { do: "hub", id: "train", payload: TAKES } },
    {
      expect: [
        { check: "events", id: "train", are: ["pickUp:0"] },
        { check: "carried", id: "train", at: "flatcars", is: CAP },
        { check: "gold", is: PAID + FARE },
        { check: "offered", are: [] },
      ],
    },
  ],
};

// train.fitting-cars: the same full train with Flying Switch, which takes a carriage. The fight has seven, and the rider
// still pays: the place the switch takes is not one she fills.
const FITTING_CARS: ModuleExample = {
  id: "fitting-cars",
  title: `With Flying Switch a train of ${CAP} carriages has ${CAP - 1} in every fight, and a rider brings it ${FARE} money, not a carriage`,
  teaches: [],
  setup: { ...GATE, relics: [relicId("flying_switch")], mech: trainRun(CAP, "home") },
  script: [
    { expect: [{ check: "observed", id: "train", at: "free", is: CAP - 1 }, { check: "carried", id: "train", at: "flatcars", is: CAP }] },
    ...GATE_WON,
    { act: { do: "stop", kind: "pickup" } },
    { act: { do: "hub", id: "train", payload: TAKES } },
    { expect: [{ check: "events", id: "train", are: ["pickUp:0"] }, { check: "carried", id: "train", at: "flatcars", is: CAP }, { check: "gold", is: PAID + FARE }] },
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
    ...wonBy("Hangman", 20),
    { expect: [{ check: "carried", id: "train", at: "backCar", is: "home" }, { check: "carried", id: "train", at: "flatcars", is: START }] },
  ],
};

/** Every Unknown stop of an act's chart with the Devil at it, whichever the example comes to first. */
const HIS_STOPS = Object.fromEntries(Array.from({ length: 11 }, (_, row) => [0, 1, 2, 3].map((col) => [`${row + 1}${"abcd"[col]}`, "deal"] as const)).flat());
/** The train as an example carries it, he at each Unknown stop of Act 2, and Runaway Boiler+ the card that has activated most. */
const HE_WAITS = { train: { flatcars: START, backCar: "home", berths: {}, road: { act: 2, stands: HIS_STOPS } } } as const;

// train.bill (promise 24): Act 2, after the Rail Gang. He makes two offers, and each says which card its bill of sale goes on
// and that it is gone, with a carriage, as Act 3 starts. The one taken is given at once.
const BILL_NAILED: ModuleExample = {
  id: "bill-nailed",
  title: "The Devil's offer says which card his bill of sale goes on before you take it, and gives you what it says at once",
  teaches: [],
  setup: { ...GANG, mech: HE_WAITS },
  script: [
    ...GANG_WON,
    { act: { do: "stop", kind: "unknown" } },
    { expect: [{ check: "offered", are: ["Take something off his shelf", "Take a bigger fire", "\"No.\""] }, { check: "carried", id: "train", at: "owed", is: null }] },
    { act: { do: "hub", id: "train", payload: "road:fire" } },
    {
      expect: [
        // No carriage has activated yet, so it is the first of the deck that she did not start with: Second Wind.
        { check: "events", id: "train", are: ["billed:1"] },
        { check: "carried", id: "train", at: "road.bills", is: [1] },
        { check: "carried", id: "train", at: "owed.devils_energy.run", is: true },
        { check: "offered", are: [] },
        // Nothing is his until Act 3 starts.
        { check: "inDeck", card: "Steam", is: true },
        { check: "carried", id: "train", at: "flatcars", is: START },
      ],
    },
  ],
};

// train.bill: the same stop left with a "No.": no card and no carriage has changed, and nothing is paid.
const OFFER_LEFT: ModuleExample = {
  id: "offer-left",
  title: "\"No.\" to the Devil costs nothing: you travel on with every card and every carriage",
  teaches: [],
  setup: { ...GANG, mech: HE_WAITS },
  script: [
    ...GANG_WON,
    { act: { do: "stop", kind: "unknown" } },
    { act: { do: "hub", id: "train", payload: "road:on" } },
    {
      expect: [
        { check: "offered", are: [] },
        { check: "gold", is: PAID },
        { check: "inDeck", card: "Boiler", is: true },
        { check: "carried", id: "train", at: "flatcars", is: START },
      ],
    },
  ],
};

// train.wreck: both ways to answer one.
const WRECK_LOOSE: ModuleExample = {
  id: "wreck-loose",
  title: "A Wreck's loose fitting is named before you take it, and costs nothing",
  teaches: [],
  setup: GATE,
  script: [...GATE_WON, { act: { do: "stop", kind: "find" } }, { expect: [{ check: "offered", are: ["Take the fitting", "Go under for a better one", "Keep rolling"] }] }, { act: { do: "hub", id: "train", payload: "road:loose" } }, { expect: [{ check: "hp", is: 80 }] }],
};
const WRECK_UNDER: ModuleExample = {
  id: "wreck-under",
  title: "Going under a Wreck for a better fitting costs 8 health",
  teaches: [],
  setup: GATE,
  script: [...GATE_WON, { act: { do: "stop", kind: "find" } }, { act: { do: "hub", id: "train", payload: "road:under" } }, { expect: [{ check: "hp", is: 72 }] }],
};

// train.sell-back: the Cash Cow buys one card at half her price for it, an uncommon's 15, and then no more of them here.
const SELL_BACK: ModuleExample = {
  id: "sell-back",
  title: "The shop buys one card from you at half its price, and no second one this visit",
  teaches: [],
  setup: GATE,
  script: [
    ...GATE_WON,
    { act: { do: "stop", kind: "shop" } },
    { act: { do: "hub", id: "train", payload: "road:sell/{Blast}" } },
    {
      expect: [
        { check: "gold", is: PAID + 8 },
        { check: "inDeck", card: "Blast", is: false },
        { check: "inDeck", card: "Blast2", is: true },
        { check: "can", do: { do: "hub", id: "train", payload: "road:sell/{Blast2}" }, is: false },
      ],
    },
  ],
};

export const STOP_EXAMPLES: readonly ModuleExample[] = [PICK_UP, PICK_UP_CAP, FITTING_CARS, BACK_CAR_TAKEN, BACK_CAR_HOME, BILL_NAILED, OFFER_LEFT, WRECK_LOOSE, WRECK_UNDER, SELL_BACK];
