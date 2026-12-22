// A card's and a fitting's words, on every screen, in the text game and in the wiki. What an act says is its row's
// (rows.ts), a side's sentences are face.ts's, and a sentence of a card's own is own.ts's.
//
// - `cardWords` (the module's `cardText`): both sides, said from the card's acts at its tier: "Play: Gain 5 Heat.
//   Couple: Generate 3 Heat." A card whose two sides do the same says it once: "Play or couple: ...". The owner's eight's
//   Couple sides at tier 0 are `cards.ts` `OWNER_WORDS`, exactly. A card says each count it grows with in the plan's words
//   (`plan.scalesSaid`). The Cinder's face and Hard's Ear Tag's are here too.
// - `carWords`: a coupled card's words where it stands (`Place`): the carriages its acts reach by number, its numbers with
//   its cows aboard, and that it is alight.
// - `relicWords` (the module's `relicText`): a fitting's words, said from its rules as a card's are from its acts.
//
// The rules' words are rulebook.ts, the log's tells.ts, the view's view.ts, the stops' offers.ts.
//
// 2026-12-21, one set of words, the owner's own from his eight cards (LN216, LN217): the place a card rides is a
// "carriage", empty or loaded, what it does each pass is "activate", and what does it again in one turn is a "repeat".
// Every line says those and no others, a card's own name aside (Mail Car, Dining Car, the Hook Car). A carriage that
// leaves the train, whichever way, is "destroyed". What a foe is about to do is said as what it does: it "is
// going for" a carriage. "Aim" and "sight" are the player's.

import type { CardDef, Game, RelicDef } from "../../../../packages/core/src/index.ts";
import { wordsOf } from "../../../../packages/core/src/index.ts";
import type { AshTuning, CardData, Rule, TrainTuning } from "../types.ts";
import { BOXCAR, CINDER } from "../../content/keys.ts";
import { ASH_TUNING, ashTuning } from "../ash/tuning.ts";
import { relicRules, relicSays } from "./bolted.ts";
import { cardData, dataOf } from "./data.ts";
import { faceWords } from "./face.ts";
import { ownAt, ownWords } from "./own.ts";
import type { Face, Place } from "./rows.ts";
import { numberWord, times } from "./say.ts";
import { tierOf } from "./side.ts";
import { TRAIN_TUNING, trainTuning } from "./tuning.ts";

/** What an alight carriage says after its own words, or nothing. `ends`: how many of your turns' ends it has left. `activates`: how often it will in the next pass; 0 where it won't. `goesOut`: its fire goes out then, and it stays. */
export function aflame(ends: number | undefined, activates: number, goesOut = false): string {
  if (ends === undefined) return "";
  const when = ends <= 1 ? "as this turn ends" : ends === 2 ? "as your next turn ends" : `${numberWord(ends - 1)} turns from now`;
  const then = goesOut ? `its fire goes out ${when}` : `${activates > 0 ? "" : "it "}burns up ${when}`;
  return ` Alight: ${activates > 0 ? `it activates ${times(activates)} each pass, and ` : ""}${then}.`;
}

/** The words of one side of a card at a tier: its own sentence where it has one, else its acts'. */
function sideWords(d: CardData, side: Face, tier: 0 | 1, t: TrainTuning, a: AshTuning, place?: Place): string {
  const acts = d[side][tier];
  const own = d.own?.[side];
  if (own === undefined) return faceWords(acts, side, t, place, a);
  const at = side === "coupled" ? (place ?? null) : null;
  return ownWords(ownAt(own, tier), acts, { face: side, t, ash: a, place: at, cows: at?.cows ?? 0 });
}

/**
 * A train card's words at a tier, from its data: both sides, or once when they do the same. `cost`: what playing it
 * costs, where it is known; a card that costs less than the least a lay does says what laying it costs. Regression (two
 * players' looks, 2026-12-21): a card marked 0 took 1 energy to lay, and nothing on it said so.
 */
