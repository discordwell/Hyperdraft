// The train's words. Every screen, the text game and the wiki read a card, a rule and an event through this file.
//
// - `cardWords` (the module's `cardText`): both faces, said from the card's acts at its tier: "Play: Gain 5 Heat.
//   Couple: Generate 3 Heat." A card whose two faces do the same says it once: "Play or couple: ...". The owner's
//   eight's Coupled faces at tier 0 are `cards.ts` `OWNER_WORDS`, exactly. A card says each count it grows with in the
//   plan's words (`plan.scalesSaid`). The Cinder's face and Hard's Ear Tag's are here too.
// - `carWords`: a coupled card's words where it stands (`Place`): the carriages its acts reach by number, its numbers
//   with its cows aboard, and that it is alight.
// - `trainRules` (the module's `rules`): the train's rules, one an entry, at the tuning's numbers.
// - `trainTell`: the log's line for each of the train's events (`TRAIN_TELLS`).
// - `trainObserve`, `trainNarrate`: what the player sees of the train, and the text game's lines for it.
// - `berthOffer`, `pickUpOffer`, `offerOffer`: the train's acts between fights. `fittingWords`: each fitting's words.
//
// 2026-12-21, one set of words, the owner's own from his eight cards (LN216, LN217): the place a card rides is a
// "carriage", empty or loaded, what it does each pass is "activate", and what does it again in one turn is a "repeat".
// Every line says those and no others, a card's own name aside (Mail Car, Dining Car, the Hook Car). A carriage that
// leaves the train, whichever way, is "destroyed". What a foe is about to do is said as what it does: it "is
// going for" a carriage. "Aim" and "sight" are the player's.

import type { CardDef, Game, Json, MechEvent, MechRule, Words } from "../../../../packages/core/src/index.ts";
import { wordsOf } from "../../../../packages/core/src/index.ts";
import type { Act, AshTuning, CardData, CarName, Cond, Hears, Paint, Tally, TrainState, TrainTuning } from "../types.ts";
import { carNamed } from "../types.ts";
import { CINDER, fitting } from "../../content/keys.ts";
import { ASH_TUNING, ashTuning } from "../ash/tuning.ts";
import { swapPair } from "./acts.ts";
import { cardData, dataOf } from "./data.ts";
import { TRAIN_TUNING, trainTuning } from "./tuning.ts";

// ---- a card's words ------------------------------------------------------------------------------------------------

/** Which face an act is on. */
export type Face = "played" | "coupled";

/**
 * What a count a card reads is called on the card, after "for each". A pass's counts: a carriage reads the pass it is
 * in; a card is played between passes and reads the last one.
 */
const TALLY: Readonly<Record<Tally, Readonly<Record<Face, string>>>> = {
  repeatsRun: { played: "repeat in the last pass", coupled: "repeat this pass" },
  repeatsTurn: { played: "repeat this turn", coupled: "repeat this turn" },
  drawnPast: { played: "card drawn this turn past your hand", coupled: "card drawn this turn past your hand" },
  // Regression (a player's run, 2026-12-22): "a carriage a foe's intent names this turn", which nobody would say.
  named: { played: "carriage a foe is going for", coupled: "carriage a foe is going for" },
  cinders: { played: "Cinder in your hand", coupled: "Cinder in your hand" },
  cardsPlayed: { played: "card you've played this turn", coupled: "card you've played this turn" },
  heatCars: { played: "carriage that made Heat in the last pass", coupled: "carriage that has made Heat this pass" },
  heatRun: { played: "Heat your train made in the last pass", coupled: "Heat your train has made this pass" },
  hitCars: { played: "carriage that dealt damage in the last pass", coupled: "carriage that has dealt damage this pass" },
};

/** What a listening carriage hears, as its sentence opens. */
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
  cardPlayed: "whenever you play a card",
  burned: "whenever a Cinder burns",
  stopped: "whenever your Block stops a hit completely",
};

/** What an `if` asks, as its sentence opens. */
const asks = (c: Cond): string => (c.is === "heat" ? `if you have ${c.n} Heat or more` : "if a carriage has repeated this turn");

/** A carriage the train's rules name, on a card. The owner's Double Shift says "the preceding carriage" (`fire`). */
const CAR: Readonly<Record<CarName, string>> = { ahead: "the carriage ahead", behind: "the next carriage", rear: "your back carriage", front: "your front carriage" };

/** A small whole number as a person says it; a larger one as digits. */
export function numberWord(n: number): string {
  return ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] ?? String(n);
}

const capital = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
const times = (k: number): string => (k === 2 ? "twice" : `${numberWord(k)} times`);
/** " twice" for an act done twice; nothing for one done once. */
const often = (k: number | undefined): string => (k === undefined || k === 1 ? "" : ` ${times(k)}`);
const cards = (n: number): string => (n === 1 ? "a card" : `${n} cards`);
const cinders = (n: number): string => (n === 1 ? "1 Cinder" : `${n} Cinders`);
const cows = (n: number): string => (n === 1 ? "a cow" : `${n} cows`);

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

/**
 * Where a coupled carriage stands as its words are read: its number, and every loaded carriage's, its own among them;
 * its cows; and, alight, how many of your turns' ends it has left. A Coupled face read at a place names by number the
 * carriages its acts reach, and says where there is none, by the rules the acts read (types.ts `carNamed`, acts.ts
 * `swapPair`). Regression (ask T7-car-words): Coupling Rod on carriage 1 with Brace on 2 said "Swap two carriages.
 * Activate both.", and swapped nothing and activated carriage 2 alone.
 */
export type Place = { readonly flatcar: number; readonly coupled: readonly number[]; readonly cows?: number; readonly alight?: number };

