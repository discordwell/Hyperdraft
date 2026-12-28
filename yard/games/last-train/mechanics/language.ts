// The language a card, a fitting, a rider and a thing the run owes are written in: what is done (`Act`), how many
// (`Count`), to which carriages (`Who`) and which foes (`Foes`), on what condition (`Cond`), on hearing what (`Hears`),
// and what holds for as long as it rides the train (`Standing`).
//
// Everything here is plain JSON: a card is data and has no code of its own. A word is named for what it does and any card
// may use it. "Carriage" is the player's word; the code's older "car" and "flatcar" mean the same thing (a flatcar is the
// place, a car the card coupled on it), and a carriage "activates" where the code says it fires.
//
// Each word has one row that says all that is known of it (train/rows.ts): what it does, how a card says it, what it is
// worth. The rows stand in train/family/, one file for each family of words, and train/table.ts joins them. A word whose
// row is not written yet throws "not built: <name>" when a card that uses it is read.
//
// ---- the cases that will be asked -----------------------------------------------------------------------------------
//
// - **Numbers.** A `Count` is read once, as its act begins; `times` repeats the act with that number. A cow aboard a
//   carriage adds 1 to every damage and Block number its Couple side prints (`n` and `plus`), each time it is dealt or
//   gained. A card played has no cows, nor has a fitting.
// - **A carriage that leaves while it acts** (it uncouples itself, a foe's word takes it, a chain wrecks it) finishes its
//   side: the rest of its acts are done from the place it stood on. `ahead`, `behind` and `sides` are read from that
//   place; `self` is nobody. Its cows are counted to the end of the act under way and no longer: they have climbed on.
// - **A chain** is all that one carriage's own turn, one card played, one loss or one answer sets off, and its root is that
//   card. In a chain a card activates a given carriage once, however many times the act then says; so nothing goes round
//   for ever. A Coupling Rod sets off no Coupling Rod that a Coupling Rod set off. Nor does a card that couples again in
//   the chain, or by an answer to anything in it, activate again as it couples.
// - **A listener** hears a thing once for each time it happens, once it has happened: carriages first, front to back as
//   they stood then, then what cards played have left (in the order played), then the fittings (in the order got). It
//   hears whatever its carriage does, but not while the carriage sits out the pass under way (Drag, a foe aboard). Even
//   then it hears its own loss, and the foe that climbs onto it. A carriage that a foe's hit destroys has heard that hit,
//   unless a foe stood on it. An answer activates nothing, but for five words' answers:
//   under `lost`, `shuffled`, `played`, `coupled` and `turnEnd` it may, and then it is the root of a chain of its own, and
//   nothing its answer sets off is heard by it again until that chain is done.
// - **What holds** holds while its card is coupled: Drag, a foe aboard and a pass sat out change nothing. A card laid this
//   turn has not coupled: it does, hears and holds nothing yet, though its carriage counts as loaded and it has left the
//   hand.
// - **An alight carriage** activates once more in its own turn of each pass, a repeat with the fire as its root. As its
//   time ends it is destroyed like any other (`lost` is heard, its cows climb), and then every foe takes the burn-up. Its
//   card is in the discard pile until your next turn starts, and then in your hand.
// - **Destroyed** is any way off the train. The card goes to the discard pile unless a word says where. "This fight" counts
//   it once whichever way it went.
// - **The turn's end.** From the moment END TURN is pressed the turn is ending: cards drawn and energy gained are promised
//   for the next turn (they are "drawn" all the same), and Block is gained as ever, before the foes act. What a played
//   card left `till: "turnEnd"` holds until the hand has gone.
// - **Promised for the next turn** (`next`): Block and energy come after that turn's Block has gone and its hand is drawn,
//   carriages that couple again after them, cards with the draw; then the pass, unless it was promised away.
// - **A foe's hit** lands in this order: `noHits`, which leaves nothing of it; `softer`; the carriage it names, or the
//   `decoy`; your Block; what gets past that meets `saves`, then the carriage (`takesAll`, `safe`, `holds`, `carHolds`, or
//   it takes 10 and is destroyed); and the rest is Daisy's. Then it is heard: `stopped`, `struck`, `foeHits`. A carriage
//   that can't be destroyed `saves` nobody. If what a carriage does as it goes wins the fight, the rest of the hit is
//   nothing, and a foe that falls to an answer lands no second hit.
// - **A fight that ends in the middle** (the last foe falls, or Daisy does) stops everything: the act under way deals no
//   further hit, and no later act, listener, carriage or fire does anything. Money alone is still paid, by the act that won
//   it and by whatever hears that last foe fall. `won` is heard after,
//   when the cards made for the fight alone, Cinders and copies, are gone from the hand, the piles and the train.
// - **An empty train.** A name reaches nobody (`rear`, `front`, `all`): the act does nothing, a `destroy`'s `then` is not
//   done, cows go to the cab, a hit aimed at a carriage lands on Daisy. A pass with nobody on it still is one.
// - **A foe that falls between two hits** of one act: the next hit lands where the train aims. `heard` is nobody by then.