export function dataWords(d: CardData, tier: number, t: TrainTuning = TRAIN_TUNING, cost: number | null = null, a: AshTuning = ASH_TUNING): string {
  const k = tierOf(tier);
  const lay = cost !== null && cost < t.layFloor ? ` for ${t.layFloor}` : "";
  const coupled = sideWords(d, "coupled", k, t, a);
  if (JSON.stringify(d.played[k]) === JSON.stringify(d.coupled[k])) return `${lay === "" ? "Play or couple" : `Play for ${cost}, or couple${lay}`}: ${coupled}`;
  return `Play: ${sideWords(d, "played", k, t, a)} Couple${lay}: ${coupled}`;
}

/** What a fitting that softens a Cinder's burn is called, and what the burn is with it. */
type Gloves = { readonly name: string; readonly n: number };

/** The fitting of this game that softens a held Cinder's burn, or null. */
function glovesOf(game: Game): Gloves | null {
  for (const relic of Object.values(game.content.relics)) for (const r of relicRules(relic)) if (r.do === "while" && r.what === "softCinders") return { name: relic.name, n: r.n };
  return null;
}

/**
 * The Cinder's words, at the game's numbers (3.6; the ash's `burn` and fork F2's arm, the train's lay floor). `played`: the
 * damage it deals where something lets it be played now, or null.
 */
export function cinderWords(t: TrainTuning = TRAIN_TUNING, a: AshTuning = ASH_TUNING, gloves: Gloves | null = null, played: number | null = null): string {
  // The gloves' number stands beside the burn: the face is read with no run, so it can't know they are bolted on.
  const held = a.cinders === "burn" ? `In your hand as your turn ends, it burns up and costs you ${a.burn} health${gloves === null ? "" : `, or ${gloves.n} with ${gloves.name}`}.` : "In your hand as your turn ends, it goes to your discard pile and stays.";
  return `${played === null ? "Can't be played." : `Play: Deal ${played} damage, and it's gone.`} ${held} Lay it for ${t.layFloor} as a dead carriage. Gone when the fight ends.`;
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

/** An empty boxcar's words: nobody plays or lays one. */
const BOXCAR_WORDS = "It rides at the back from the start of the fight. It does nothing, and it takes a hit like any carriage. Once it's destroyed, it's gone.";

/** A card's words at a tier (the module's `cardText`); null for a card that is no train card. `cinder`: what a Cinder read here deals played, or null where none can be. */
export function cardWords(game: Game, card: CardDef, tier: number, cinder: number | null = null): string | null {
  if (card.id === CINDER) return cinderWords(trainTuning(game), ashTuning(game), glovesOf(game), cinder);
  if (card.id === BOXCAR) return BOXCAR_WORDS;
  if (card.type === "junk" && card.id === game.content.hardJunk) return hardJunkWords(game, card, trainTuning(game));
  if (card.type === "junk" || !("base" in card)) return null;
  const d = cardData(card);
  return d === null ? null : dataWords(d, tier, trainTuning(game), (tier > 0 ? card.upgraded : card.base).cost, ashTuning(game));
}

/** A card's words where it stands on the train, or would: its Couple side at its tier, read at the place, and whether it is alight there; null for a card with no train data (a dead carriage). */
export function carWords(game: Game, key: string, tier: number, place: Place): string | null {
  const d = dataOf(game)(key);
  return d === null ? null : `${sideWords(d, "coupled", tierOf(tier), trainTuning(game), ashTuning(game), place)}${aflame(place.alight, place.alightTimes ?? 2, place.goesOut)}`;
}

/** A fitting's words: its own sentence where it has one, else its rules', as a carriage would say them. */
export function fittingWords(rules: readonly Rule[], says?: string, t: TrainTuning = TRAIN_TUNING, a: AshTuning = ASH_TUNING): string {
  return says === undefined ? faceWords(rules, "coupled", t, undefined, a) : ownWords(says, rules, { face: "coupled", t, ash: a, place: null, cows: 0 });
}

/** A relic's words in this game (the module's `relicText`), or null for one that is no fitting of the train's. */
export function relicWords(game: Game, relic: RelicDef): string | null {
  return relic.mech === undefined ? null : fittingWords(relicRules(relic), relicSays(relic), trainTuning(game), ashTuning(game));
}