/** What a face is said with. `cows`: what each cow aboard adds to the face's damage and Block numbers (a Played face reads none). */
type Saying = { readonly face: Face; readonly t: TrainTuning; readonly place: Place | null; readonly cows: number };

/** Where a carriage's name looks from a carriage, as a sentence says it. */
const SIDE: Readonly<Record<CarName, string>> = { ahead: "ahead of it", behind: "behind it", front: "at the front", rear: "at the back" };

/** The carriage a name reaches from a place, or null. */
const reach = (name: CarName, p: Place): number | null => carNamed(p.coupled, name, p.flatcar);

/** Acts as one lower-case run with no stop, for the inside of a sentence ("draw 2 cards and gain 1 energy"). */
function inner(acts: readonly Act[], w: Saying): string {
  return andList(partsOf(acts, w).map((p) => (p.alone ? p.sentences.join(" and ") : p.clause)));
}

/** The parts of a face's acts, in order. */
function partsOf(acts: readonly Act[], w: Saying): Part[] {
  const out: Part[] = [];
  for (let i = 0; i < acts.length; i++) {
    const a = acts[i]!;
    const next = acts[i + 1];
    const both = next === undefined ? null : pairPart(a, next, w);
    if (both !== null) {
      out.push(both);
      i++;
      continue;
    }
    out.push((w.place === null ? null : placedPart(a, w, w.place)) ?? partOf(a, w, acts[i - 1] ?? null));
  }
  return out;
}

/** Two acts that read as one sentence: a number and what it grows by, a hit done again, a wreck and what it sets off. Null for two that do not. */
function pairPart(a: Act, b: Act, w: Saying): Part | null {
  const more = (n: number, per: Tally): string => `and ${n} more for each ${TALLY[per][w.face]}`;
  if (a.do === "hit" && a.times === undefined && a.fells === undefined) {
    if (b.do === "hitPer" && b.all === undefined) return alone(`deal ${a.n + w.cows} damage, ${more(b.n + w.cows, b.per)}`);
    if (b.do === "if" && b.else === undefined && JSON.stringify(b.then) === JSON.stringify([a])) return alone(`deal ${a.n + w.cows} damage, twice ${asks(b.when)}`);
  }
  if (a.do === "block" && b.do === "blockPer") return alone(`gain ${a.n + w.cows} Block, ${more(b.n + w.cows, b.per)}`);
  if (a.do === "draw" && b.do === "drawPer") return alone(`draw ${cards(a.n)}, and ${numberWord(b.n)} more for each ${TALLY[b.per][w.face]}`);
  if (a.do === "heat" && a.ifAhead === undefined && b.do === "heatPer") return alone(`${makes(w)} ${a.n} Heat, ${b.per === "heatRun" ? `and ${asMuch(b.n)} as ${madeBy(w)}` : more(b.n, b.per)}`);
  if (a.do === "loose" && b.do === "fireAll" && w.place === null) return alone(`destroy ${CAR[a.car]}`, `every other carriage activates${often(b.times)}`);
  return null;
}

/** 2026-12-13, LN216: the owner's Coal Shovel, "Generate 2 Heat.": a carriage generates its Heat; a card played gains it. */
const makes = (w: Saying): string => (w.face === "coupled" ? "generate" : "gain");
const madeBy = (w: Saying): string => (w.face === "coupled" ? "your train has made this pass" : "your train made in the last pass");
const asMuch = (k: number): string => (k === 1 ? "as much" : `${times(k)} as much`);

/** What is dealt or gained without the Heat or the Cinder an act asks for: "deal 4" where what it is stands said just before, else in full. */
function without(then: readonly Act[], other: readonly Act[], w: Saying): string {
  const [a, b] = [then[0], other[0]];
  if (then.length === 1 && other.length === 1 && a !== undefined && b !== undefined && a.do === b.do) {
    if (b.do === "hitAll" || (b.do === "hit" && b.times === undefined && b.fells === undefined)) return `deal ${b.n + w.cows}`;
    if (b.do === "block") return `gain ${b.n + w.cows}`;
    if (b.do === "heat" && b.ifAhead === undefined) return `${makes(w)} ${b.n}`;
  }
  return inner(other, w);
}

/** A share of your Block, as a hit says it. */
function ofBlock(bps: number): string {
  if (bps === 10000) return "your Block";
  if (bps === 5000) return "half of your Block";
  if (bps === 15000) return "one and a half times your Block";
  return bps % 10000 === 0 ? `${times(bps / 10000)} your Block` : `${bps / 100}% of your Block`;
}

/** A Coupled act's words where its carriage stands, naming the carriages it reaches; null for an act that reaches none. */
function placedPart(a: Act, w: Saying, p: Place): Part | null {
  switch (a.do) {
    case "fire": {
      const f = reach(a.car, p);
      if (f === null) return alone(`no carriage ${SIDE[a.car]} to activate`);
      return clause(a.car === "ahead" ? `activate carriage ${f} ${moreTimes(a.times)}` : `activate carriage ${f}${often(a.times)}`);
    }
    case "swap": {
      // A front-and-back swap says the same wherever its carriage stands.
      if (a.which === "ends") return null;
      const [x, y] = swapPair(p.coupled, a.which, p.flatcar);
      if (x !== null && y !== null) return a.fire ? alone(`swap carriages ${x} and ${y}`, `activate both${a.again === true ? `, then carriage ${Math.min(x, y)} again` : ""}`) : alone(`swap carriages ${x} and ${y}`);
      // One other carriage, or none: nothing swaps, and the one there is activates (a Coupling Rod sets off no Coupling Rod).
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
      return clause(a.then === undefined ? off : `${off} and ${inner(a.then, w)}`);
    }
    case "heat": {
      if (a.ifAhead === undefined) return null;
      const f = reach("ahead", p);
      return f === null ? clause(`generate ${a.n} Heat`) : alone(`generate ${a.n} Heat, and ${a.ifAhead} more if carriage ${f} made Heat this pass`);
    }
    case "cows": {
      if (a.on === "self") return null;
      const f = reach(a.on, p);
      return alone(f === null ? `put ${cows(a.n)} in the cab` : `put ${cows(a.n)} aboard carriage ${f}`);
    }
    case "light": {
      if (a.which === "rear") return null;
      const lit = (a.which === "sides" ? (["ahead", "behind"] as const) : (["ahead"] as const)).flatMap((side) => reach(side, p) ?? []);
      if (lit.length === 0) return alone(`no carriage ${a.which === "sides" ? "either side of it" : SIDE.ahead} to set alight`);
      return clause(`set ${lit.length === 1 ? "carriage" : "carriages"} ${lit.join(" and ")} alight`);
    }
    default:
      return null;
  }
}

