// A card's and a fitting's words, on every screen, in the text game and in the wiki. What an act says is its row's
// (rows.ts), a side's sentences are face.ts's, and a sentence of a card's own is own.ts's.
//
// - `cardWords` (the module's `cardText`): both sides, said from the card's acts at its tier: "Play: Gain 5 Heat.
//   Couple: Generate 3 Heat." What a card does by being in the deck stands above them, and is no side: nobody plays it. A card whose two sides do the same says it once: "Play or couple: ...". The owner's eight's
//   Couple sides at tier 0 are `cards.ts` `OWNER_WORDS`, exactly. A card says each count it grows with in the plan's words
//   (`plan.scalesSaid`). The Cinder's face and Hard's Ear Tag's are here too.
// - `carWords`: a coupled card's words where it stands (`Place`): the carriages its acts reach by number, its numbers with
//   its cows aboard, and that it is alight.
// - `stillWords`: of those, what goes on while its carriage sits out.
// - `relicWords` (the module's `relicText`): a fitting's words, said from its rules as a card's are from its acts.
//
// The rules' words are rulebook.ts, the log's tells.ts, the view's view.ts, the stops' offers.ts.
//
// 2026-12-21, one set of words, the owner's own from his eight cards (LN216, LN217): the place a card rides is a
// "carriage", empty or loaded, what it does each pass is "activate", and what does it again in one turn is a "repeat".
// Every line says those and no others, a card's own name aside (Mail Car, Dining Car, the Hook Car). A carriage that
// leaves the train, whichever way, is "destroyed". What a foe is about to do is said as what it does: it "is
// going for" a carriage. "Aim" and "sight" are the player's.

import type { CardDef, Game, RelicDef, RelicId, RunState } from "../../../../packages/core/src/index.ts";
import { wordsOf } from "../../../../packages/core/src/index.ts";
import type { Act, AshTuning, ByTier, CardData, Rule, TrainTuning } from "../types.ts";
import { BOXCAR, CINDER } from "../../content/keys.ts";
import { ASH_TUNING, ashTuning } from "../ash/tuning.ts";
import { relicRules, relicSays } from "./bolted.ts";
import { capWithout } from "./carriages.ts";
import { cardData, dataOf, layPriceOf } from "./data.ts";
import { faceWords } from "./face.ts";
import { ownAt, ownWords } from "./own.ts";
import type { Face, Place } from "./rows.ts";
import type { NextTurn } from "./marks.ts";
import type { Sits } from "./view.ts";
import { andList, numberWord, times } from "./say.ts";
import { goesOn, tierOf } from "./side.ts";
import type { SoFar } from "./so-far.ts";
import { withSoFar } from "./so-far.ts";
import { TRAIN_TUNING, trainTuning } from "./tuning.ts";

/** How the next turn starts, where it starts as no other does: that no hand is drawn, that turn or in every one, by which carriages, and what brings it back. */
export function noHandSaid({ dealt, after, keeps }: NextTurn): string {
  const who = after.hand || keeps.length === 0 ? null : keeps.length === 1 ? `carriage ${keeps[0]!} does` : `carriages ${andList(keeps.map(String))} do`;
  const no = "You draw no hand next turn";
  if (who === null) return dealt ? `${no}.` : `${no}, unless you Highball.`;
  return dealt ? `${no}. After it ${who} the same each turn, unless you Highball.` : `${no}: ${who} that each turn, unless you Highball.`;
}
/** And how often the train activates then. */
export const passesSaid = ({ passes, after }: NextTurn): string => (passes === 0 ? "Your train doesn't activate as your next turn starts." : `Your train activates ${times(passes)} as ${after.passes === passes ? "each" : "your next"} turn starts.`);

/** What a carriage says while a foe stands on it. */
export const boardedSaid = (who: string): string => `${who} stands on it: a hit on this carriage that gets past your Block destroys it.`;

