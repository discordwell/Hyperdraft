// The train's shapes, shared by the T4 units (the T4 architect, round 1, 2026-12-13). `train` is the defining module and
// `ash` the risk module (docs/yard/last-train/mechanic/synthesis.md: sections 3 to 6, 8, 10 and 12; the contract is
// docs/yard/harness/X4-contract.md, with core's `hooks.afterDraw`, which this stage added for ask T3-run-after-draw).
// Section numbers below are the synthesis's.
//
// Every state type here is plain JSON: it lives in the save as `enc.mech.train`, `enc.mech.ash` and `run.mech.train`.
// Hooks mutate the state they are given, so a field is not readonly where a hook changes it. A card's or a foe's uid is
// a number in the state (JSON has no brand); a record keyed by a flatcar is keyed by its number as text, from "1".
//
// Where a rule needs content data, the data is the train's `mech` entry on a content definition (core's MechData):
// `mech.train` on a card, an enemy and a case. `train/data.ts` parses it at the boundary and the module's `check`
// reports what does not parse. Every card of the game carries it, so the train words every card (`cardText`) and plays
// every card: a card's chassis face is its cost, its keywords and one operation, `{ op: "mech", id: "train", ev: "play",
// n: 0, target? }`, and what the card does is its Played acts (`CardData.played`), done by the train. Its Coupled acts
// (`CardData.coupled`) are what its car does each time it fires. One interpreter does both (`train/acts.ts`).
//
// The train reads and writes the fight only through `TrainPort` (`train/port.ts` gives the real one over core's verbs),
// so the run, the whistle and the acts are pure functions of the state, the tuning and the port, and their tests give a
// fake one (test/helpers/fake-port.ts).

import type { Json, Tuning } from "../../../packages/core/src/index.ts";

/** The modules' ids, as the plan names them. */
export const TRAIN = "train";
export const ASH = "ash";

/** A flatcar's key in a state record: its number from 1, as text. */
export const at = (flatcar: number): string => String(flatcar);

// ---- a card: `mech.train` on its definition (section 4) ------------------------------------------------------------

/** A car's paint says its job (3.1): lemon makes Heat, azure strikes, jade brings cards and energy, bone works the train or guards, ash reads Cinders. */
export type Paint = "lemon" | "azure" | "jade" | "bone" | "ash";
export const PAINTS: readonly Paint[] = ["lemon", "azure", "jade", "bone", "ash"];

/** The plan's four routes (8.1); a route card's `mech.train.route`. */
export type Route = "firebox" | "works" | "dining" | "ash";
export const ROUTES: readonly Route[] = ["firebox", "works", "dining", "ash"];

/**
 * The counts a card reads:
 * - `repeatsRun`: repeat fires this run (a car fired again by an activation, in the run under way);
 * - `repeatsTurn`: repeat fires this turn (every run and fire of the turn so far);
 * - `drawnPast`: cards drawn this turn past the hand (every draw a train act made this turn: the opening draw is not
 *   one; every card of the game draws through the train, so the train counts them all);
 * - `named`: cars a foe's intent names this turn (an intent that names a car brackets it, 3.7);
 * - `cinders`: Cinders in the hand now;
 * - `cardsPlayed`: cards played this turn, the one being played among them;
 * - `heatCars`: carriages that have made Heat this pass (for a card played between passes, the last pass);
 * - `heatRun`: the Heat the carriages have made this pass (the same);
 * - `hitCars`: carriages that have dealt damage this pass (the same).
 */
export type Tally = "repeatsRun" | "repeatsTurn" | "drawnPast" | "named" | "cinders" | "cardsPlayed" | "heatCars" | "heatRun" | "hitCars";

/** What an `if` asks: the boiler holds `n` Heat or more; a carriage has repeated this turn. */
export type Cond = { readonly is: "heat"; readonly n: number } | { readonly is: "repeated" };

/** Where a card puts cows: a car by its name, or this carriage. */
export type CowPlace = CarName | "self";

/** A car the train's own rules name (no card aims at a car, 14 decision 9): the one ahead of the firing car, behind it, the rearmost, the front. */
export type CarName = "ahead" | "behind" | "rear" | "front";

/**
 * The flatcars the foes' shown intents name, each once, in train order: read whenever it is asked, on the train as it
 * stands then. Regression (a player's run, 2026-12-22): it was kept from the turn's start, before a fight's Berths couple
 * on, so on turn 1 a Berth's carriage wore no brackets while two foes aimed at it, and an Armour Plate counted none.
 */
export const carsNamed = (foes: readonly { readonly names: readonly number[] }[]): number[] => [...new Set(foes.flatMap((f) => f.names))].sort((a, b) => a - b);

