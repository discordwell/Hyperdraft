// What a player sees of the train: the observation's `mech.train`, and the text game's lines for it.

import type { Game, Json, Words } from "../../../../packages/core/src/index.ts";
import type { RiderKey } from "../../content/riders.ts";
import { RIDERS } from "../../content/riders.ts";
import { carriageWords, ownersName, whoseSaid } from "../road/terms.ts";
import type { Hired, Paint, TrainCtx, TrainState } from "../types.ts";
import { COLOUR, at, countOf, flatActs } from "../types.ts";
import { dataOf } from "./data.ts";
import { standsWith } from "./family/load.ts";
import { playsDone } from "./family/play.ts";
import { besideNow, reachesFoes } from "./foe-words/beside.ts";
import { isCopied } from "./foe-words/copies.ts";
import type { Bet } from "./foe-words/bets.ts";
import { betsOn } from "./foe-words/bets.ts";
import type { Show } from "./foe-words/bottles.ts";
import { showsOn } from "./foe-words/bottles.ts";
import { songsToCome } from "./foe-words/sings.ts";
import { holderOf } from "./foes.ts";
import { blowOf } from "./hire.ts";
import { holding, holdsNow, wear } from "./holds.ts";
import { wouldActivate } from "./lays.ts";
import type { NextTurn } from "./marks.ts";
import { AS_EVER, nextTurn } from "./marks.ts";
import type { Place } from "./rows.ts";
import { numberWord, times } from "./say.ts";
import { cardSideOf, dataOfCard, goesOn, sideOf, tunedAsTheyStand, worksAs } from "./side.ts";
import { soFar } from "./so-far.ts";
import { coupledFlatcars, loadedCars } from "./who.ts";
import { aflame, boardedSaid, carWords, noHandSaid, passesSaid, stillWords } from "./words.ts";

/** Why a carriage sits out the next pass: a foe stands on it, it was told to miss one turn (`sitOut`, a foe's `freeze`), or Drag. */
export type Sits = "boarder" | "rest" | "drag";

/** One carriage as the player sees it. `sits`: why the card coupled there, or laid there this turn, sits out the next pass, or null. `chip`: what it will do there, and of one that sits out why, and what goes on all the same. */
export type FlatcarView = {
  readonly flatcar: number;
  readonly card: { readonly uid: number; readonly name: string; readonly key: string; readonly paint: Paint | null } | null;
  /** The card laid on it this turn, which couples as the turn ends. `stays`: a card played since has counted it, so it can't be taken back. `paid`: the energy it took, which taking it back returns. */
  readonly laid: { readonly uid: number; readonly name: string; readonly key: string; readonly paint: Paint | null; readonly stays: boolean; /** The hand is full, so it can't come back now. */ readonly noRoom?: true; /** It is upgraded as it couples (side.ts `tunedAsTheyStand`). */ readonly better?: true; readonly paid: number } | null;
  readonly boarded: boolean;
  readonly sits: Sits | null;
  /** It sits out with no foe on it, and that stops nothing of what it does: a rule that holds, or what it does as it is destroyed (side.ts `goesOn`). Absent for any other. */
  readonly unstopped?: true;
  readonly chip: string;
  /** The cows aboard. */
  readonly cows: number;
  /** What the cows give each damage and Block number of it: one each, or more where something counts them twice or counts every carriage's here. */
  readonly herd: number;
  /** What else of it those cows add to (Cowpower): its Heat, its cards. Absent where it makes neither, or they do not. */
  readonly gives?: readonly ("heat" | "draw")[];
  /** For a dead card's that works (Dead Ringers): the kind of the card whose Couple side it does. */
  readonly does?: string;
  /** A dead carriage that nothing has work: a Cinder's, or a card's that stands there dead (language.ts `stand`). */
  readonly dead?: true;
  /** Alight: how many of your turns' ends it has left, this one's among them (1: it burns up as this turn ends). Null: not alight. */
  readonly alight: number | null;
  /** Whether that fire goes out then, and the carriage stays. */
  readonly goesOut: boolean;
  /** Moved by hand now it activates (lays.ts `wouldActivate`); absent for one that would not. */
  readonly movedActivates?: true;
  /** The damage it has dealt this turn, for one a foe has a copy of (foe-words/copies.ts); absent for one with none. */
  readonly copied?: number;
  /** The cards whose Play lines it does each turn, the older first, for one that does those of cards played; none yet, where none was. Absent for any other. */
  readonly plays?: readonly { readonly uid: number; readonly name: string; readonly key: string; readonly tier: number }[];
  /** It is not beside the foe's train, and can't touch it (foe-words/beside.ts); absent for one that can. */
  readonly far?: true;
  /** Whose own carriage it is, loaded or empty: whose rule it has, whose it is said to be ("Nell's", "Buck's") and its sentence (content/riders.ts `Carriage`). `bucks`: it is Buck's, with that rider's rule. Absent for one with no rule. `chip` says nothing of it. */
  readonly whose?: { readonly rider: RiderKey; readonly name: string; readonly says: string; readonly bucks?: true };
  /** The damage this carriage dealt in the last whole pass (its words in the text game). */
  readonly last: number;
};

