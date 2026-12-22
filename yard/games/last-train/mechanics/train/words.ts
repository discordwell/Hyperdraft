// The train's words (unit `words`; synthesis 6.1 `cardText`, `observe`, `narrate`, `tell`; docs/yard/harness/WORDS.md;
// the words lane's VOICE.md). Every screen, the text game and the wiki read a card through `cardWords`.
//
// - `cardWords` (the module's `cardText`): both faces, rendered from the card's acts at its tier: "Play: Gain 3 Heat.
//   Couple: Generate 2 Heat." A card whose two faces do the same says it once: "Play or couple: ...". The owner's eight's
//   Coupled faces at tier 0 are `cards.ts` `OWNER_WORDS`, exactly; at tier 1 the same sentence with the tier's numbers.
//   A scaler says its count in the plan's words (`plan.scalesSaid`) at every tier, and no other card says them. The two
//   faces open with words of their own, so no two cards open with the same sentence and differ in what stays
//   (`page.look-alike`). Every card at every tier within the `cards.words` band of yard/harness/targets.ts. The Cinder:
//   "Can't be played. Lay it for 1: a dead car. Held at the end of your turn, it burns you for 2." with the ash's numbers.
//   Hard's junk (the Ear Tag, `hardJunkWords`): that it never leaves the deck, its lay at the lay floor, what it is.
// - `trainRules` (the module's `rules`): one entry a rule of sections 3.1 to 3.9 and the LN286 rules (a Pick-up at the
//   cap, the back car, The Offer's price), with its text in the player's words.
// - `trainTell`: the narration's line for each of the train's events (`TRAIN_TELLS`): "Car 3 fires: 12 damage.", "The
//   whole train runs again, 3 cars, and the Drag is gone.", "The Hangman's hook takes car 4."
// - `trainObserve`, `trainNarrate`: each flatcar with its card, paint, boarder and the chip of what it will do at the
//   next run where it stands (`carWords`: the cars it reaches by number; sitting out for Drag or a boarder said as
//   such); Heat; Drag; the hook's cards; the Town's models built; the flatcars the foes' intents name.
// - `fittingWords`: each fitting's `says` (the relic's words), from 8.3, for the pack's relics.
// - The run's stops: the offers' words for a Berth's card, a Pick-up and The Offer (`berthOffer`, `pickUpOffer`,
//   `offerOffer`) and what the chart says of a stop (`pickUpSays`, `offerSays`).
// - Words are checked against the research's lists (docs/yard/last-train/research/, `belongs.py check`).
//
// 2026-12-21, one set of words, the owner's own from his eight cards (LN216, LN217): the place a card rides is a
// "carriage", empty or loaded, and what it does each pass is "activate"; what does it again in one turn is a "repeat".
// Every face, rule, fitting, intent and line of the train says those and no others ("flatcar", "car" and "fire" said the
// same three things before), a card's own name aside (Mail Car, Dining Car, the Hook Car).

import type { CardDef, Game, Json, MechEvent, MechRule, Words } from "../../../../packages/core/src/index.ts";
import { wordsOf } from "../../../../packages/core/src/index.ts";
import type { Act, AshTuning, CardData, CarName, Hears, Paint, Tally, TrainState, TrainTuning } from "../types.ts";
import { carNamed } from "../types.ts";
import { CINDER } from "../../content/keys.ts";
import { ASH_TUNING, ashTuning } from "../ash/tuning.ts";
import { swapPair } from "./acts.ts";
import { cardData, dataOf } from "./data.ts";
import { TRAIN_TUNING, trainTuning } from "./tuning.ts";

// ---- a card's words ------------------------------------------------------------------------------------------------

/** Which face an act is on. */
export type Face = "played" | "coupled";

/** What a count a card reads is called on the card. */
const TALLY: Readonly<Record<Tally, string>> = {
  repeatsRun: "repeat this pass",
  repeatsTurn: "repeat this turn",
  drawnPast: "card drawn this turn past your hand",
  // Regression (a player's run, 2026-12-22): "a carriage a foe's intent names this turn", which nobody would say.
  named: "carriage a foe is going for",
  cinders: "Cinder in your hand",
};

/** What a listening car hears, as its sentence opens. */
const HEARS: Readonly<Record<Hears, string>> = {
  // 2026-12-13, LN216: the owner's Salvage Crew, "Whenever a carriage deals damage, draw a card."
  carHit: "whenever a carriage deals damage",
  // 2026-12-13, LN217: the owner's Dining Car, "Whenever you draw your third card this turn, gain 1 energy."
  thirdDraw: "whenever you draw your third card this turn",
  thirdPast: "whenever you draw your third card this turn past your hand",
  carHeat: "whenever another carriage makes Heat",
  // 2026-12-13, LN217: the owner's Dead Man's Switch, "When this carriage is destroyed, activate every other carriage."
  // His word is the game's for a carriage a hit takes off the train (2026-12-22: it was "knocked loose" everywhere else).
  lost: "when this carriage is destroyed",
};

/** A car the train's rules name, on each face. */
const CAR: Readonly<Record<Face, Readonly<Record<CarName, string>>>> = {
  played: { ahead: "the carriage ahead", behind: "the carriage behind", rear: "your back carriage", front: "your front carriage" },
  // 2026-12-13, LN217: the owner's Double Shift, "Activate the preceding carriage again."
  coupled: { ahead: "the preceding carriage", behind: "the next carriage", rear: "your back carriage", front: "your front carriage" },
};