/** What an alight carriage says after its own words, or nothing. `ends`: how many of your turns' ends it has left. `activates`: how often it will in the next pass; 0 where it won't. `goesOut`: its fire goes out then, and it stays. */
export function aflame(ends: number | undefined, activates: number, goesOut = false): string {
  if (ends === undefined) return "";
  const when = ends <= 1 ? "as this turn ends" : ends === 2 ? "as your next turn ends" : `${numberWord(ends - 1)} turns from now`;
  const then = goesOut ? `its fire goes out ${when}` : `${activates > 0 ? "" : "it "}burns up ${when}`;
  return ` Alight: ${activates > 0 ? `it activates ${times(activates)} in each pass, and ` : ""}${then}.`;
}

/** What a card does by being in the deck, in a sentence, or nothing. */
export function inDeckWords(d: CardData, tier: 0 | 1, t: TrainTuning = TRAIN_TUNING, a: AshTuning = ASH_TUNING): string {
  const own = d.own?.inDeck;
  return d.inDeck === undefined ? "" : fittingWords(d.inDeck[tier], own === undefined ? undefined : ownAt(own, tier), t, a);
}

/** The words of one side of a card at a tier: its own sentence where it has one, else its acts'. */
function sideWords(d: CardData, side: Face, tier: 0 | 1, t: TrainTuning, a: AshTuning, place?: Place, cinders?: number): string {
  const acts = d[side][tier];
  const own = d.own?.[side];
  if (own === undefined) return faceWords(acts, side, t, place, a, cinders);
  const at = side === "coupled" ? (place ?? null) : null;
  return ownWords(ownAt(own, tier), acts, { face: side, t, ash: a, place: at, cows: at?.cows ?? 0 });
}

/**
 * A train card's words at a tier, from its data: what it does by being in the deck, then both sides, or once when they do the same. `cost`: what playing it
 * costs, where it is known, and `lays`: what laying it does, as printed or, in the hand, now; where the two differ, or
 * the card has a price of its own for it, it says what laying it costs. Regressions: (two players' looks, 2026-12-21) a card
 * marked 0 took 1 energy to lay, and nothing on it said so; (a stranger's fight, 2026-12-24) one that came back to the hand
 * with a Knuckle Coupler was marked 1 and laid for nothing. `cinders`: those she has now, for a card in the hand: what it
 * does played happens now, so it says that number. `lines`: how often it would do its Play line as it couples, laid now.
 * Regression (a stranger's look, 2026-12-24): Milk It played, nothing on the page said that anything waited for a card.
 * `counts`: how far what it goes by has come this turn (so-far.ts).
 */
function dataWords(d: CardData, tier: number, t: TrainTuning = TRAIN_TUNING, cost: number | null = null, a: AshTuning = ASH_TUNING, cinders?: number, lays: number | null = cost === null ? null : layPriceOf(d, tierOf(tier), cost, t), lines = 0, counts?: SoFar): string {
  const k = tierOf(tier);
  const lay = lays === null || (lays === cost && d.lays?.[k] == null) ? "" : ` for ${lays}`;
  const coupled = `${lines === 0 ? "" : `Does its Play line${lines === 1 ? "" : ` ${times(lines)}`}. `}${withSoFar(sideWords(d, "coupled", k, t, a), "coupled", counts)}`;
  const first = inDeckWords(d, k, t, a);
  const above = first === "" ? "" : `${first} `;
  if (lines === 0 && JSON.stringify(d.played[k]) === JSON.stringify(d.coupled[k])) return `${above}${lay === "" ? "Play or couple" : `Play for ${cost}, or couple${lay}`}: ${coupled}`;
  return `${above}Play: ${withSoFar(sideWords(d, "played", k, t, a, undefined, cinders), "played", counts)} Couple${lay}: ${coupled}`;
}

/** What a Cinder comes to: the health it burns her for as the turn ends, what it deals played, and what playing it and laying it cost. */
type CinderNow = { readonly burn: number; readonly deals: number; readonly costs: number; readonly lays: number };
/** The same by what these relics make of it. */
function cinderWith(game: Game, relics: readonly string[]): CinderNow {
  const [t, a] = [trainTuning(game), ashTuning(game)];
  const rules = relics.flatMap((id) => relicRules(game.content.relics[id as RelicId]!)).flatMap((r) => (r.do === "while" ? [r] : []));
  return {
    burn: Math.min(a.burn, ...rules.flatMap((r) => (r.what === "softCinders" ? [r.n] : []))),
    deals: rules.reduce((n, r) => n + (r.what === "playCinders" ? r.n : 0), 0),
    costs: rules.some((r) => r.what === "freeCinders") ? 0 : a.costs,
    lays: t.layFloor,
  };
}

