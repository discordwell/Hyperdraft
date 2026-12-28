// The train's shapes: its ids, what a card, a foe, a fitting and a fight carry as data, the fight's and the run's state, the
// tuning, and the port. The language a card is written in (its acts, counts, conditions, what it hears and what holds) is
// language.ts, passed on here. `train` is the defining module and `ash` the risk module.
//
// Every state type here is plain JSON: it lives in the save as `enc.mech.train`, `enc.mech.ash` and `run.mech.train`.
// Hooks mutate the state they are given, so a field is not readonly where a hook changes it. A card's or a foe's uid is
// a number in the state (JSON has no brand); a record keyed by a flatcar is keyed by its number as text, from "1".
//
// Where a rule needs content data, the data is the train's `mech` entry on a content definition (core's MechData):
// `mech.train` on a card, an enemy and a case, and `mech` on a relic. `train/data.ts` parses it at the boundary and the
// module's `check` reports what does not parse. Every card of the game carries it, so the train words every card
// (`cardText`) and plays every card: a card's chassis face is its cost, its keywords and one operation, `{ op: "mech", id:
// "train", ev: "play", n: 0, target? }`, and what the card does is its Play side's acts (`CardData.played`), done by the
// train. Its Couple side's (`CardData.coupled`) are what its car does each time it fires. One interpreter does both
// (`train/acts.ts`).
//
// The train reads and writes the fight only through `TrainPort` (`train/port.ts` gives the real one over core's verbs),
// so the run, the whistle and the acts are pure functions of the state, the tuning and the port, and their tests give a
// fake one (test/helpers/fake-port.ts).

import type { Json, Tuning } from "../../../packages/core/src/index.ts";
import type { RiderKey } from "../content/riders.ts";
import type { Act, ByTier, CarName, Hears, Listen, Rule, StandingName, Till } from "./language.ts";
import type { Doing } from "./train/acts.ts";

export * from "./language.ts";

/** The modules' ids, as the plan names them. */
export const TRAIN = "train";
export const ASH = "ash";

/** A flatcar's key in a state record: its number from 1, as text. */
export const at = (flatcar: number): string => String(flatcar);

// ---- a card: `mech.train` on its definition (section 4) ------------------------------------------------------------

/** A car's paint says its job: lemon (yellow) makes Heat, azure (blue) strikes, jade (green) brings cards and energy, bone (white) works the train or guards, ash (black) reads Cinders, pink brings cows. */
export type Paint = "lemon" | "azure" | "jade" | "bone" | "ash" | "pink";
export const PAINTS: readonly Paint[] = ["lemon", "azure", "jade", "bone", "ash", "pink"];
/** Each paint as the player reads it: the colour's own name (the wiki's page on colours). */
export const COLOUR: Readonly<Record<Paint, string>> = { lemon: "yellow", azure: "blue", jade: "green", bone: "white", ash: "lilac", pink: "pink" };

/** The plan's four routes (8.1); a route card's `mech.train.route`. */
export type Route = "firebox" | "works" | "dining" | "ash";
export const ROUTES: readonly Route[] = ["firebox", "works", "dining", "ash"];

/**
 * The flatcars the foes' shown intents name, each once, in train order: read whenever it is asked, on the train as it
 * stands then. Regression (a player's run, 2026-12-22): it was kept from the turn's start, before a fight's Berths couple
 * on, so on turn 1 a Berth's carriage wore no brackets while two foes aimed at it, and an Armour Plate counted none.
 */
export const carsNamed = (port: Pick<TrainPort, "foes" | "names">): number[] => [...new Set(port.foes().flatMap((f) => port.names(f.uid)))].sort((a, b) => a - b);

/**
 * The flatcar a car name means among the coupled flatcars, from a car (`ahead`, `behind`) or for the train (`rear`,
 * `front`), or null when there is none: the next car, not the next flatcar. The one rule the train's acts (who.ts) and a
 * car's words where it stands (words.ts `Place`) both read.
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
 * The counts the train's `scales` names (12.6), in its words: the keys of the plan's `scalesSaid`. A card states each count
 * its effect grows with, at either face: each word's row says which (rows.ts `grows`). A `spend` of a fixed number, a
 * `burn` of one Cinder and an `if` grow with nothing. Nothing states "turns": a car fires each turn by the rule, not by
 * its card (6.1, `scales`).
 */
export const SCALE_COUNTS = {
  heat: "your Heat",
  heatAhead: "Heat the carriage ahead generated this pass",
  repeats: "repeats",
  drawnPast: "extra cards drawn this turn",
  named: "carriages a foe is going for",
  cinders: "Cinders you have",
  block: "your Block",
  cardsPlayed: "cards you've played this turn",
  heatMade: "Heat your train generated this pass",
  hits: "carriages that dealt damage this pass",
  walls: "carriages that gained Block this pass",
  cows: "cows aboard",
  lost: "carriages destroyed this fight",
  cars: "loaded carriages",
  laid: "cards laid this turn",
  hand: "cards in your hand",
  drawn: "cards drawn this turn",
  energy: "your energy",
  health: "your health",
  money: "your money",
  spent: "Heat spent this turn",
  hurt: "times a foe has hit this fight",
} as const;
export type ScaleCount = (typeof SCALE_COUNTS)[keyof typeof SCALE_COUNTS];

/**
 * A card's train data on its definition. Every card of the game but the Cinder carries it. `key` is the card's kind
 * (content/keys.ts `CardKey`): the train reads a card by its kind, never by its name. `owner`: the row whose words its
 * Couple side keeps (LN216, LN217; promise 14 holds them).
 *
 * `own`: a side's own sentence, where the acts' own words do not read well: one for both tiers, or one for each. Its
 * numbers are the acts', named in braces, so the two never differ: `{hit}` is the `n` of the side's first `hit`,
 * `{hit.plus}` its other fields, `{block#2}` the second `block`'s, a `while`'s by its name (`{keepBlock}`); `{hit|times}`
 * says "twice", `{draw|cards}` "a card", `{cows|cows}` "2 cows"; `{ahead}`, `{behind}`, `{front}` and `{rear}` are the
 * carriages, by number where it stands on the train. A bare digit, or an act's number the sentence leaves out, is a fault
 * of the train's check (train/own.ts).
 *
 * `inDeck`: what the card does by being in the deck, whether it is drawn or not: rules like a fitting's that hear a fight start
 * or its win. Its words stand above both sides.
 *
 * `lays`: what coupling the card costs at a tier, whatever its cost and the least a lay costs say (null: they say it). Its
 * words name it.
 */
export type OwnWords = string | ByTier<string>;
export type CardData = {
  readonly key: string;
  readonly paint: Paint;
  readonly route?: Route;
  readonly owner?: "LN216" | "LN217";
  readonly played: ByTier<readonly Act[]>;
  readonly coupled: ByTier<readonly Act[]>;
  readonly inDeck?: ByTier<readonly Listen[]>;
  readonly own?: { readonly inDeck?: OwnWords; readonly played?: OwnWords; readonly coupled?: OwnWords };
  readonly lays?: ByTier<number | null>;
  /** A bottle a foe hands out (content/bottles.ts): it is played and never coupled. */
  readonly bottle?: true;
};

/** What a fitting, a rider, a thing the run owes or a card in the deck does: its rules, its key, and which card it is. A relic carries the rules as `mech.rules`. */
export type Bolted = { readonly key: string; readonly rules: readonly Rule[]; readonly card?: number };

// ---- a foe: `mech.train` on an enemy definition (3.7, 10) ----------------------------------------------------------

/** Where a fight's trouble comes from (3.7, LN219): the case's mark and each foe's place on the line. */
export type Trouble = "ahead" | "alongside" | "aboard";
export const TROUBLES: readonly Trouble[] = ["ahead", "alongside", "aboard"];