/**
 * The flatcar a car name means among the coupled flatcars, from a car (`ahead`, `behind`) or for the train (`rear`,
 * `front`), or null when there is none: the next car, not the next flatcar. The one rule the train's acts (run.ts
 * `carAt`) and a car's words where it stands (train/words.ts `Place`) both read.
 */
export function carNamed(coupled: readonly number[], name: CarName, from: number | null): number | null {
  const fs = [...coupled].sort((a, b) => a - b);
  switch (name) {
    case "front":
      return fs[0] ?? null;
    case "rear":
      return fs[fs.length - 1] ?? null;
    case "ahead":
      return from === null ? null : (fs.filter((f) => f < from).pop() ?? null);
    case "behind":
      return from === null ? null : (fs.find((f) => f > from) ?? null);
  }
}

/**
 * When a listening car hears (coupled faces only; a car that sits out a run hears nothing in it):
 * - `carHit`: a car dealt damage, once for each fire that did, or each thing it heard and hit for (Kitchen Car; Powder
 *   Car as it goes): Salvage Crew, "Whenever a carriage deals damage". The car that dealt it does not hear it;
 * - `thirdDraw`: the third card drawn this turn, the opening draw's included (Dining Car, as worded: 4, reading 3);
 *   fork dining-car's other arm reads `thirdPast`, the third card drawn past the hand;
 * - `carHeat`: another car made Heat (Stoker's Pride);
 * - `lost`: this car left the train by being knocked loose, hooked or uncoupled (Dead Man's Switch: "destroyed", 4,
 *   reading 1). It hears that even on a run it sits out;
 * - `cardPlayed`: a card was played from the hand, heard once its effect is done, the card itself no carriage (Kitchen
 *   Car, Trip Hammer: "the first card you play each turn"). A Coupled `on` with `first` hears only the first so many a turn;
 * - `burned`: a Cinder burned, whatever burned it, once for each: a card, a carriage, or the turn's end (Ash Blanket);
 * - `stopped`: your Block stopped a foe's hit completely, a hit of 1 or more, on Daisy or on a carriage (Cowcatcher).
 */
export type Hears = "carHit" | "thirdDraw" | "thirdPast" | "carHeat" | "lost" | "cardPlayed" | "burned" | "stopped";

/**
 * One thing a card does: a step of its Played face (done as it is played, its hits on the card's target) or of its
 * Coupled face (done each time its car fires, its hits where the train aims). Every number is the card's at its tier.
 *
 * To foes:
 * - `hit`: deal n, `times` times (default once); `fells`: done once if a hit of it fells the foe (Well Done).
 *   `hitAll`: n to every foe.
 * - `hitPer`: n for each of a tally; `all` to every foe.
 * - `blast`: spend all of your Heat, half of it (rounded down), or up to a number of it, and deal `per` damage for each
 *   Heat spent and `plus` more, in one hit (Firebox Blast; Steam Hammer's "up to 5"). With nothing spent and no `plus`, nothing.
 * - `ram`: deal your Block times `bps` / 10000, rounded down, and lose all of it, half of it (rounded down; the damage
 *   is for what was lost), or none (Cow Tipping).
 * - `flag`: Flag the target (a played card's), the foe the train aims at (a carriage's), or `all`, for n turns: the
 *   game's `takesMore` status, half again as much damage.
 * To Daisy:
 * - `block`: gain n Block. `blockPer`: n Block for each of a tally. `draw`: draw n (counted in `drawnPast`). `drawPer`:
 *   draw n for each of a tally. `energy`: gain n energy.
 * The boiler:
 * - `heat`: gain n Heat; `ifAhead` more if the car ahead of this one made Heat this run (Bellows; coupled only).
 *   `heatPer`: n Heat for each of a tally.
 * - `doubleHeat`: double your Heat, or triple it (`by: 3`). `boiler`: Runaway Boiler's clause, this turn (counted at the whistle, 3.4).
 * - `spend`: spend `heat` Heat and do `then`; with too little, spend none and do `else` (none: nothing, 3.5).
 * The train:
 * - `fire`: the named car fires now, `times` times (default once), an activation (3.3). `fireAll`: every other car fires
 *   now, each an activation, the whole round `times` times. The chain's rule (a card sets a given car firing at most
 *   once in a chain) is asked once for the act, so "twice" is two.
 * - `swap`: swap the train's front and rear cars (`ends`), or the cars either side of this one, or, at an end of the
 *   train, the two nearest it (`sides`); `fire`: each fires after, an activation; `again`: then the one now nearer the
 *   locomotive once more.
 * - `loose`: knock the named car loose (its card to the discard pile). `uncouple`: take it off to the hand or the
 *   discard pile, and only then do `then` (Cut Loose's energy: none comes with no car to take off). Either sets off
 *   what hears `lost`.
 * - `highball`: the whole train runs now, as at the whistle (Open Her Up's Played face; its Cinders are billed as a
 *   whistle's, or none with `clean`).
 * - `again`: this carriage activates once more, a repeat, as the root of a chain of its own; only inside an `on`
 *   (Trip Hammer). It is the one listening act that activates, with `fireAll` under `lost`.
 * - `cows`: n cows climb aboard the named carriage, or into the cab with no such carriage.
 * - `light`: set carriages alight: the rear `n`, or `ahead` the one ahead, or `sides` the ones either side of this one.
 * The ash:
 * - `burn`: burn one Cinder in your hand, or every one (`all`): each is exhausted and does `each`; with none, `else`.
 * - `throw`: throw n Cinders, which the ash puts on top of the draw pile at the next turn's start.
 * Asking:
 * - `if`: with `when` true do `then`, else `else`.
 * Listening (coupled only):
 * - `on`: when the car hears `hears`, do `then` (3.3: a fire made by an activation activates nothing, so `then` holds
 *   no `fire`, `fireAll` or `swap` but under `lost`). `first` (with `cardPlayed` only): only the first so many of the turn.
 */