/** A small whole number as a person says it; a larger one as digits. */
export function numberWord(n: number): string {
  return ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] ?? String(n);
}

const capital = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
const times = (k: number): string => (k === 2 ? "twice" : `${numberWord(k)} times`);
const cards = (n: number): string => (n === 1 ? "a card" : `${n} cards`);
const cinders = (n: number): string => (n === 1 ? "1 Cinder" : `${n} Cinders`);

/** How much more a whole-Block ram deals than the Block it loses (bps 15000 is "half again as much"). */
function asMuch(bps: number): string {
  if (bps === 10000) return "as much";
  if (bps === 15000) return "half again as much";
  if (bps === 20000) return "twice as much";
  if (bps % 10000 === 0) return `${numberWord(bps / 10000)} times as much`;
  return `${bps / 100}% as much`;
}

/** One part of a face's words: a clause that may join the clauses beside it with "and", or sentences that stand alone. */
type Part = { readonly alone: false; readonly clause: string } | { readonly alone: true; readonly sentences: readonly string[] };

const clause = (c: string): Part => ({ alone: false, clause: c });
const alone = (...sentences: string[]): Part => ({ alone: true, sentences });

/** Clauses as one run: "a and b", "a, b and c"; a "gain" after a "gain" drops its verb ("gain 2 Heat and 5 Block"). */
function andList(cs: readonly string[]): string {
  const said = cs.map((c, i) => (i > 0 && c.startsWith("gain ") && cs[i - 1]!.startsWith("gain ") ? c.slice("gain ".length) : c));
  if (said.length <= 1) return said[0] ?? "";
  return `${said.slice(0, -1).join(", ")} and ${said[said.length - 1]!}`;
}

/** Acts as one lower-case run with no stop, for the inside of a sentence ("draw 2 cards and gain 1 energy"). */
function inner(acts: readonly Act[], face: Face, t: TrainTuning, place?: Place): string {
  return andList(partsOf(acts, face, t, place).map((p) => (p.alone ? p.sentences.join(" and ") : p.clause)));
}

/** What a face does without its price, after what it does with it: a hit there says its number alone ("; without it, deal 4"). */
const less = (acts: readonly Act[], face: Face, t: TrainTuning): string => inner(acts, face, t).replace(/^deal (\d+) damage/, "deal $1");

/**
 * Where a coupled car stands as its words are read: its flatcar, and every flatcar coupled then, its own among them. A
 * Coupled face read at a place names by number the cars its acts reach, and says where there is none, by the rules the
 * acts read (types.ts `carNamed`, acts.ts `swapPair`). Regression (ask T7-car-words; early slice, verifier r4 finding
 * 1): Coupling Rod on flatcar 1 with Brace on 2 said "Swap two carriages. Activate both." on its car, and swapped
 * nothing and activated car 2 alone.
 */
export type Place = { readonly flatcar: number; readonly coupled: readonly number[] };

/** Where a car name looks from a car, as a sentence says it. */
const SIDE: Readonly<Record<CarName, string>> = { ahead: "ahead of it", behind: "behind it", front: "at the front", rear: "at the rear" };

/** The car a name reaches from a place, or null. */
const reach = (name: CarName, p: Place): number | null => carNamed(p.coupled, name, p.flatcar);

/** The parts of a face's acts, in order. A hit followed by a per-count hit on the same foes reads as one clause. */
function partsOf(acts: readonly Act[], face: Face, t: TrainTuning, place?: Place): Part[] {
  const out: Part[] = [];
  for (let i = 0; i < acts.length; i++) {
    const a = acts[i]!;
    const next = acts[i + 1];
    if (a.do === "hit" && a.times === undefined && next?.do === "hitPer" && next.all === undefined) {
      out.push(clause(`deal ${a.n} damage, and ${next.n} more for each ${TALLY[next.per]}`));
      i++;
      continue;
    }
    const placed = face === "coupled" && place !== undefined ? placedPart(a, t, place) : null;
    out.push(placed ?? partOf(a, face, t, acts[i - 1] ?? null));
  }
  return out;
}

/** A Coupled act's words where its car stands, naming the cars it reaches; null for an act that reaches no car. */
function placedPart(a: Act, t: TrainTuning, p: Place): Part | null {
  switch (a.do) {
    case "fire": {
      const f = reach(a.car, p);
      return f === null ? alone(`no carriage ${SIDE[a.car]} to activate`) : clause(`activate carriage ${f}${a.car === "ahead" ? " again" : ""}`);
    }
    case "swap": {
      // A front-and-rear swap says the same wherever its car stands.
      if (a.which === "ends") return null;
      const [x, y] = swapPair(p.coupled, a.which, p.flatcar);
      if (x !== null && y !== null) return a.fire ? alone(`swap carriages ${x} and ${y}`, "activate both") : alone(`swap carriages ${x} and ${y}`);
      // One other car, or none: nothing swaps, and a fire fires the one there is (a Coupling Rod fires no Coupling Rod).
      if (x === null || !a.fire) return alone(`${x === null ? "no other carriage" : "only one other carriage"}, so nothing swaps${a.fire ? " or activates" : ""}`);
      return alone("only one other carriage, so nothing swaps", `activate carriage ${x}`);
    }
    case "loose": {
      const f = reach(a.car, p);
      return f === null ? alone(`no carriage ${SIDE[a.car]} to destroy`) : clause(`destroy carriage ${f}`);
    }
    case "uncouple": {
      const f = reach(a.car, p);
      if (f === null) return alone(`no carriage ${SIDE[a.car]} to uncouple`);
      const off = `uncouple carriage ${f} to your ${a.to === "hand" ? "hand" : "discard pile"}`;
      return a.then === undefined ? clause(off) : alone(off, inner(a.then, "coupled", t, p));
    }
    default:
      return null;
  }
}