/**
 * The observation's `mech.train`: every count the train declares (counts.ts) is here. `hook`: the names of the cards
 * a hook holds, `holders` the foe whose own hook holds each of them, null for the Hangman's. `repeats`: this turn's, which the cards count. `drawnPast`: cards drawn past the hand this turn.
 */
export type TrainView = {
  readonly heat: number;
  /** Something in the run makes Heat or uses it, or has (heat-here.ts): until then its number stands nowhere. */
  readonly heats: boolean;
  readonly drag: number;
  readonly free: number;
  readonly flatcars: readonly FlatcarView[];
  readonly hook: readonly string[];
  readonly holders: readonly (number | null)[];
  readonly built: number;
  readonly repeats: number;
  readonly drawnPast: number;
  /** The cows waiting in the cab: as a turn ends they climb aboard the front card coupled in it (couple.ts `stand`). */
  readonly cab: number;
  /** The foe the player set the sight on, or null: the train takes the weakest it can reach (aim.ts `aimOf`). */
  readonly aim: number | null;
  /** The carriages the foes' shown moves go for on the train as it stands, in train order (types.ts `carsNamed`). */
  readonly named: readonly number[];
  /** Whether each foe's move after the one it shows is to be read beside it (`seeTwo`): the order of its moves is the observation's own (core `MovesView`). */
  readonly seesTwo: boolean;
  /** The bets that stand (`FoeData.bets`): what each foe bets and on what, how much of it there is, and what she bets next either way. */
  readonly bets: readonly Bet[];
  /** The foes that move first if they fall this turn (`FoeData.parting`). */
  readonly parting: readonly number[];
  /** Those with a song still to sing (`FoeData.sings`), by uid, and whether each sings this turn. */
  readonly songs: Readonly<Record<string, boolean>>;
  /** The shows on (`FoeData.bottles`): how many times each foe does its act this turn, and the bottles of its left to drink. */
  readonly shows: readonly Show[];
  /** What a foe has thrown in this fight (the Company Town's house), `up` until it is down on the line; null while nothing was. It is said after it is gone, too: it is thrown once. */
  readonly thrown: { readonly foe: number; readonly up: boolean } | null;
  /** How her next turn starts as the train stands, the cards laid coupled: with a hand, and with how many passes. */
  readonly starts: NextTurn;
  /** The foes that will do again what they do this turn, by uid, and on how many turns (language.ts `again`). */
  readonly again: Readonly<Record<string, number>>;
  /** The foes that joined the train (language.ts `hire`), by the card each became, wherever it is now. */
  readonly hired: Readonly<Record<string, Hired>>;
  /** How many of your places are beside a foe's train, from the front; null where none runs beside yours. */
  readonly beside: number | null;
};

/** The carriages that sit out the next pass for Drag: the rearmost loaded ones, as many as the Drag. */
function dragged(s: TrainState): ReadonlySet<number> {
  const coupled = Object.keys(s.cars)
    .map(Number)
    .sort((a, b) => a - b);
  return new Set(s.drag <= 0 ? [] : coupled.slice(-s.drag));
}