// ---- how many ------------------------------------------------------------------------------------------------------

/**
 * What a number counts.
 *
 * The pass under way; for a card played, which is between passes, the last one:
 * - `heatRun`: the Heat the carriages have made in it. `heatCars`: the carriages that have made any, this one among them
 *   once it has. `otherHeatCars`: the same but for this one. `aheadHeat`: 1 if the carriage ahead has made Heat, else 0.
 * - `hitCars`: the carriages that have dealt damage in it. `blockCars`: those that have gained you Block in it.
 *
 * The turn:
 * - `repeatsTurn`: the times a carriage has activated again. `repeatsSince`: those since this carriage last activated,
 *   this activation among them if it is one: what it has counted once it counts no more. `cardsPlayed`: cards played, the one being played among them.
 *   `laid`: cards laid on the train, still to couple or coupled.
 * - `drawn`: cards drawn, the turn's first hand among them. `drawnPast`: those drawn past that hand.
 * - `heatTurn`: the Heat your train and your hand have made. `spentTurn`: the Heat you have spent.
 *
 * The fight:
 * - `lostFight`: carriages destroyed, whichever way each went. `lostSelf`: the times this card's own was.
 *   `lostLately`: those destroyed since your last turn began to end, this turn's among them.
 * - `burnedFight`: Cinders burned. `foeHits`: the times a foe has hit, Daisy or a carriage, your Block stopping it or not.
 * - `worked`: the times this card's carriage has activated, the activation under way among them. It goes by the card, so
 *   one that was destroyed counts on when it is laid again.
 * - `firstStands`: the cards coupled in the fight's first turn on a carriage of the Old Milkers' that still stand
 *   (types.ts `FightTally.firstOn`). It is the one count what a won fight gives may read: it never grows after that turn.
 *
 * Now:
 * - `cinders`: Cinders in your hand and in your discard pile. `hand`: cards in your hand (a card being played has left it).
 * - `cars`: loaded carriages, those with a card laid this turn among them. `full`: 1 if every carriage is loaded, one with
 *   a card laid this turn too, else 0. `atBack`: 1 if this is the back carriage, else 0. `empty`: carriages with no card on them, coupled or
 *   laid this turn, an empty boxcar too. `wallCars`: coupled carriages
 *   whose Couple side makes Block. `colours`: the different paints among the coupled carriages.
 * - `cows`: the cows aboard the train. `cowCars`: carriages with one aboard. `cowsThere`: the cows aboard the very carriage
 *   the act is putting cows on. `ownCows`: what the cows come to on this carriage: each of them counts as often as it adds
 *   to this carriage's numbers.
 * - `blockLeft`: the Block you still had as this turn started, before it went, whatever became of it.
 * - `blow`: the damage a foe who joined your train had ready as he fell, on the card he became (`hire`).
 * - `named`: carriages a foe is going for. `flagged`: 1 if the act's foe is Flagged, else 0. `goesForTrain`: 1 if what the
 *   act's foe is about to do names a carriage, else 0.
 * - `heat`, `block`, `energy`, `health`, `scrip`: what you have of it.
 *
 * One carriage's own turn:
 * - `ownRepeats`: the times this carriage has activated again this turn. `frontRepeats`: the same of your front one.
 * - `itsFires`: the times the carriage it heard about has activated this turn.
 *
 * This very face:
 * - `took`: what its last `spend`, `burn`, `discard` or `destroy` took: Heat, Block, Cinders, cards, carriages.
 *   `tookCost`: the energy the cards of the carriages its last `destroy` took off cost.
 * - `heard`: how much the thing it heard came to (the Heat that was spent).
 */
export type Tally =
  | "heatRun" | "heatCars" | "otherHeatCars" | "aheadHeat" | "hitCars" | "blockCars"
  | "repeatsTurn" | "repeatsSince" | "cardsPlayed" | "laid" | "drawn" | "drawnPast" | "heatTurn" | "spentTurn"
  | "lostFight" | "lostSelf" | "lostLately" | "burnedFight" | "foeHits" | "worked" | "firstStands"
  | "cinders" | "hand" | "cars" | "full" | "atBack" | "empty" | "wallCars" | "colours"
  | "cows" | "cowCars" | "cowsThere" | "ownCows" | "blockLeft" | "blow" | "named" | "flagged" | "goesForTrain"
  | "heat" | "block" | "energy" | "health" | "scrip"
  | "ownRepeats" | "frontRepeats" | "itsFires"
  | "took" | "tookCost" | "heard";

