// The log's line for each of the train's public events (the module's `tell`), by its `ev`.

import type { MechEvent, Words } from "../../../../packages/core/src/index.ts";
import { cinders, numberWord, times } from "./say.ts";

/** A carriage's number from an event's `about.block` (core's place, from 0), or null. */
const flatcarOf = (ev: MechEvent): number | null => (ev.about?.block === undefined ? null : ev.about.block + 1);

/** "Carriage 3" for an event about one, else "A carriage". */
const carOf = (ev: MechEvent): string => {
  const f = flatcarOf(ev);
  return f === null ? "A carriage" : `Carriage ${f}`;
};
/** The same with its card, where the port gives its name: "Brace on carriage 2". */
const cardOn = (ev: MechEvent, card?: string): string => (named(ev, card) ? `${card} on carriage ${flatcarOf(ev)}` : carOf(ev));
const carriages = (n: number): string => (n === 1 ? "1 carriage" : `${n} carriages`);

/**
 * The log's line for each event the train emits, by its `ev`; what `n` and `about` are, by event:
 * - `couple`: a laid card couples on (`about` its card and carriage; `n` 1: a card played stands there, a dead one); `fire`: a carriage activates (`n` the damage it dealt).
 * - `run`: the turn's pass (`n` the carriages that activated); `highball`: a Highball's pass (`n` the same); `wide`: the
 *   whole train is set alight (`n` the carriages that were not alight yet), told before that pass.
 * - `light`: a carriage is set alight; `burnUp`: its time is up and it is destroyed, its damage to each foe the chassis's lines after.
 * - `cows`: cows climbed aboard (`n`) a carriage (`about`); `cab`: they went into the cab, no carriage standing.
 * - `burned`: a Cinder burned; `held`: the Cinders that burned in the hand as the turn ended (`n`), which the ash bills.
 * - `later`, `laterEnergy`: the cards and the energy the train gave as the turn ended (`n`), there next turn.
 * - `boiler`: Runaway Boiler's clause (`n` the damage, which the chassis's line after it says).
 * - `loose`, `uncouple`, `hook`, `pull`, `board`: a carriage taken off or climbed aboard (`about` its card and carriage).
 * - `drag`: Drag laid (`n`); `drop`: a hook falls (`n` the cards it dropped); `build`: the Company Town's next
 *   model (`n` the models built); `sendOff`: a boss falls and what it brought goes with it (`n` how many).
 * - `throw`: the Company Town throws its front house (`n` its health); `lands`: it is down on the line; `makeWay`: a model
 *   leaves to make room for it; `crash`: the train runs into it (`n` what is left of it, the hit the chassis's next line).
 * - `heat`: a card or a carriage made Heat (`n` the Heat added), about the card.
 * - `swap`: two carriages change places (`about` the one nearer the locomotive, `n` the other's number).
 * - `pickUp`: a carriage joins the train between fights (`n` the carriages the next fight starts with, 0 of a full train, which pays money).
 * - `again`: a foe will do what it does this turn again (`n` the turns). `hire`: a foe that fell joins the train (`about` its
 *   card, and its carriage where it couples; `n` what it deals). `noHand`: no hand is drawn as the turn starts.
 * - `line`: the card of a carriage does its Play line, or another card's (`n` not 0), its hits the chassis's lines after; `lined`: it has, and says no line.
 *   `moved`: a carriage moved by hand (`n` the place it came from).
 * - `lay`, `lift`: a card laid in the turn, or taken back; `rest`: a carriage misses its turn in the pass; `out`: a fire goes
 *   out; `returned`: a card is back in the hand; `tuned`: a card is upgraded for the fight; `flees`: the foes left have no hit of their own, and leave (`n` how many); `laterBlock`: Block promised; `eased`: Drag taken off (`n`).
 * - `still`: no pass this turn. `tip`, `cut`, `kick`, `saved`: a carriage gone (`about` its card and carriage), and how.
 *   `worn`: one that stands where it would be (`n` the damage it took). `freeze`: one stopped for the next pass.
 *   `halve`: Heat a foe let out (`n`). `turned`: the train is turned round. `off`: a foe thrown off a carriage. `prick`,
 *   `stampede`: what costs her health next. `spared`: the cows that ride with her from now on (`n`).
 *   `bursts`: a foe bursts in place of its move (`n` the health, which the chassis's line says).
 * - `casts`: a foe casts copies of so many carriages (`n`), and then `cast` for each of them, which is the screen's mark.
 *   `gives`: what a copy adds to the hit that comes next (`n`). `melts`: one is gone with its carriage.
 * - `beside`: so many of her front places are beside the foe's train from now on (`n`).
 *   `comesBack`: all of them, at half its health and in place of its move.
 * - `lampOut`: the Devil in the moon puts the light out at half his health.
 * - `quick`: a foe makes its move before a Highball, its hits the chassis's lines after. `parting`: before it falls.
 *   `singsOn`: a hit that would fell it doesn't, for it sings. `sung`: its song puts it back at so much health (`n`).
 *   `leaps`: a foe has fallen and the next of its kind takes its place, with so many (`n`) still behind.
 * - `betMet`, `betMissed`: a foe's bet (`n`) is settled; what it costs either side is the chassis's next line. `newGame`: at
 *   two thirds of her health she bets on Block instead (`n` what she bets).
 * - `handsOut`, `encore`, `swigs`: a bottle comes to the hand, is drunk by the player (`n` how many times he does his act
 *   now), and by him (`n` how many).
 * - `standsUp`: her health would have reached 0 and is `n`. `answered`: Mabel answers for Daisy, and the Devil's pull takes
 *   nothing. `sitsOnIt`: the cow on the line is sitting on the brake he goes to throw. `noOne`: nobody builds the Town a model.
 * - `collected`: the Devil takes the carriages his bills are on (`n`). `billed`: he nails one to a card.
 * - `firing` (a carriage starting to activate), `aim` (the sight moved), `gather` (cows on their way to one place) and
 *   `closeUp` (the place of a boxcar that is gone leaves the train) are the screen's marks and say no line.
 * - `reply` and `replied` (a carriage answers something, from the one to the other), and `works` and `worked` (what is bolted
 *   on does), are the screen's marks too, and so is `theirs` (a rider's own carriage does what its rule says).
 *
 * `card`: the name of the card the event is about, where the port gives it (port.ts `emit`). Core's `tell`, which sees
 * no card, says the line without it.
 */