/** A card on the train or on the hook as the view names it: its name, kind and tier. */
export type ObservedCard = { readonly name: string; readonly key: string; readonly tier: number };

/** What the page says of a house still on its way down. */
export const COMING_DOWN = "It is still coming down. It lands after the pass of your next turn, and nothing can hit it before that.";

/** What a carriage that does the lines of cards played says of them. */
const doesAgain = (plays: readonly ObservedCard[]): string => (plays.length === 0 ? " Nothing yet." : ` Now it does ${plays.map((c) => c.name).join(", then ")}.`);

/** What a chip says of why its carriage sits out. */
const SITS: Readonly<Record<Sits, string>> = { boarder: "a foe stands on it", rest: "the next time only", drag: "Drag" };

/** Whose words a card's carriage has where it stands, or would, and at which tier: its own, for a Copycow those of the one it copies, which `whose` says before them, and nobody's ("") for a dead one. With no fight to read (`ctx` null), its own at the tier printed on it. */
function wordsAt(ctx: TrainCtx | null, uid: number, card: ObservedCard): { readonly key: string; readonly tier: number; readonly whose: string } {
  const works = ctx === null ? null : worksAs(ctx, uid);
  if (ctx !== null && works === null && dataOfCard(ctx, uid) === null) return { key: "", tier: 0, whose: "" };
  if (ctx === null || works === null || works.of === uid) return { key: card.key, tier: works?.tier ?? card.tier, whose: "" };
  const from = coupledFlatcars(ctx).find((f) => ctx.s.cars[at(f)] === works.of);
  return { key: ctx.port.card(works.of).key, tier: works.tier, whose: `Does what carriage ${from} does${works.times === 1 ? "" : `, ${times(works.times)}`}: ` };
}

/** What a card's carriage does where it stands, or would, in words, with its own cows and its own place. A dead one's say so. */
function doesNow(game: Game, ctx: TrainCtx | null, uid: number, card: ObservedCard, place: Place): string {
  const { key, tier, whose } = wordsAt(ctx, uid, card);
  const words = carWords(game, key, tier, place);
  return words === null ? `A dead carriage.${aflame(place.alight, 0, place.goesOut)}` : whose + words;
}

/**
 * What it says while it sits out: why, and what of its line goes on all the same. `stops`: what stops it, where Drag holds one
 * that misses its turn besides. Regression (a stranger's look, 2026-12-24): Dead Ringers under Drag said "Sits out: Drag." and no
 * more, while the Cinders it has work went on hitting each turn.
 */
function sitsOutNow(game: Game, ctx: TrainCtx | null, uid: number, card: ObservedCard, place: Place, sits: Sits, stops: Sits = sits): string {
  const { key, tier, whose } = wordsAt(ctx, uid, card);
  if (key === "") return doesNow(game, ctx, uid, card, place);
  return `Sits out: ${SITS[sits]}.${stillWords(game, key, tier, place, stops, whose)}${aflame(place.alight, 0, place.goesOut)}`;
}

/** Whose a carriage is, and its sentence; nothing for one with no rule. */
function whoseAt(game: Game, s: TrainState, flatcar: number): Pick<FlatcarView, "whose"> {
  const w = s.whose?.[at(flatcar)];
  const says = w === undefined ? null : carriageWords(game, w.rider);
  return w === undefined || says === null ? {} : { whose: { rider: w.rider, name: ownersName(w.bucks === true ? "Buck" : RIDERS[w.rider].name), says, ...(w.bucks === true ? { bucks: true as const } : {}) } };
}

/** Whether sitting out stops nothing of what a card's carriage does. */
function unstopped(ctx: TrainCtx | null, uid: number, stops: Sits): boolean {
  const side = ctx === null ? null : cardSideOf(ctx, uid);
  return side !== null && side.length > 0 && side.every((a) => goesOn(a, stops) === "on");
}

/**
 * What the player sees of the train (the observation's `mech.train`). `cards`: each card uid's name, kind and tier, by uid
 * as text. `goneFor`: the carriages the foes are going for. `ctx`: the fight, for what holds on the train and what each
 * carriage does by it. `heats`: whether Heat is anything to the run.
 */