export type Act =
  | { readonly do: "hit"; readonly n: number; readonly times?: number; readonly fells?: readonly Act[] }
  | { readonly do: "hitAll"; readonly n: number }
  | { readonly do: "hitPer"; readonly n: number; readonly per: Tally; readonly all?: true }
  | { readonly do: "blast"; readonly part: "all" | "half" | number; readonly per: number; readonly plus?: number }
  | { readonly do: "ram"; readonly lose: "all" | "half" | "none"; readonly bps: number }
  | { readonly do: "flag"; readonly n: number; readonly all?: true }
  | { readonly do: "block"; readonly n: number }
  | { readonly do: "blockPer"; readonly n: number; readonly per: Tally }
  | { readonly do: "draw"; readonly n: number }
  | { readonly do: "drawPer"; readonly n: number; readonly per: Tally }
  | { readonly do: "energy"; readonly n: number }
  | { readonly do: "heat"; readonly n: number; readonly ifAhead?: number }
  | { readonly do: "heatPer"; readonly n: number; readonly per: Tally }
  | { readonly do: "doubleHeat"; readonly by?: 3 }
  | { readonly do: "boiler" }
  | { readonly do: "spend"; readonly heat: number; readonly then: readonly Act[]; readonly else?: readonly Act[] }
  | { readonly do: "fire"; readonly car: CarName; readonly times?: number }
  | { readonly do: "fireAll"; readonly times?: number }
  | { readonly do: "swap"; readonly which: "ends" | "sides"; readonly fire: boolean; readonly again?: true }
  | { readonly do: "loose"; readonly car: CarName }
  | { readonly do: "uncouple"; readonly car: CarName; readonly to: "hand" | "discard"; readonly then?: readonly Act[] }
  | { readonly do: "highball"; readonly clean?: true }
  | { readonly do: "again" }
  | { readonly do: "cows"; readonly n: number; readonly on: CowPlace }
  | { readonly do: "light"; readonly which: "rear"; readonly n: number }
  | { readonly do: "light"; readonly which: "ahead" | "sides" }
  | { readonly do: "burn"; readonly n: 1 | "all"; readonly each: readonly Act[]; readonly else?: readonly Act[] }
  | { readonly do: "throw"; readonly n: number }
  | { readonly do: "if"; readonly when: Cond; readonly then: readonly Act[]; readonly else?: readonly Act[] }
  | { readonly do: "on"; readonly hears: Hears; readonly then: readonly Act[]; readonly first?: number };

export type ActKind = Act["do"];

/**
 * The counts the train's `scales` names (12.6), in its words: the keys of the plan's `scalesSaid`. A card states the
 * count its effect grows with, at either face: `heat` for an act that spends a share of your Heat or doubles it
 * (`blast`, `doubleHeat`; a `spend` of a fixed number grows with nothing); `heatAhead` for `heat` with `ifAhead`;
 * `repeats` for a `repeatsRun` or `repeatsTurn` tally; `drawnPast`, `named` and `cinders` for theirs, and for a `burn`
 * of every Cinder or an `on` that hears `burned`; `block` for a `ram`; `cardsPlayed` for its tally and an `on` that
 * hears `cardPlayed`; `heatMade` for `heatRun` and `heatCars`; `cows` for a `cows` act; `hits` for `hitCars` and an `on` that hears `carHit`.
 * Nothing states "turns": a car fires each turn by the rule, not by its card (6.1, `scales`).
 */