/**
 * A foe's part in a fight with a boss, or a part of its own: the Hangman Express's engine (`hangman`: hits harder for each
 * card its hook car holds) and its `hook` car; the Company Town (`town`), the `model` it builds and the `house` it throws; the Devil (`devil`);
 * and `herd`, which no fight needs beaten: it ends without it, and what is spared is Daisy's.
 */
export type FoeRole = "hangman" | "hook" | "town" | "model" | "house" | "devil" | "herd";

/**
 * A foe's train data. `at`: where it stands (a foe Ahead lays Drag; Alongside hits named cars; Aboard boards them).
 * `town`: the Town's model, the model's health (what the Town pays for it out of its own, foe-words/first.ts
 * `townBuilds`), how much more each has than the last (`step`) and how much harder it hits (`harder`, the Strength it comes with), by the
 * number built, never by a turn (10.2), and what it shells for; `hard` is those numbers on Hard (`foeDataOf` gives a fight its difficulty's).
 *
 * What is a foe's own, each a badge with its rule on the foe:
 * - `smoke`: its intent is hidden until something hits it this turn (3.9; the Drovers).
 * - `inWay`: it stands in the train's way: while one does, a carriage's single hits land on one of them (the one in the
 *   sight if it is one, else the weakest of them). A card from the hand, and a hit on every foe, reach past it.
 * - `air`: a card from the hand deals it half, rounded down. `pricks`: each hit it takes costs Daisy n health, the one that
 *   fells it too, her Block no help.
 * - `flees`: it has no hit of its own, and leaves once no other foe but its like stands (foes.ts `settleFoes`).
 * - `mad`: it gains n Strength when another of its kind falls.
 * - `herd`: felled, it stampedes and costs Daisy `stampede` health; still standing as the fight ends, `spared` cows ride
 *   with her for the rest of the run.
 * - `calls`: the foe its `call` brings, one at a time. `then`: the foe that comes in its place once it has fallen and no
 *   foe stands (the Devil, aboard), on her back carriage, with what that foe starts with. One a fight.
 * - `throws`: the foe it throws at half its health or less, once a fight, whose health it pays out of its own (the Company
 *   Town's front house). Nothing reaches it until the pass that opens the next turn has run; then it stands on the line
 *   (foes.ts `throwsAtHalf`, `comesDown`). It comes though the same hit fells its thrower, and the fight goes on until both
 *   are gone.
 * - `keeps`: the foe its `hook` takes carriages for: it holds what it took until it falls, and that foe has Strength for
 *   each held (`hangmanStep`). A foe with the part `hook` holds what it took for the `hangman`, and says no `keeps`.
 * - `mends`: as it moves, each `model` still standing is back at full health, for as much of its own (the Company Town).
 * - `twice`: it makes two moves each turn, one after the other (foes.ts `movesAgain`; the Devil).
 * - `bursts`: each Cinder in the discard pile is 1 Strength of its for as long as it lies there. With `at` of them there or more as
 *   its turn comes it bursts in place of its move: it loses `per` health for each, and they are gone. Each time it has burst
 *   it takes `step` more (foe-words/bursts.ts; Old Bessemer).
 * - `beside`: its train runs beside yours, and only the carriages on your front places can touch it: `n` of them as the fight
 *   starts, one more for each Highball and one less for a turn without. At half its health it comes back along the whole of
 *   yours; `back`: it has, on a page (foe-words/beside.ts; the Devil at his table).
 * - `moon`: the moon behind it goes dark, half and full, by the move it shows: a hit on it counts `counts` times, one number
 *   for each move of its order. While it stands, the energy and the cards she does not use are hers in the next turn, and
 *   its every hit is `kept` more for each card she keeps (`hard`: on Hard). A hit that would take it past half its health
 *   takes it to half: it puts the light out for one turn of hers, and its order begins again (`lampOut`). On a page, `now`: what a hit
 *   counts at the moment, `then`: what it counts next turn, and `cord`: it is still to put the light out, or did so this
 *   turn (foe-words/moon.ts; the Devil in the moon).
 * - `quick`: as she Highballs it makes its move, before the train goes round again, and none as the foes' turn comes
 *   (foe-words/round.ts). `parting`: felled in a turn of hers that it began with more than half its health, it makes its
 *   move first (the same file).
 * - `sings`: the move at the place `move` of its order, from 1, is its song. In the turn it first shows it a hit leaves it 1
 *   health at the least, and as it makes it, it is back at `health` where it has less (foe-words/sings.ts; the Night Riders).
 * - `behind`: so many more of its kind wait behind those in the room as the fight starts. As one falls the next comes in at
 *   once, where it stood, whole, with the move that one was to make (foe-words/behind.ts; the Hounds). On a page: how many
 *   wait still, and none of this once nobody does.
 * - `past`: what its Strength adds to a hit gets past Block (hits.ts `carHit`). So a train that Blocks all it is shown pays
 *   for every turn it lets the foe grow.
 *
 * `bets`: what the Riverboat Queen's word `bet` goes by, which says it, so it wears no badge: her first bet (`hard`: on
 * Hard), and how far above her last start she starts again once she has won one, more the higher she is. At two thirds
 * of her health she bets on Block instead of damage, for the rest of the fight (foe-words/bets.ts `changesGame`).
 *
 * `bottles`: what Doctor Sulfur puts in her hand, which his word `drinks` says, so it wears no badge: turn by turn, by their
 * keys (content/bottles.ts), the last turn's from then on (foe-words/bottles.ts).
 */
export type FoeData = {
  readonly at: Trouble;
  readonly smoke?: true;
  readonly inWay?: true;
  readonly role?: FoeRole;
  readonly town?: { readonly model: string; readonly hp: number; readonly step: number; readonly shell: number; readonly harder?: number; readonly hard?: { readonly hp: number; readonly step: number; readonly shell: number } };
  readonly air?: true;
  readonly pricks?: number;
  readonly flees?: true;
  readonly mad?: number;
  readonly herd?: { readonly stampede: number; readonly spared: number };
  readonly calls?: { readonly foe: string; readonly hp: number; readonly hard?: number };
  readonly then?: { readonly foe: string; readonly hp: number; readonly hard?: number; readonly strength?: number };
  readonly throws?: { readonly foe: string; readonly hp: number; readonly hard?: number };
  readonly keeps?: string;
  readonly twice?: true;
  readonly mends?: true;
  readonly bursts?: { readonly at: number; readonly step: number; readonly per: number };
  readonly beside?: { readonly n: number; readonly back?: true };
  readonly moon?: { readonly counts: readonly number[]; readonly kept: number; readonly hard?: number; readonly now?: number; readonly then?: number; readonly cord?: "held" | "pulled" };
  readonly quick?: true;
  readonly parting?: true;
  readonly sings?: { readonly move: number; readonly health: number };
  readonly behind?: number;
  readonly past?: true;
  readonly bets?: { readonly first: number; readonly step: number; readonly hard?: number };
  readonly bottles?: readonly (readonly string[])[];
};

/** A foe's data as its enemy carries it: Regular's, with `hard`, what it has of its own on Hard alone (data.ts `foeDataOf` gives a fight its difficulty's). */
export type FoeDataOfBoth = FoeData & { readonly hard?: Partial<Omit<FoeData, "at">> };

/** A case's train data: its trouble mark (L23, ask T2-trouble-mark for the chart), and the boss fight whose close brings the back car home (LN286). */
export type CaseData = { readonly trouble: Trouble; readonly bringsBackCar?: true };