/** One act's words on a face. `prev`: the act before it on the face. */
function partOf(a: Act, face: Face, t: TrainTuning, prev: Act | null): Part {
  switch (a.do) {
    case "hit":
      return clause(`deal ${a.n} damage${a.times === undefined || a.times === 1 ? "" : ` ${times(a.times)}`}`);
    case "hitAll":
      return clause(`deal ${a.n} damage to every foe`);
    case "hitPer":
      return clause(`deal ${a.n} damage${a.all === true ? " to every foe" : ""} for each ${TALLY[a.per]}`);
    case "blast":
      return alone(a.part === "all" ? `spend all your Heat and deal ${a.per} damage for each Heat spent` : `spend half your Heat, rounded down, and deal ${a.per} damage for each Heat spent`);
    case "ram":
      return alone(a.lose === "all" ? `lose all your Block and deal ${asMuch(a.bps)} damage` : `lose ${a.lose} Block to deal ${a.hit} damage`);
    case "block":
      return clause(`gain ${a.n} Block`);
    case "blockPer":
      return clause(`gain ${a.n} Block for each ${TALLY[a.per]}`);
    case "draw":
      // 2026-12-13, LN216: one card is "a card", as the owner's Salvage Crew says it.
      return clause(`draw ${cards(a.n)}`);
    case "energy":
      return clause(`gain ${a.n} energy`);
    case "heat": {
      // 2026-12-13, LN216: the owner's Coal Shovel, "Generate 2 Heat.": a car generates its Heat.
      const made = `${face === "coupled" ? "generate" : "gain"} ${a.n} Heat`;
      return a.ifAhead === undefined ? clause(made) : alone(`${made}, and ${a.ifAhead} more if the preceding carriage made Heat this pass`);
    }
    case "doubleHeat":
      // 2026-12-13, LN217: the owner's Runaway Boiler, "Double your Heat."
      return clause("double your Heat");
    case "boiler":
      // 2026-12-13, LN217: the owner's "Take 1 damage for every 5 Heat remaining at end of turn.", its 5 the tuning's.
      return alone(`take 1 damage for every ${t.boilerEvery} Heat remaining at end of turn`);
    case "spend":
      // 2026-12-13, LN216: the owner's Steam Hammer, "Spend 2 Heat to deal 12 damage."
      return alone(`spend ${a.heat} Heat to ${inner(a.then, face, t)}${a.else === undefined ? "" : `; without it, ${less(a.else, face, t)}`}`);
    case "fire":
      return clause(face === "coupled" ? `activate ${CAR.coupled[a.car]}${a.car === "ahead" ? " again" : ""}` : `activate ${CAR.played[a.car]}`);
    case "fireAll":
      // 2026-12-13, LN217: the owner's Dead Man's Switch, "activate every other carriage."
      if (face === "coupled") return clause("activate every other carriage");
      return clause(prev?.do === "loose" || prev?.do === "uncouple" ? "activate every other carriage" : "activate every carriage");
    case "swap": {
      // 2026-12-13, LN217: the owner's Coupling Rod, "Swap two carriages. Activate both."
      if (face === "coupled") {
        const swapped = a.which === "sides" ? "swap two carriages" : "swap your front and back carriages";
        return a.fire ? alone(swapped, "activate both") : alone(swapped);
      }
      const swapped = a.which === "sides" ? "swap the carriages either side of it" : "swap your front and back carriages";
      return alone(a.fire ? `${swapped} and activate both` : swapped);
    }
    case "loose":
      return clause(`destroy ${CAR[face][a.car]}`);
    case "uncouple": {
      const off = `uncouple ${CAR[face][a.car]} to your ${a.to === "hand" ? "hand" : "discard pile"}`;
      return a.then === undefined ? clause(off) : alone(off, `if you do, ${inner(a.then, face, t)}`);
    }
    case "highball":
      // The keyword alone, its meaning a hover away, and what it runs now in the hand's tooltip (client fight.tsx
      // `handLine`). 2026-12-21, the owner: nothing does a keyword's job in spelled-out words.
      return alone("highball now");
    case "aim":
      return alone(a.at === "target" ? "the train's hits go to this foe while it stands" : "the train's hits go to the weakest foe");
    case "burn": {
      const without = a.else === undefined ? "" : `; without one, ${less(a.else, face, t)}`;
      return alone(a.n === 1 ? `burn a Cinder in your hand to ${inner(a.each, face, t)}${without}` : `burn every Cinder in your hand and ${inner(a.each, face, t)} for each${without}`);
    }
    case "throw":
      return clause(`throw ${cinders(a.n)} onto your next draw`);
    case "on":
      return alone(`${HEARS[a.hears]}, ${inner(a.then, "coupled", t)}`);
  }
}