/**
 * How many: `n`; or `n` for each of `per`, or for `every` so many of it, a part of so many counting for nothing; and `plus`
 * more; and never under `least`. With `up` it is a share of the tally, `n` in `every`, and the whole is rounded up: "two
 * thirds of it, rounded up" is 2 in every 3. A cow aboard adds 1 to `n` and 1 to `plus` where the number is damage or
 * Block.
 *
 * "Deal 4 damage, and 4 more for each repeat" is one hit of `{ n: 4, per: "repeatsTurn", plus: 4 }`, never two.
 *
 * No number comes to more than 9,999, and nothing is done more than 99 times over for a count (train/acts.ts).
 */
export type Count = { readonly n: number; readonly per?: Tally; readonly every?: number; readonly plus?: number; readonly least?: number; readonly up?: true };

// ---- which ---------------------------------------------------------------------------------------------------------

/** One carriage by its place. `ahead` and `behind` are read from the carriage that does the act; a played card and a fitting have neither. */
export type CarName = "ahead" | "behind" | "rear" | "front";

/**
 * The carriages an act or a standing word means, front to back. Empty places are never among them, nor a card laid this
 * turn: it has not coupled.
 * - a `CarName`; `self`; `heard`, the one the thing it heard is about; `sides`, the ones ahead and behind;
 * - `all`; `others`, all but this one (a card played stands on none, so all); `allAhead`, every one ahead of this one;
 * - `heaters`, those that have made Heat this pass (a played card: in the last one); `cowed`, those with a cow aboard;
 * - `{ first: n }` and `{ last: n }`, the front n and the back n, or as many as there are.
 */
export type WhoName = CarName | "self" | "heard" | "sides" | "all" | "others" | "allAhead" | "heaters" | "cowed";
export type Who = WhoName | { readonly first: number } | { readonly last: number };

/** The names read from the place of the carriage that says them: no card played, and no fitting, can say one. */
export const FROM_A_PLACE: readonly WhoName[] = ["ahead", "behind", "self", "sides", "allAhead"];

/**
 * The foes an act means. Not said: the card's target (a played card), or the foe the train aims at (a carriage, a fitting).
 * `all`: every foe; `aboard`: each one standing on a carriage; `heard`: the one the thing it heard is about, and nobody
 * once that one is gone.
 */
export type Foes = "all" | "aboard" | "heard";

/** There are `least` of it or more (1 when not said): a yes or a no is a tally of 0 or 1. */
export type Cond = { readonly count: Tally; readonly least?: number };

// ---- hearing what ---------------------------------------------------------------------------------------------------

/**
 * What a listener hears, once for each time it happens and once it has happened:
 * - `fight`: a fight starts, before the first turn does. `won`: it is won. For a fitting, a rider, what the run owes, or a card
 *   by being in the deck (types.ts `CardData.inDeck`). Money and health she keeps are got here and nowhere else (train/shape.ts).
 * - `turnStart`: your turn has started: your hand is drawn, the pass is still to come. `pass`: a pass starts, the turn's or
 *   a Highball's. `turnEnd`: your turn is ending: the laid cards have coupled and the lever's pass is done.
 * - `repeat`: a carriage has activated again this turn. `dealt`: a carriage has dealt damage, once for each activation that
 *   did, or each thing it heard and hit for. `hits`: a carriage's hit has landed, once for each hit on each foe.
 * - `spent`: Heat was spent, by a carriage or a card. `drawn`: a card was drawn, the first hand's among them. `drawnPast`:
 *   one past that hand. `cinderDrawn`: a Cinder was.
 * - `played`: a card was played from the hand, once its effect is done. `stands`: a card has come to stand coupled, before it does
 *   anything; `coupled`: it has coupled, and activated if it does so then. `shuffled`: the
 *   discard pile was shuffled into the draw pile.
 * - `lost`: a carriage was destroyed, whichever way it went. `burned`: a Cinder burned, whatever burned it. `cowAboard`: a
 *   cow climbed aboard a carriage, once for each cow.
 * - `foeHits`: a foe has hit, Daisy or a carriage, your Block stopping it or not. `struck`: a foe's hit was aimed at a
 *   carriage. `stopped`: your Block stopped a foe's hit completely. `boarded`: a foe climbed aboard a carriage.
 *   `felled`: a foe fell.
 */
export type Hears =
  | "fight" | "won" | "turnStart" | "pass" | "turnEnd"
  | "repeat" | "dealt" | "hits" | "spent" | "drawn" | "drawnPast" | "cinderDrawn" | "played" | "stands" | "coupled" | "shuffled"
  | "lost" | "burned" | "cowAboard" | "foeHits" | "struck" | "stopped" | "boarded" | "felled";