/**
 * A carriage as a foe's word names it, read on the train as its turn began (foes.ts `flatcarNamed`):
 * - `rear`, `front`, `third` (the third loaded one from the front, or your last if there are fewer), `middle` (the middle
 *   loaded one, the one nearer the front of two), `newest` (the one the player coupled last), `hardest` (the one whose hits
 *   come to the most the next time it works, the front one if none hits: works-now.ts `hitsFirst`), `blocker` (the one that
 *   gained the most Block in the last pass, the back one if none did), `mine` (the one the foe stands on), `beside` (the one on the last of your places beside it, nobody if that is empty);
 * - `blue`, `white`, `yellow`: the first of that paint, and nobody if there is none.
 * A hit on a carriage nobody has lands on Daisy.
 */
export type FoeCar = "rear" | "front" | "third" | "middle" | "newest" | "hardest" | "blocker" | "mine" | "beside" | "blue" | "white" | "yellow";

/**
 * An enemy's word to the train: the `ev` of `{ op: "mech", id: "train", ev, n }`, n a whole number. Each has one row
 * (train/foe-words/): what it does, its clause in the intent, the carriages it brackets, and what the forecast says of it.
 * - `drag`: lay n Drag. `board:<car>`: board the named car, or the nearest without a boarder (n unused, 0).
 * - `hook:<car>`: the foe's hook takes the named car's card, and holds it until it falls (n unused). `pull`: the Devil pulls off the car that hurt
 *   him most last run, its card to the discard pile (n unused).
 * - `town`: the Company Town's move: fewer than `townModels` of its models standing, and health enough left, it builds the
 *   next out of its own; and whether it built or not it shells Daisy and the rearmost car for n each.
 * - `light:<car>`: sets the named car alight, for one turn end (n unused).
 * - `tip`: destroys the carriage it stands on. `cut`: your back carriage falls, if you Highball or go Wide open this turn. `kick`: kicks
 *   loose the carriage it stands on and steps to the next toward the front; from the front one it throws the brake for n, a
 *   hit on Daisy, and so it does with no carriage left; standing on none, it climbs onto the back one.
 * - `bill`: one hit of n for each loaded carriage. `pack`: one hit of n for each of its kind standing, itself among them.
 *   Both show as hits in the intent, at what they come to now, so a move that says one says how it is done (`Move.how`).
 *   `rob`: takes n of your money if any hit of its this turn has reached you.
 * - `crash`: the train runs into it: one hit of the health it has left, and it is gone (n unused).
 * - `call`: brings the foe its data names, or with one there hits for n. `halve`: half your Heat goes, rounded down, and is
 *   not spent. `freeze:<car>`: the named car sits out the next pass. `turn`: turns the train end for end, empty places and
 *   the foes on it too. `ash`: n Cinders drop into the discard pile.
 * - `cast`: casts a copy of each carriage that has none. `copies`: one hit of n, and for each copy half of what its carriage
 *   has dealt this turn (foe-words/copies.ts). `serve`: one hit of n for each of your places beside the foe (foe-words/beside.ts).
 * - `bet`: settles the bet that stands (`FoeData.bets`; n her first): dealt that much damage since her last move, or met by
 *   that much Block in her second game, she loses as much health and hits nobody; with less, she hits for it. One made as the
 *   turn ends she doesn't settle in it (foe-words/bets.ts).
 * - `cure`: it gains n Block, as many times over as it does its act this turn. `drinks`: it drinks the bottles left undrunk,
 *   and has n Strength for each (`FoeData.bottles`, foe-words/bottles.ts).
 */
export type TrainEnemyEv = "drag" | "pull" | "town" | "tip" | "cut" | "kick" | "bill" | "pack" | "crash" | "rob" | "call" | "halve" | "turn" | "ash" | "cast" | "copies" | "serve" | "bet" | "cure" | "drinks" | `${"board" | "hook" | "light" | "freeze"}:${FoeCar}`;

/** The words on a foe's attack: the car it is aimed at (`beforeBlock` reads it; `hitWords` words it), and `through`, a hit whose rest goes on into the next car behind. */
export type CarFlag = `car:${FoeCar}`;
export const THROUGH = "through";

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

/**
 * A card laid in the turn and told to the fight at once (train/lays.ts, the act `lay:<card>@<flatcar>`): it has left the
 * hand and is paid for, and couples as the turn ends. Taking it back (`lift:<card>`) gives back the energy it took
 * (`paid`), or a use of each rule that made it free (`free`, by key), and puts it where it stood in the hand (`from`, from
 * 0). `read`: a card played since has counted the cards laid, so it stays laid. `lines`: how often it does its Play line
 * before it couples by what holds for a card laid anywhere, and the uses of the rules that have it do so (`by`, by key), given back with it;
 * absent where nothing does. What a rider's carriage adds goes by where it lies (train/lays.ts `linesDone`).
 */
export type Laid = { readonly card: number; readonly flatcar: number; readonly paid: number; readonly free: readonly string[]; readonly from: number; readonly lines?: { readonly n: number; readonly by: readonly string[] }; read?: true };

/** A rule a card played (or an answer) has left, by the card that left it, 0 for a fitting: until when it lasts, and how often it still answers or counts. `key`: its own, for what it has been asked. */
export type Lasting = { readonly key: string; readonly by: number; readonly rule: Rule; readonly till: Till; left?: number };

// ---- the train in a fight: `enc.mech.train` (3) --------------------------------------------------------------------

/**
 * What the run under way has done (3.3), from its first car: reset as each run starts (the turn's run, the whistle's
 * coupling fires, a highball, a hand's highball).
 * - `fired`: each car's fires this run. `heatBy`: the Heat each car made this run. `damage`: the damage each dealt.
 *   `blockBy`: the Block each gained.
 * Each record is keyed by the car's card (its uid as text), never by its flatcar: a Coupling Rod swaps cars inside a run,
 * and read by flatcar Bellows took the wrong car's Heat and the Devil the wrong car.
 */
export type RunTally = {
  fired: Record<string, number>;
  heatBy: Record<string, number>;
  damage: Record<string, number>;
  blockBy: Record<string, number>;
};

/** How often each thing the train hears has happened, by its name (`Hears`): none, where it has no key. `countOf` reads it. */
export type Counted = Partial<Record<Hears, number>>;
export const countOf = (of: { readonly count: Counted }, what: Hears): number => of.count[what] ?? 0;

/** A step of the turn's end: the laid cards couple and activate; the lever makes its pass; what hears the turn's end, the boiler and the fires; and then the Cinders in the hand, and the foes. */
export type EndStep = "laid" | "lever" | "end" | "hand";