export const SCALE_COUNTS = {
  heat: "your Heat",
  heatAhead: "Heat the preceding carriage made this pass",
  repeats: "repeats",
  drawnPast: "cards drawn this turn past your hand",
  named: "carriages a foe is going for",
  cinders: "Cinders in your hand",
  block: "your Block",
  cardsPlayed: "cards you've played this turn",
  heatMade: "Heat your train made this pass",
  hits: "carriages that dealt damage this pass",
  cows: "cows aboard",
} as const;
export type ScaleCount = (typeof SCALE_COUNTS)[keyof typeof SCALE_COUNTS];

/** A face's acts at each tier the game has: index 0 is tier 0 (the chassis's `base`), index 1 every tier above it (`upgraded`). */
export type ByTier<T> = readonly [T, T];

/**
 * A card's train data on its definition (section 4). Every card of the game but the Cinder carries it. `key` is the
 * card's kind (content/keys.ts `CardKey`): the train reads a card by its kind, never by its name. `owner`: the row
 * whose words its Coupled face keeps (LN216, LN217; promise 14 holds them).
 */
export type CardData = {
  readonly key: string;
  readonly paint: Paint;
  readonly route?: Route;
  readonly owner?: "LN216" | "LN217";
  readonly played: ByTier<readonly Act[]>;
  readonly coupled: ByTier<readonly Act[]>;
};

// ---- a foe: `mech.train` on an enemy definition (3.7, 10) ----------------------------------------------------------

/** Where a fight's trouble comes from (3.7, LN219): the case's mark and each foe's place on the line. */
export type Trouble = "ahead" | "alongside" | "aboard";
export const TROUBLES: readonly Trouble[] = ["ahead", "alongside", "aboard"];

/**
 * A foe's part in a boss fight (10): the Hangman Express's engine (`hangman`: hits harder for each card its hook car
 * holds) and its `hook` car; the Company Town (`town`) and the `model` it builds; the Devil (`devil`).
 */
export type FoeRole = "hangman" | "hook" | "town" | "model" | "devil";

/**
 * A foe's train data. `at`: where it stands (a foe Ahead lays Drag; Alongside hits named cars; Aboard boards them).
 * `smoke`: its intent is hidden until something hits it this turn (3.9; the Drovers). `town`: the Town's model, the
 * model's health (what the Town pays for it out of its own, foes.ts `townBuilds`), how much more each has than the last
 * (`step`), by the number built, never by a turn (10.2), and what it shells for; `hard`
 * is those numbers on Hard (`foeDataOf` gives a fight its difficulty's).
 * `inWay`: it stands in the train's way: while one does, a carriage's single hits land on one of them (the one in the
 * sight if it is one, else the weakest of them). A card from the hand, and a hit on every foe, reach past it.
 */
export type FoeData = {
  readonly at: Trouble;
  readonly smoke?: true;
  readonly inWay?: true;
  readonly role?: FoeRole;
  readonly town?: { readonly model: string; readonly hp: number; readonly step: number; readonly shell: number; readonly hard?: { readonly hp: number; readonly step: number; readonly shell: number } };
};

/** A case's train data: its trouble mark (L23, ask T2-trouble-mark for the chart), and the boss fight whose close brings the back car home (LN286). */
export type CaseData = { readonly trouble: Trouble; readonly bringsBackCar?: true };

/**
 * An enemy's word to the train: the `ev` of `{ op: "mech", id: "train", ev, n }` (3.7, 10), n a whole number.
 * - `drag`: lay n Drag. `board:<car>`: board the named car (a foe Aboard; n unused, 0).
 * - `hook`: the hook takes the rearmost car's card onto the hook (10.1; n unused). `pull`: the Devil pulls off the car
 *   that hurt him most last run, its card to the discard pile (10.3; n unused).
 * - `town`: the Company Town's move (10.2): fewer than `townModels` of its models standing, it builds the next out
 *   of its own health, else (or with too little left for it) it shells Daisy and the rearmost car for n each. Its words say both, so what is shown is what happens.
 * - `light:<car>`: sets the named car alight, for one turn end (n unused): `front`, or `hardest`, the one that dealt the
 *   most damage last run, the front one if none did.
 */
export type BoardCar = "rear" | "front" | "third";
export type LightCar = "front" | "hardest";
export type TrainEnemyEv = "drag" | `board:${BoardCar}` | "hook" | "pull" | "town" | `light:${LightCar}`;

/** The words on a foe's attack that aim it at a car (`beforeBlock` reads them; `hitWords` words them). `car:mine` is the car the boarder stands on. */
export type CarFlag = "car:rear" | "car:front" | "car:third" | "car:mine";
export const CAR_FLAGS: readonly CarFlag[] = ["car:rear", "car:front", "car:third", "car:mine"];

// ---- the end of the turn: the payload (3.2, 3.4, 6.1) --------------------------------------------------------------

/** One card laid on a flatcar this turn (from 1). */
export type Lay = { readonly card: number; readonly flatcar: number };