/** A sentence from a lower-case run: its first letter up, a stop at the end. */
const sentence = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}${/[.!?]$/.test(s) ? "" : "."}`;

/**
 * A face's words: its acts' sentences, clauses beside each other joined with "and". "Nothing." for a face with no act.
 * `place`: where a Coupled face's car stands, for its words there (a car's chip, `carWords`); a card's own face has none.
 */
export function faceWords(acts: readonly Act[], face: Face, t: TrainTuning = TRAIN_TUNING, place?: Place): string {
  const out: string[] = [];
  let run: string[] = [];
  const flush = (): void => {
    if (run.length > 0) out.push(sentence(andList(run)));
    run = [];
  };
  for (const p of partsOf(acts, face, t, place)) {
    if (!p.alone) {
      run.push(p.clause);
      continue;
    }
    flush();
    out.push(...p.sentences.map(sentence));
  }
  flush();
  return out.length === 0 ? "Nothing." : out.join(" ");
}

/** A tier's index into a card's `ByTier` acts: 0 for the chassis's base, 1 for every tier above it. */
const at = (tier: number): 0 | 1 => (tier > 0 ? 1 : 0);

/**
 * A train card's words at a tier, from its data: both faces, or once when they do the same. `cost`: what playing it
 * costs, where it is known; a card that costs less than the least a lay does says what laying it costs. Regression (two
 * players' looks, 2026-12-21): a card marked 0 took 1 energy to lay, and nothing on it said so.
 */
export function dataWords(d: CardData, tier: number, t: TrainTuning = TRAIN_TUNING, cost: number | null = null): string {
  const played = d.played[at(tier)];
  const coupled = d.coupled[at(tier)];
  const lay = cost !== null && cost < t.layFloor ? ` for ${t.layFloor}` : "";
  if (JSON.stringify(played) === JSON.stringify(coupled)) return `${lay === "" ? "Play or couple" : `Play for ${cost}, or couple${lay}`}: ${faceWords(played, "coupled", t)}`;
  return `Play: ${faceWords(played, "played", t)} Couple${lay}: ${faceWords(coupled, "coupled", t)}`;
}

/** The Cinder's words, at the game's numbers (3.6; the ash's `burn` and fork F2's arm, the train's lay floor). */
export function cinderWords(t: TrainTuning = TRAIN_TUNING, a: AshTuning = ASH_TUNING): string {
  // The Asbestos Gloves' number beside the burn (T5 r1 finding 13: the face said 2 with the Gloves bolted on).
  const held = a.cinders === "burn" ? `Held at the end of your turn, it burns you for ${a.burn} (${a.gloves} with Asbestos Gloves).` : "Held at the end of your turn, it goes to your discard pile and stays.";
  return `Can't be played. Lay it for ${t.layFloor}: a dead carriage. ${held} Gone when the fight ends.`;
}

/**
 * Hard's junk card (content `hardJunk`, the Ear Tag): that it never leaves the deck, in the game's words (`words.hardJunk`), then
 * its lay at the train's lay floor, then what it is (its `says`). Regression (ask T7-ear-tag-words; early slice, verifier
 * r2 finding 7): its face said it can't be played and named no lay, yet laying it took 1 energy, where the Cinder's face
 * says "Lay it for 1".
 */
export function hardJunkWords(game: Game, card: CardDef, t: TrainTuning = TRAIN_TUNING): string {
  const stays = wordsOf(game).hardJunk ?? "It never leaves your deck.";
  const says = card.type === "junk" && card.says !== undefined ? ` ${card.says}` : "";
  return `${stays} Can't be played; lay it for ${t.layFloor} as a dead carriage.${says}`;
}

/** A card's words at a tier (the module's `cardText`); null for a card that is no train card. */
export function cardWords(game: Game, card: CardDef, tier: number): string | null {
  if (card.id === CINDER) return cinderWords(trainTuning(game), ashTuning(game));
  if (card.type === "junk" && card.id === game.content.hardJunk) return hardJunkWords(game, card, trainTuning(game));
  if (card.type === "junk" || !("base" in card)) return null;
  const d = cardData(card);
  return d === null ? null : dataWords(d, tier, trainTuning(game), (tier > 0 ? card.upgraded : card.base).cost);
}

// ---- the rules -----------------------------------------------------------------------------------------------------