/** How often a carriage is activated on top of its own turn: "again", "twice more". */
const moreTimes = (k: number | undefined): string => (k === undefined || k === 1 ? "again" : `${times(k)} more`);

/** One act's words on a face. `prev`: the act before it on the face. */
function partOf(a: Act, w: Saying, prev: Act | null): Part {
  switch (a.do) {
    case "hit": {
      const deal = `deal ${a.n + w.cows} damage${often(a.times)}`;
      return a.fells === undefined ? clause(deal) : alone(deal, `if it fells the foe, ${inner(a.fells, w)}`);
    }
    case "hitAll":
      return clause(`deal ${a.n + w.cows} damage to every foe`);
    case "hitPer":
      return alone(`deal ${a.n + w.cows} damage${a.all === true ? " to every foe" : ""} for each ${TALLY[a.per][w.face]}`);
    case "blast": {
      const per = a.per + w.cows;
      if (typeof a.part === "number") return alone(`deal ${a.plus === undefined ? `${per} damage` : `${a.plus} damage, and ${per} more`} for each Heat you spend, up to ${a.part}`);
      return alone(`spend ${a.part} your Heat`, a.plus === undefined ? `deal ${per} damage for each` : `deal ${a.plus} damage, and ${per} more for each`);
    }
    case "ram":
      if (a.lose === "none") return clause(`deal damage equal to ${ofBlock(a.bps)}${w.cows === 0 ? "" : `, and ${w.cows} more`}`);
      return alone(`lose ${a.lose} your Block`, `deal ${a.bps / 10000 + w.cows} damage for each`);
    case "flag": {
      const long = `for ${a.n === 1 ? "1 turn" : `${a.n} turns`}`;
      if (a.all === true) return clause(`Flag every foe ${long}`);
      return clause(`Flag ${prev?.do === "hit" ? "the foe" : w.face === "coupled" ? "the foe your train aims at" : "a foe"} ${long}`);
    }
    case "block":
      return clause(`gain ${a.n + w.cows} Block`);
    case "blockPer":
      return alone(`gain ${a.n + w.cows} Block for each ${TALLY[a.per][w.face]}`);
    case "draw":
      // 2026-12-13, LN216: one card is "a card", as the owner's Salvage Crew says it.
      return clause(`draw ${cards(a.n)}`);
    case "drawPer":
      return alone(`draw ${cards(a.n)} for each ${TALLY[a.per][w.face]}`);
    case "energy":
      return clause(`gain ${a.n} energy`);
    case "heat": {
      const made = `${makes(w)} ${a.n} Heat`;
      return a.ifAhead === undefined ? clause(made) : alone(`${made}, and ${a.ifAhead} more if the carriage ahead made Heat this pass`);
    }
    case "heatPer":
      return alone(a.per === "heatRun" ? `${makes(w)} ${asMuch(a.n)} Heat as ${madeBy(w)}` : `${makes(w)} ${a.n} Heat for each ${TALLY[a.per][w.face]}`);
    case "doubleHeat":
      // 2026-12-13, LN217: the owner's Runaway Boiler, "Double your Heat."
      return clause(a.by === 3 ? "triple your Heat" : "double your Heat");
    case "boiler":
      // 2026-12-13, LN217: the owner's "Take 1 damage for every 5 Heat remaining at end of turn.", its 5 the tuning's.
      return alone(`take 1 damage for every ${w.t.boilerEvery} Heat remaining at end of turn`);
    case "spend":
      // 2026-12-13, LN216: the owner's Steam Hammer, "Spend 2 Heat to deal 12 damage."
      return alone(`spend ${a.heat} Heat to ${inner(a.then, w)}${a.else === undefined ? "" : `; without it, ${without(a.then, a.else, w)}`}`);
    case "fire":
      // 2026-12-13, LN217: the owner's Double Shift, "Activate the preceding carriage again."
      if (w.face === "coupled" && a.car === "ahead") return clause(`activate the preceding carriage ${moreTimes(a.times)}`);
      return clause(`activate ${CAR[a.car]}${often(a.times)}`);
    case "fireAll":
      // 2026-12-13, LN217: the owner's Dead Man's Switch, "activate every other carriage."
      return clause(`activate every ${w.face === "coupled" ? "other " : ""}carriage${often(a.times)}`);
    case "swap": {
      // 2026-12-13, LN217: the owner's Coupling Rod, "Swap two carriages. Activate both."
      const swapped = a.which === "ends" ? "swap your front and back carriages" : "swap two carriages";
      if (!a.fire) return alone(swapped);
      const last = a.again !== true ? "" : a.which === "ends" ? ", then the front one again" : ", then the one nearer the front again";
      return w.face === "coupled" ? alone(swapped, `activate both${last}`) : alone(`${swapped} and activate both${last}`);
    }
    case "loose":
      return clause(`destroy ${CAR[a.car]}`);
    case "uncouple": {
      const off = `uncouple ${CAR[a.car]} to your ${a.to === "hand" ? "hand" : "discard pile"}`;
      return a.then === undefined ? clause(off) : alone(off, `if you do, ${inner(a.then, w)}`);
    }
    case "highball":
      // What a Highball does is the keyword's to say (wiki/terms.ts), once for every card that says it.
      // 2026-12-21, the owner: nothing does a keyword's job in spelled-out words.
      return a.clean === true ? alone("highball now", "it throws no Cinders") : alone("highball now");
    case "again":
      return clause("this carriage activates again");
    case "cows": {
      if (a.on !== "self") return alone(`put ${cows(a.n)} aboard ${CAR[a.on]}`);
      const climb = `${cows(a.n)} ${a.n === 1 ? "climbs" : "climb"} aboard this carriage`;
      return alone(prev === null ? climb : `then ${climb}`);
    }
    case "light": {
      if (a.which === "rear") return clause(`set your ${a.n === 1 ? "back carriage" : `${numberWord(a.n)} back carriages`} alight`);
      return clause(a.which === "sides" ? "set the carriages on either side alight" : `set ${CAR.ahead} alight`);
    }
    case "burn": {
      const other = a.else === undefined ? "" : `; without one, ${without(a.each, a.else, w)}`;
      if (a.n === 1) return alone(`burn a Cinder in your hand to ${inner(a.each, w)}${other}`);
      return alone("burn every Cinder in your hand", `${inner(a.each, w)} for each${other}`);
    }
    case "throw":
      return clause(`throw ${cinders(a.n)} onto your next draw`);
    case "if": {
      // "Spend it all" just after the Heat it asks for.
      const then = inner(a.then, w).replace(/^spend all your Heat/, a.when.is === "heat" ? "spend it all" : "$&");
      return alone(`${asks(a.when)}, ${then}${a.else === undefined ? "" : `; if not, ${inner(a.else, w)}`}`);
    }
    case "on":
      return alone(heard(a, w));
  }
}