/**
 * The lever's three notches: end the turn; `highball`, one more pass; `wide`, Wide open: the whole train is set alight
 * and then makes that pass, for `wideOpen` energy more than a highball.
 */
export type Lever = "end" | "highball" | "wide";
export const LEVERS: readonly Lever[] = ["end", "highball", "wide"];

/**
 * The whistle the payload names: the cards laid, each on its flatcar, and where the lever stands. Its text is
 * `train/payload.ts` `payloadOf`: "12@1,17@3", "12@1:hb", ":hb", ":wo", "" (the plain end); lays in flatcar order.
 */
export type Whistle = { readonly lays: readonly Lay[]; readonly lever: Lever };

// ---- the train in a fight: `enc.mech.train` (3) --------------------------------------------------------------------

/**
 * What the run under way has done (3.3), from its first car: reset as each run starts (the turn's run, the whistle's
 * coupling fires, a highball, a hand's highball).
 * - `fired`: each car's fires this run. `repeats`: repeat fires this run.
 * - `heatBy`: the Heat each car made this run (Bellows reads the car ahead's; Big Stack the first).
 * - `damage`: the damage each car dealt this run.
 * Each record is keyed by the car's card (its uid as text), never by its flatcar: a Coupling Rod swaps cars inside a run,
 * and read by flatcar Bellows took the wrong car's Heat and the Devil the wrong car.
 */
export type RunTally = {
  fired: Record<string, number>;
  repeats: number;
  heatBy: Record<string, number>;
  damage: Record<string, number>;
};

/**
 * What this turn has done, reset as the turn starts (3.4, section 4):
 * - `drawn`: cards drawn this turn, the opening draw's included; `drawnPast`: those a train act drew.
 * - `repeats`: repeat fires this turn. `boilers`: Runaway Boiler clauses to pay at the whistle.
 * - `highballs`: the cars that ran in each highball this turn (the whistle's and a hand's), told to the ash at the whistle.
 * - `thrown`: Cinders thrown by acts and not billed yet, told to the ash at the whistle: this turn's, and any a carriage
 *   threw in the foes' turn before it.
 * - `third`: the Dining Car's third card has paid this turn, by the car's card uid as text.
 * - `gauged`: Pressure Gauge has paid this turn. `aimed`: the player has moved the sight this turn.
 * - `ending`: the turn's end is under way, from the whistle's start through the foes' turn: a card a train act draws and
 *   energy it gives go to `TrainState.next`, for they would go with the hand. They are drawn cards all the same (`drawn`,
 *   `drawnPast`, `thirdDraw`).
 * - `counted`: this turn's end has counted the fires on the train down: a car lit from then on has the next turn's end
 *   alone.
 * - `stops`: Block stands to stop the whole of the hit now landing. Set before Block and read once the hit has landed, so
 *   it is false whenever nothing is landing.
 * - `played`: cards played this turn (Flying Switch's arm `idle` reads it).
 * - `hitFoes`: the foes something hit this turn (the smoke lifts, 3.9).
 * - `lineup`: the coupled cards as the foes' turn began, front to back (set as the whistle ends), or null before it. A
 *   foe's word that names a car by its place (a hit on the rear, front or third car, the hook, the Devil's reach, a
 *   fire) reads the car so named here, so it lands on the car its intent named, wherever that car stands by then: a
 *   second hit on "your rear car" after the first knocked it loose finds no car and lands on Daisy.
 */
export type TurnTally = {
  /** The cards whose carriages have activated this turn: one that does again is a repeat, whatever set it off. */
  woke: number[];
  /** The cards laid over a loaded carriage this turn (Swing Coupling), coupled at once: each activates as the turn ends, as any laid card does. */
  laid: number[];
  drawn: number;
  drawnPast: number;
  repeats: number;
  boilers: number;
  highballs: number[];
  thrown: number;
  third: string[];
  played: number;
  hitFoes: number[];
  lineup: number[] | null;
  gauged: boolean;
  aimed: boolean;
  ending: boolean;
  counted: boolean;
  stops: boolean;
};