/** The train's rules at the given numbers, each with its text (3.1 to 3.9, LN286). */
export function rulesAt(t: TrainTuning = TRAIN_TUNING): readonly MechRule[] {
  const floor = t.layFloor <= 0 ? "" : `, but a lay never costs less than ${t.layFloor}`;
  const hitCar =
    t.carHit === "loose"
      ? `A hit on a carriage meets your Block. If any of it gets past, the carriage takes up to ${t.hold} of it and is destroyed, and you take the rest.`
      : `A hit on a carriage meets your Block; what gets past comes off the carriage's ${t.hold} Hold, and at 0 the carriage is destroyed. You take what its Hold could not.`;
  const chain = t.chain === "none" ? "A carriage that another activates sets off nothing of its own." : "A carriage that another activates may activate others, but a Coupling Rod never sets off a Coupling Rod that one set off.";
  return [
    { id: "train.cars", text: `Your train is the locomotive, then carriages numbered from 1, then the caboose. A run starts with ${numberWord(t.startFlatcars)} empty carriages, and each Pick-up brings one more, up to ${numberWord(t.cap)}. A card you couple loads one for the rest of the fight.` },
    { id: "train.lay", text: `Each card in your hand can be played, or laid on an empty carriage. Either way it costs its cost${floor}. A laid card couples on when you end your turn.` },
    // A1 fixer (verifier finding 10): "stays on the train for the rest of the fight" was not so for a car that leaves.
    { id: "train.coupled", text: "A coupled card stays on the train and out of your draw until the fight ends or its carriage leaves the train. It goes back into your deck when the fight ends." },
    { id: "train.leaves", text: "A carriage leaves the train only when it is destroyed, hooked, pulled off by a foe, or uncoupled by a card. The card of one destroyed or pulled off goes to your discard pile and comes round again." },
    { id: "train.run", text: "At the start of each turn, after you draw, the train makes its pass: the locomotive, then every loaded carriage from carriage 1 to the last, then the caboose." },
    // A1 fixer (verifier finding 10): the chain's clause did not read aloud or cold.
    { id: "train.again", text: `A carriage that activates does what its card says, at once. One that activates again in the same turn is a repeat. A card activates a given carriage at most once in a chain. A chain is all that follows from one carriage activating, one card you play, or one carriage leaving. ${chain}` },
    { id: "train.sit-out", text: "A carriage a foe stands on does not activate. Drag: the back carriages, as many as the Drag, sit out each pass." },
    { id: "train.aim", text: "Your carriages' hits land first on a foe standing on a carriage, the frontmost first, then on the first foe ahead, then on the first foe alongside, then on any other foe. A card you play hits the foe you aim it at." },
    { id: "train.whistle", text: t.firesAtCoupling ? "When you end your turn, the cards you laid couple on and each activates once, front to back." : "When you end your turn, the cards you laid couple on. They first activate on the next pass." },
    {
      id: "train.highball",
      text: `Highball: pay ${t.highball} energy as you end your turn, and the whole train runs again. It runs past the Drag and clears it. Each carriage that ran throws a Cinder onto your next draw.`,
    },
    { id: "train.heat", text: "Heat stays between turns and costs nothing to hold. Heat and Drag are gone when the fight ends." },
    { id: "train.spend", text: "A card that spends Heat, Block or a Cinder you do not have does nothing, unless it says what it does without." },
    { id: "train.foes", text: "Foes act on the train. A foe ahead lays Drag. A foe alongside goes for a carriage or for you. A foe aboard climbs onto a carriage." },
    { id: "train.car-hit", text: hitCar },
    { id: "train.smoke", text: "You can't see what a foe in the smoke will do until something hits it this turn." },
    { id: "train.end", text: "The fight ends when the last foe falls, or the Company Town does. Coupled and hooked cards go back into your deck." },
    { id: "train.pick-up-cap", text: `A Pick-up at ${numberWord(t.cap)} carriages brings no more. Its riders pay you ${t.pickUpAtCap} instead.` },
    ...(t.backCar === "short" ? [{ id: "train.back-car", text: "Once the Hangman takes your back carriage, your train is a carriage short until you beat the Hangman Express." }] : []),
    { id: "train.offer", text: "The Offer pays you the shop's price for the card you leave on the siding. That card is gone for the run." },
    // Promise 21 (A1 fixer, verifier finding 8): the Berth's rule, which no module stated.
    // Promise 15: no rule names a turn's number, so "the fight's first pass", not "turn 1".
    { id: "train.berth", text: "A Berth's card starts each fight on top of your draw pile. After your first draw it couples free on its carriage, so its carriage runs in the fight's first pass." },
  ];
}

/** The train's rules, each with its text. */
export function trainRules(): readonly MechRule[] {
  return rulesAt(TRAIN_TUNING);
}

// ---- the narration -------------------------------------------------------------------------------------------------

/** A flatcar's number from an event's `about.block` (core's place, from 0), or null. */
const flatcarOf = (ev: MechEvent): number | null => (ev.about?.block === undefined ? null : ev.about.block + 1);

/** "Car 3" for an event about a flatcar, else "A car". */
const carOf = (ev: MechEvent): string => {
  const f = flatcarOf(ev);
  return f === null ? "A carriage" : `Carriage ${f}`;
};