/**
 * What this turn has done, reset as the turn starts:
 * - `count`: how often each thing heard has happened: `repeat` the times a car has activated again, `drawn` the cards
 *   drawn (the first hand's among them), `drawnPast` those past it, `played` the cards played (the one being played among
 *   them), and so on.
 * - `asked`: for a listener that answers only some of the times (`Which`), how many it could have answered so far. `used`:
 *   how often a rule with a limit (`first`, `uses`) has been used. Both by the rule's own key (`holds.ts` `keyOf`).
 * - `acted`: the times each card's carriage has activated: one that does again is a repeat, whatever set it off. `since`:
 *   by the card, the repeats there were as its carriage last activated (`of`), and how many of them had come since the time before (`n`).
 * - `cards`: the cards played, in order. `less`: how much less a card in the hand costs this turn, by card. `back`: the
 *   card being played comes back to the hand once it is done. `kept`: the cards already in the hand as the turn started,
 *   before its draw: they were not drawn.
 * - `laid`: the cards laid this turn, each once, coupled by now or not.
 * - `heat`: the Heat your train and your hand have made. `spent`: the Heat spent.
 * - `swung`: the cards laid over a loaded carriage (Swing Coupling), coupled at once: each activates as the turn ends, as
 *   any laid card does.
 * - `boilers`: Runaway Boiler clauses to pay at the whistle. `highballed`: the highballs of this turn, the whistle's and a
 *   hand's, those that throw nothing among them.
 * - `aimed`: the player has moved the sight this turn. `movers`: the cards of the carriages that have activated by being moved
 *   (the act `move:`), in order; absent until one is moved. One a rider's carriage had do so is none of them: that is a use of its place (`used`).
 * - `ending`: the step the turn's end is in (`EndStep`), from the whistle's start through the foes' turn, or null before
 *   it. While it is set, a card a train act draws and energy it gives go to `TrainState.next`, for they would go with the
 *   hand. They are drawn cards all the same.
 * - `counted`: this turn's end has counted the fires on the train down: a car lit from then on has the next turn's end
 *   alone.
 * - `stops`: Block stands to stop the whole of the hit now landing. Set before Block and read once the hit has landed, so
 *   it is false whenever nothing is landing.
 * - `returned`: the cards that came back to the hand this turn, and none that was drawn; absent until one does. One that comes
 *   back in the foes' turn counts for the turn after it. `free`: those of the hand that cost nothing to couple this turn, or
 *   to play once as well; absent for none.
 * - `copied`: the damage each carriage that a foe has a copy of has dealt this turn, by its card; absent until one has.
 * - `moves`: the moves each foe has made in the foes' turn, by its uid, in order, one it has begun among them; absent before the first.
 * - `landing`: what becomes of the foe's hit now landing (`Landing`), null whenever nothing is. The forecast reads it as core
 *   tells the hit.
 * - `parting`: the foes that make their move first, if they fall before the foes' turn (`FoeData.parting`): those with
 *   more than half their health as the turn started. One that has made it is out of it. Absent for none.
 * - `hitFoes`: the foes something hit this turn (the smoke lifts, 3.9). `reached`: the health each foe's hits have taken
 *   from Daisy since the turn began, by the foe (`rob` asks whether any of its hit got to her).
 * - `hits`: the damage each carriage hits for as this turn's end was begun, by its card, or null before it: whom "the
 *   carriage that hits hardest" means. Absent in a fight saved before it was kept.
 * - `lineup`: the coupled cards as the foes' turn began, front to back (set as the whistle ends), or null before it. A
 *   foe's word that names a car by its place (a hit on the rear, front or third car, the hook, the Devil's reach, a
 *   fire) reads the car so named here, so it lands on the car its intent named, wherever that car stands by then: a
 *   second hit on "your rear car" after the first knocked it loose finds no car and lands on Daisy. `newest`: the one
 *   coupled last, then.
 */
export type TurnTally = {
  count: Counted;
  asked: Record<string, number>;
  used: Record<string, number>;
  acted: Record<string, number>;
  since: Record<string, { readonly n: number; readonly of: number }>;
  cards: number[];
  less: Record<string, number>;
  back: number | null;
  kept: number[];
  laid: number[];
  heat: number;
  spent: number;
  swung: number[];
  boilers: number;
  highballed: number;
  parting?: number[];
  hitFoes: number[];
  reached: Record<string, number>;
  hits?: Readonly<Record<string, number>> | null;
  lineup: number[] | null;
  newest: number | null;
  aimed: boolean;
  movers?: number[];
  ending: EndStep | null;
  counted: boolean;
  stops: boolean;
  landing: Landing | null;
  returned?: number[];
  free?: Record<string, "couple" | "both">;
  copied?: Record<string, number>;
  moves?: Record<string, string[]>;
};

/**
 * What the train does with one hit of a foe's, from before Block until it has landed and been heard (train/hits.ts). What
 * is in none of it, her Block and Daisy take.
 * - `struck`: the carriage the hit is aimed at, where one is there.
 * - `none`: how much of it came to nothing: what was softened, or all of it.
 * - `took`: what each carriage took, in order.
 * - `gone`: the carriages it destroyed that listen for something, each with the side it had: the hit is heard once it has
 *   landed, and they were there as it did.
 */
export type Landing = { readonly struck: Lay | null; none: number; readonly took: (Lay & { readonly n: number })[]; readonly gone: (Lay & { readonly side: readonly Act[] })[] };

/**
 * What this fight has done:
 * - `count`, `asked` and `used` as the turn's (`lost` the carriages destroyed, `burned` the Cinders burned, `foeHits` the
 *   times a foe has hit).
 * - `lostBy`: how often each card's own carriage was destroyed. `gone`: the cards of carriages destroyed, in order, the
 *   newest last. `lately`: how many went since your last turn began to end, `ended` since this turn did.
 * - `tuned`: the cards that are upgraded for the rest of the fight: the run's deck has them so until the fight closes
 *   (train/index.ts `closes`). `worn`: what each carriage has taken of the hits
 *   on it, for one that `holds` so much in all.
 * - `notes`: a number a foe's own word keeps, by a name of its own. `worked`: how often each card's carriage has activated.
 * - `firstOn`: the cards coupled in the first turn on the carriages that count them as the fight is won (train/couple.ts
 *   `noteFirst`), those that still stand; absent until that turn has ended, and for good in a fight with no such carriage.
 * - `blockLeft`: the Block she still had (`n`) as a turn started (`turn`), before it went; absent until she has some.
 * - `heat`: something in it makes Heat or uses it, or has (train/heat-here.ts); absent until something does.
 */
export type FightTally = {
  count: Counted;
  asked: Record<string, number>;
  used: Record<string, number>;
  lostBy: Record<string, number>;
  gone: number[];
  lately: number;
  ended: number;
  tuned: number[];
  worn: Record<string, number>;
  notes: Record<string, number>;
  worked: Record<string, number>;
  firstOn?: number[];
  blockLeft?: { readonly turn: number; readonly n: number };
  heat?: true;
};

/**
 * What is there as the next turn starts: cards with its draw, the cards that come back to the hand (`hand`) and those that
 * couple again (`back`, each on the carriage it stood on or the first empty one), energy and Block, and whether the train
 * makes no pass. A card that comes back is off the piles before the draw, so the draw never takes it; one that finds no
 * empty carriage goes back to the discard pile, and one the Hangman's hook holds stays there. `noHand`: no hand is drawn,
 * by the word of a card played from the hand (`card`) or of a carriage (`carriage`); `highballed`: a Highball has been
 * made since the last turn started, so that nothing a carriage says keeps the hand away.
 * `free`: those of `hand` that cost nothing to couple that turn, or to play as well; absent for none. `passes`: how many passes the train makes, absent for the one it always makes.
 */
export type Promised = { draw: number; energy: number; block: number; hand: number[]; back: Lay[]; noPass: boolean; noHand?: "card" | "carriage"; highballed?: true; passes?: number; free?: Record<string, "couple" | "both"> };

/** A foe that joins the train as it falls: what it deals there, null where nobody knows whether it was about to hit (a reading's copy), and the empty carriage it takes, null for the hand. */
export type Hires = { readonly foe: number; readonly blow: number | null; readonly flatcar: number | null };

/** A foe that works on her train: what kind it was, which one, and the damage it had ready as it fell. */
export type Hired = { readonly key: string; readonly foe: number; readonly blow: number };

/** Whose rule a carriage has (content/riders.ts `Carriage`): a rider's, on her own or, with `bucks`, on Buck's. */
export type Whose = { readonly rider: RiderKey; readonly bucks?: true };