/** What an answer may activate carriages under, each time as the root of a chain of its own. */
export const MAY_ACTIVATE: readonly Hears[] = ["lost", "shuffled", "played", "coupled", "turnEnd"];

/**
 * Which of the times it happens a listener answers.
 * - `who`: only where it is about this carriage (`self`), another (`others`) or the one ahead. Not said: any.
 * - `atLeast`: only where it came to so much at once (Heat spent). `when`: only while that is true.
 * - `by`: only a carriage lost that way: `fire`, one that burned up as its time was over.
 * - `first`: the first so many. `nth`: those by their number. `every`: every so many-th. All three count from the turn's
 *   start, or with `inFight` from the fight's; where `who`, `by`, `atLeast` or `when` ask for some only, among those.
 */
export type Which = {
  readonly who?: "self" | "others" | "ahead";
  readonly by?: "fire";
  readonly atLeast?: number;
  readonly when?: Cond;
  readonly first?: number;
  readonly nth?: readonly number[];
  readonly every?: number;
  readonly inFight?: true;
};

// ---- what holds -----------------------------------------------------------------------------------------------------

/**
 * What holds for as long as its carriage is coupled (a carriage that sits out, or has a foe aboard, still holds), as its
 * fitting is bolted on, or, left by a card played, until the time it names. Two of a kind at once: `add` they add up,
 * `times` they multiply, `most` and `least` one of them counts, `any` one is enough (train/holds.ts `STACK`).
 *
 * Heat: `moreHeat`: your carriages generate n times as much [times]. `firstHeat`: each pass, the first carriage that makes
 * Heat makes n more [add]. `boilerEvery`: a Boiler burns you for 1 for every n Heat left [most].
 *
 * Block: `moreBlock`: whenever you gain Block, n more [add]. `keepBlock`: you keep your Block between turns, up to n of it,
 * or all of it [most]. `blockToHeat`: Block you still have as your turn starts becomes n Heat each, before any is kept [most].
 *
 * Foes' hits: `noHits`: they deal nothing, to you, your Block or your train, and are hits all the same (a card played
 * with `first` and `inFight` leaves it so often a fight, whatever it is played for) [any]. `softer`:
 * the first each turn lands n softer [add].
 * `takesAll`: a hit on this carriage stops there, however hard (`to: "hand"`: and its card goes to your hand). `holds`:
 * nothing takes this carriage off the train, no hook, card or fire, until hits have dealt it n in all. `carHolds`: any carriage takes up to n of a hit [most]. `decoy`: a
 * foe that goes for a carriage goes for this one. `saves`: a hit that would get past your Block destroys this carriage and
 * deals nothing, your Block kept too (`rest`: nor does any other until your next turn; `first` with `inFight`: a card that
 * has saved you so often saves you no more this fight, whatever couples it again; `n`: it takes that much off what gets to
 * you, once the carriage it was aimed at has taken its part). `safe`: the carriages named can't
 * be boarded or destroyed: one takes its part of a hit and stays. `worksBoarded`: a carriage with a foe aboard activates
 * all the same [any].
 *
 * Your hand: `keepHand`: it stays as your turn ends [any]. `keepEnergy`: so does the energy you have left [any]. `handBack`: the last n cards you played this turn are back in it
 * as the next one starts, off the discard pile or the draw pile [add]. `moreDraw`, `moreEnergy`: n more each turn, or fewer, from turn `from` on [add].
 * `noHand`: no hand is drawn as your turn starts, nor what `moreDraw` adds to it; what is promised for the turn, and what
 * your train draws, comes all the same, and so does the hand in a turn after a Highball [any].
 * `oweHealth`: you can play a card you can't pay for, at n health for each energy short [least]. `playCinders`: a
 * Cinder you play deals n more [add]. `freeCinders`: it costs nothing [any]. `cheaper`: a card you play costs n less [add]. `comesBack`: a card
 * you play that costs energy comes back to your hand, and costs n less there this turn; a Cinder does not, and takes no use [add].
 * Laying: `freeLays`: a card you lay costs nothing [any]. `freeBack`: nor does one that came back to your hand, the turn it
 * is back; it takes no use of a `freeLays`, and one whose carriage has done its Play line since it coupled is
 * no such card [any]. `laidTimes`: it activates n times as it couples [most]. `bothLines`: a
 * card you lay does its Play line n times as well, before it stands (`playLine`) [add]; with `who: "self"`, one you lay on
 * this place, which only a rider's carriage says (content/riders.ts). A Cinder has none, and takes no use.
 *
 * The train: `startPasses`: it makes n passes as your turn starts, not one [most]; a promised `noPass` takes them all.
 * `twice`: the carriages named activate twice in their own turn of a pass [any]; `{ first: n }` is the first n
 * to activate in it, and `rear` nobody where the back carriage is the front one too; `in`: only in a Highball's. `alightTimes`: an alight one
 * activates n times in it, not two [most]. `burnLate`: a carriage set alight, or alight as this couples, lasts n turns longer [add]. `fireproof`:
 * those named never burn up: when their time is up the fire goes out [any].
 * `spareFires`: the same, for the first n of each fight [add]. `morePasses`: a Highball makes n more [add]. `tuned`: the
 * carriages named work as if upgraded [any]. `mirror`: this one does what the one ahead of it does, n times [add].
 * `deadMirror`: each dead carriage (a Cinder, an Ear Tag, a boxcar) does what the one ahead of it does, so a row of them all
 * do what the last that works does; with `better`, as if that one were upgraded [any].
 * `hitsMore`: a hit a carriage lands deals n more [add]. `spills`: what a hit on one foe has left over as he falls goes on to the
 * foe the train aims at then, and so on [any]. `sharedHerd`: every cow counts as aboard every carriage [any].
 * `cowsCount`: each cow counts n times [times]. `cowsGive`: the cows aboard every carriage, or only the one `ahead`, add to
 * the Heat and the cards its Couple side prints as they do to its damage and Block, but to no Heat that comes `back` and no
 * energy [any]. `dragSlips`: the first n Drag each fight don't stick [add]. `moreCars`: the
 * train has n more carriages, or fewer [add]. `boxcars`: n empty boxcars ride at the back [add]. `swingLay`: a card may be
 * laid on a loaded carriage, one a turn on each, and the old card is in the hand: it costs `less` to play this turn, or nothing (`all`) [any; the most `less` of them]. `moves`: you can move your carriages in your turn (lays.ts, the act `move:`), and
   * with `activate` the first n of them that you move each turn activate, once each [any; the largest n counts]. With `who: "self"` it is
 * this one alone that you can move, and n times a turn one moved from this place activates.
 *
 * The lever and the ash: `highballCost`: a Highball costs n energy [least]. `noWideOpen`: the lever has no Wide open [any].
 * `fewerCinders`: a Highball drops n fewer [add]. `softCinders`: a Cinder you hold burns you for n [least].
 *
 * What you see: `seeTwo`: each foe's next two moves [any]. `noSmoke`: no smoke hides a foe [any].
 *
 * The run (a fitting's or a rider's; the road reads them): `lastStand`: once, when your health would reach 0 it becomes n.
 * `noRest`, `restAndWork`, `restUpgrades`: at a station you can't rest; you may rest and work on a card; n random cards are
 * upgraded as you rest. `pickMore`: n more cards to choose from after a fight [add]. `knowsUnknown`: every Unknown stop
 * shows what it is.
 */