/**
 * The narration's line for each event the train emits, by its `ev`; what `n` and `about` are, by event:
 * - `couple`: a laid card couples on (`about` its card and flatcar); `fire`: a car fires (`n` the damage it dealt).
 * - `run`: the turn's run (`n` the cars that fired); `highball`: a highball (`n` the cars that ran in it).
 * - `throw`: Cinders thrown by acts (`n`); `boiler`: Runaway Boiler's clause (`n` the damage, which the chassis's line
 *   after it says).
 * - `loose`, `uncouple`, `hook`, `pull`, `board`: a car taken off or boarded (`about` its card and flatcar; run.ts
 *   `leave` emits the first three).
 * - `drag`: Drag laid (`n`); `drop`: the hook car falls (`n` the cards it dropped); `build`: the Company Town's next
 *   model (`n` the models built); `sendOff`: the Town falls and its models go (`n` how many). foes.ts emits these and
 *   `board`.
 * - `heat`: a card or a car made Heat (`n` the Heat added; acts.ts), about the card.
 * - `swap`: two cars change places (`about` the flatcar nearer the locomotive, `n` the other's number; acts.ts).
 * - `pickUp`: a Pick-up as a fight closes (`n` the flatcars after it, 0 at the cap; runstate.ts).
 *
 * `card`: the name of the card the event is about, where the port gives it (port.ts `emit`, which names the card as the
 * screen does); a line about a car taken off or coupled says it (T4 r1 verifier, finding 13: "A card couples on flatcar
 * 1." named no card). Core's `tell`, which sees no card, says the line without it.
 */
export const TRAIN_TELLS: Readonly<Record<string, (ev: MechEvent, words: Words, card?: string) => string>> = {
  couple: (ev, _w, card) => `${card ?? "A card"} couples on ${flatcarOf(ev) === null ? "the train" : `carriage ${flatcarOf(ev)}`}.`,
  // A car starting to fire (run.ts `fireCar`): the log's and the screen's mark of whose hits follow, and no line; `fire`
  // says the car after its acts (T5 r2).
  firing: () => "",
  fire: (ev) => `${carOf(ev)} activates${ev.n > 0 ? `: ${ev.n} damage` : ""}.`,
  run: (ev) => (ev.n === 0 ? "The train runs, and no carriage activates." : `The train runs: ${ev.n === 1 ? "1 carriage activates" : `${ev.n} carriages activate`}.`),
  // Ask T7-early-highball-words: a highball played before any car coupled said "the whole train runs again, 0 cars".
  highball: (ev) => `Highball: ${ev.n === 0 ? "no carriage is coupled to run" : `the whole train runs again, ${ev.n === 1 ? "1 carriage" : `${ev.n} carriages`}`}, and the Drag is gone.`,
  throw: (ev) => `${cinders(ev.n)} thrown onto your next draw.`,
  // The health it takes is the chassis's next line (whistle.ts): this says only why.
  boiler: () => "The Runaway Boiler runs too hot.",
  loose: (ev, _w, card) => (named(ev, card) ? `Carriage ${flatcarOf(ev)} is destroyed, and ${card} goes to your discard pile.` : `${carOf(ev)} is destroyed.`),
  uncouple: (ev, _w, card) => (named(ev, card) ? `${card} is uncoupled from carriage ${flatcarOf(ev)}.` : `${carOf(ev)} is uncoupled.`),
  hook: (ev, _w, card) => (named(ev, card) ? `The Hangman's hook takes ${card} from carriage ${flatcarOf(ev)}.` : `The Hangman's hook takes ${flatcarOf(ev) === null ? "your back carriage" : `carriage ${flatcarOf(ev)}`}.`),
  drop: (ev) => `The Hook Car falls, and ${ev.n === 1 ? "its card drops" : `its ${ev.n} cards drop`} into your discard pile.`,
  pull: (ev, _w, card) => (named(ev, card) ? `The Devil pulls ${card} off carriage ${flatcarOf(ev)}.` : `The Devil pulls ${flatcarOf(ev) === null ? "a carriage" : `carriage ${flatcarOf(ev)}`} off the train.`),
  board: (ev) => `A foe boards ${flatcarOf(ev) === null ? "the train" : `carriage ${flatcarOf(ev)}`}.`,
  drag: (ev) => `${ev.n} more Drag on the line.`,
  // T5 r1 finding 9: the first model was "another" beside core's "Model arrives".
  build: (ev) => (ev.n <= 1 ? "The Company Town builds a model." : "The Company Town builds another model."),
  // LN213: the train picks up the damned on the way. n: the flatcars after it, 0 when the train was at its cap and the riders paid.
  pickUp: (ev) => (ev.n === 0 ? "A Pick-up: the riders have no room, so they pay their fare." : `A Pick-up: riders climb aboard with a carriage, and your train has ${ev.n} carriages.`),
  heat: (ev, _w, card) => `${card ?? (flatcarOf(ev) === null ? "A card" : carOf(ev))} makes ${ev.n} Heat.`,
  swap: (ev) => (flatcarOf(ev) === null ? "Two carriages change places." : `Carriages ${flatcarOf(ev)} and ${ev.n} change places.`),
  sendOff: (ev) => `The Company Town falls, and ${ev.n === 1 ? "its model goes" : "its models go"} with it.`,
};

/** Whether a line can name the card: the port gave its name and the event says its flatcar. */
const named = (ev: MechEvent, card: string | undefined): card is string => card !== undefined && flatcarOf(ev) !== null;

/** The narration's words for one of the train's events, or null for the chassis's plain line. `card`: the name of the card it is about, where known. */
export function trainTell(ev: MechEvent, words: Words, card?: string): string | null {
  const tell = Object.hasOwn(TRAIN_TELLS, ev.ev) ? TRAIN_TELLS[ev.ev] : undefined;
  return tell === undefined ? null : tell(ev, words, card);
}

// ---- what the player sees of the train -----------------------------------------------------------------------------