/**
 * The train in a fight (3.1 to 3.5, 10).
 * - `flatcars`: how many this fight (the run's, less the back car while it is taken, and what the fittings add).
 * - `cars`: the card uid coupled on each flatcar, by flatcar ("1" to the last); a free flatcar has none.
 * - `order`: the coupled cards in the order they coupled, the newest last.
 * - `laid`: the cards laid this turn and told to the fight, in the order laid. The page's other lays ride the payload.
 * - `shut`: the places of boxcars that are gone, on which no card can stand, until the train has drawn together
 *   (train/places.ts `closeUp`); absent while there are none, as it is whenever the page shows the train.
 * - `heat`: the boiler's count; it stays between turns and is gone at the fight's end (3.5).
 * - `drag`: the rearmost coupled cars, as many as this, sit out each run; a highball clears it (3.7).
 * - `resting`: the cards whose carriages miss their own turn in the next pass that comes to them, while they stay coupled.
 * - `boarders`: the foe standing on each boarded car, by flatcar.
 * - `hook`: the card uids the Hangman's hook holds, in the order taken (10.1).
 * - `aim`: the foe the player set the sight on (the act `aim:<foe uid>`, any time in the turn, free). It stays there until
 *   the player moves it or the foe falls; with none, the train's hits go to the weakest foe they can reach (least
 *   health, then board order). `aim.ts` `aimOf` is the one rule.
 * - `alight`: the cars on fire, by card uid as text: the turn ends each has left. 2 when lit in the player's own turn or
 *   by the lever, 1 when a foe lit it; a car already alight keeps its count. An alight car fires once more in its own
 *   turn of a pass, a repeat, from a root of its own (`run.ts` `FIRE`), as Cowbell's does. As a turn ends each count
 *   falls by 1; at 0 the car burns up: it is destroyed, every foe takes `burnUp` damage, and its card is back in the hand
 *   as the next turn starts.
 * - `cows`: the cows aboard each car, by card uid as text (none: no key). Each adds 1 to every damage and Block number the
 *   car's Couple side prints, once for each time the number is dealt or gained. When a car leaves the train, whichever
 *   way, its cows climb onto the next car behind it, or the next ahead, or into the `cab`; the next card coupled takes
 *   the cab's.
 * - `lasting`: the rules cards played have left, in the order played.
 * - `next`: what waits for the next turn.
 * - `built`: the models the Company Town has built this fight (10.2).
 * - `thrown`: the foe that was thrown (`FoeData.throws`), the turn it was thrown in, and whether it has come down (`down`):
 *   until then nothing reaches it. Absent until one is, once a fight.
 * - `boss`: the Town or the Hangman's engine, noted while it stands, so the word that its helpers leave can name it (absent in a fight with neither).
 * - `lastRun`: the damage each car dealt in the last whole run, by card uid as text: what its words say it last dealt.
 *   `lastBlock`: the Block each gained in it (a Vulture's hook reads the most); absent before the fight's first, and in a
 *   fight saved before it was kept, until its next.
 * - `lined`: the cards whose carriage has done its Play line since it last coupled; absent for none.
 * - `plays`: the last cards played from the hand that a carriage may repeat (language.ts `playLine` of `played`), the newest
 *   last, one played twice in it twice; from turn to turn, wherever they are now. Absent until one is.
 * - `again`: the foes that will do again what they do this turn, by uid, and on how many turns (language.ts `again`); each
 *   until it has made a move. Absent for none.
 * - `hired`: the foes that joined the train (language.ts `hire`), by the card each became: its kind, its uid as a foe, and
 *   what it deals. Absent for none.
 * - `dead`: the cards on the train, or laid on it, that are dead carriages there by their own Play line (language.ts `stand`),
 *   each until it leaves. Absent for none.
 * - `berthsDone`: the Berths' cards were coupled this fight (LN284: after the first draw).
 * - `holds`: under fork F4's arm `hold` only, the Hold each car has left, by flatcar (set to `hold` as it couples).
 * - `whose`: whose rule each carriage has (`Whose`), by its place as `boarders` are: it stays with the place, whatever card stands
 *   there. Absent where the riders have no carriages of their own, and in a fight begun before they had.
 * - `blind`: on a reading of the turn ahead only (forecast.ts): the cards that came off the draw pile in it, into the hand or
 *   onto the train. Nobody knows which they will be, so one that couples does nothing in the reading, and the page says "a
 *   card from your pile". `unseen`: there too, the foes whose moves nobody knew as the reading began.
 */
export type TrainState = {
  flatcars: number;
  cars: Record<string, number>;
  order: number[];
  laid: Laid[];
  shut?: number[];
  holds: Record<string, number>;
  heat: number;
  drag: number;
  resting: number[];
  boarders: Record<string, number>;
  hook: number[];
  aim: number | null;
  alight: Record<string, number>;
  cows: Record<string, number>;
  cab: number;
  lasting: Lasting[];
  next: Promised;
  built: number;
  thrown?: { readonly foe: number; readonly turn: number; down: boolean };
  boss?: number;
  run: RunTally;
  turn: TurnTally;
  fight: FightTally;
  lastRun: Record<string, number>;
  lastBlock?: Record<string, number>;
  lined?: number[];
  plays?: number[];
  again?: Record<string, number>;
  hired?: Record<string, Hired>;
  dead?: number[];
  whose?: Readonly<Record<string, Whose>>;
  berthsDone: boolean;
  blind?: number[];
  unseen?: number[];
};

/**
 * The train in the run: `run.mech.train` (3.1, 7, 8.3, LN286).
 * - `flatcars`: from three, one more for each Pick-up, to the cap (eight).
 * - `backCar`: "taken" from the story's scene The Back Car (Act 1, row 10) until the Hangman Express is beaten: the
 *   train is a flatcar short meanwhile (LN286; promise 23).
 * - `berths`: the card the First-Class Berth holds, by its carriage: `berth_2`, the second. `berthing`: the card picked for it,
 *   until its carriage is.
 * - `gift`: the three card kinds Buck holds out at the first switch, by key, until one is taken or left; absent otherwise.
 * - `brought`: the card of his that was taken, by uid, until the fight after it closes: that fight's first hand holds it.
 * - `riders`: the riders aboard, by key, in the order picked up. `owed`: what the run owes or is owed, by key, and how long
 *   each runs (`Term`). Their rules are the content's (content/riders.ts), read as a fitting's are. `bucks`: whose rule the
 *   carriage Buck brings has, where the riders have their own; absent for a plain one.
 * - `cows`: the cows that ride with her for good: in the cab as each fight starts.
 * - `done`: what happens once a run and has happened, by the key of what did it (a `lastStand`).
 * - `road`: what the stops between the fights keep of the run (`RoadRun`); absent until one does.
 * - `heat`: a fight of it had something that makes Heat or uses it (train/heat-here.ts); absent until one does.
 * - `byFive`: its money is counted in the small sums of 24 December 2026. A run saved before that has none, and what it
 *   holds is divided once as it is opened (client/carried.ts).
 */
export type TrainRun = {
  readonly flatcars: number;
  readonly backCar: "home" | "taken";
  readonly berths: Readonly<Record<string, number>>;
  readonly berthing?: number;
  readonly gift?: readonly string[];
  readonly brought?: number;
  readonly riders?: readonly string[];
  readonly bucks?: RiderKey;
  readonly owed?: Readonly<Record<string, Term>>;
  readonly cows?: number;
  readonly done?: readonly string[];
  readonly road?: RoadRun;
  readonly heat?: true;
  readonly byFive: true;
};

/** How long what is owed runs: so many more fights, or what is left of an act, each of them its hard fights alone where it says so; or the whole run. */
export type Term = { readonly left: number; readonly hard?: true } | { readonly act: number; readonly hard?: true } | { readonly run: true };

/** What a stop is waiting to be told: which card or fitting it is to have. `left`: how many more it takes; absent, as many as you like. `told`: it has had one. */
export type RoadAsk = { readonly of: "siding" | "repent" | "sell" | "favour"; readonly left?: number; readonly told?: true };