export type Standing =
  | { readonly what: "moreHeat" | "firstHeat" | "boilerEvery"; readonly n: number }
  | { readonly what: "moreBlock" | "blockToHeat"; readonly n: number }
  | { readonly what: "keepBlock"; readonly n?: number }
  | { readonly what: "noHits" | "decoy" | "worksBoarded" }
  | { readonly what: "softer" | "holds" | "carHolds"; readonly n: number }
  | { readonly what: "takesAll"; readonly to?: "hand" }
  | { readonly what: "saves"; readonly rest?: true; readonly n?: number }
  | { readonly what: "safe" | "tuned" | "fireproof"; readonly who: Who }
  | { readonly what: "twice"; readonly who: Who; readonly in?: "highball" }
  | { readonly what: "swingLay"; readonly less?: number | "all" }
  | { readonly what: "deadMirror"; readonly better?: true }
  | { readonly what: "cowsGive"; readonly who?: "ahead" }
  | { readonly what: "moves"; readonly who?: "self"; readonly activate?: number }
  | { readonly what: "bothLines"; readonly who?: "self"; readonly n: number }
  | { readonly what: "keepHand" | "keepEnergy" | "spills" | "sharedHerd" | "noWideOpen" | "seeTwo" | "noSmoke" | "freeLays" | "freeBack" | "freeCinders" | "noHand" }
  | { readonly what: "handBack" | "oweHealth" | "playCinders" | "cheaper" | "comesBack" | "laidTimes" | "alightTimes" | "burnLate" | "spareFires" | "startPasses" | "morePasses" | "mirror" | "hitsMore" | "cowsCount" | "dragSlips" | "moreCars" | "boxcars" | "highballCost" | "fewerCinders" | "softCinders"; readonly n: number }
  | { readonly what: "moreDraw" | "moreEnergy"; readonly n: number; readonly from?: number }
  | { readonly what: "lastStand" | "restUpgrades" | "pickMore"; readonly n: number }
  | { readonly what: "noRest" | "restAndWork" | "knowsUnknown" };