/**
 * The Cinder's words (3.6; the ash's numbers and fork F2's arm). What it does held is the owner's own sentence (2026-12-23):
 * "if you still hold it when your turn ends, it burns you for 2 and is gone". `dead`: what has dead carriages work on her
 * train now. Regression (a player's look, 2026-12-22): the face named the Gloves in a fight that has none, in so many words
 * that its picture was a strip. `priced`: out of the hand no price stands on it, so its words say what each way costs.
 */
function cinderWords(c: CinderNow, a: AshTuning, dead: InHand["dead"] = null, priced = false): string {
  const held = a.cinders !== "burn" ? "goes to your discard pile" : c.burn === 0 ? "burns away and doesn't hurt you" : `burns you for ${c.burn} and is gone`;
  const play = c.deals === 0 ? "It's gone for this fight." : `Deal ${c.deals} damage, and it's gone for this fight.`;
  return `If you still hold it when your turn ends, it ${held}. Play${priced ? ` for ${c.costs}` : ""}: ${play} Couple${c.lays === c.costs && !priced ? "" : ` for ${c.lays}`}: I${deadDoes(dead).slice(1)}.`;
}

/**
 * Hard's junk card (content `hardJunk`, the Ear Tag): that it never leaves the deck, in the game's words
 * (`words.hardJunk`), then its lay at the train's lay floor. Regression (ask
 * T7-ear-tag-words): its face said it can't be played and named no lay, yet laying it took 1 energy. `lays`: what that costs now, in the hand.
 */
function hardJunkWords(game: Game, t: TrainTuning = TRAIN_TUNING, lays: number = t.layFloor, dead: InHand["dead"] = null): string {
  const stays = wordsOf(game).hardJunk ?? "It never leaves your deck.";
  return `${stays} Can't be played. Coupled for ${lays}, ${deadDoes(dead)}.`;
}

/** What a card that is a dead carriage once it is laid does there: nothing, or what the carriage ahead does while Dead Ringers is coupled. */
const deadDoes = (dead: InHand["dead"]): string => (dead === null ? "it does nothing" : `it does what the carriage ahead of it does${dead.better ? ", as if upgraded" : ""}`);

/** An empty boxcar's words: nobody plays or lays one. */
const BOXCAR_WORDS = "It rides at the back from the start of the fight. It does nothing, and it takes a hit like any carriage. Once it's destroyed, it's gone for the fight.";

/** A bottle's words: what drinking it gives, and what comes of it either way. */
const bottleWords = (d: CardData, tier: number, t: TrainTuning, a: AshTuning): string => `Play: ${sideWords(d, "played", tierOf(tier), t, a)} Doctor Sulfur does this turn's act once more. If you don't play it, he drinks it and gains Strength.`;

/** What a card's words in the hand read of the fight: what a Cinder deals played, how many she has, what playing this card and laying it cost now, and how often it would do its Play line too, laid now. `dead`: what has dead carriages work on her train, or null (side.ts `deadMirror`). `blow`: what a foe who joined deals, on the card he became. `counts`: how far this turn's counts have come. */
export type InHand = { readonly deals: number; readonly cinders: number; readonly costs: number; readonly lays: number; readonly lines: number; readonly dead: { readonly better: boolean } | null; readonly blow?: number; readonly counts: SoFar };

/** A foe who joined, with his own number on him: his sides say what they deal, and no longer where it came from. */
function withBlow(d: CardData, blow: number | undefined): CardData {
  if (blow === undefined) return d;
  const said = (acts: readonly Act[]): readonly Act[] => acts.map((a): Act => (a.do === "hit" && a.equal?.of === "blow" ? { do: "hit", n: a.n + blow } : a));
  const both = ([base, upgraded]: ByTier<readonly Act[]>): ByTier<readonly Act[]> => [said(base), said(upgraded)];
  return { ...d, played: both(d.played), coupled: both(d.coupled) };
}