/**
 * What the stops between the fights keep of the run (mechanics/road/). Every field absent is nothing yet.
 * - `act`, `stands`: what stands at each Unknown stop of this act's chart, by stop, dealt once as the act starts, and what
 *   stood there where she has answered it. `deals`: how
 *   many times he has stood at one with an offer.
 * - `met`: each stop answered and how, once a run: "a1-points/trust", "a1-points/on" for one left as it was.
 * - `answered`: the stop last answered, "<act>:<stop>", which lists nothing more. `ask`: what it still waits to be told.
 * - `left`: the riders who stood at a Pick-up and were not taken, by key.
 * - `bills`: the cards his bills of sale are nailed to, by uid, in the order nailed. `worked`: how often each card's
 *   carriage has activated this run, by uid, which is how he picks one. `rode`: the card on each carriage as the last fight
 *   she won ended, by its place: the train the pages draw between fights.
 * - `tab`: what is still owed at the Company Store, in money.
 * - `fight`: a fight a stop has started, by its key, and what winning it does: "a2-grill/kitchen".
 * - `laid`: the stops of this act's chart the road has turned into another fight, by stop, each with what it was. `late`:
 *   the next plain fight is to be a hard one.
 * - `sold`: the shop, "<act>:<stop>", that has bought a card back.
 */
export type RoadRun = {
  readonly act?: number;
  readonly stands?: Readonly<Record<string, string>>;
  readonly deals?: number;
  readonly met?: readonly string[];
  readonly answered?: string;
  readonly ask?: RoadAsk;
  readonly left?: readonly string[];
  readonly bills?: readonly number[];
  readonly worked?: Readonly<Record<string, number>>;
  readonly rode?: Readonly<Record<string, number>>;
  readonly tab?: number;
  readonly fight?: { readonly key: string; readonly won: string };
  readonly laid?: Readonly<Record<string, { readonly kind: string; readonly case: string | null; readonly why: "asked" | "late" | "tab" }>>;
  readonly late?: true;
  readonly sold?: string;
};

// ---- what the train tells ------------------------------------------------------------------------------------------

/** The page's marks of where an answer begins and ends (train/hear.ts), which do nothing: a forecast and an example's list of events pass them over. */
export const MARKS: ReadonlySet<string> = new Set(["reply", "replied", "works", "worked", "theirs"]);
/**
 * The train's public events (port `emit`), each with n and what it is about; `words.ts` `TRAIN_TELLS` says each, and the
 * page and the forecast read them. Those of `first`, beside the ones run.ts, whistle.ts and foes.ts list:
 * - `firing` (card, flatcar; n 1 for an alight car's second fire, else 0): a car is about to fire. Quiet.
 * - `light` (card, flatcar; n the turn ends it has): a car is set alight. `burnUp` (card, flatcar): an alight car's time is
 *   up and it leaves the train, told in place of `loose`; its damage to each foe follows, credited to the card.
 * - `cows` (card, flatcar; n the cows that climbed aboard). `cab` (n): cows went to the cab, no car standing.
 * - `wide` (n the cars set alight): the lever is at Wide open, told before the fires and the pass.
 * - `burned` (card; n 1): a Cinder burned, whatever burned it. `held` (n): the Cinders the turn's end burned in the hand,
 *   after their `burned`s; the ash bills them. `rid` (card): one played that hits nobody is thrown out.
 * - `later` (n the cards) and `laterEnergy` (n the energy): what the train gave as the turn ended, there next turn; each
 *   told once a turn's end, its whole. What a car gives in the foes' turn is told as it is given.
 * - `aim` (foe): the sight moved. Quiet, as `firing` is.
 * - `sendOff` (n the foes, foe the boss felled): the boss fell and what it brought leaves with it.
 * - `throw` (n the health of what is thrown, foe who throws it): a foe at half its health throws one, told before it comes in.
 *   `lands` (foe): it is down on the line. `makeWay` (foe): a model drives off to make room for it. `crash` (foe): the train
 *   runs into it, its hit told next.
 *
 * Those of the grown pool, each told where its word is done:
 * - `lay` and `lift` (card, flatcar; n the energy): a card is laid on a carriage in the turn, or taken back.
 * - `line` (card, flatcar): the card of a carriage is about to do its Play line, one laid and still to couple or one that
 *   has just been destroyed; what it does follows. n: 0, or the card of the carriage on that flatcar, which does the line of
 *   the card named. `lined` (card, flatcar; n the damage it dealt): it has done it. Quiet.
 * - `reply` (card, flatcar): a carriage is about to do what it does as it hears something, or a Cinder is played by its word
 *   (`playCinders`); what it does follows, and what that sets off. `replied` (card, flatcar; n what it promised for the next
 *   turn, the cards, the energy, the Block and each card that comes back, which is told as the turn ends or as the next one
 *   starts): it has done it. The flatcar of both is the one it answered from. `works` (n which of `bolted` it is, from 0):
 *   what is bolted on is about to do what it does as it hears something, and `worked` (n as for `replied`): it has done it.
 *   All four are quiet, and told also where the answer comes to nothing.
 * - `theirs` (card, flatcar): the rule of a rider's own carriage does something now, for the card that stands there or, as
 *   the fight is won, stood there since the first turn (train/whose.ts `tellsTheirs`). Quiet.
 * - `moved` (card, flatcar; n the place it came from): you moved a carriage. What stood there, or was laid there, is where it came from.
 * - `out` (card, flatcar): the fire on a carriage goes out. `rest` (card, flatcar): a carriage misses its turn in the pass.
 * - `returned` (card): a card of the train is back in the hand.
 * - `laterBlock` (n): Block promised for the next turn, told once a turn's end, its whole, as `later` is. `eased` (n): so
 *   much Drag is off the train, by a card of yours.
 * - `tuned` (card, flatcar): the card of a carriage is upgraded for the rest of the fight. One of a carriage just lost
 *   names the place it stood on.
 * - `still`: the train makes no pass as the turn starts, for that was promised away.
 * - `tip`, `cut`, `kick` (card, flatcar): a foe tips a carriage off the rails, cuts the back one off, or kicks one loose: told
 *   in place of `loose` (`leave`'s `told`). `saved` (card, flatcar): a carriage takes a whole hit and is destroyed by it.
 *   `worn` (card, flatcar; n the damage it took, 0 where it can't be destroyed now): it stands where a foe's word would have
 *   destroyed it. `freeze` (card, flatcar): a foe stops one for the next pass.
 * - `halve` (n the Heat lost): a foe lets half your boiler out. `turned` (n the carriages): the train is turned end for end.
 * - `gather` (card, flatcar; none for the cab): every cow aboard another carriage or in the cab leaves its place for there; how
 *   many climb aboard is told next, as `cows` or `cab`. Quiet, as `firing` is.
 * - `off` (flatcar, foe): a foe is thrown off a carriage. `prick` (foe; n the health): hitting it costs Daisy, her loss told
 *   next. `stampede` (foe; n the health): a beast felled runs her down, her loss told next. `spared` (n the cows): the fight
 *   is over with cattle standing, and they ride with her. `bursts` (foe; n the health): a foe bursts in place of its move,
 *   told before the discard pile's Cinders and its health go. `casts` (foe; n of them): a foe casts copies of your carriages, and
 *   then `cast` (card, flatcar, foe) for each. `gives` (card, flatcar, foe; n): what a copy adds to the foe's next hit.
 *   `melts` (card, flatcar): a copy goes with its carriage. `beside` (n of them): so many of your places are beside the foe's train now.
 *   `comesBack` (foe; n of them): in place of its move its train comes back along the whole of yours, and all your places are beside it.
 *   `lampOut` (foe): a foe with the moon behind it puts the light out at half its health, told after the hit that took it there.
 * - `betMet`, `betMissed` (foe; n the bet): a foe's bet is settled, what it costs her or what she hits for told next.
 *   `newGame` (foe; n what she bets now): at two thirds of her health she calls off the bet that stood, and bets on Block.
 * - `quick` (foe): she Highballs, and this foe makes its move first (`FoeData.quick`), told before it. `parting` (foe): the
 *   hit about to land fells this foe, and it makes its move first (`FoeData.parting`), told before it.
 * - `singsOn` (foe): the hit about to land would fell this foe, and leaves it 1 health, for it sings (`FoeData.sings`); once
 *   a turn. `sung` (foe; n the health): its song puts it back at so much, told before its health rises.
 * - `leaps` (foe; n how many wait after it): this foe has fallen, and the next of its kind takes its place (`FoeData.behind`),
 *   told before that one arrives.
 * - `flees` (n the foes): every foe left has no hit of its own (`FoeData.flees`), and they leave, told before they go.
 * - `handsOut` (card, foe): a foe puts a bottle in your hand. `encore` (card, foe; n how many times it does its act now):
 *   you drank one. `swigs` (foe; n of them): it drinks the ones you left, its Strength told next.
 * - `again` (foe; n the turns): a foe will do again what it does this turn. `hire` (foe, card; flatcar where it couples, none where
 *   it goes to the hand; n what it deals): a foe that has fallen joins the train; with no card, on a reading's copy only,
 *   one that would join if it was about to hit, which nobody knows. `noHand`: no hand is drawn as the turn starts.
 * - `closeUp` (flatcar): the place of a boxcar that is gone leaves the train, and each one behind it moves up. Quiet.
 * Money taken and a foe called are core's own events (`gold`, `arrived`).
 */