const TRAIN_TELLS: Readonly<Record<string, (ev: MechEvent, words: Words, card?: string) => string>> = {
  couple: (ev, _w, card) => `${card ?? "A card"} ${ev.n > 0 ? "stands" : "couples"} on ${flatcarOf(ev) === null ? "the train" : `carriage ${flatcarOf(ev)}`}${ev.n > 0 ? ", a dead carriage" : ""}.`,
  firing: () => "",
  aim: () => "",
  gather: () => "",
  closeUp: () => "",
  fire: (ev) => `${carOf(ev)} activates${ev.n > 0 ? `: ${ev.n} damage` : ""}.`,
  run: (ev) => (ev.n === 0 ? "No carriage activates." : `Your train activates: ${carriages(ev.n)}.`),
  // It is told of every pass past the turn's own, Wide open's too, and with no Drag to clear. Regressions: a highball played
  // before any carriage coupled said "the whole train again, 0 carriages" (ask T7-early-highball-words); a Wide open read
  // "Highball: one more pass, 3 carriages, and the Drag is gone" (a player's run on Hard, 2026-12-23).
  highball: (ev) => (ev.n === 0 ? "No carriage holds a card, so none activates." : `Your train activates again: ${carriages(ev.n)}.`),
  wide: (ev) => (ev.n === 0 ? "Wide open." : `Wide open: the whole train is set alight, ${carriages(ev.n)}.`),
  light: (ev, _w, card) => `${cardOn(ev, card)} is set alight.`,
  burnUp: (ev, _w, card) => `${cardOn(ev, card)} burns up.`,
  cows: (ev, _w, card) => `${ev.n === 1 ? "A cow climbs" : `${ev.n} cows climb`} aboard ${named(ev, card) ? `${card} on carriage ${flatcarOf(ev)}` : flatcarOf(ev) === null ? "a carriage" : `carriage ${flatcarOf(ev)}`}.`,
  cab: (ev) => `${ev.n === 1 ? "A cow climbs" : `${ev.n} cows climb`} into the cab.`,
  burned: () => "A Cinder burns.",
  rid: () => "The Cinder is gone.",
  // What they cost is the ash's to say, next.
  // The ash says what they do (ash/index.ts `burned`). Told here too, it read "You still held 1 Cinder as your turn ended. The Cinder you held burns you."
  held: () => "",
  later: (ev) => `You draw ${ev.n === 1 ? "1 more card" : `${ev.n} more cards`} next turn.`,
  laterEnergy: (ev) => `You have ${ev.n} more energy next turn.`,
  // The health it takes is the chassis's next line (whistle.ts): this says only why.
  boiler: () => "The Runaway Boiler burns you.",
  loose: (ev, _w, card) => (named(ev, card) ? `Carriage ${flatcarOf(ev)} is destroyed, and ${card} goes to your discard pile.` : `${carOf(ev)} is destroyed.`),
  uncouple: (ev, _w, card) => (named(ev, card) ? `${card} is uncoupled from carriage ${flatcarOf(ev)}.` : `${carOf(ev)} is uncoupled.`),
  hook: (ev, _w, card) => (named(ev, card) ? `The hook takes ${card} from carriage ${flatcarOf(ev)}.` : `The hook takes ${flatcarOf(ev) === null ? "your back carriage" : `carriage ${flatcarOf(ev)}`}.`),
  drop: (ev) => `The hook falls, and ${ev.n === 1 ? "its card drops" : `its ${ev.n} cards drop`} into your discard pile.`,
  pull: (ev, _w, card) => (named(ev, card) ? `The Devil pulls ${card} off carriage ${flatcarOf(ev)}.` : `The Devil pulls ${flatcarOf(ev) === null ? "a carriage" : `carriage ${flatcarOf(ev)}`} off the train.`),
  board: (ev) => `A foe climbs aboard ${flatcarOf(ev) === null ? "the train" : `carriage ${flatcarOf(ev)}`}.`,
  drag: (ev) => `${ev.n} more Drag on your train.`,
  // T5 r1 finding 9: the first model was "another" beside core's "Model arrives".
  build: (ev) => (ev.n <= 1 ? "The Company Town builds a model." : "The Company Town builds another model."),
  // LN213: the train picks up riders on the way. n: the carriages after it, 0 when the train was at its cap and the riders paid.
  pickUp: (ev) => (ev.n === 0 ? "Your train is full, so you get money instead." : `One more carriage: your train has ${ev.n} now.`),
  heat: (ev, _w, card) => `${card ?? (flatcarOf(ev) === null ? "A card" : carOf(ev))} generates ${ev.n} Heat.`,
  swap: (ev) => (flatcarOf(ev) === null ? "Two carriages change places." : `Carriages ${flatcarOf(ev)} and ${ev.n} change places.`),
  sendOff: (ev) => `The boss falls, and ${ev.n === 1 ? "the foe it brought goes" : `the ${ev.n} foes it brought go`} with it.`,
  throw: () => "The Company Town throws one of its houses over your train.",
  lands: () => "The house comes down on the line, right in front of your train.",
  makeWay: () => "A model drives off to make room for the house.",
  crash: () => "Your train runs into the house.",
  lay: (ev, _w, card) => `${card ?? "A card"} is on ${flatcarOf(ev) === null ? "the train" : `carriage ${flatcarOf(ev)}`}, and activates as your turn ends.`,
  line: (ev, _w, card) => (ev.n > 0 ? `${carOf(ev)} does ${card === undefined ? "a card's Play line" : `the Play line of ${card}`}.` : `${cardOn(ev, card)} does its Play line.`),
  again: (ev) => `It does the same again ${ev.n === 1 ? "next turn" : `for the next ${numberWord(ev.n)} turns`}.`,
  hire: (ev) => `It joins your train${flatcarOf(ev) === null ? ", in your hand" : ` on carriage ${flatcarOf(ev)}`}: ${ev.n} damage each time it activates.`,
  noHand: () => "You draw no hand this turn.",
  lined: () => "",
  reply: () => "",
  replied: () => "",
  works: () => "",
  worked: () => "",
  theirs: () => "",
  moved: (ev, _w, card) => `${card ?? "A carriage"} moves from carriage ${ev.n} to ${flatcarOf(ev) === null ? "another place" : `carriage ${flatcarOf(ev)}`}.`,
  lift: (_ev, _w, card) => `${card ?? "A card"} comes back to your hand.`,
  out: (ev, _w, card) => `The fire on ${named(ev, card) ? `${card}, carriage ${flatcarOf(ev)},` : flatcarOf(ev) === null ? "a carriage" : `carriage ${flatcarOf(ev)}`} goes out.`,
  rest: (ev, _w, card) => `${cardOn(ev, card)} sits out.`,
  returned: (_ev, _w, card) => `${card ?? "A card"} comes back to your hand.`,
  laterBlock: (ev) => `You have ${ev.n} more Block next turn.`,
  eased: (ev) => `${ev.n} Drag off your train.`,
  tuned: (_ev, _w, card) => `${card ?? "A card"} is upgraded for this fight.`,
  flees: (ev) => (ev.n === 1 ? "It won't fight alone, and leaves." : "They won't fight alone, and leave."),
  still: () => "Your train doesn't activate this turn.",
  tip: (ev, _w, card) => `${cardOn(ev, card)} is destroyed.`,
  cut: (ev, _w, card) => `${cardOn(ev, card)} is destroyed.`,
  kick: (ev, _w, card) => `${cardOn(ev, card)} is destroyed.`,
  worn: (ev, _w, card) => `${cardOn(ev, card)} ${ev.n > 0 ? `takes ${ev.n} damage and stands` : "can't be destroyed now"}.`,
  freeze: (ev, _w, card) => `${cardOn(ev, card)} will sit out once.`,
  saved: (ev, _w, card) => `${cardOn(ev, card)} takes the whole hit and is destroyed.`,
  halve: (ev) => `Half your boiler is let out: ${ev.n} Heat gone.`,
  turned: () => "The train is turned end for end.",
  off: (ev) => `A foe is thrown off ${flatcarOf(ev) === null ? "the train" : `carriage ${flatcarOf(ev)}`}.`,
  // What each costs her is the chassis's next line.
  prick: () => "It pricks you as you hit it.",
  stampede: () => "It stampedes over you as it falls.",
  standsUp: (ev) => `Daisy gets up again, with ${ev.n} health.`,
  answered: () => "He calls number 904. \"Here,\" says Mabel, and he takes nothing.",
  sitsOnIt: () => "He goes to throw the brake, and there's a cow sitting on it.",
  noOne: () => "Nobody builds the Company Town a model.",
  collected: (ev) => `${ev.n === 1 ? "The carriage with his bill on it lets" : `The ${ev.n} carriages with his bills on them let`} go and ${ev.n === 1 ? "rolls" : "roll"} away down the line.`,
  billed: (_ev, _w, card) => `He nails a bill of sale to ${card ?? "a card of yours"}.`,
  // The health it loses is the chassis's next line.
  bursts: () => "It bursts instead of attacking.",
  casts: (ev) => `It casts ${ev.n === 1 ? "an iron copy of 1 carriage" : `iron copies of ${ev.n} carriages`}.`,
  cast: () => "",
  gives: (ev, _w, card) => `The copy of ${named(ev, card) ? card : flatcarOf(ev) === null ? "a carriage" : `carriage ${flatcarOf(ev)}`} adds ${ev.n} damage to its next hit.`,
  melts: (ev, _w, card) => `The copy of ${named(ev, card) ? card : flatcarOf(ev) === null ? "a carriage" : `carriage ${flatcarOf(ev)}`} goes with it.`,
  beside: (ev) => `Your front ${ev.n === 1 ? "carriage is" : `${ev.n} carriages are`} beside him now.`,
  comesBack: () => "He doesn't attack. His train drops back along the whole of yours, and every carriage is beside him.",
  quick: () => "It moves before your Highball.",
  parting: () => "It moves before it falls.",
  singsOn: () => "It can't fall while it sings.",
  sung: (ev) => `Its song brings it back to ${ev.n} health.`,
  leaps: (ev) => `The next one leaps into its place. ${ev.n === 0 ? "No more wait" : ev.n === 1 ? "1 more waits" : `${ev.n} more wait`} behind.`,
  lampOut: () => "He pulls the cord, and the moon goes dark. Nothing more can hurt him this turn.",
  betMet: (ev) => `You met her bet of ${ev.n}.`,
  betMissed: (ev) => `You didn't meet her bet of ${ev.n}.`,
  // Told after a bet she has just paid too, so it says of no bet that it is off.
  newGame: (ev) => `She changes the game, and bets ${ev.n} on your Block instead.`,
  handsOut: (_ev, _w, card) => `Doctor Sulfur puts ${card ?? "a bottle"} in your hand.`,
  encore: (ev) => `Doctor Sulfur does this turn's act ${times(ev.n)}.`,
  swigs: (ev) => `Doctor Sulfur drinks ${ev.n === 1 ? "the bottle" : `the ${ev.n} bottles`} you left.`,
  spared: (ev) => `You spared the cattle: ${ev.n === 1 ? "1 cow rides" : `${ev.n} cows ride`} with you from now on.`,
};

/** Whether a line can name the card: the port gave its name and the event says its carriage. */
const named = (ev: MechEvent, card: string | undefined): card is string => card !== undefined && flatcarOf(ev) !== null;

/** The log's words for one of the train's events, or null for the chassis's plain line. `card`: the name of the card it is about, where known. */
export function trainTell(ev: MechEvent, words: Words, card?: string): string | null {
  const tell = Object.hasOwn(TRAIN_TELLS, ev.ev) ? TRAIN_TELLS[ev.ev] : undefined;
  return tell === undefined ? null : tell(ev, words, card);
}