/** One flatcar as the player sees it. `sits`: why its car sits out the next run, or null. `chip`: what it will do then. */
export type FlatcarView = {
  readonly flatcar: number;
  readonly card: { readonly uid: number; readonly name: string; readonly key: string; readonly paint: Paint | null } | null;
  readonly boarded: boolean;
  readonly sits: "boarder" | "drag" | null;
  readonly chip: string;
  /** The damage this flatcar's car dealt in the last whole run (count `hardest`: the Devil's Reach takes the most). */
  readonly last: number;
};

/**
 * The observation's `mech.train`: every count the train declares (counts.ts) is here. `hook`: the names of the cards
 * the Hangman's hook holds. `repeats`: repeat fires this run. `drawnPast`: cards the train drew past the hand this turn.
 */
export type TrainView = {
  readonly heat: number;
  readonly drag: number;
  readonly free: number;
  readonly flatcars: readonly FlatcarView[];
  readonly hook: readonly string[];
  readonly built: number;
  readonly repeats: number;
  readonly drawnPast: number;
  /**
   * The flatcars the foes' shown intents name on the train as it stands, in train order (types.ts `carsNamed`).
   */
  readonly named: readonly number[];
};

/** The flatcars whose cars sit out the next run for Drag: the rearmost coupled ones, as many as the Drag. */
function dragged(s: TrainState): ReadonlySet<number> {
  const coupled = Object.keys(s.cars)
    .map(Number)
    .sort((a, b) => a - b);
  return new Set(s.drag <= 0 ? [] : coupled.slice(-s.drag));
}

/** A coupled or hooked card as the view names it: its name, kind and tier. */
export type ObservedCard = { readonly name: string; readonly key: string; readonly tier: number };

/** What a card's car does where it stands: its Coupled face at its tier, read at the place; null for a card with no train data (a dead car). */
export function carWords(game: Game, key: string, tier: number, place: Place): string | null {
  const d = dataOf(game)(key);
  return d === null ? null : faceWords(d.coupled[at(tier)], "coupled", trainTuning(game), place);
}

/** What the player sees of the train (the observation's `mech.train`). `cards`: each card uid's name, kind and tier, by uid as text. `named`: the carriages the foes aim at. */
export function trainObserve(game: Game, s: TrainState, cards: Readonly<Record<string, ObservedCard>>, named: readonly number[] = []): Json {
  const data = dataOf(game);
  const t = trainTuning(game);
  const drag = dragged(s);
  // The coupled flatcars as the acts read them (run.ts `coupledFlatcars`), for each car's words where it stands.
  const coupled = Object.keys(s.cars)
    .map(Number)
    .filter((f) => s.cars[String(f)] !== undefined);
  const flatcars: FlatcarView[] = [];
  for (let f = 1; f <= s.flatcars; f++) {
    const uid = s.cars[String(f)];
    const boarded = s.boarders[String(f)] !== undefined;
    if (uid === undefined) {
      flatcars.push({ flatcar: f, card: null, boarded, sits: null, chip: "empty", last: 0 });
      continue;
    }
    const c = cards[String(uid)];
    const d = c === undefined ? null : data(c.key);
    const sits = boarded ? "boarder" : drag.has(f) ? "drag" : null;
    const does = d === null || c === undefined ? "A dead carriage." : faceWords(d.coupled[at(c.tier)], "coupled", t, { flatcar: f, coupled });
    const chip = sits === "boarder" ? "Sits out: a foe stands on it." : sits === "drag" ? "Sits out: Drag." : does;
    flatcars.push({ flatcar: f, card: { uid, name: c?.name ?? "a card", key: c?.key ?? "", paint: d?.paint ?? null }, boarded, sits, chip, last: s.lastRun[String(f)] ?? 0 });
  }
  const view: TrainView = {
    heat: s.heat,
    drag: s.drag,
    free: flatcars.filter((x) => x.card === null).length,
    flatcars,
    hook: s.hook.map((uid) => cards[String(uid)]?.name ?? "a card"),
    built: s.built,
    repeats: s.run.repeats,
    drawnPast: s.turn.drawnPast,
    named,
  };
  return view as unknown as Json;
}

/** The text game's lines for the train's view. */
export function trainNarrate(view: Json, words: Words): readonly string[] {
  void words;
  const v = view as unknown as TrainView;
  const lines = [`Train: Heat ${v.heat}, Drag ${v.drag}, ${v.free} of ${v.flatcars.length} carriages empty.`];
  // Each car's paint, which Pressure Gauge counts (T5 r1 finding 13: both first-timers met "three paints" on no screen).
  for (const f of v.flatcars) lines.push(f.card === null ? `  Carriage ${f.flatcar}: empty.` : `  Carriage ${f.flatcar}: ${f.card.name}${f.card.paint === null ? "" : ` (${f.card.paint})`}. ${f.chip}${f.last > 0 ? ` Last pass it dealt ${f.last}.` : ""}`);
  if (v.repeats > 0) lines.push(`  Repeats this pass: ${v.repeats}.`);
  if (v.drawnPast > 0) lines.push(`  Cards drawn past your hand this turn: ${v.drawnPast}.`);
  if (v.hook.length > 0) lines.push(`  On the Hangman's hook: ${v.hook.join(", ")}.`);
  if (v.built > 0) lines.push(`  Models the Company Town has built: ${v.built}.`);
  return lines;
}