// ---- the ash: `enc.mech.ash` (3.6, 5, 6.2) -------------------------------------------------------------------------

/**
 * What the ash keeps (3.6). It keeps nothing of the train's and is given only this (L62).
 * - `thrown`: every Cinder dropped into the discard pile this fight.
 * The Cinders in the hand burn as the turn ends, before the foes act: the train burns them (its carriages hear each) and
 * says how many (`held`), and the ash takes `burn` health for each there and then (less where a `softCinders` holds).
 */
export type AshState = { thrown: number };

// ---- numbers and switches (section 12.3's forks; train/tuning.ts and ash/tuning.ts hold the values) ----------------

/**
 * The train's numbers and switches. Each fork's built arm is the default; its other arms are a value here, set by
 * `tuning.mech.train.<key>` (core variant.ts paths), so a fork kept open becomes a variant by copying its `sets`.
 */
export type TrainTuning = {
  /** 3.1: a run starts with three flatcars; the cap a Pick-up stops at. What a fitting adds is its row's (content/fittings.ts). */
  readonly startFlatcars: number;
  readonly cap: number;
  /** 3.2, promise 1: a lay costs the card's cost and never less than this. */
  readonly layFloor: number;
  /** 3.4, fork F1: a laid card fires once as it couples (`true`), or only from the next run. */
  readonly firesAtCoupling: boolean;
  /** 3.4, fork F2: the highball's energy. */
  readonly highball: number;
  /** What Wide open costs over a highball; the damage a car that burns up deals every foe. */
  readonly wideOpen: number;
  readonly burnUp: number;
  /** 3.3, LN285 fork chain: a fire made by an activation activates nothing (`none`), or a chain is capped only where it can loop (`loop`: a car a Coupling Rod fired fires no Coupling Rod). */
  readonly chain: "none" | "loop";
  /** 3.7, fork F4 and LN285: a hit car is knocked loose if any of the hit passes Block (`loose`), or holds `hold` before it is (`hold`). */
  readonly carHit: "loose" | "hold";
  readonly hold: number;
  /** What a foe's word that destroys a carriage deals one that `holds` in its place (run.ts `wreck`). */
  readonly wreck: number;
  /** 10.1, fork F6: what the hook holds is back after the fight (`fight`), lost for the run (`run`: ask T3-lose-for-run), or lost with its flatcar (`flatcar`). The engine hits `hangmanStep` harder for each card held. */
  readonly hook: "fight" | "run" | "flatcar";
  readonly hangmanStep: number;
  /** 10.2: the Town builds while fewer than this many of its models stand. LN285 fork town: a car's hit past its foe's health stops there (`none`) or carries to the next foe in the aim (`overflow`). */
  readonly townModels: number;
  readonly overflow: "none" | "carry";
  /** 3.4: Runaway Boiler's clause, 1 damage for every `boilerEvery` Heat left. */
  readonly boilerEvery: number;
  /** LN286: what a Pick-up's riders pay in scrip when the train is at its cap; whether the back car is taken (promise 23). */
  readonly pickUpAtCap: number;
  readonly backCar: "short" | "none";
  /**
   * For measuring a kind of deck (variants/cores.ts; mechanics/road/handed.ts): the deck, the fittings and the carriages put
   * in place of the run's own as Act 2 opens, and the cards added as Act 3 does, by key, "+" for an upgraded card. Empty: none.
   */
  readonly handedDeck: readonly string[];
  readonly handedFittings: readonly string[];
  readonly handedCars: number;
  readonly handedMore: readonly string[];
  /** Whether a stop, a rider and Buck give anything but carriages, money and health (variants/takes-nothing.ts). */
  readonly gives: boolean;
  /** Whether each rider brings a carriage of her own, whose rule is for the card on it, in place of most of her help (content/riders.ts `Carriage`, `keeps`; variants/riders-carriages.ts). */
  readonly ridersCarriages: boolean;
};

/** The ash's numbers and switches. `costs`: the energy a Cinder costs to play. Fork F2's other arm `stay`: a Cinder in the hand at the whistle goes to the discard pile and stays for the fight, costing nothing. */
export type AshTuning = {
  readonly burn: number;
  readonly costs: number;
  readonly cinders: "burn" | "stay";
};

/** The content's tuning with the modules' own, under `tuning.mech`. Core's `Tuning` has no `mech` field: this adds it. */
export type TrainGameTuning = Tuning & { readonly mech: { readonly train: TrainTuning; readonly ash: AshTuning } };

// ---- the port: everything the train reads and writes of a fight (train/port.ts) ------------------------------------

/** What `TrainPort.uses` is asked: whether anything hears or holds this, or has a foe that falls join the train. */
export type Word = Hears | StandingName | "hire";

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
  /** It takes half again as much now. */
  readonly flagged: boolean;
  /** It leaves once no other foe stands (`FoeData.flees`). */
  readonly flees?: true;
  /** It has no move to make as this turn ends: it has made it already, or has just come in. */
  readonly moved?: true;
};

/** A card in the hand as the train sees it. */
export type HandCard = { readonly uid: number; readonly key: string; readonly cinder: boolean };

/** Who did a thing: a card, by its uid, or a fitting, by its key. */
export type By = number | string;

/** What a draw took: how many cards, and how many of them Cinders. */
export type Drew = { readonly n: number; readonly cinders: number };

/**
 * The train's way into a fight. Every write goes through a core verb, so the log, Block, settle and the L62 guard see
 * it; `train/port.ts` gives the real one, tests a fake, and value.ts one that writes nothing.
 */