/**
 * The train in a fight (3.1 to 3.5, 10).
 * - `flatcars`: how many this fight (the run's, less the back car while it is taken, plus Long Siding's).
 * - `cars`: the card uid coupled on each flatcar, by flatcar ("1" to the last); a free flatcar has none.
 * - `heat`: the boiler's count; it stays between turns and is gone at the fight's end (3.5).
 * - `drag`: the rearmost coupled cars, as many as this, sit out each run; a highball clears it (3.7).
 * - `boarders`: the foe standing on each boarded car, by flatcar.
 * - `hook`: the card uids the Hangman's hook holds, in the order taken (10.1).
 * - `aim`: the foe the player set the sight on (the act `aim:<foe uid>`, any time in the turn, free). It stays there until
 *   the player moves it or the foe falls; with none, the train's hits go to the weakest foe they can reach (least
 *   health, then board order). `aim.ts` `aimOf` is the one rule.
 * - `alight`: the cars on fire, by card uid as text: the turn ends each has left. 2 when lit in the player's own turn or
 *   by the lever, 1 when a foe lit it; a car already alight keeps its count. An alight car fires once more in its own
 *   turn of a pass, a repeat, from a root of its own (`run.ts` `FIRE`), as Cowbell's does. As a turn ends each count
 *   falls by 1; at 0 the car burns up: it is destroyed and every foe takes `burnUp` damage.
 * - `cows`: the cows aboard each car, by card uid as text (none: no key). Each adds 1 to every damage and Block number the
 *   car's Coupled face prints, once for each time the number is dealt or gained. When a car leaves the train, whichever
 *   way, its cows climb onto the next car behind it, or the next ahead, or into the `cab`; the next card coupled takes
 *   the cab's.
 * - `next`: cards and energy the train gave as the last turn ended, there as this one starts: the cards come with the
 *   turn's draw (they are not past the hand a second time), the energy with the turn's.
 * - `built`: the models the Company Town has built this fight (10.2).
 * - `boss`: the Town or the Hangman's engine, noted while it stands, so the word that its helpers leave can name it (absent in a fight with neither).
 * - `lastRun`: the damage each car dealt in the last whole run, by card uid as text (the Devil's Reach reads the most).
 * - `berthsDone`: the Berths' cards were coupled this fight (LN284: after the first draw).
 * - `holds`: under fork F4's arm `hold` only, the Hold each car has left, by flatcar (set to `hold` as it couples).
 */
export type TrainState = {
  flatcars: number;
  cars: Record<string, number>;
  holds: Record<string, number>;
  heat: number;
  drag: number;
  boarders: Record<string, number>;
  hook: number[];
  aim: number | null;
  alight: Record<string, number>;
  cows: Record<string, number>;
  cab: number;
  next: { draw: number; energy: number };
  built: number;
  boss?: number;
  run: RunTally;
  turn: TurnTally;
  lastRun: Record<string, number>;
  berthsDone: boolean;
};

/**
 * The train in the run: `run.mech.train` (3.1, 7, 8.3, LN286).
 * - `flatcars`: from three, one more for each Pick-up, to the cap (eight).
 * - `backCar`: "taken" from the story's scene The Back Car (Act 1, row 10) until the Hangman Express is beaten: the
 *   train is a flatcar short meanwhile (LN286; promise 23).
 * - `berths`: by the Berth fitting's key, the card chosen for it (null until chosen, between fights).
 * - `gift`: the three card kinds Buck holds out at the first switch, by key, until one is taken or left; absent otherwise.
 * - `brought`: the card of his that was taken, by uid, until the fight after it closes: that fight's first hand holds it.
 */
export type TrainRun = {
  readonly flatcars: number;
  readonly backCar: "home" | "taken";
  readonly berths: Readonly<Record<string, number | null>>;
  readonly gift?: readonly string[];
  readonly brought?: number;
};

// ---- what the train tells ------------------------------------------------------------------------------------------

/**
 * The train's public events (port `emit`), each with n and what it is about; `words.ts` `TRAIN_TELLS` says each, and the
 * page and the forecast read them. Those of `first`, beside the ones run.ts, whistle.ts and foes.ts list:
 * - `firing` (card, flatcar; n 1 for an alight car's second fire, else 0): a car is about to fire. Quiet.
 * - `light` (card, flatcar; n the turn ends it has): a car is set alight. `burnUp` (card, flatcar): an alight car's time is
 *   up and it leaves the train, told in place of `loose`; its damage to each foe follows, credited to the card.
 * - `cows` (card, flatcar; n the cows that climbed aboard). `cab` (n): cows went to the cab, no car standing.
 * - `wide` (n the cars set alight): the lever is at Wide open, told before the fires and the pass.
 * - `burned` (card; n 1): a Cinder burned, whatever burned it. `held` (n): the Cinders the turn's end burned in the hand,
 *   after their `burned`s; the ash bills them.
 * - `later` (n the cards) and `laterEnergy` (n the energy): what the train gave as the turn ended, there next turn; each
 *   told once a turn's end, its whole. What a car gives in the foes' turn is told as it is given.
 * - `aim` (foe): the sight moved. Quiet, as `firing` is.
 * - `sendOff` (n the foes, foe the boss felled): the boss fell and what it brought leaves with it.
 */
export const FIRST_EVENTS = ["light", "burnUp", "cows", "cab", "wide", "burned", "held", "later", "laterEnergy", "aim"] as const;