/** A card's words at a tier (the module's `cardText`), read with the relics `held` where it is in a run; null for a card that is no train card. `now`: in the hand in a fight (`InHand`). */
export function cardWords(game: Game, card: CardDef, tier: number, held: readonly string[] = [], now: InHand | null = null): string | null {
  if (card.id === CINDER) return cinderWords({ ...cinderWith(game, held), ...(now === null ? {} : { deals: now.deals, costs: now.costs, lays: now.lays }) }, ashTuning(game), now?.dead, now === null);
  if (card.id === BOXCAR) return BOXCAR_WORDS;
  if (card.type === "junk" && card.id === game.content.hardJunk) return hardJunkWords(game, trainTuning(game), now?.lays, now?.dead);
  if (card.type === "junk" || !("base" in card)) return null;
  const d = cardData(card);
  if (d?.bottle === true) return bottleWords(d, tier, trainTuning(game), ashTuning(game));
  return d === null ? null : dataWords(withBlow(d, now?.blow), tier, trainTuning(game), now?.costs ?? (tier > 0 ? card.upgraded : card.base).cost, ashTuning(game), now?.cinders, now?.lays, now?.lines, now?.counts);
}

/** A card's words where it stands on the train, or would: its Couple side at its tier, read at the place, and whether it is alight there; null for a card with no train data (a dead carriage). */
export function carWords(game: Game, key: string, tier: number, place: Place): string | null {
  const d = dataOf(game)(key);
  return d === null ? null : `${withSoFar(sideWords(withBlow(d, place.blow), "coupled", tierOf(tier), trainTuning(game), ashTuning(game), place), "coupled", place.counts)}${aflame(place.alight, place.alightTimes ?? 2, place.goesOut)}`;
}

/** A card's Play side at its tier, as its face has it; "" for a card with no train data. */
export const playWords = (game: Game, key: string, tier: number): string => ((d) => (d === null ? "" : `Play: ${sideWords(d, "played", tierOf(tier), trainTuning(game), ashTuning(game))}`))(dataOf(game)(key));

/**
 * What of a coupled card's words goes on while its carriage sits out (side.ts `goesOn`), to stand after why it does; "" where all
 * of it stops. `whose`: said before its line, for a carriage that does another's.
 */
export function stillWords(game: Game, key: string, tier: number, place: Place, sits: Sits, whose = ""): string {
  const data = dataOf(game)(key);
  if (data === null) return "";
  const d = withBlow(data, place.blow);
  const [t, a] = [trainTuning(game), ashTuning(game)];
  const acts = d.coupled[tierOf(tier)];
  const said = (when: "on" | "outside", lead: string): string => {
    const still = acts.filter((x) => goesOn(x, sits) === when);
    if (still.length === 0) return "";
    return ` ${lead}: ${whose}${still.length === acts.length ? sideWords(d, "coupled", tierOf(tier), t, a, place) : faceWords(still, "coupled", t, place, a)}`;
  };
  return said("on", "This still works") + said("outside", "Except while your train activates, this still works");
}

/** A fitting's words: its own sentence where it has one, else its rules', as a carriage would say them. */
function fittingWords(rules: readonly Rule[], says?: string, t: TrainTuning = TRAIN_TUNING, a: AshTuning = ASH_TUNING): string {
  return says === undefined ? faceWords(rules, "coupled", t, undefined, a) : ownWords(says, rules, { face: "coupled", t, ash: a, place: null, cows: 0 });
}

/**
 * A relic's words in this game (the module's `relicText`), or null for one that is no fitting of the train's. `run`: the run
 * that has it or is offered it, whose other fittings move how long its train can get.
 */
export function relicWords(game: Game, relic: RelicDef, run?: RunState): string | null {
  return relic.mech === undefined ? null : fittingWords(relicRules(relic), relicSays(relic), { ...trainTuning(game), cap: capWithout(game, relic, run) }, ashTuning(game));
}