export type StandingName = Standing["what"];

/**
 * How long a played card's `while` or `on` lasts: this pass, this turn (`turnEnd`: until its hand has gone), until your
 * next turn starts (`nextTurn`: once that turn's Block has gone or been kept), or the rest of the fight. `uses`: only so
 * many times.
 * A carriage's and a fitting's say neither: they last as long as it rides. One left by an answer (`on`) says one, whoever
 * says it: Superheater's hits are harder `till` the pass is over.
 */
export type Till = "pass" | "turnEnd" | "nextTurn" | "fight";
export type Lasts = { readonly till?: Till; readonly uses?: number };

// ---- what is done ---------------------------------------------------------------------------------------------------

/** A share of what a tally reads, in ten thousandths, rounded down: a hit or a gain "equal to half of your Block". */
export type Share = { readonly of: Tally; readonly bps: number };

/**
 * One thing a card does: a step of its Play side (done as it is played, its hits on the card's target) or of its Couple
 * side (done each time its carriage activates, its hits where the train aims), or one rule of a fitting. Every number is
 * the card's at its tier.
 *
 * To foes:
 * - `hit`: deal damage, `times` times (once if not said), and once more for each of `timesPer`; `doubles`: the number twice
 *   as big for each of a tally; `equal`: a share of what you have (`bps` in ten thousand, rounded down) is the number, `n`
 *   more; `fells`: done once if a hit of it fells a foe.
 * - `flag`, `rattle`: a foe takes half again as much, or deals a quarter less, for n turns. `strength`: it gains n (or
 *   loses). `throwOff`: a foe standing on a carriage is thrown off it. A played card whose foe has fallen throws nobody.
 * - `again`: what a foe does this turn, it does again on each of its next n turns, and then its order goes on from where it
 *   stood. One just in, which does nothing this turn, does so with the first thing it does; one that moves twice in a turn
 *   makes both moves again. Two that hold a foe for the same turns are one.
 * - `hire`: each foe the hit before it felled (`fells`), or the one heard to fall, joins the train if it was about to hit: it
 *   is a card made for this fight, the Hired Hand, whose two sides deal what it was about to deal, all its hits together
 *   (`blow`). It couples on the first empty carriage and activates as it does, and in a pass under way not again; with every
 *   carriage full it goes to your hand. A foe joins once, however many ask it. One that has had its turn, or came in this turn, is about to hit
 *   nobody, and one that becomes another as it falls has not left (the Devil).
 * To Daisy:
 * - `block` (`equal` as a hit's, and cows aboard add to it once, where they add to a number `per` anything for each),
 *   `draw`, `energy`, `heal`, `loseHealth` (it can fell her), `scrip` (money).
 * Heat:
 * - `heat`: make some; `back`: Heat that comes back is not "made". `multiply`: your Heat or your Block, twice or three
 *   times. `boiler`: a Runaway Boiler's clause this turn.
 * - `spend`: spend n of it (Heat when not said) and do `then`; with too little spend none and do `else`. `all`, `half`
 *   (rounded down) or `upTo` n take what there is: `then` if that was any, else `else`.
 * Cards:
 * - `burn`: burn a Cinder, or every one, and do `each` for each; with none, `else`. `discard`: the whole hand, or one
 *   Cinder of it, and `then` if anything went. A burn takes the hand's Cinders first, then the discard pile's. `throw`: n Cinders
 *   into the discard pile, or into your hand. `drawTo`:
 *   draw until you hold n. `shuffle`: the discard pile into the draw pile; an empty one is no shuffle, and nobody hears it.
 * - `couple`: n cards (or all) from the top of the draw pile, the top of the discard pile, those of carriages destroyed
 *   this fight (newest first, wherever the card is now: the hand and the draw pile too) or your hand couple on your empty carriages from the front,
 *   free, as many as there is room for; one a card is laid on this turn is not empty. Which cards is settled as it begins,
 *   but off the draw pile it is the top one each time. Each activates as it couples, `times`
 *   times, but as your turn starts none does: its pass is about to come to them. No lay: `laid` counts none of them. Any
 *   card couples, a Cinder as a carriage that does nothing. A card laid before a `couple`, `discard` or `drawTo` is played
 *   stays laid: they read what laying it changed.
 *   From `cinder` it is n new Cinders, made for the fight and never in your hand, on the first empty places behind your back
 *   carriage (the last that is no boxcar), and each does once, there, what that carriage did as the act began: also in a pass.
 *   From `self` it is this very card, as a fight starts, with the top n cards of the draw pile on the empty places ahead of it
 *   (family/hand.ts `startsCoupled`).
 * - `stand`: the card being played stands on the train once its play is done, on the first empty carriage, a dead one there:
 *   it does, hears and holds nothing until it leaves, and then it is the card it was. It is no card you couple: nothing hears
 *   it, and no cow climbs aboard. With no carriage empty it can't be played. Where a carriage does its Play line it is dead
 *   where it stands or is laid; off the train that does nothing.
 * - `away`: the card being played is gone for the fight once its play is done. A carriage that does the line loses nothing.
 * - `return`: this card, or the one heard, from the discard pile back to your hand (as your turn ends: to the next one's),
 *   or onto its own place on the train next turn. One the Hangman's hook took stays there. `free`: the turn it is back it
 *   costs nothing to couple, or to play once as well (`both`).
 * - `change`: your hand and your train change places. The cards in your hand leave it, every carriage comes off to your hand,
 *   front to back, and then the cards couple from the front on the empty places, each activating once; those with no place go
 *   back to your hand. A boxcar, a carriage that can't be destroyed and a card laid this turn stay where they are. The cards
 *   you get cost `less` to play this turn. As your turn ends they are for the next one's hand.
 * - `next`: promised for your next turn, there as it starts; `noPass`: the train makes no pass then. `passes`: it makes so
 *   many, not one, and the most promised counts. `noHand`: you draw no hand then (the holding word `noHand`, for one turn);
 *   said by a card played from the hand, a Highball brings none either.
 * The train:
 * - `activate`: the carriages named, now, the whole round `times` times. `swap`: the front and back ones (`ends`) or the two
 *   beside this one, or at an end of the train the two nearest it (`sides`); `activate`: each then activates; `again`: then
 *   the one now nearer the front once more.
 * - `destroy`: the carriages named come off, to the discard pile or `to` your hand; `then` once if any did.
 * - `playLine`: a carriage's card does its Play line, `times` times over: the one it heard destroyed (`heard`), or each that
 *   its own last `destroy` took off (`gone`), or the last `n` cards played from the hand (`played`), the older first, whatever turn they were
 *   played in and wherever they are now: a carriage's alone, once a turn and in no Highball, and never a card that itself has a carriage do that. No card is played: nothing hears one, its hits go where the train aims, no
 *   cow counts, and it is upgraded where its carriage worked so. Each carriage's card does it once in your turn and once in
 *   the foes' for each card that says so. A Cinder and a boxcar have none.
 * - `sitOut`: the carriages named miss their own turn in the pass under way, where it has not come yet; between passes, and
 *   for this carriage itself, in the next one. `tune`: their cards are upgraded for the rest of the fight, wherever they go; the one it heard, too, once
 *   it is off the train. `copy`: n copies of the card on the carriage named into your hand, for this fight.
 * - `highball`: the whole train makes a pass now, as with the lever, `per` times a tally; `clean`: it drops no Cinders. In
 *   a Play line that a carriage does it is made only while you still play cards: never inside a pass, nor once the turn ends.
 * - `cows`: n climb aboard each carriage named, or into the cab. `gather`: every cow aboard the train or in the cab climbs
 *   there, but those that are there already; with no such carriage, into the cab.
 * - `light`: set the carriages named alight. `putOut`: every fire of the train goes out. `drag`: n more or fewer Drag, or
 *   none left.
 * Asking and staying:
 * - `if`: with `when` true do `then`, else `else`. `on`: hear a thing and do `then` (`Which` says which times). `while`:
 *   what holds (`Standing`); `first`: only the first n uses of it each turn, or each fight with `inFight`.
 */