// ---- the ash: `enc.mech.ash` (3.6, 5, 6.2) -------------------------------------------------------------------------

/**
 * What the ash owes (3.6). It keeps nothing of the train's and is given only this (L62).
 * - `owed`: Cinders to put on top of the draw pile at the next turn's start (one for every `per` cars a highball ran,
 *   rounded up, less the Spark Arrestor's, and each one an act threw).
 * - `thrown`: every Cinder billed this fight (its count on the screen reads the Cinders in the draw pile and the hand).
 * The Cinders in the hand burn as the turn ends, before the foes act: the train burns them (its carriages hear each) and
 * says how many (`held`), and the ash takes `burn` health for each there and then (Asbestos Gloves: `gloves`).
 */
export type AshState = { owed: number; thrown: number };

/** The ash's public events it hears from the train at the whistle (`TurnEnd.heard`): `highball` with the cars that ran in it, `throw` with Cinders thrown, `held` with the Cinders that burned in the hand. */
export type HeardEv = "highball" | "throw" | "held";

// ---- numbers and switches (section 12.3's forks; train/tuning.ts and ash/tuning.ts hold the values) ----------------

/**
 * The train's numbers and switches. Each fork's built arm is the default; its other arms are a value here, set by
 * `tuning.mech.train.<key>` (core variant.ts paths), so a fork kept open becomes a variant by copying its `sets`.
 */
export type TrainTuning = {
  /** 3.1: a run starts with three flatcars; the cap a Pick-up stops at; Long Siding's flatcars past it. */
  readonly startFlatcars: number;
  readonly cap: number;
  readonly longSiding: number;
  /** 3.2, promise 1: a lay costs the card's cost and never less than this. */
  readonly layFloor: number;
  /** 3.4, fork F1: a laid card fires once as it couples (`true`), or only from the next run. */
  readonly firesAtCoupling: boolean;
  /** 3.4, fork F2: the highball's energy; Bigger Whistle's. */
  readonly highball: number;
  readonly biggerWhistle: number;
  /** What Wide open costs over a highball; the damage a car that burns up deals every foe. */
  readonly wideOpen: number;
  readonly burnUp: number;
  /** 3.3, LN285 fork chain: a fire made by an activation activates nothing (`none`), or a chain is capped only where it can loop (`loop`: a car a Coupling Rod fired fires no Coupling Rod). */
  readonly chain: "none" | "loop";
  /** 3.7, fork F4 and LN285: a hit car is knocked loose if any of the hit passes Block (`loose`), or holds `hold` before it is (`hold`). */
  readonly carHit: "loose" | "hold";
  readonly hold: number;
  /** 8.3, LN285 fork flying-switch: Flying Switch frees the first lay of each turn (`free`), takes a flatcar of its own (`flatcar`), or frees a lay only on a turn nothing was played (`idle`). */
  readonly flyingSwitch: "free" | "flatcar" | "idle";
  /** 10.1, fork F6: what the hook holds is back after the fight (`fight`), lost for the run (`run`: ask T3-lose-for-run), or lost with its flatcar (`flatcar`). The engine hits `hangmanStep` harder for each card held. */
  readonly hook: "fight" | "run" | "flatcar";
  readonly hangmanStep: number;
  /** 10.2: the Town builds while fewer than this many of its models stand. LN285 fork town: a car's hit past its foe's health stops there (`none`) or carries to the next foe in the aim (`overflow`). */
  readonly townModels: number;
  readonly overflow: "none" | "carry";
  /** 3.4: Runaway Boiler's clause, 1 damage for every `boilerEvery` Heat left; Brass Boiler's. */
  readonly boilerEvery: number;
  readonly brassBoiler: number;
  /** 8.3: Pressure Gauge's energy, Big Stack's Heat, Ash Pan's Heat a coupled Cinder makes. */
  readonly gauge: number;
  readonly bigStack: number;
  readonly ashPan: number;
  /** LN286: what a Pick-up's riders pay in scrip when the train is at its cap; whether the back car is taken (promise 23). */
  readonly pickUpAtCap: number;
  readonly backCar: "short" | "none";
};

/** The ash's numbers and switches. Fork F2's other arm `stay`: a Cinder in the hand at the whistle goes to the discard pile and stays for the fight, costing nothing. */
export type AshTuning = {
  readonly burn: number;
  readonly gloves: number;
  /** A highball throws one Cinder for every `per` cars that ran, rounded up; Spark Arrestor `arrestor` fewer. */
  readonly per: number;
  readonly arrestor: number;
  readonly cinders: "burn" | "stay";
};

/** The content's tuning with the modules' own, under `tuning.mech`. Core's `Tuning` has no `mech` field: this adds it. */
export type TrainGameTuning = Tuning & { readonly mech: { readonly train: TrainTuning; readonly ash: AshTuning } };