export function trainObserve(game: Game, s: TrainState, cards: Readonly<Record<string, ObservedCard>>, goneFor: readonly number[] = [], seesTwo = false, ctx: TrainCtx | null = null, heats = s.heat > 0): Json {
  const data = dataOf(game);
  const drag = dragged(s);
  // The loaded carriages as the acts read them (run.ts `coupledFlatcars`), for each one's words where it stands.
  const coupled = Object.keys(s.cars)
    .map(Number)
    .filter((f) => s.cars[String(f)] !== undefined);
  // With those laid this turn, as each will find the train when it couples.
  const loaded = [...coupled, ...s.laid.map((l) => l.flatcar)].sort((a, b) => a - b);
  const cardOf = (uid: number): ObservedCard => cards[String(uid)] ?? { name: "a card", key: "", tier: 0 };
  const named = (uid: number): { readonly uid: number; readonly name: string; readonly key: string; readonly paint: Paint | null } => {
    const { name, key } = cardOf(uid);
    return { uid, name, key, paint: data(key)?.paint ?? null };
  };
  const better = ctx === null ? [] : tunedAsTheyStand(ctx);
  // The train as the laid cards will have coupled on it, for what each does there.
  const coupledOn: TrainCtx | null = ctx === null || s.laid.length === 0 ? ctx : { ...ctx, s: { ...s, cars: { ...loadedCars(ctx) }, fight: { ...s.fight, tuned: [...s.fight.tuned, ...better] } } };
  const works = ctx !== null && holdsNow(ctx, "worksBoarded");
  const alightTimes = ctx === null ? 2 : holding(ctx, "alightTimes", 2);
  /** The cards whose Play lines a carriage does each turn, or none for one that does no card's. */
  const playsOf = (uid: number, f: number): NonNullable<FlatcarView["plays"]> | null => (coupledOn === null ? null : playsDone(coupledOn, uid, f)?.flatMap((l) => (cards[String(l.card)] === undefined ? [] : [{ uid: l.card, ...cards[String(l.card)]! }])) ?? null);
  /** Of a dead one, coupled there or laid: the kind of the card it does the side of, or that nothing has it work. */
  const doesAs = (uid: number): Pick<FlatcarView, "does" | "dead"> => {
    if (coupledOn === null || dataOfCard(coupledOn, uid) !== null) return {};
    const of = worksAs(coupledOn, uid)?.of;
    return of === undefined ? { dead: true } : { does: coupledOn.port.card(of).key };
  };
  // What counts on a carriage where that is more than what is aboard it.
  const stands: Partial<ReturnType<typeof standsWith>> = ctx === null ? {} : standsWith(ctx);
  const counts = (uid: number | undefined, f: number): Pick<Place, "counts"> => (ctx === null || uid === undefined ? {} : { counts: soFar(ctx, uid, f) });
  const flatcars: FlatcarView[] = [];
  for (let f = 1; f <= s.flatcars; f++) {
    const uid = s.cars[String(f)];
    const boarded = s.boarders[String(f)] !== undefined;
    if (uid === undefined) {
      const l = s.laid.find((x) => x.flatcar === f);
      // A foe felled by a card climbs onto one laid the same turn (forecast.ts `arrives`), which then couples and does nothing.
      const sits: Sits | null = l !== undefined && boarded && !(coupledOn !== null && holdsNow(coupledOn, "worksBoarded")) ? "boarder" : null;
      const plays = l === undefined ? null : playsOf(l.card, f);
      const place: Place = { flatcar: f, coupled: loaded, ...blowOf(s, l?.card), ...counts(l?.card, f) };
      const chip = l === undefined ? "empty" : sits !== null ? sitsOutNow(game, coupledOn, l.card, cardOf(l.card), place, sits) : doesNow(game, coupledOn, l.card, cardOf(l.card), place) + (plays === null ? "" : doesAgain(plays));
      flatcars.push({ flatcar: f, card: null, laid: l === undefined ? null : { ...named(l.card), stays: l.read === true || boarded, ...(ctx !== null && ctx.port.room() <= 0 ? { noRoom: true as const } : {}), ...(better.includes(l.card) ? { better: true as const } : {}), paid: l.paid }, boarded, sits, chip, cows: 0, herd: 0, alight: null, goesOut: false, last: 0, ...(plays === null ? {} : { plays }), ...(l === undefined ? {} : doesAs(l.card)), ...whoseAt(game, s, f) });
      continue;
    }
    // What the train remembers of a carriage is kept by its card, so it goes with the card when two change places.
    const alight = s.alight[String(uid)];
    const aboard = s.cows[String(uid)] ?? 0;
    const sits: Sits | null = boarded && !works ? "boarder" : s.resting.includes(uid) ? "rest" : drag.has(f) ? "drag" : null;
    const place: Place = { flatcar: f, coupled, cows: aboard, ...(alight === undefined ? {} : { alight, alightTimes }), ...stands[String(f)], ...blowOf(s, uid), ...counts(uid, f) };
    // Told to miss its turn, it may be held by Drag as well, which stops more.
    const stops: Sits | null = sits === "rest" && drag.has(f) ? "drag" : sits;
    const plays = playsOf(uid, f);
    const taken = ctx === null ? 0 : wear(ctx, f).worn;
    const far = ctx !== null && !reachesFoes(ctx, f);
    const makes = ctx === null || stands[String(f)]?.gives !== true ? [] : flatActs(sideOf(ctx, uid) ?? []);
    const gives = (["heat", "draw"] as const).filter((kind) => makes.some((a) => a.do === kind && !(a.do === "heat" && a.back === true)));
    const chip = `${far ? "It isn't beside him, so it can't hit him.\n" : ""}${sits !== null ? sitsOutNow(game, ctx, uid, cardOf(uid), place, sits, stops!) : doesNow(game, ctx, uid, cardOf(uid), place) + (plays === null ? "" : doesAgain(plays))}${taken > 0 ? ` It has taken ${taken} damage.` : ""}`;
    flatcars.push({ flatcar: f, card: named(uid), laid: null, boarded, sits, ...(stops !== null && stops !== "boarder" && unstopped(ctx, uid, stops) ? { unstopped: true as const } : {}), chip, cows: aboard, herd: stands[String(f)]?.cows ?? aboard, ...(gives.length === 0 ? {} : { gives }), ...doesAs(uid), alight: alight ?? null, goesOut: place.goesOut === true, last: s.lastRun[String(uid)] ?? 0, ...(ctx !== null && wouldActivate(ctx, uid) ? { movedActivates: true } : {}), ...(plays === null ? {} : { plays }), ...(isCopied(s, uid) ? { copied: s.turn.copied?.[String(uid)] ?? 0 } : {}), ...(far ? { far: true as const } : {}), ...whoseAt(game, s, f) });
  }
  const view: TrainView = {
    heat: s.heat,
    heats,
    drag: s.drag,
    free: flatcars.filter((x) => x.card === null && x.laid === null).length,
    flatcars,
    hook: s.hook.map((uid) => cards[String(uid)]?.name ?? "a card"),
    holders: s.hook.map((uid) => holderOf({ s }, uid)),
    built: s.built,
    repeats: countOf(s.turn, "repeat"),
    drawnPast: countOf(s.turn, "drawnPast"),
    cab: s.cab,
    aim: s.aim,
    named: goneFor,
    seesTwo,
    bets: ctx === null ? [] : betsOn(ctx),
    parting: s.turn.parting ?? [],
    songs: ctx === null ? {} : songsToCome(ctx),
    shows: ctx === null ? [] : showsOn(ctx),
    thrown: s.thrown === undefined ? null : { foe: s.thrown.foe, up: !s.thrown.down },
    starts: ctx === null ? AS_EVER : nextTurn(ctx),
    again: { ...s.again },
    hired: { ...s.hired },
    beside: ctx === null ? null : besideNow(ctx),
  };
  return view as unknown as Json;
}