export type Act =
  | ({ readonly do: "hit"; readonly to?: Foes; readonly times?: number; readonly timesPer?: Tally; readonly doubles?: Tally; readonly equal?: Share; readonly fells?: readonly Act[] } & Count)
  | { readonly do: "flag" | "rattle" | "strength"; readonly n: number; readonly to?: Foes }
  | { readonly do: "throwOff"; readonly to?: Foes }
  | ({ readonly do: "block"; readonly equal?: Share } & Count)
  | ({ readonly do: "draw" | "energy" | "loseHealth" | "heal" | "scrip" } & Count)
  | ({ readonly do: "heat"; readonly back?: true } & Count)
  | { readonly do: "multiply"; readonly what: "heat" | "block"; readonly by: 2 | 3 }
  | { readonly do: "boiler" }
  | { readonly do: "spend"; readonly what?: "block" | "energy" | "scrip"; readonly n: number | "all" | "half"; readonly upTo?: true; readonly then?: readonly Act[]; readonly else?: readonly Act[] }
  | { readonly do: "burn"; readonly n: 1 | "all"; readonly each: readonly Act[]; readonly else?: readonly Act[] }
  | { readonly do: "discard"; readonly what: "hand" | "cinder"; readonly then?: readonly Act[] }
  | { readonly do: "activate"; readonly who: Who; readonly times?: number }
  | { readonly do: "swap"; readonly which: "ends" | "sides"; readonly activate?: true; readonly again?: true }
  | { readonly do: "destroy"; readonly who: Who; readonly to?: "hand"; readonly then?: readonly Act[] }
  | { readonly do: "playLine"; readonly who: "heard" | "gone" | "played"; readonly n?: number; readonly times?: number }
  | { readonly do: "again"; readonly n: number }
  | { readonly do: "hire" }
  | { readonly do: "sitOut"; readonly who: Who }
  | { readonly do: "highball"; readonly per?: Tally; readonly clean?: true }
  | ({ readonly do: "cows"; readonly who: Who | "cab" } & Count)
  | { readonly do: "gather"; readonly who: Who | "cab" }
  | { readonly do: "light"; readonly who: Who }
  | { readonly do: "putOut" }
  | { readonly do: "tune"; readonly who: Who }
  | { readonly do: "copy"; readonly who: Who; readonly n: number }
  | { readonly do: "throw"; readonly n: number; readonly to?: "hand" }
  | { readonly do: "drawTo"; readonly n: number }
  | { readonly do: "shuffle" }
  | { readonly do: "couple"; readonly from: "draw" | "discard" | "lost" | "hand"; readonly n: number | "all"; readonly times?: number }
  | { readonly do: "couple"; readonly from: "cinder"; readonly n: number }
  | { readonly do: "couple"; readonly from: "self"; readonly n: number }
  | { readonly do: "stand" }
  | { readonly do: "away" }
  | { readonly do: "change"; readonly less?: number }
  | { readonly do: "return"; readonly who: "self" | "heard"; readonly to: "hand" | "train"; readonly free?: "couple" | "both" }
  | ({ readonly do: "next"; readonly what: "draw" | "energy" | "block" | "passes" } & Count)
  | { readonly do: "next"; readonly what: "noPass" }
  | { readonly do: "next"; readonly what: "noHand" }
  | { readonly do: "drag"; readonly n: number | "none" }
  | { readonly do: "if"; readonly when: Cond; readonly then: readonly Act[]; readonly else?: readonly Act[] }
  | Listen
  | Hold;