// ---- the port: everything the train reads and writes of a fight (train/port.ts) ------------------------------------

/** A foe as the train sees it: on the board, in board order. */
export type FoeView = {
  readonly uid: number;
  readonly key: string;
  readonly hp: number;
  readonly maxHp: number;
  readonly at: Trouble;
  readonly role: FoeRole | null;
  /** It stands in the train's way (`FoeData.inWay`). */
  readonly inWay: boolean;
  /** The cars its shown intent names (a car hit, a boarding), as flatcars; empty when none or hidden. */
  readonly names: readonly number[];
};

/** A card in the hand as the train sees it. */
export type HandCard = { readonly uid: number; readonly key: string; readonly cinder: boolean; readonly cost: number };

/**
 * The train's way into a fight. Every write goes through a core verb, so the log, Block, settle and the L62 guard see
 * it; `train/port.ts` gives the real one, tests a fake. A hit returns the health it took. `by` is the card whose act it
 * is (the log credits the card).
 */
export type TrainPort = {
  readonly foes: () => readonly FoeView[];
  readonly hand: () => readonly HandCard[];
  readonly energy: () => number;
  readonly block: () => number;
  /** The card's kind and tier, for a card uid of the run. */
  readonly card: (uid: number) => { readonly key: string; readonly tier: number; readonly cinder: boolean };
  /** The fittings bolted on (content/keys.ts `FittingKey`), from the run's relics. */
  readonly fittings: () => ReadonlySet<string>;
  /** Whether the fight is over (won or lost): every act stops. */
  readonly over: () => boolean;
  readonly hit: (foe: number, n: number, by: number, attack: boolean) => number;
  readonly gainBlock: (n: number) => void;
  readonly loseBlock: (n: number) => void;
  /** Draws up to n; returns how many were drawn. */
  readonly draw: (n: number) => number;
  readonly gainEnergy: (n: number) => void;
  readonly spendEnergy: (n: number) => void;
  readonly loseHp: (n: number, by: number | null) => void;
  /** Moves a card: from the hand onto a flatcar (it stands in the exhausted pile while coupled: `standing`), or back to the hand or the discard pile. */
  readonly couple: (uid: number) => void;
  readonly toHand: (uid: number) => void;
  readonly toDiscard: (uid: number) => void;
  /** Flags a foe for n turns: the game's `takesMore` status. */
  readonly flag: (foe: number, n: number) => void;
  /** Burns a Cinder in the hand: exhausted, gone for the fight. */
  readonly burn: (uid: number) => void;
  /** The foe gains (or loses, n below 0) Strength: the Hangman's engine for each card held. */
  readonly strength: (foe: number, n: number) => void;
  /** A foe pays health of its own: no hit, and Block meets none of it. What the Company Town's next model costs it. */
  readonly pay: (foe: number, n: number) => void;
  /** Brings in the Company Town's next model at this health (core `addEnemy`). */
  readonly addFoe: (key: string, hp: number) => number;
  /** Sends foes off as fled (core `defeatEnemies`): the Town's models when it falls (LN284). */
  readonly sendOff: (foes: readonly number[]) => void;
  /** A public event of the train's, with what it is about (core `emitMech`). */
  readonly emit: (ev: string, n: number, about?: { readonly card?: number; readonly flatcar?: number; readonly foe?: number }) => void;
  /** A foe's hit on Daisy (core `dealHit`, the foe its source and attacker), with the attack's words, so Strength, the train's `beforeBlock` and Block meet it: the Company Town's shell. Returns the health she lost. */
  readonly foeHit: (foe: number, n: number, flags: readonly string[]) => number;
};

/** What every function of the run and the whistle is given. */
export type TrainCtx = {
  readonly s: TrainState;
  readonly port: TrainPort;
  readonly t: TrainTuning;
  /** The ash's numbers: what a highball will throw, and whether a held Cinder burns (fork F2). The train reads them and none of the ash's state. */
  readonly ash: AshTuning;
  /** A card kind's train data, by its key. */
  readonly data: (key: string) => CardData | null;
  /** A foe kind's train data, by its key (the Drovers' smoke, the Town's model). */
  readonly foe: (key: string) => FoeData | null;
};

/** Held to plain JSON at compile time: a state type that is not fails here. */
export type IsJson<T extends Json> = T;
export type _TrainStateIsJson = IsJson<TrainState>;
export type _TrainRunIsJson = IsJson<TrainRun>;
export type _AshStateIsJson = IsJson<AshState>;
export type _CardDataIsJson = IsJson<CardData>;
export type _FoeDataIsJson = IsJson<FoeData>;
export type _CaseDataIsJson = IsJson<CaseData>;