export type TrainPort = {
  readonly foes: () => readonly FoeView[];
  /** The flatcars a foe's shown intent names (a hit on a car, a boarding), in train order; none where it names none, or is hidden. */
  readonly names: (foe: number) => readonly number[];
  /** The place in its order, from 0, of the move a foe shows; null for one that shows none, or one it makes only once. */
  readonly shown: (foe: number) => number | null;
  /** The place of the one it shows on its next turn, by its order and by what it is to do again; null as `shown`. */
  readonly next: (foe: number) => number | null;
  /** The damage each carriage hits for the next time it works, if the turn is ended so, by its card (works-now.ts); of a carriage that is not in it, and with no foe standing who goes by it, none. */
  readonly hits: (w: Whistle) => Readonly<Record<string, number>>;
  readonly hand: () => readonly HandCard[];
  /** How many more cards the hand can hold. */
  readonly room: () => number;
  readonly energy: () => number;
  readonly block: () => number;
  readonly health: () => number;
  readonly maxHealth: () => number;
  readonly money: () => number;
  /** The turn under way, from 1. */
  readonly turn: () => number;
  /** The card's kind and tier, for a card uid of the run. */
  readonly card: (uid: number) => { readonly key: string; readonly tier: number; readonly cinder: boolean };
  /** What is printed on a card as its cost, at its tier; 0 on one with none (junk). */
  readonly cost: (uid: number) => number;
  /** The cards of the draw pile, the top one first, which nobody has seen, and those of the discard pile, the newest last. */
  readonly drawPile: () => readonly number[];
  readonly discarded: () => readonly number[];
  /** Whether this card is in the draw pile. Where in it, nobody knows. */
  readonly inDrawPile: (uid: number) => boolean;
  /** What is bolted on or rides along, in the order got: the fittings, then the riders, then what the run owes, then what cards do by being in the deck. */
  readonly bolted: () => readonly Bolted[];
  /**
   * Whether any card of the run, on either side at either tier, or anything bolted on says this word. Most fights use a
   * few of them, and the readers of what holds and what hears ask this first, so a word nobody has costs a look-up.
   */
  readonly uses: (word: Word) => boolean;
  /** Whether the fight is over (won or lost): every act stops. */
  readonly over: () => boolean;
  /** A hit on a foe, by a card or a fitting (the log credits it), for no more than `most` whatever its statuses make of it. Returns the health it took. */
  readonly hit: (foe: number, n: number, by: By, attack: boolean, most?: number) => number;
  readonly gainBlock: (n: number) => void;
  readonly loseBlock: (n: number) => void;
  /** Draws up to n cards. */
  readonly draw: (n: number) => Drew;
  /** Shuffles the discard pile into the draw pile now. `shuffles`: how often it has gone there this fight, whatever sent it. */
  readonly shuffle: () => void;
  readonly shuffles: () => number;
  /** Puts n new Cinders, or n copies of a card, into the hand for this fight (what finds no place there goes to the discard pile). */
  readonly cinders: (n: number) => void;
  readonly copies: (uid: number, n: number) => void;
  /** A card is upgraded for the rest of the fight. */
  readonly better: (uid: number) => void;
  /** Whether a card is still in her deck when the fight is over: no Cinder, no boxcar, and nothing made or lent for this fight. */
  readonly hers: (uid: number) => boolean;
  /** Makes one card of a kind for this fight, in the hand, or out of the fight's piles at once where the hand is full; its uid, or null where the port deals none (value.ts). */
  readonly newCard: (key: string) => number | null;
  /** A new Cinder for this fight, in no pile yet: whoever asks couples it at once. */
  readonly newCinder: () => number;
  /** A new card for this fight, in no pile yet, for a foe that joins the train (content/keys.ts `HIRED`); null where none can be made (value.ts). */
  readonly hire: () => number | null;
  readonly gainEnergy: (n: number) => void;
  readonly spendEnergy: (n: number) => void;
  readonly heal: (n: number) => void;
  /** `by`: the card or the fitting that took it, or the foe. */
  readonly loseHp: (n: number, by: By | { readonly foe: number } | null) => void;
  /** Money gained, or lost (n below 0), never under none. */
  readonly gainMoney: (n: number) => void;
  /** Moves a card: onto a flatcar (it stands in the exhausted pile while coupled: `standing`), or back to the hand or the discard pile. */
  readonly couple: (uid: number) => void;
  /** Whether this card is the one being played, its play not done yet: core moves it as that ends. */
  readonly playing: (uid: number) => boolean;
  /** `place`: where in the hand, from 0; its end without one. */
  readonly toHand: (uid: number, place?: number) => void;
  readonly toDiscard: (uid: number) => void;
  /** Flags a foe for n turns: the game's `takesMore` status. Rattles it: its `dealsLess`. */
  readonly flag: (foe: number, n: number) => void;
  readonly rattle: (foe: number, n: number) => void;
  /** A Cinder is burned: exhausted, out of the fight. `away`: a card is out of the fight without having burned: a Cinder that goes with its carriage, a bottle. */
  readonly burn: (uid: number) => void;
  readonly away: (uid: number) => void;
  /** n new Cinders go into the discard pile. */
  readonly drop: (n: number) => void;
  /** Every Cinder in the discard pile is gone, burned by nobody. */
  readonly clearCinders: () => void;
  /** The foe gains (or loses, n below 0) Strength. */
  readonly strength: (foe: number, n: number) => void;
  /** The Strength a foe has. */
  readonly strengthOf: (foe: number) => number;
  /** The foe gains Block. */
  readonly guard: (foe: number, n: number) => void;
  /** A foe pays health of its own: no hit, and Block meets none of it. What the Company Town's next model costs it. */
  readonly pay: (foe: number, n: number) => void;
  /** The damage a foe is about to deal her, every hit of its move together, before her Block; 0 for one that will not hit as this turn ends. Null on a reading's copy for a foe in smoke: nobody knows (`TrainState.unseen`). */
  readonly blow: (foe: number) => number | null;
  /** The move a foe shows, by its id, null where it shows none or loses it; and what it shows on its next turns (core `showsNext`). */
  readonly move: (foe: number) => string | null;
  readonly showsNext: (foe: number, moves: readonly string[], turns: number) => void;
  /** A foe makes the move it shows now, in her turn, and none as the foes' turn comes (core `movesNow`). */
  readonly movesNow: (foe: number) => void;
  /** Whether a hit (as `hit` takes it) would fell a foe as it stands, past its Block. */
  readonly fells: (foe: number, n: number, by: By, attack: boolean, most?: number) => boolean;
  /** A foe loses all its Block. */
  readonly bares: (foe: number) => void;
  /** Brings in a foe at this health (core `addEnemy`): the Company Town's next model, a foe called. */
  readonly addFoe: (key: string, hp: number) => number;
  /** A foe is back at so much health (`to`, what it came with unless said) where it has less; what it gained. */
  readonly mend: (foe: number, to?: number) => number;
  /** The next move a foe shows is the one at this place of its order, from 0, and its order goes on from there. */
  readonly goesOnFrom: (foe: number, place: number) => void;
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
  /** The ash's numbers: what a highball will throw, and whether a held Cinder burns (fork F2). */
  readonly ash: AshTuning;
  /** A card kind's train data, by its key. */
  readonly data: (key: string) => CardData | null;
  /** A foe kind's train data, by its key (the Drovers' smoke, the Town's model). */
  readonly foe: (key: string) => FoeData | null;
  /** On a reading alone, set on its own copy of the fight: who is told of what is done there as it is done (`Sees`). */
  sees?: Sees;
};

/**
 * What a reading is told of a fight's copy as cards and carriages do what they do: each act as it comes to be done, and the
 * doing of it (`does`, which the reader calls), one inside another where an act sets another off; and each hit that lands
 * on a foe, by the act then under way. `line`: a carriage's card is about to do its Play line, once over, or another card's (`by`, its own).
 * `burnUp`: a carriage burns up, and what every foe is hit for by it.
 */
export type Sees = { readonly act: (act: Act, d: Doing, does: () => void) => void; readonly hit?: (foe: number) => void; readonly line?: (card: number, flatcar: number, by?: number) => void; readonly burnUp?: (card: number, n: number) => void; readonly hire?: (h: Hires) => void };

/** Held to plain JSON at compile time: a state type that is not fails here. */
export type IsJson<T extends Json> = T;
export type _TrainStateIsJson = IsJson<TrainState>;
export type _TrainRunIsJson = IsJson<TrainRun>;
export type _AshStateIsJson = IsJson<AshState>;
export type _CardDataIsJson = IsJson<CardData>;
export type _FoeDataIsJson = IsJson<FoeData>;
export type _CaseDataIsJson = IsJson<CaseData>;