export type Listen = { readonly do: "on"; readonly hears: Hears | readonly Hears[]; readonly then: readonly Act[] } & Which & Lasts;
export type Hold = { readonly do: "while"; readonly first?: number; readonly inFight?: true } & Standing & Lasts;

export type ActKind = Act["do"];
/** One kind of act, and one thing that holds. */
export type ActOf<K extends ActKind> = Act & { readonly do: K };
export type HoldOf<W extends StandingName> = Hold & { readonly what: W };
/** A rule of a fitting, a rider, what the run owes or a card in the deck: it listens or it holds, and is never activated itself. */
export type Rule = Listen | Hold;

/** A face's acts at each tier: the card as printed, and upgraded. */
export type ByTier<T> = readonly [T, T];

/** The fields of an act that hold acts, in the order they are done: what every walk over a card's acts goes into. */
export const HOLDS_ACTS = ["fells", "then", "each", "else"] as const;

/** The acts an act holds. */
export function heldBy(a: Act): Act[] {
  const inside = a as unknown as Readonly<Partial<Record<(typeof HOLDS_ACTS)[number], readonly Act[]>>>;
  return HOLDS_ACTS.flatMap((f) => inside[f] ?? []);
}

/** Every act of a list, those inside another included. */
export function flatActs(acts: readonly Act[]): Act[] {
  return acts.flatMap((a) => [a, ...flatActs(heldBy(a))]);
}

/** Every count an act reads itself, those of the acts it holds aside: what its number grows with, and what an `if` or a listener asks. */
export function countsOf(a: Act): readonly Tally[] {
  return [...growsWith(a), ...(a.do === "if" ? [a.when.count] : a.do === "on" && a.when !== undefined ? [a.when.count] : [])];
}

/** The counts an act's numbers grow with. */
export function growsWith(a: Act): readonly Tally[] {
  const { per } = a as { readonly per?: Tally };
  const more = a.do === "hit" ? [a.timesPer, a.doubles, a.equal?.of] : a.do === "block" ? [a.equal?.of] : [];
  return [per, ...more].filter((t) => t !== undefined);
}

/** The things a listener hears, as a list. */
export const hearsOf = (a: Listen): readonly Hears[] => (typeof a.hears === "string" ? [a.hears] : a.hears);