/** What a carriage's line says that no view has: the foe who stands on it by its name, and a card's Play side. */
export type OfTheFight = { readonly onIt: (flatcar: number) => string | null; readonly played: (card: { readonly uid: number; readonly key: string }) => string };

/** The text game's lines for the train's view. */
export function trainNarrate(view: Json, words: Words, { onIt, played }: OfTheFight): readonly string[] {
  void words;
  const boarded = (f: FlatcarView): string => ((who) => (!f.boarded || who === null ? "" : ` ${boardedSaid(who)}`))(onIt(f.flatcar));
  // Its fire sends the card back to the hand, and what it does there is not on its carriage.
  const comesBack = (f: FlatcarView): string => ((says) => (says === "" ? "" : ` ${says}`))(f.card === null || f.alight === null || f.goesOut ? "" : played(f.card));
  const v = view as unknown as TrainView;
  const aboard = (n: number): string => (n === 0 ? "" : ` ${n === 1 ? "1 cow" : `${n} cows`} aboard.`);
  const lines = [`Train: Heat ${v.heat}, Drag ${v.drag}, ${v.free} of ${v.flatcars.length} carriages empty.`];
  // Each carriage's paint, which Pressure Gauge counts (T5 r1 finding 13: both first-timers met "three paints" on no screen).
  // Whose carriage it is, and what that does for the card on it: last, for it goes on whatever the card's own line says.
  const theirs = (f: FlatcarView): string => (f.whose === undefined ? "" : ` ${whoseSaid(f.whose.name, f.whose.says)}`);
  const said = (c: { readonly name: string; readonly paint: Paint | null }): string => `${c.name}${c.paint === null ? "" : ` (${COLOUR[c.paint]})`}`;
  for (const f of v.flatcars) {
    if (f.card !== null) lines.push(`  Carriage ${f.flatcar}: ${said(f.card)}. ${f.chip}${aboard(f.cows)}${f.last > 0 ? ` It last dealt ${f.last}.` : ""}${boarded(f)}${comesBack(f)}${theirs(f)}`);
    else if (f.laid !== null) lines.push(`  Carriage ${f.flatcar}: ${said(f.laid)}, coupled this turn: ${f.sits === null ? "it activates as your turn ends, and " : ""}${f.laid.stays ? `it stays, for ${f.boarded ? "a foe stands on it" : "a card you played counted it"}` : f.laid.noRoom === true ? "your hand is full, so you can't take it back now" : `until ${f.sits === null ? "then" : "your turn ends"} you can take it back`}. ${f.chip}${boarded(f)}${theirs(f)}`);
    else lines.push(`  Carriage ${f.flatcar}: empty.${theirs(f)}`);
  }
  if (v.cab > 0) lines.push(`  In the cab: ${v.cab === 1 ? "1 cow. As your turn ends, it climbs" : `${v.cab} cows. As your turn ends, they climb`} aboard the front card you coupled this turn.`);
  if (v.repeats > 0) lines.push(`  Repeats this turn: ${v.repeats}.`);
  if (v.drawnPast > 0) lines.push(`  Extra cards drawn this turn: ${v.drawnPast}.`);
  if (v.hook.length > 0) lines.push(`  On the hook: ${v.hook.join(", ")}.`);
  for (const b of v.bets) lines.push(`  The bet: ${b.count} of ${b.n} ${b.on === "block" ? "Block" : "damage dealt"}. Met, the next is ${b.met.n}${b.met.on === b.on ? "" : " on Block"}; not met, ${b.missed}.${b.on === "block" ? "" : b.turns === null ? " Once she is down to two thirds of her health, she bets on Block instead." : b.turns === 0 ? " At two thirds of her health she bets on Block, so this is her last bet on damage." : ` ${b.turns} more damage takes her to two thirds of her health: she calls it off and bets on Block instead.`}`);
  for (const x of v.shows) lines.push(`  The show: he does this turn's act ${x.times === 1 ? "once" : times(x.times)}. Bottles left: ${x.left}.`);
  if (v.thrown?.up === true) lines.push(`  ${COMING_DOWN.replace("It is", "The house is")}`);
  if (!v.starts.hand) lines.push(`  ${noHandSaid(v.starts)}`);
  if (v.starts.passes !== 1) lines.push(`  ${passesSaid(v.starts)}`);
  if (v.beside !== null) lines.push(`  ${v.beside === 1 ? "Your front carriage is" : `Your front ${v.beside} carriages are`} beside him.`);
  if (v.built > 0) lines.push(`  Models the Company Town has built: ${v.built}.`);
  return lines;
}