// ---- the run's stops ------------------------------------------------------------------------------------------------
// The words of the train's acts between fights (unit chart calls them from runstate.ts): a Berth's card, a Pick-up
// stop's riders (promise 22) and The Offer's siding (promise 24). An offer's name is read with its price after it,
// "<name>, for <price>" and "<name> (<price>)" (protocol names.ts), so each name reads whole before its price; `gives`
// says what taking it makes where the name does not (core `HubOffer`). `money` is the game's word for its money
// ("scrip", core `moneyWord`).

/** An offer between fights as the board says it: its name, its price, and what taking it makes where the name does not say. */
export type OfferWords = { readonly name: string; readonly price: string; readonly gives?: string };

/**
 * A Berth's offer between fights: the card it would take, on its flatcar. Regression (ask T7-cold-words): "Berth on
 * flatcar 2: Brace, for free" did not read cold (readers: "Put Brace on flatcar 2, free").
 */
export function berthOffer(flatcar: number, card: string): OfferWords {
  return { name: `${card} starts every fight on carriage ${flatcar}`, price: "free" };
}

/** A Pick-up's one act, as the stop takes it (promise 22): the riders with one more flatcar, or at the cap their fare. */
export function pickUpOffer(atCap: boolean, scrip: number, money: string): OfferWords {
  if (atCap) return { name: "Take the riders' fare", price: `${scrip} ${money}`, gives: `Your train has no room for another carriage, so the riders pay ${scrip} ${money}.` };
  return { name: "Pick up the riders and their carriage", price: "free", gives: "One more carriage for your train." };
}

/** What a Pick-up stop holds, as the chart says it before the stop is chosen (core `HubActs.says`). */
export function pickUpSays(atCap: boolean, scrip: number, money: string): string {
  return atCap ? `a fare of ${scrip} ${money}` : "one more carriage";
}

/** The Offer's act for one card (promise 24): the card sold off at the siding for what it pays, gone for the run. */
export function offerOffer(card: string, price: number, money: string): OfferWords {
  return { name: `Sell ${card}`, price: `${price} ${money}`, gives: `You get ${price} ${money}, and ${card} leaves your deck for the rest of the run.` };
}

/** What The Offer's stop holds, as the chart says it once it is reached (core `HubActs.says`). */
export function offerSays(money: string): string {
  return `sell a card from your deck for ${money}`;
}

// ---- the fittings --------------------------------------------------------------------------------------------------

/** A fitting's words (its relic's `says`), by its key (content/keys.ts `FittingKey`), at the given numbers (8.3; fork flying-switch's arm). */
export function fittingWords(key: string, t: TrainTuning = TRAIN_TUNING, a: AshTuning = ASH_TUNING): string {
  const berth = (n: number): string => `Choose a card for carriage ${n}. It starts every fight on top of your draw pile and couples there free after your first draw.`;
  switch (key) {
    case "brass_bell":
      return "Your first carriage activates twice each pass.";
    case "big_stack":
      return `Each pass, the first carriage that makes Heat makes ${t.bigStack} more.`;
    case "brass_boiler":
      return `Runaway Boiler costs you 1 damage for every ${t.brassBoiler} Heat remaining, not every ${t.boilerEvery}.`;
    // Ask T7-cold-words: "if your cars come in three paints" did not read cold; a car wears its card's paint.
    case "pressure_gauge":
      return `Each pass, gain ${t.gauge} energy if your carriages show three or more colours.`;
    // Ask T7-cold-words: "Foes in the smoke show their intent." did not read cold.
    case "headlamp":
      return "You still see what a foe hidden in smoke will do.";
    // Ask T7-siding-cap: "past the cap of eight" read as a rule from nowhere to a player with three flatcars; the cap is
    // said where a Pick-up meets it (train.cars, train.pick-up-cap).
    case "long_siding":
      return `${capital(numberWord(t.longSiding))} more ${t.longSiding === 1 ? "carriage" : "carriages"} for your train. Draw 1 fewer card each turn.`;
    case "swing_coupling":
      return "You may lay a card on a loaded carriage. The old card goes to your hand.";
    case "flying_switch":
      if (t.flyingSwitch === "free") return "The first card you lay each turn costs nothing.";
      if (t.flyingSwitch === "flatcar") return "The first card you lay each turn costs nothing. Your train has one carriage fewer.";
      return "On a turn you play no card, the first card you lay costs nothing.";
    case "berth_1":
      return berth(1);
    case "berth_2":
      return berth(2);
    case "berth_3":
      return berth(3);
    case "bigger_whistle":
      return `A highball costs ${t.biggerWhistle} energy.`;
    case "spark_arrestor":
      return `A highball throws ${a.arrestor} fewer Cinders.`;
    // Ask T7-cold-words: "A Cinder burns you for 1." did not say when, or what it was before.
    case "asbestos_gloves":
      return `A Cinder you hold at the end of your turn burns you for ${a.gloves}, not ${a.burn}.`;
    case "ash_pan":
      return `Each coupled Cinder makes ${t.ashPan} Heat each pass.`;
    default:
      throw new Error(`no fitting ${key}: content/keys.ts FITTING_KEYS names every fitting`);
  }
}