/** A listening act's sentence. `first`: only the first so many cards played each turn. */
function heard(a: Extract<Act, { readonly do: "on" }>, w: Saying): string {
  const n = a.first;
  if (n === undefined) return `${HEARS[a.hears]}, ${inner(a.then, w)}`;
  if (a.then.length === 1 && a.then[0]!.do === "again") {
    if (n <= 2) return `the first card you play each turn activates this carriage again${n === 2 ? ", and so does the second" : ""}`;
    return `the first ${numberWord(n)} cards you play each turn each activate this carriage again`;
  }
  return `${n === 1 ? "when you play your first card each turn" : `whenever you play one of your first ${numberWord(n)} cards each turn`}, ${inner(a.then, w)}`;
}

/** A sentence from a lower-case run: its first letter up, a stop at the end. */
const sentence = (s: string): string => `${capital(s)}${/[.!?]$/.test(s) ? "" : "."}`;

/**
 * A face's words: its acts' sentences, clauses beside each other joined with "and". "Nothing." for a face with no act.
 * `place`: where a Coupled face's carriage stands, for its words there (`carWords`); a card's own face has none.
 */
export function faceWords(acts: readonly Act[], face: Face, t: TrainTuning = TRAIN_TUNING, place?: Place): string {
  const at = face === "coupled" ? (place ?? null) : null;
  const out: string[] = [];
  let run: string[] = [];
  const flush = (): void => {
    if (run.length > 0) out.push(sentence(andList(run)));
    run = [];
  };
  for (const p of partsOf(acts, { face, t, place: at, cows: at?.cows ?? 0 })) {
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

/** What an alight carriage says after its own words, or nothing. `ends`: how many of your turns' ends it has left. `works`: it will activate in the next pass. */
const aflame = (ends: number | undefined, works: boolean): string => (ends === undefined ? "" : ` Alight: it ${works ? "activates twice each pass, and " : ""}burns up as ${ends <= 1 ? "this turn" : "your next turn"} ends.`);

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

/**
 * The Cinder's words, at the game's numbers (3.6; the ash's `burn` and fork F2's arm, the train's lay floor). `gloves`:
 * Asbestos Gloves are bolted on, so it burns for theirs. Regression (a player's look, 2026-12-22): the face named the
 * Gloves in a fight that has none, in so many words that its picture was a strip.
 */
export function cinderWords(t: TrainTuning = TRAIN_TUNING, a: AshTuning = ASH_TUNING, gloves = false): string {
  const held = a.cinders === "burn" ? `In your hand as your turn ends, it burns you for ${gloves ? a.gloves : a.burn}.` : "In your hand as your turn ends, it goes to your discard pile and stays.";
  return `Can't be played. ${held} Lay it for ${t.layFloor} as a dead carriage.`;
}

/**
 * Hard's junk card (content `hardJunk`, the Ear Tag): that it never leaves the deck, in the game's words
 * (`words.hardJunk`), then its lay at the train's lay floor, then what it is (its `says`). Regression (ask
 * T7-ear-tag-words): its face said it can't be played and named no lay, yet laying it took 1 energy.
 */
export function hardJunkWords(game: Game, card: CardDef, t: TrainTuning = TRAIN_TUNING): string {
  const stays = wordsOf(game).hardJunk ?? "It never leaves your deck.";
  const says = card.type === "junk" && card.says !== undefined ? ` ${card.says}` : "";
  return `${stays} Can't be played; lay it for ${t.layFloor} as a dead carriage.${says}`;
}

/** A card's words at a tier (the module's `cardText`), read with the fittings `held` where it is in a run; null for a card that is no train card. */
export function cardWords(game: Game, card: CardDef, tier: number, held: readonly string[] = []): string | null {
  if (card.id === CINDER) return cinderWords(trainTuning(game), ashTuning(game), held.includes(fitting("asbestos_gloves")));
  if (card.type === "junk" && card.id === game.content.hardJunk) return hardJunkWords(game, card, trainTuning(game));
  if (card.type === "junk" || !("base" in card)) return null;
  const d = cardData(card);
  return d === null ? null : dataWords(d, tier, trainTuning(game), (tier > 0 ? card.upgraded : card.base).cost);
}

// ---- the rules -----------------------------------------------------------------------------------------------------

/** The train's rules at the given numbers, each with its text. No rule names a turn's number (promise 15). */
export function rulesAt(t: TrainTuning = TRAIN_TUNING, a: AshTuning = ASH_TUNING): readonly MechRule[] {
  const floor = t.layFloor <= 0 ? "" : `, but a lay never costs less than ${t.layFloor}`;
  const hitCar =
    t.carHit === "loose"
      ? `A hit on a carriage meets your Block. If any of it gets past, the carriage takes up to ${t.hold} of it and is destroyed, and you take the rest.`
      : `A hit on a carriage meets your Block; what gets past comes off the carriage's ${t.hold} Hold, and at 0 the carriage is destroyed. You take what its Hold could not.`;
  const chain = t.chain === "none" ? "A carriage that another activates sets off nothing of its own." : "A carriage that another activates may activate others, but a Coupling Rod never sets off a Coupling Rod that one set off.";
  return [
    { id: "train.cars", text: `Your train is the locomotive, then carriages numbered from 1, then the caboose. A run starts with ${numberWord(t.startFlatcars)} empty carriages, and each Pick-up brings one more, up to ${numberWord(t.cap)}. A card you couple loads one for the rest of the fight.` },
    { id: "train.lay", text: `Each card in your hand can be played, or laid on an empty carriage. Either way it costs its cost${floor}. A laid card couples on when you end your turn.` },
    { id: "train.coupled", text: "A coupled card stays on the train and out of your draw until the fight ends or its carriage is destroyed. It goes back into your deck when the fight ends." },
    { id: "train.leaves", text: "A carriage is destroyed when it leaves your train, whichever way it went: hit, burned up, hooked, pulled off by a foe, or uncoupled. Its card goes to your discard pile and comes round again, unless a card put it in your hand or the hook holds it." },
    { id: "train.run", text: "At the start of each turn, after you draw, the train makes its pass: the locomotive, then every loaded carriage from carriage 1 to the last, then the caboose." },
    { id: "train.again", text: `A carriage that activates does what its card says, at once. One that activates again in the same turn is a repeat, whatever set it off: a card, Cowbell, being alight or a Highball. A card sets a given carriage off at most once in a chain. A chain is all that follows from one carriage activating, one card you play, or one carriage being destroyed. ${chain}` },
    { id: "train.sit-out", text: "A carriage a foe stands on does not activate. Drag: the back carriages, as many as the Drag, sit out each pass." },
    { id: "train.aim", text: "Your carriages hit the foe your sight is on. You can move the sight to another foe at any time in your turn, for nothing, and it stays there until you move it or that foe falls. Until you set it, your carriages hit the foe with the least health. A card you play hits the foe you aim it at." },
    { id: "train.in-the-way", text: "While a foe stands in the way, a carriage's hit on one foe lands on it first: on the one your sight is on, or else on the one in the way with the least health. A card you play reaches past it, and so does a hit on every foe." },
    { id: "train.whistle", text: t.firesAtCoupling ? "When you end your turn, the cards you laid couple on and each activates once, front to back." : "When you end your turn, the cards you laid couple on. They first activate on the next pass." },
    { id: "train.turn-end", text: "As your turn ends, in this order: the cards you laid couple and activate, a Highball or Wide open makes its pass, Runaway Boiler burns you, carriages whose time is up burn, the Cinders in your hand burn, and the foes act." },
    { id: "train.highball", text: `Highball: pay ${t.highball} energy as you end your turn, and the train makes one more pass. Drag holds no carriage back in it, and is gone after it. It throws one Cinder onto your next draw for every ${a.per === 1 ? "carriage" : `${numberWord(a.per)} carriages`} that activated in it${a.per === 1 ? "" : ", rounded up"}.` },
    { id: "train.wide", text: `Wide open: a Highball with your whole train set alight first. It costs ${t.highball + t.wideOpen} energy, ${t.wideOpen} more than a Highball.` },
    { id: "train.alight", text: `An alight carriage activates twice in each pass, and the second is a repeat. As your next turn ends it burns up: it is destroyed, and every foe takes ${t.burnUp} damage. Setting it alight again changes nothing.` },
    { id: "train.cows", text: "Each cow aboard a carriage adds 1 to every damage and Block number on its Couple side, every time that number is dealt or gained. When the carriage is destroyed its cows climb onto the next one behind, or else the one ahead. With no carriage left they wait in the cab for the next card you couple." },
    { id: "train.flagged", text: "A Flagged foe takes half again as much damage from every hit, for as many turns as it says. Flagged for 2 turns is this turn and the next." },
    { id: "train.later", text: "Nothing your train gives you is lost. Cards it draws and energy it gives as your turn ends are there as your next turn starts." },
    { id: "train.heat", text: "Heat stays between turns and costs nothing to hold. Heat and Drag are gone when the fight ends." },
    { id: "train.spend", text: "A card that spends Heat, Block or a Cinder you do not have does nothing, unless it says what it does without." },
    { id: "train.foes", text: "Foes act on the train. A foe ahead lays Drag. A foe alongside goes for a carriage or for you. A foe aboard climbs onto a carriage. Some set a carriage alight." },
    { id: "train.car-hit", text: hitCar },
    { id: "train.smoke", text: "You can't see what a foe in the smoke will do until something hits it this turn." },
    { id: "train.end", text: "The fight ends when the last foe falls. It ends when a boss falls too: what the boss brought leaves with it. Coupled and hooked cards go back into your deck." },
    { id: "train.pick-up-cap", text: `A Pick-up at ${numberWord(t.cap)} carriages brings no more. Its riders pay you ${t.pickUpAtCap} instead.` },
    ...(t.backCar === "short" ? [{ id: "train.back-car", text: "Once the Hangman takes your back carriage, your train is a carriage short until you beat the Hangman Express." }] : []),
    { id: "train.offer", text: "The Offer pays you the shop's price for the card you leave on the siding. That card is gone for the run." },
    { id: "train.berth", text: "A Berth's card starts each fight on top of your draw pile. After your first draw it couples free on its carriage, so its carriage activates in the fight's first pass. Once that carriage is destroyed, the Berth does no more in that fight." },
  ];
}

/** The train's rules, each with its text. */
export function trainRules(): readonly MechRule[] {
  return rulesAt(TRAIN_TUNING);
}

// ---- the narration -------------------------------------------------------------------------------------------------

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
 * - `couple`: a laid card couples on (`about` its card and carriage); `fire`: a carriage activates (`n` the damage it dealt).
 * - `run`: the turn's pass (`n` the carriages that activated); `highball`: a Highball's pass (`n` the same); `wide`: the
 *   whole train is set alight (`n` the carriages that were not alight yet), told before that pass.
 * - `light`: a carriage is set alight; `burnUp`: its time is up and it is destroyed, its damage to each foe the chassis's lines after.
 * - `cows`: cows climbed aboard (`n`) a carriage (`about`); `cab`: they went into the cab, no carriage standing.
 * - `throw`: Cinders thrown by acts (`n`); `burned`: a Cinder burned; `held`: the Cinders that burned in the hand as the turn ended (`n`), which the ash bills.
 * - `later`, `laterEnergy`: the cards and the energy the train gave as the turn ended (`n`), there next turn.
 * - `boiler`: Runaway Boiler's clause (`n` the damage, which the chassis's line after it says).
 * - `loose`, `uncouple`, `hook`, `pull`, `board`: a carriage taken off or boarded (`about` its card and carriage).
 * - `drag`: Drag laid (`n`); `drop`: the Hook Car falls (`n` the cards it dropped); `build`: the Company Town's next
 *   model (`n` the models built); `sendOff`: a boss falls and what it brought goes with it (`n` how many).
 * - `heat`: a card or a carriage made Heat (`n` the Heat added), about the card.
 * - `swap`: two carriages change places (`about` the one nearer the locomotive, `n` the other's number).
 * - `pickUp`: a Pick-up as a fight closes (`n` the carriages after it, 0 at the cap).
 * - `firing` (a carriage starting to activate) and `aim` (the sight moved) are the screen's marks and say no line.
 *
 * `card`: the name of the card the event is about, where the port gives it (port.ts `emit`). Core's `tell`, which sees
 * no card, says the line without it.
 */
export const TRAIN_TELLS: Readonly<Record<string, (ev: MechEvent, words: Words, card?: string) => string>> = {
  couple: (ev, _w, card) => `${card ?? "A card"} couples on ${flatcarOf(ev) === null ? "the train" : `carriage ${flatcarOf(ev)}`}.`,
  firing: () => "",
  aim: () => "",
  fire: (ev) => `${carOf(ev)} activates${ev.n > 0 ? `: ${ev.n} damage` : ""}.`,
  run: (ev) => (ev.n === 0 ? "The train makes its pass, and no carriage activates." : `The train makes its pass: ${ev.n === 1 ? "1 carriage activates" : `${ev.n} carriages activate`}.`),
  // Ask T7-early-highball-words: a highball played before any carriage coupled said "the whole train again, 0 carriages".
  highball: (ev) => `Highball: ${ev.n === 0 ? "no carriage is coupled to make the pass" : `one more pass, ${carriages(ev.n)}`}, and the Drag is gone.`,
  wide: (ev) => (ev.n === 0 ? "Wide open." : `Wide open: the whole train is set alight, ${carriages(ev.n)}.`),
  light: (ev, _w, card) => `${cardOn(ev, card)} is set alight.`,
  burnUp: (ev, _w, card) => `${cardOn(ev, card)} burns up.`,
  cows: (ev, _w, card) => `${ev.n === 1 ? "A cow climbs" : `${ev.n} cows climb`} aboard ${named(ev, card) ? `${card} on carriage ${flatcarOf(ev)}` : flatcarOf(ev) === null ? "a carriage" : `carriage ${flatcarOf(ev)}`}.`,
  cab: (ev) => `${ev.n === 1 ? "A cow climbs" : `${ev.n} cows climb`} into the cab.`,
  throw: (ev) => `${cinders(ev.n)} thrown onto your next draw.`,
  burned: () => "A Cinder burns.",
  // What they cost is the ash's to say, next.
  held: (ev) => `You still held ${cinders(ev.n)} as your turn ended.`,
  later: (ev) => `You draw ${ev.n === 1 ? "1 more card" : `${ev.n} more cards`} next turn.`,
  laterEnergy: (ev) => `You have ${ev.n} more energy next turn.`,
  // The health it takes is the chassis's next line (whistle.ts): this says only why.
  boiler: () => "The Runaway Boiler burns you.",
  loose: (ev, _w, card) => (named(ev, card) ? `Carriage ${flatcarOf(ev)} is destroyed, and ${card} goes to your discard pile.` : `${carOf(ev)} is destroyed.`),
  uncouple: (ev, _w, card) => (named(ev, card) ? `${card} is uncoupled from carriage ${flatcarOf(ev)}.` : `${carOf(ev)} is uncoupled.`),
  hook: (ev, _w, card) => (named(ev, card) ? `The Hangman's hook takes ${card} from carriage ${flatcarOf(ev)}.` : `The Hangman's hook takes ${flatcarOf(ev) === null ? "your back carriage" : `carriage ${flatcarOf(ev)}`}.`),
  drop: (ev) => `The Hook Car falls, and ${ev.n === 1 ? "its card drops" : `its ${ev.n} cards drop`} into your discard pile.`,
  pull: (ev, _w, card) => (named(ev, card) ? `The Devil pulls ${card} off carriage ${flatcarOf(ev)}.` : `The Devil pulls ${flatcarOf(ev) === null ? "a carriage" : `carriage ${flatcarOf(ev)}`} off the train.`),
  board: (ev) => `A foe climbs onto ${flatcarOf(ev) === null ? "the train" : `carriage ${flatcarOf(ev)}`}.`,
  drag: (ev) => `${ev.n} more Drag on your train.`,
  // T5 r1 finding 9: the first model was "another" beside core's "Model arrives".
  build: (ev) => (ev.n <= 1 ? "The Company Town builds a model." : "The Company Town builds another model."),
  // LN213: the train picks up the damned on the way. n: the carriages after it, 0 when the train was at its cap and the riders paid.
  pickUp: (ev) => (ev.n === 0 ? "A Pick-up: the riders have no room, so they pay their fare." : `A Pick-up: riders climb aboard with a carriage, and your train has ${ev.n} carriages.`),
  heat: (ev, _w, card) => `${card ?? (flatcarOf(ev) === null ? "A card" : carOf(ev))} makes ${ev.n} Heat.`,
  swap: (ev) => (flatcarOf(ev) === null ? "Two carriages change places." : `Carriages ${flatcarOf(ev)} and ${ev.n} change places.`),
  sendOff: (ev) => `The boss falls, and ${ev.n === 1 ? "the foe it brought goes" : `the ${ev.n} foes it brought go`} with it.`,
};

/** Whether a line can name the card: the port gave its name and the event says its carriage. */
const named = (ev: MechEvent, card: string | undefined): card is string => card !== undefined && flatcarOf(ev) !== null;

/** The log's words for one of the train's events, or null for the chassis's plain line. `card`: the name of the card it is about, where known. */
export function trainTell(ev: MechEvent, words: Words, card?: string): string | null {
  const tell = Object.hasOwn(TRAIN_TELLS, ev.ev) ? TRAIN_TELLS[ev.ev] : undefined;
  return tell === undefined ? null : tell(ev, words, card);
}

// ---- what the player sees of the train -----------------------------------------------------------------------------

/** One carriage as the player sees it. `sits`: why it sits out the next pass, or null. `chip`: what it will do there. */
export type FlatcarView = {
  readonly flatcar: number;
  readonly card: { readonly uid: number; readonly name: string; readonly key: string; readonly paint: Paint | null } | null;
  readonly boarded: boolean;
  readonly sits: "boarder" | "drag" | null;
  readonly chip: string;
  /** The cows aboard. */
  readonly cows: number;
  /** Alight: how many of your turns' ends it has left, this one's among them (1: it burns up as this turn ends). Null: not alight. */
  readonly alight: number | null;
  /** The damage this carriage dealt in the last whole pass (count `hardest`: the Devil's Reach takes the most). */
  readonly last: number;
};

/**
 * The observation's `mech.train`: every count the train declares (counts.ts) is here. `hook`: the names of the cards
 * the Hangman's hook holds. `repeats`: this turn's, which the cards count. `drawnPast`: cards drawn past the hand this turn.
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
  /** The cows waiting in the cab for the next card coupled. */
  readonly cab: number;
  /** The foe the player set the sight on, or null: the train takes the weakest it can reach (aim.ts `aimOf`). */
  readonly aim: number | null;
  /** The carriages the foes' shown moves go for on the train as it stands, in train order (types.ts `carsNamed`). */
  readonly named: readonly number[];
};

/** The carriages that sit out the next pass for Drag: the rearmost loaded ones, as many as the Drag. */
function dragged(s: TrainState): ReadonlySet<number> {
  const coupled = Object.keys(s.cars)
    .map(Number)
    .sort((a, b) => a - b);
  return new Set(s.drag <= 0 ? [] : coupled.slice(-s.drag));
}

/** A coupled or hooked card as the view names it: its name, kind and tier. */
export type ObservedCard = { readonly name: string; readonly key: string; readonly tier: number };

/** A card's words where it stands on the train, or would: its Coupled face at its tier, read at the place, and whether it is alight there; null for a card with no train data (a dead carriage). */
export function carWords(game: Game, key: string, tier: number, place: Place): string | null {
  const d = dataOf(game)(key);
  return d === null ? null : `${faceWords(d.coupled[at(tier)], "coupled", trainTuning(game), place)}${aflame(place.alight, true)}`;
}

/** What the player sees of the train (the observation's `mech.train`). `cards`: each card uid's name, kind and tier, by uid as text. `named`: the carriages the foes are going for. */
export function trainObserve(game: Game, s: TrainState, cards: Readonly<Record<string, ObservedCard>>, named: readonly number[] = []): Json {
  const data = dataOf(game);
  const drag = dragged(s);
  // The loaded carriages as the acts read them (run.ts `coupledFlatcars`), for each one's words where it stands.
  const coupled = Object.keys(s.cars)
    .map(Number)
    .filter((f) => s.cars[String(f)] !== undefined);
  const flatcars: FlatcarView[] = [];
  for (let f = 1; f <= s.flatcars; f++) {
    const uid = s.cars[String(f)];
    const boarded = s.boarders[String(f)] !== undefined;
    if (uid === undefined) {
      flatcars.push({ flatcar: f, card: null, boarded, sits: null, chip: "empty", cows: 0, alight: null, last: 0 });
      continue;
    }
    // What the train remembers of a carriage is kept by its card, so it goes with the card when two change places.
    const c = cards[String(uid)];
    const alight = s.alight[String(uid)];
    const aboard = s.cows[String(uid)] ?? 0;
    const sits = boarded ? "boarder" : drag.has(f) ? "drag" : null;
    const place: Place = { flatcar: f, coupled, cows: aboard, ...(alight === undefined ? {} : { alight }) };
    const does = c === undefined ? null : carWords(game, c.key, c.tier, place);
    const chip = sits !== null ? `Sits out: ${sits === "boarder" ? "a foe stands on it" : "Drag"}.${aflame(alight, false)}` : (does ?? `A dead carriage.${aflame(alight, false)}`);
    flatcars.push({ flatcar: f, card: { uid, name: c?.name ?? "a card", key: c?.key ?? "", paint: (c === undefined ? null : data(c.key))?.paint ?? null }, boarded, sits, chip, cows: aboard, alight: alight ?? null, last: s.lastRun[String(uid)] ?? 0 });
  }
  const view: TrainView = {
    heat: s.heat,
    drag: s.drag,
    free: flatcars.filter((x) => x.card === null).length,
    flatcars,
    hook: s.hook.map((uid) => cards[String(uid)]?.name ?? "a card"),
    built: s.built,
    repeats: s.turn.repeats,
    drawnPast: s.turn.drawnPast,
    cab: s.cab,
    aim: s.aim,
    named,
  };
  return view as unknown as Json;
}

/** The text game's lines for the train's view. */
export function trainNarrate(view: Json, words: Words): readonly string[] {
  void words;
  const v = view as unknown as TrainView;
  const aboard = (n: number): string => (n === 0 ? "" : ` ${n === 1 ? "1 cow" : `${n} cows`} aboard.`);
  const lines = [`Train: Heat ${v.heat}, Drag ${v.drag}, ${v.free} of ${v.flatcars.length} carriages empty.`];
  // Each carriage's paint, which Pressure Gauge counts (T5 r1 finding 13: both first-timers met "three paints" on no screen).
  for (const f of v.flatcars) lines.push(f.card === null ? `  Carriage ${f.flatcar}: empty.` : `  Carriage ${f.flatcar}: ${f.card.name}${f.card.paint === null ? "" : ` (${f.card.paint})`}. ${f.chip}${aboard(f.cows)}${f.last > 0 ? ` Last pass it dealt ${f.last}.` : ""}`);
  if (v.cab > 0) lines.push(`  In the cab: ${v.cab === 1 ? "1 cow" : `${v.cab} cows`}, for the next card you couple.`);
  if (v.repeats > 0) lines.push(`  Repeats this turn: ${v.repeats}.`);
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
// (core `moneyWord`).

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
export function pickUpOffer(atCap: boolean, fare: number, money: string): OfferWords {
  if (atCap) return { name: "Take the riders' fare", price: `${fare} ${money}`, gives: `Your train has no room for another carriage, so the riders pay ${fare} ${money}.` };
  return { name: "Pick up the riders and their carriage", price: "free", gives: "One more carriage for your train." };
}

/** What a Pick-up stop holds, as the chart says it before the stop is chosen (core `HubActs.says`). */
export function pickUpSays(atCap: boolean, fare: number, money: string): string {
  return atCap ? `a fare of ${fare} ${money}` : "one more carriage";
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
      return "Your front carriage activates twice each pass.";
    case "big_stack":
      return `Each pass, the first carriage that makes Heat makes ${t.bigStack} more.`;
    case "brass_boiler":
      return `Runaway Boiler costs you 1 damage for every ${t.brassBoiler} Heat remaining, not every ${t.boilerEvery}.`;
    case "pressure_gauge":
      return `Each turn, gain ${t.gauge} energy if your carriages show three or more colours.`;
    case "headlamp":
      return "You still see what a foe hidden in smoke will do.";
    // The cap is said where a Pick-up meets it (train.cars, train.pick-up-cap), not here.
    case "long_siding":
      return `${capital(numberWord(t.longSiding))} more ${t.longSiding === 1 ? "carriage" : "carriages"} for your train. Draw 1 fewer card each turn.`;
    case "swing_coupling":
      return "You may lay a card on a loaded carriage. The old card comes back to your hand.";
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
      return `A Highball costs ${t.biggerWhistle} energy, and Wide open ${t.biggerWhistle + t.wideOpen}.`;
    case "spark_arrestor":
      return `A Highball throws ${a.arrestor} fewer ${a.arrestor === 1 ? "Cinder" : "Cinders"}.`;
    case "asbestos_gloves":
      return `A Cinder you hold at the end of your turn burns you for ${a.gloves}, not ${a.burn}.`;
    case "ash_pan":
      return `Each coupled Cinder makes ${t.ashPan} Heat each pass.`;
    default:
      throw new Error(`no fitting ${key}: content/keys.ts FITTING_KEYS names every fitting`);
  }
}
