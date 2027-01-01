// What a player sees of the line (synthesis 2.3, 2.4, 2.6; promises 3, 4, 22): the view (`LineView`), the two buttons'
// prices, the counter under the bar, the text game's lines and the narration. Unit `line-view`.
//
// The Land button (promise 3) is `landing.ts` `landingOf`, the one reckoning `deal` deals, item by item, with the foes it
// fells, what Dead Hang's held hit does, and who goes home by its tricks: the settlement `feats.ts` `settle` makes on the same
// input the landing makes it from (`state.ts` `featsInput`), read before the damage (7.1).
//
// The Ride on button (promise 4) is priced on a copy of the real turn, as core's `forecastTurn` reads the foes' turn and
// then one step further: the copy ends the turn on `ride`, runs their turn and her next turn's start (where Grip, the
// wipe-out and decay settle; 9.1), and the price is what the copy did. So the closing-in hit, their hits, the Grip spent
// or the wipe-out, the symbols decay takes and the god trick are the rules' own work, never a second reckoning of them.
// The copy reads nothing hidden, as `forecastTurn`'s does: the draw pile is drawn again from what is public, a foe
// whose move is hidden makes none, and she cannot fall in it, so every hit counts.

import type { AmountNow, CardId, CardUid, EncSim, EnemyId, EnemyState, EnemyUid, EventLog, GameEvent, Json, MechEvent, Words } from "../../../../packages/core/src/index.ts";
import { SCREEN_SEED, andList, blowsOf, callWave, capitalize, cloneState, encSim, endTurnThroughEnemyTurn, intentHidden, moveAfter, onInAt, redrawPiles, startPlayerTurn, waveSlots, wordsOf } from "../../../../packages/core/src/index.ts";
import { gods } from "../../bible/story.ts";
import { counterWords, settle } from "../feats.ts";
import type { Settlement } from "../feats.ts";
import { daemonsStanding, debtOf, debtsOwed, featsInput, gainedOf, godsWatch, lineOf, looksIn } from "../state.ts";
import { toCome as stillToCome } from "../debt/daemons.ts";
import type { Bar, BarRead, Blow, Decayed, DeedView, EndPrice, GodTrick, Kind, LandPrice, Landing, LineState, LineView, Lot, MarkDoes, Moment, SpotDone, SpotMoved, ThingPrice } from "../types.ts";
import { DEBT, DEBT_EV, KINDS, LINE, LINE_EV, barSize, emptyBar, leadOf, payloadText, unpackBar } from "../types.ts";
import { part } from "../../content/keys.ts";
import { barCounted, barLands, holds, inHand, withFirst } from "./bar.ts";
import { handBrings } from "./brings.ts";
import { boardSays, boardView, mustRide, rideTimes } from "./boards.ts";
import { holdsFor, mealGoes, stampOf, takesNow, waitedAll } from "./company.ts";
import { cardName, nameOfCard } from "./card-name.ts";
import { chipperView } from "./chipper.ts";
import { fliesSay, markHere, markView } from "./marks.ts";
import { watchedOf } from "./watched.ts";
import { comesApartNow, comesThen, deedsNow, moreOfHis, onBelly } from "./daemons.ts";
import { crowdCards, crowdView } from "./crowd.ts";
import { energyOver, handSkipped, idleNow, onceOff, readerNow, staleKind } from "./cardop.ts";
import { clausesOf, comesHidden, fixWords, listens, plainCounts, wouldFix } from "./effects.ts";
import { blowOf, growing, moveOf } from "./grows.ts";
import { GREETING, handAt, handFor, handWords, stayedShort } from "./hand.ts";
import { FOE_EV, aloneOf } from "./foes.ts";
import { getsUpWith, longSays, managementNow, seenShare, shrugsOff, spitHits, spitsBack } from "./habits.ts";
import { timesOf } from "./bar.ts";
import { counted, foursOf, landingOf, landingUntold, isVelvet, standsAt, timesNow, timesWas } from "./landing.ts";
import { atHer, herLine, velvetOf, takesAllIn } from "./park.ts";
import { asItEnds, asItRides, hatCoin, heldTo, landRefusal, landable, landsFree, landsOnThing, notched, oneWay, rideRefusal, skateFor, thingInReach, unreached } from "./payload.ts";
import { comesToMuch, lotNames, nextSaid, takesBlock } from "./arrives.ts";
import { figure as large, partsSaid } from "./multiplier.ts";
import { READS_KINDS, arrivesHere, fallsFor, goWith, kindsReadBy, landCosts, nextOnTurn, payWords, rowOf, spotComes, spotAsksAfter, spotBeside, spotByPlace, spotHears, spotHearsLandings, spotRises, spotShows, spotSigns, spotView, stepIn, swingsHere, would } from "./spots.ts";
import type { SpotHeard } from "./spot-verbs.ts";
import { LEFT_ALONE, pastShut } from "./spot-verbs.ts";
import { shutsOut } from "./shuts.ts";
import { closes } from "./in-place.ts";
import { closesAnyway, closingHit, hadEnough, hangs, lendHealth, whistles } from "./ride.ts";
import { wornNow } from "./stale.ts";
import { roundTold, wheelNow, wheelSays } from "./wheel.ts";
import { LINE_TUNING, lineTuning } from "./tuning.ts";
import { GOD_TRICK_NAME, KIND_WORD, kindCount, numberWord, shareWord } from "./words.ts";
import { ofNoCard, takesBlockWords, whoCloses } from "./say.ts";

// ---- names -------------------------------------------------------------------------------------------------------------

/** A foe as the screen names it: its cast name or its kind's, numbered beside a twin (or always, unless the game numbers twins only). */
function foeName(es: EncSim, e: EnemyState): string {
  const nameOf = (x: EnemyState): string => x.cast ?? es.game.content.enemies[x.enemy]?.name ?? String(x.enemy);
  const name = nameOf(e);
  const twin = es.enc.enemies.some((x) => x.uid !== e.uid && nameOf(x) === name);
  return wordsOf(es.game).foeNumbers === "twins" && !twin ? name : `${name} ${e.uid}`;
}

/** A god by the kind of trick that is his (story `gods`): "the Kick". */
const godName = (k: Kind): string => gods[k].name;

/** Symbols as a list in `KINDS` order ("a spin and two Hands"), "" for none. */
const barWords = (b: BarRead): string => andList(KINDS.filter((k) => b[k] > 0).map((k) => kindCount(k, b[k])));

/** A number as the buttons show it: whole numbers whole, any other to two places ("1.5", "4.67"). */
const figure = (x: number): string => String(Number(x.toFixed(2)));

// ---- the counter under the bar (2.6, promise 22) ------------------------------------------------------------------------

/** What a landing's feats would do now, on the input the landing itself has; `fells`: those it would fell. */
const settlementNow = (es: EncSim, s: LineState, fells: readonly number[] = []): Settlement => settle({ ...featsInput(es, barLands(es, s), fells), first: withFirst(es) });

/**
 * The counter under the bar and its outlines (promise 22), from `feats.ts` `settle` on `state.ts` `featsInput`.
 */
export function counterOf(es: EncSim, s: LineState): { readonly words: string | null; readonly missing: Bar } {
  const settled = settlementNow(es, s), words = counterWords(settled, featsInput(es, emptyBar()).asks.filter((a) => a.later !== true).length, godsWatch(es));
  return { words, missing: words === null ? emptyBar() : { ...settled.missing } };
}

// ---- the Land button (2.3, promise 3) -------------------------------------------------------------------------------------

/**
 * What a landing says of the debts that go by it, by id: "The Kick lets one go.", "The Kick and the Carver each let one go."; "" for none.
 */
function letGoWords(es: EncSim, debts: readonly number[]): string {
  const godsOf = debts.flatMap((id) => debtsOwed(es).filter((d) => d.id === id).map((d) => d.god));
  if (godsOf.length === 0) return "";
  const names = [...new Set(godsOf)].map(godName);
  if (names.length === 1) return `${capitalize(names[0]!)} lets ${numberWord(godsOf.length)} go.`;
  return `${godsOf.length === names.length ? `${capitalize(andList(names))} each let one go.` : `${capitalize(numberWord(godsOf.length))} debts go: ${andList(names)}.`}`;
}
/** Who goes home by these feats, and which debts go with the last who came for them: the same as the debt does of it (`debt/fight.ts` `homeWith`). `falls`: whether one the landing leaves is down all the same once her cards are through. Regression (dealt, 2027-01-01): it felled one Heel, sent one home, and Dominoes felled the third; the debt went, and LAND said nothing of it. */
function goesHome(es: EncSim, { sends }: Settlement, fells: readonly number[], falls: (uid: number) => boolean): { readonly says: string; readonly debts: readonly number[] } {
  if (godsWatch(es)) return ((debts) => ({ debts, says: letGoWords(es, debts) }))(sends.map((x) => x.id));
  const up = daemonsStanding(es), went = new Map<number, number>(), debt = debtOf(es);
  for (const { id } of sends) went.set(id, (went.get(id) ?? 0) + 1);
  const off = up.filter((x) => (went.get(x.uid) ?? 0) >= x.bodies), left = fells.filter((uid) => !off.some((x) => x.uid === uid));
  const gone = (d: number): boolean => off.some((x) => x.debt === d) && !comesApartNow(es, left.filter((uid) => up.some((x) => x.uid === uid && x.debt === d))) && up.every((x) => x.debt !== d || off.includes(x) || fells.includes(x.uid) || falls(x.uid)) && debt !== null && !stillToCome(es, debt, d);
  const debts = [...new Set(off.map((x) => x.debt))].filter((d) => d > 0 && gone(d));
  // One it fells as well is told as felled.
  const who = up.flatMap((x) => ((n) => (n === 0 || fells.includes(x.uid) ? [] : [n < x.bodies || x.bodies > 1 ? `${numberWord(n)} of ${named(es, x.uid)}` : named(es, x.uid)]))(Math.min(x.bodies, went.get(x.uid) ?? 0)));
  const one = who.length === 1 && !/ of /.test(who[0]!);
  return { debts, says: [...(who.length === 0 ? [] : [`${capitalize(andList(who))} ${one ? "goes" : "go"} home.`]), letGoWords(es, debts)].filter((x) => x !== "").join(" ") };
}

/** Whom this line would send home if he had had his turn (`DebtTuning.looks`), where the landing leaves him: that it doesn't yet. */
function notYet(es: EncSim, s: LineState, fells: readonly number[]): string | null {
  const all = featsInput(es, barLands(es, s), fells), now = new Set(settle(all).sends.map((x) => x.id)), then = settle({ ...all, asks: all.asks.map(({ later: _, ...a }) => a) });
  const who = daemonsStanding(es).filter((x) => !fells.includes(x.uid) && !now.has(x.uid) && looksIn(es, x) > 0 && then.sends.some((y) => y.id === x.uid));
  return who.length === 0 ? null : `Your trick doesn't send ${andList(who.map((x) => named(es, x.uid)))} home yet: ${who.length === 1 && who[0]!.bodies === 1 ? "he gets" : "they get"} a turn first.`;
}

/** A running sum as the button shows it: rounded down once, as the landing rounds (`landing.ts`). */
const shown = (x: number): string => String(Math.floor(x + 1e-9));

/**
 * The landing's sum as the button shows it, item by item (2.3): the points and spin first, worked out ("10 × 4 + 6 = 46",
 * a 720 named after it), then each share with its running total ("× 1.33 for Blood In: 67"), then the marks
 * ("Sand takes 6: 61"). The last number is what it deals.
 */
function sumWords(l: Landing): string {
  const sums: string[] = [];
  const after: string[] = [];
  let sum = 0;
  let open = true;
  let seven20 = false;
  const close = (): void => {
    if (!open) return;
    open = false;
    const worked = sums.join(" ");
    after.unshift(sums.length > 1 ? `${worked} = ${shown(sum)}${seven20 ? ", a 720" : ""}` : `${worked}${seven20 ? ", a 720" : ""}`);
  };
  for (const i of l.items) {
    const times = i.words.trim().startsWith("×");
    if (i.what === "seven20") seven20 = true;
    else if (open && (i.what === "tricks" || i.what === "plain" || i.what === "spin" || (i.what === "part" && !times))) {
      sum = i.what === "tricks" ? i.n : i.what === "spin" ? sum * i.n : sum + i.n;
      sums.push(i.words.trim());
    } else if (i.what === "thing") {
      close();
      sum = i.whole === true ? i.n : Math.floor(sum * i.n + 1e-9);
      after.push(i.whole === true ? capitalize(i.words.trim()) : `${capitalize(i.words.trim())}: ${shown(sum)}`);
    } else if (i.what === "mark" || i.what === "sand") {
      close();
      sum = Math.floor(sum + 1e-9) - i.n;
      after.push(`${i.what === "sand" ? "Sand" : "Off Balance"} takes ${i.n}: ${shown(sum)}`);
    } else {
      close();
      if (i.what === "board" || i.what === "place") sum = Math.floor(sum + 1e-9);
      sum = times ? sum * i.n : sum + i.n;
      after.push(`${capitalize(i.words.trim())}: ${shown(sum)}`);
    }
  }
  close();
  return after.join(". ");
}

/** A landing her turn goes on after leaves out what the place does as the turn ends: Ride on says that, with whatever she does in between. */
function asOf(landing: Landing, goesOn: boolean): Landing {
  if (!goesOn || landing.trick?.later !== true) return landing;
  const { trick: _, ...now } = landing;
  return now;
}

/** A landing with what the place does after it as it will be, where the place asks that: the blow that comes back, with what her cards do as she lands. */
function onceLanded(es: EncSim, s: LineState, foe: number, landing: Landing, goesOn: boolean, run: () => EndCopy): Landing {
  if (goesOn || landing.endsFight || !spotAsksAfter(es, s)) return landing;
  const { trick: _, ...as } = landing;
  const trick = would(es, s, { t: "land", foe, landing: as, comes: run().comes });
  return trick === null ? as : { ...as, trick };
}

/** What hangs over her lands only on a fight that goes on: what the landing leaves standing the place may fell right after it (a bell that comes down). */
const hangsYet = (landing: Landing, run: () => EndCopy): Landing =>
  landing.heldLands === 0 || run().heard.some((h) => h.ev === LINE_EV.heldLanded) ? landing : { ...landing, heldLands: 0 };

/** Whether the place did what it was to do, or anything, on the copy of an end of the turn. */
const placeDid = (heard: readonly SpotHeard[], says: string): boolean => heard.some((h) => h.ev === LINE_EV.spotDone || h.ev === LINE_EV.spotMoved || h.told === says);
/** What the place does as the turn ends comes only where whoever it is about is still up by then: a card of the landing may fell him first (Dominoes, the front Wright). */
const comesYet = (es: EncSim, s: LineState, landing: Landing, run: () => EndCopy): Landing => {
  const { trick, ...as } = landing;
  return trick?.later !== true || landing.endsFight || spotAsksAfter(es, s) || placeDid(run().heard, trick.says) ? landing : as;
};

/** Said of a landing that the Block before it leaves nobody for (Gravel Rash): nothing is landed, no debt goes and no golden hand comes. */
const WON_FIRST = "The Block you get first fells the last of them: the fight is won before you land.";
function neverLands(es: EncSim, landing: Landing): Landing {
  const { trick: _, ...l } = landing;
  return { ...l, fells: es.enc.enemies.map((e) => e.uid as number), up: [], heldLands: 0, endsFight: true };
}

/**
 * What a landing the golden hand comes for makes better for good. Regression (dealt, 2026-12-25): whoever it lets in hits her before the hand comes
 * down, and Stunt Double had High Five there twice more: it said "Caveman is Fixed for good" and gave it 8 more points besides.
 */
const fixesOf = (es: EncSim, s: LineState, run: () => EndCopy): ReturnType<typeof fixWords> =>
  wouldFix(es, s).length === 0 ? null : fixWords(es, run().heard.flatMap((h) => h.fixed ?? []));

/** What the Limpet makes of the line as turn 1 ends, however it ends: "The Limpet turns Ollie into a free 540, and makes 540 free."; nothing where it changes none. */
function stampWords(es: EncSim, s: LineState): readonly string[] {
  const made = stampOf(es, s);
  if (made === null) return [];
  const to = cardName(es, made.last), names = made.firsts.map((uid) => cardName(es, uid)), others = names.filter((x) => x !== to), [one, two] = others;
  const turns = one === undefined ? [] : two === undefined ? [`turns ${one} into a free ${to}`] : [`turns ${one} and ${one === two ? "the other one" : two} into free copies of ${to}`];
  return [`The Limpet ${[...turns, ...(others.length === names.length ? [] : [`makes ${to} free`])].join(", and ")}.`];
}

/** Her Highness comes out of `her`, Velvet: that whoever else is left goes, and what she stands on for the debts Scuff hasn't paid. */
function outWords(es: EncSim, her: string, velvet: EnemyUid, fells: readonly number[], heard: readonly SpotHeard[]): string {
  const alone = es.enc.enemies.every((e) => e.uid === velvet || fells.includes(e.uid)), owed = heard.find((h) => h.ev === FOE_EV.owed)?.n ?? 0;
  return `Somebody comes out of ${her}${alone ? "" : ", and everybody else goes"}.${owed === 0 ? "" : ` She stands on ${owed} Block for what you owe.`}`;
}

/** What the mark over this fight makes of an end of the turn, as the copy that plays it heard; null where it does nothing to it, or none hangs here. `landing`: the one it ends on. */
function markDoes(es: EncSim, landing: Landing | null, goesOn: boolean, run: () => EndCopy): MarkDoes | null {
  const god = markHere(es);
  if (god === null) return null;
  const flies = landing?.flies ?? [];
  if (flies.length > 0) return { n: 0, says: fliesSay(flies.map((uid) => named(es, uid))) };
  const did = goesOn || god === "grind" ? undefined : run().heard.find((h) => h.at === "end" && (h.ev === LINE_EV.mark || h.ev === LINE_EV.kept || h.ev === LINE_EV.givenBack));
  return did === undefined ? null : { n: did.ev === LINE_EV.mark ? did.n : 0, says: did.told };
}
/** What each of the gods' daemons who still stands after an end hits her for, by uid; undefined with none of them here, and where they don't come to it. */
function blowsAfter(es: EncSim, run: () => EndCopy, gone: (uid: number) => boolean = () => false): Readonly<Record<string, number>> | undefined {
  const his = daemonsStanding(es).filter((x) => !gone(x.uid));
  return his.length === 0 ? undefined : Object.fromEntries(his.map((x) => [x.uid, run().comes.get(x.uid) ?? 0]));
}

/** The Land button's price on one foe (promise 3): "17 × 1.5 = 25. The Kick lets one go." */
export function landPrice(now: EncSim, line: LineState, aim: number): LandPrice {
  const payload = payloadText({ t: "land", foe: aim });
  let ran: EndCopy | null = null;
  const run = (): EndCopy => (ran ??= endCopy(now, payload));
  const { es, s, foe: on, won } = asItEnds(now, line, aim as EnemyUid);
  if (won) return { payload, foe: aim, words: WON_FIRST, landing: neverLands(now, landingOf(now, line, aim)), letsGo: 0, brings: false, goesOn: false };
  const foe = on as number, goesOn = landsFree(es, s);
  const landing = comesYet(es, s, hangsYet(onceLanded(es, s, foe, asOf(landingOf(es, s, foe), goesOn), goesOn, run), run), run);
  const home = goesHome(es, settlementNow(es, s, landing.fells), landing.fells, (uid) => run().downs.has(uid as EnemyUid));
  const words: string[] = [`${sumWords(landing)}.`];
  if (landing.fells.length > 0) words.push(`Fells ${andList(landing.fells.map((uid) => named(es, uid)))}.`);
  const go = goWith(es, s, landing);
  words.push(...fallenWords(es, s, landing, go));
  // What the gods' own make of it: who comes as one of them falls, and what goes into a belly.
  const own: string[] = landing.endsFight ? [] : [...comesThen(es, landing.fells.filter((uid) => !landing.up.includes(uid)), go)];
  words.push(...own);
  const besides = es.enc.enemies.flatMap((e) => (landing.up.includes(e.uid) ? (spotRises(es, s, e.enemy)?.besides ?? []) : [])).join(" ");
  if (besides !== "") words.push(besides);
  if (landing.trick !== undefined) words.push(landing.trick.says);
  const target = es.enc.enemies.find((e) => (e.uid as number) === foe);
  // Her Highness comes out by a landing on her, by what one on another leaves for her, or by what her cards and parts do as it lands: the copy knows.
  const her = velvetOf(es), brings = her !== null && run().heard.some((h) => h.ev === LINE_EV.receiver && h.at === "end"), onHer = brings && her.uid === target?.uid;
  const comesOut = brings ? outWords(es, onHer ? "her" : named(es, her.uid), her.uid, landing.fells, run().heard) : null;
  if (comesOut !== null) words.push(comesOut);
  if (target !== undefined && !landing.fells.includes(foe) && !go.has(foe)) own.push(...bellyWords(es, s, target, landing.deals));
  if (!onHer && target !== undefined && !landing.fells.includes(foe) && !go.has(foe)) words.push(...stillStands(es, s, target, landing, landing.endsFight ? null : (run().stands.get(foe) ?? null)));
  if (landing.heldLands > 0) words.push(`The ${landing.heldLands} hanging lands on you.`);
  const hand = handFor(es, s), fixes = fixesOf(es, s, run);
  if (hand !== null) words.push(handWords(hand));
  if (fixes !== null) words.push(fixes.says);
  const notch = notched(es, s, landing), notches = notch === undefined ? null : { of: notch.uid as number, says: `${cardName(es, notch.uid as CardUid)} has ${lineTuning(es.game).parts.notch} more points for good.` };
  if (notches !== null) words.push(notches.says);
  const pile = pileWords(es, landing, run);
  if (pile !== null) words.push(pile);
  if (landing.door !== undefined) words.push(landing.door.says);
  const gone = home.says, yet = notYet(es, s, landing.fells);
  if (gone !== "") words.push(gone);
  if (yet !== null) words.push(yet);
  // The place may win the fight for it as the turn ends.
  const mark = markDoes(es, landing, goesOn, run), blows = goesOn || landing.endsFight ? undefined : blowsAfter(es, run, (uid) => go.has(uid) || (landing.fells.includes(uid) && !landing.up.includes(uid)));
  if (mark !== null) words.push(mark.says);
  const thrown = hatCoin(es, landing) || (holds(es, "hat_on_the_ground") ? run().heard.find((h) => h.part === "hat_on_the_ground")?.n ?? 0 : 0);
  if (thrown > 0) words.push(`${thrown} coin in the hat.`);
  if (!goesOn || landing.endsFight) words.push(...stampWords(es, s));
  const all = landing.up.length === 0 && es.enc.enemies.every((e) => landing.fells.includes(e.uid) || go.has(e.uid)) && !moreOfHis(es, landing.fells.filter((uid) => !go.has(uid)));
  const cleared = all || landing.endsFight;
  // Whom a card of hers fells once it is down (Dominoes) falls to it as well, and with the last of them the room is as empty as if the landing had
  // felled them all. Regression (dealt, 2026-12-28): LAND said nothing of who steps in then, and he hit her for 4.
  const after = cleared ? [] : es.enc.enemies.filter((e) => run().downs.has(e.uid) && !landing.fells.includes(e.uid) && !go.has(e.uid));
  if (after.length > 0) words.push(`Then ${andList(after.map((e) => named(es, e.uid)))} ${after.length === 1 ? "falls" : "fall"} too.`);
  const emptied = cleared || run().emptied;
  // A place that ends the fight has said so in its own words.
  if (landing.endsFight && !all && landing.trick?.ends !== true) words.push("Whoever is left goes home.");
  // Nobody closes in where the only one it leaves standing has just come.
  // Once Bail Money has caught her they close in all the same, and only what hangs of it on her line comes of it.
  const closed = goesOn || cleared || (s.bailed && hangs(es, s) === 0) ? undefined : run().heard.find((h) => h.ev === LINE_EV.closedIn), anyway = closed === undefined ? 0 : closed.n > 0 ? closed.n : closesAnyway(es, s);
  const costs = landCosts(es, s, landing);
  if (costs !== null) words.push(costs.says);
  // One that wins the fight keeps whoever was coming away (The Flyover: "nobody else comes" and "who steps in hits you" stood in one hover).
  // Who steps in takes his coin out of her purse as this landing leaves it, with what the golden hand gave her for it.
  // Where the last of them leaves with his debt, whoever comes finds the line landed and gone, and only what stays of it.
  // One the place itself sends home goes while it still lies there.
  const late = es.enc.enemies.some((e) => !landing.fells.includes(e.uid) && landing.trick?.goes?.includes(e.uid) !== true);
  const next = emptied && !landing.endsFight ? nextIn(withPurse(es, run().purse), late ? { ...s, cards: run().stays } : s, late ? null : landing, es) : null;
  if (next !== null && !s.bailed && (next.nextSays !== null || next.nextSwing > 0)) words.push(next.nextSays ?? `Who steps in hits you for ${next.nextSwing}.`);
  const beside = goesOn || emptied || s.bailed || !run().heard.some((h) => h.ev === LINE_EV.beside) ? null : besideWords(es, s, landing);
  if (beside !== null) words.push(beside);
  if (holds(es, "tow_rope")) words.push(...towedWords(es, run().heard));
  if (holds(es, "magazine_shin_guards")) words.push(...shinWords(es, run().heard));
  // The trick he would hang may be gone by the time he does (what Clutch turns into another).
  const does = next?.nextDoes ?? null, lets = does?.does === "collect" ? takesBlock(goesOn ? null : run().collected) : does?.does === "frame" && !goesOn && !run().heard.some((h) => h.ev === FOE_EV.seized) ? null : does;
  if (lets !== null && lets.says !== "") words.push(lets.says);
  if (anyway > 0) words.push(`${whoCloses(aloneOf(es, (uid) => landing.fells.includes(uid) || go.has(uid)))} for ${anyway} all the same${closed?.n === 0 ? `: that's ${anyway * hangs(es, s)} points on your line, and nothing off you` : ", and no Block stops it"}.`);
  if (goesOn) words.push("Your turn goes on.");
  // Where Her Highness is about, what it makes of the Block she has left is as true of a landing as of a ride.
  // So is what those it leaves standing do to the place.
  const heard = spotHearsLandings(es, s);
  const c = goesOn || cleared || (atHer(es) === undefined && velvetOf(es) === null && !heard) ? null : run();
  if (c !== null && c.collected > 0) words.push(collectedWords(c));
  // And so is what the place does for what her cards make of those it leaves standing: Dominoes fells the Sergeant, and his men go home.
  const quiet = goesOn || cleared || landing.trick !== undefined, did = quiet ? [] : run().heard.filter((h) => heard || (h.ev === LINE_EV.spotDone && h.at === "end"));
  const then = quiet || (!heard && did.length === 0) ? null : spotHears(es, s, did, landing);
  if (then !== null) words.push(then.says);
  if (s.bailed) words.push(CAUGHT);
  const signs = c === null || !heard ? [] : spotSigns(es, s, c.heard);
  return { ...(own.length === 0 ? {} : { own: own.join(" ") }), ...(signs.length === 0 ? {} : { signs }), ...(c === null || c.collected === 0 ? {} : { collected: c.collected, ...(c.nextBlow === null ? {} : { nextBlow: c.nextBlow }), ...(c.wears === null ? {} : { wears: c.wears }) }), payload, foe: aim, words: words.join(" "), ...(beside === null ? {} : { beside }), landing: then === null ? landing : { ...landing, trick: then }, letsGo: home.debts.length, ...(gone === "" ? {} : { gone }), brings, ...(comesOut === null ? {} : { comesOut }), goesOn, ...(besides === "" ? {} : { besides }), ...(costs === null ? {} : { costs: costs.says, ...(costs.hook === true ? { hook: true as const } : {}) }), ...(lets?.mark === undefined || lets.n === 0 || lets.paid !== true ? {} : { lets: { mark: lets.mark, says: lets.says } }), ...(lets === null || !comesToMuch(lets) ? {} : { arrives: lets }), ...(hand === null ? {} : { longest: hand.tricks }), ...(fixes === null ? {} : { fixes }), ...(notches === null ? {} : { notches }), ...(pile === null ? {} : { pile }), ...(mark === null ? {} : { mark }), ...(blows === undefined ? {} : { blows }) };
}

/** What becomes of the cards, but in a fight that is won: one of them may put the line back on her draw pile (From the Top). */
function pileWords(es: EncSim, landing: Landing, run: () => EndCopy): string | null {
  if (landing.endsFight) return null;
  // Regressions (found, 2026-12-28): it said so of a line of one card that the Can of Worms had eaten; and of one that stays in the line whole, or
  // where the card that does it counts for nothing by now. So it is said where the copy has heard it done.
  const puts = (uid: number): boolean => es.run.deck[uid as CardUid] !== undefined && clausesOf(es, uid as CardUid).some((x) => x.on === "land" && x.do.some((d) => d.act === "topAll"));
  return lineOf(es)!.cards.some((c) => puts(c.uid)) && run().heard.some((h) => h.ev === LINE_EV.fired && h.at === "end" && h.card !== undefined && puts(h.card)) ? "The line goes back on top of your draw pile." : null;
}

/**
 * Said last on every end of a turn in which Bail Money has caught her (`LineState.bailed`): what a place or a foe does as she lands or
 * rides is told in its own words, the hit with it, and none of it is hers to take.
 */
export const CAUGHT = "Bail Money has paid: nothing hurts you until your next turn.";

/** The price of landing on the thing in the row, or null with none there to land on: "118. Half on each: 59. Fells Crawler 2 and Crawler 3. Over go the pots: nobody else comes." */
export function thingPrice(now: EncSim, line: LineState): ThingPrice | null {
  if (landsOnThing(now, line) === null) return null;
  const { es, s, won } = asItEnds(now, line, null), on = landsOnThing(es, s);
  if (on === null) return null;
  if (won) return { payload: payloadText({ t: "thing" }), name: on.name, words: WON_FIRST, landing: neverLands(now, landingOf(now, line, null, on)), each: 0, letsGo: 0, goesOn: false };
  const goesOn = landsFree(es, s);
  let ran: EndCopy | null = null;
  const run = (): EndCopy => (ran ??= endCopy(now, payloadText({ t: "thing" })));
  const landing = hangsYet(asOf(landingOf(es, s, null, on), goesOn), run);
  const home = goesHome(es, settlementNow(es, s, landing.fells), landing.fells, (uid) => run().downs.has(uid as EnemyUid));
  const words: string[] = [`${sumWords(landing)}.`];
  if (landing.fells.length > 0) words.push(`Fells ${andList(landing.fells.map((uid) => named(es, uid)))}.`);
  words.push(...fallenWords(es, s, landing, goWith(es, s, landing), on.all !== undefined));
  if (landing.trick !== undefined) words.push(landing.trick.says);
  const costs = landCosts(es, s, landing);
  if (costs !== null) words.push(costs.says);
  if (landing.heldLands > 0) words.push(`The ${landing.heldLands} hanging lands on you.`);
  const hand = handFor(es, s), fixes = fixesOf(es, s, run);
  if (hand !== null) words.push(handWords(hand));
  if (fixes !== null) words.push(fixes.says);
  const pile = pileWords(es, landing, run);
  if (pile !== null) words.push(pile);
  if (landing.door !== undefined) words.push(landing.door.says);
  const gone = home.says, yet = notYet(es, s, landing.fells);
  if (gone !== "") words.push(gone);
  if (yet !== null) words.push(yet);
  const mark = markDoes(es, landing, goesOn, run);
  if (mark !== null) words.push(mark.says);
  if (goesOn) words.push("Your turn goes on.");
  if (!goesOn || landing.endsFight) words.push(...stampWords(es, s));
  if (s.bailed) words.push(CAUGHT);
  return { payload: payloadText({ t: "thing" }), name: on.name, words: words.join(" "), landing, each: landing.deals, letsGo: home.debts.length, ...(gone === "" ? {} : { gone }), goesOn, ...(costs === null ? {} : { costs: costs.says }), ...(hand === null ? {} : { longest: hand.tricks }), ...(fixes === null ? {} : { fixes }), ...(pile === null ? {} : { pile }), ...(mark === null ? {} : { mark }) };
}

/** What the line comes to on nobody in particular (`LineView.comes`). */
function comesTo(now: EncSim, line: LineState): NonNullable<LineView["comes"]> {
  const { es, s } = asItEnds(now, line, null), { deals, items } = landingUntold(es, s, null);
  return { deals, items };
}

/** Of the foes a landing fells, those with a second part: who gets back up, and what comes back at her; or that he is kept down. Not of one whose debt she lets go with it: he leaves (`go`). */
function fallenWords(es: EncSim, s: LineState, landing: Landing, go: ReadonlySet<number>, tipped = false): string[] {
  return es.enc.enemies.flatMap((e) => {
    const at = landing.fells.indexOf(e.uid);
    // Whom the flies get up is the mark's to say (`markDoes`).
    if (at < 0 || go.has(e.uid) || landing.flies?.includes(e.uid) === true || getsUpWith(es, s, e) === 0) return [];
    const name = capitalize(foeName(es, e));
    if (!landing.up.includes(e.uid)) return [`${name} stays down.`];
    // With what he has as she comes to him: The Great No's signs may have fallen just before, and he is up again by Encore's rule.
    const back = getsUpWith(es, s, e, landing.fells.slice(0, at).filter((uid) => !landing.up.includes(uid)));
    // What tips over them is none of her landing: no fat spits back at it (landing.ts `dealThing`).
    const spits = tipped ? 0 : spitsBack(es, e.uid, e.hp);
    return [`${name} gets back up with ${back}.`, ...(spits > 0 ? [`Hot fat hits you for ${spits}.`] : [])];
  });
}

/** What a landing is to Old Bellyful, in a sentence: it goes in, or what he has in there counts with it; none for anybody else. */
function bellyWords(es: EncSim, s: LineState, foe: EnemyState, deals: number): readonly string[] {
  const had = watchedOf(s).belly[foe.uid] ?? 0, belly = onBelly(es, s, foe.uid, deals);
  return belly === null ? [] : belly.deals === 0 ? [`${capitalize(foeName(es, foe))} swallows it: ${belly.belly} in his belly.`] : had > 0 ? [`The ${had} he has swallowed come out with it.`] : [];
}
/** What a landing leaves of the foe it is on, one it does not fell: what the foe makes of it, where he `stands` as his turn comes, once the place, her cards and her parts are through with him too (null: he is down by then, or up again), and what comes back. */
function stillStands(es: EncSim, s: LineState, foe: EnemyState, { deals }: Landing, stands: number | null): string[] {
  const name = capitalize(foeName(es, foe));
  if (shrugsOff(es, foe.uid, deals)) return [`${name} is not impressed.`];
  const belly = bellyWords(es, s, foe, deals);
  if (onBelly(es, s, foe.uid, deals)?.deals === 0) return [...belly];
  const left = standsAt(es, s, foe.uid, deals);
  const back = spitHits(es, foe.uid, foe.hp - left);
  return [...belly, ...(seenShare(es, s, foe.uid, deals) > 1 ? [`${name} has seen better.`] : []), ...(isVelvet(es, foe.uid) && left <= lineTuning(es.game).velvetFloor ? [`${name} stops at ${left}, and nothing carries on past her.`] : stands !== null ? [`${name} stands at ${stands}.`] : []), ...(back > 0 ? [`Hot fat hits you for ${back}.`] : [])];
}

/** What a wave's blow as it steps in (core `WaveDef.onIn`) comes to with these of it here. */
function stepsIn(es: EncSim, wave: number, come: readonly EnemyId[]): number {
  return (onInAt(es, wave) ?? []).reduce((n, op) => {
    if (op.op !== "attack") return n;
    const { amount } = op;
    const named = typeof amount === "number" || amount.of.count !== "enemiesNamed" ? null : amount.of.enemy;
    const one = typeof amount === "number" ? amount : amount.base + amount.per * come.filter((x) => x === named).length;
    return n + one * (typeof op.times === "number" ? op.times : 1);
  }, 0);
}

/** What an end of her turn says that leaves one of them (`stepsInBeside`): who is next steps in beside him, and hits her. */
function besideWords(es: EncSim, s: LineState, landing: Landing | null = null): string {
  const { next, nextSwing } = nextIn(es, s, landing), n = next.reduce((sum, x) => sum + x.n, 0);
  return `${nextOnTurn(es) === null ? `One is left: ${stepIn(n)}` : capitalize(stepIn(n))} and ${n === 1 ? "hits" : "hit"} you for ${nextSwing}.`;
}

/** Those of a wave still to come who do come (a place can keep some away, spot-verbs.ts `onlyCome`). */
function lotOf(es: EncSim, i: number): Lot {
  const come = waveSlots(es, i).map((x) => ({ name: es.game.content.enemies[x.enemy]?.name ?? String(x.enemy), foe: String(x.enemy) }));
  return come.filter((x, k) => come.findIndex((y) => y.name === x.name) === k).map((x) => ({ ...x, n: come.filter((y) => y.name === x.name).length }));
}

/**
 * What those who come in next hit for, all told, on the first turn they do anything: they are let into the empty room on a
 * copy and her next turn starts there, so the place has had its say of them (a Privateer who has his licence to read out
 * first hits nobody). Null where nobody is to come, where that turn has no hit in it, and where it goes by his place among
 * the others.
 */
function firstTurnHits(es: EncSim, s: LineState): number | null {
  if (!es.enc.waves.some((w) => w.came === 0) || spotByPlace(es, s)) return null;
  const state = cloneState(es.state);
  redrawPiles(state, SCREEN_SEED);
  const copy = encSim({ game: es.game, state, log: listening([]) });
  lendHealth(copy, LENT);
  copy.enc.pending = null;
  copy.enc.enemies = [];
  callWave(copy);
  // They have sat out the turn they came in.
  for (const e of copy.enc.enemies) e.justIn = false;
  startPlayerTurn(copy);
  const n = copy.enc.enemies.reduce((all, e) => all + blowsOf(copy, e).reduce((x, y) => x + y, 0), 0);
  return n > 0 ? n : null;
}

/** The fight with so much coin in her purse, to be read and not changed. */
const withPurse = (es: EncSim, gold: number): EncSim => (gold === es.run.gold ? es : encSim({ game: es.game, state: { ...es.state, run: { ...es.state.run, gold } }, log: es.log }));

/** The wave a cleared room brings, each kind of foe once with its count, or nobody, and each after it; and what they do as they come. */
function nextIn(now: EncSim, s: LineState, landing: Landing | null = null, found: EncSim = now): Pick<LineView, "next" | "nextThen" | "nextSwing" | "nextSays" | "nextNoHit" | "nextDoes" | "nextShuts" | "nextAtOne" | "nextOn" | "nextComes"> {
  const es = pastShut(now, landing);
  const i = es.enc.waves.findIndex((w) => w.came === 0);
  const slots = waveSlots(es, i);
  const own = slots.length === 0 ? null : swingsHere(es, s, landing);
  const comes = slots.length === 0 ? null : spotComes(es, s, slots.length, landsFree(es, s));
  const swing = slots.length === 0 ? 0 : own === null ? stepsIn(es, i, slots.map((x) => x.enemy)) : own.n * slots.length;
  // What the landing itself pays them (`paid`) is settled as it comes down, out of the purse it finds: `found`.
  const asks = slots.length === 0 ? null : arrivesHere(es, s, landing), does = asks?.paid === true ? arrivesHere(found, s, landing) : asks;
  // Her Block meets his hit first: he takes what that leaves.
  const nextDoes = does?.does === "collect" && own?.noHit !== true ? takesBlock(Math.max(0, does.n - swing)) : does;
  return {
    next: lotOf(es, i),
    nextThen: es.enc.waves.flatMap((w, k) => (k > i && i >= 0 && w.came === 0 ? [lotOf(es, k)] : [])),
    nextSwing: swing,
    nextSays: own === null || own.says === "" ? null : own.says,
    nextNoHit: own?.noHit === true && own.n > 0,
    nextDoes,
    nextShuts: shutsOut(es, s, nextDoes),
    nextAtOne: slots.length > 0 && spotBeside(es, s),
    nextOn: slots.length > 0 ? nextOnTurn(es) : null,
    nextComes: comes,
  };
}

/** The move by which one of them gets ready for the one after it: that says as much of him as the 6 Block it gives. */
const READIES: Readonly<Record<string, string>> = { brute: "Plate Up" };
/** What each who gets ready now does the turn after (`LineView.readied`), as the place has it and as hard as it hits then: none where that is no hit. */
function readied(es: EncSim, s: LineState): LineView["readied"] {
  return es.enc.enemies.flatMap((e) => {
    if (e.hp <= 0 || e.intent === null || e.intent.hesitate || intentHidden(es, e.uid) || moveOf(es, e) !== READIES[e.enemy as string]) return [];
    const picked = moveAfter(es, e.uid);
    if (picked === null) return [];
    const then: EnemyState = { ...e, intent: { ...e.intent, action: spotShows(es, s, e.uid, picked) } };
    // Read off the fight with him at that move: how hard it hits here goes by which it is.
    const at = encSim({ game: es.game, state: { ...es.state, screen: { screen: "encounter", enc: { ...es.enc, enemies: es.enc.enemies.map((x) => (x === e ? then : x)) } } }, log: es.log });
    const hits = blowOf(at, then);
    return hits === null ? [] : [{ uid: e.uid as number, move: moveOf(at, then)!, ...hits }];
  });
}

/** A foe by uid as the screen names it, or "a foe" once it is off the board. */
function named(es: EncSim, uid: number): string {
  const e = es.enc.enemies.find((x) => (x.uid as number) === uid);
  return e === undefined ? "a foe" : foeName(es, e);
}

/**
 * What Her Highness takes of her Block after this end, what it wears and what it hits for then: said of a landing, and of a
 * ride. Regression (found, 2026-12-28): of two collars, with Knee Pads giving her Block between them, it said "It takes the 48
 * Block you have left", and one wore 20 and the other 28.
 */
const collectedWords = ({ collected, wears, nextBlow: then, heard }: Pick<EndCopy, "collected" | "wears" | "nextBlow" | "heard">, first = false): string =>
  new Set(heard.flatMap((h) => (h.ev === FOE_EV.collected ? [h.foe] : []))).size > 1 ? `They take the ${collected} Block you have left.` : takesBlockWords("It", { n: collected, wears: wears?.n ?? collected, first }, ...(then === null ? [] : [`hits you${then.times === 1 ? "" : then.times === 2 ? " twice" : ` ${numberWord(then.times)} times`} for ${then.n} next turn`]));

// ---- the Ride on button (2.4, promise 4) ----------------------------------------------------------------------------------

/** The hits that whoever hangs on the Tow Rope takes in her place. With a move of theirs hidden, who takes what in their turn is not known. */
const towedWords = (es: EncSim, heard: readonly SpotHeard[]): readonly string[] => heard.filter((h) => h.part === "tow_rope" && (h.at === "end" || !comesHidden(es))).map((h) => h.told);

/** What Block she loses until her next turn puts on the line (Magazine Shin Guards). A hidden move of theirs may take some of it another way. */
function shinWords(es: EncSim, heard: readonly SpotHeard[]): readonly string[] {
  const n = comesHidden(es) ? 0 : heard.reduce((sum, h) => sum + (h.part === "magazine_shin_guards" ? h.n : 0), 0);
  return n === 0 ? [] : [`Block you lose adds ${n} to the line.`];
}

/** What the copy has over her own health: enough that no hit in it fells her, so every hit counts (core `forecastTurn`'s). */
const LENT = 1_000_000_000;

/** What the copy of an end of the turn did: the line after their turn and after her next turn's start, her health and her energy then, the Block Her Highness took and its next move's hits, and the line's events. */
type EndCopy = {
  readonly mid: LineState | null;
  readonly after: LineState | null;
  readonly hpAfter: number;
  readonly energy: number | null;
  readonly collected: number;
  readonly nextBlow: Blow | null;
  /** The Block on it then, and whose uid that is; null with it out of the fight. */
  readonly wears: { readonly by: number; readonly n: number } | null;
  /** Those who then show the move they show now, by uid. */
  readonly again: readonly number[];
  readonly heard: readonly SpotHeard[];
  /** What each of them still up hits for as their turn begins, by uid. */
  readonly comes: ReadonlyMap<number, number>;
  /** The health each of them who has not fallen has then, by uid; or, where her turn goes on, once this is done. */
  readonly stands: ReadonlyMap<number, number>;
  /** Her coin at that moment, and the cards of her line. */
  readonly purse: number;
  readonly stays: LineState["cards"];
  /** Whom a card or a part of hers has felled for good as her turn ended, by uid (the place says for itself whom it fells); and whether her end of the turn left the room empty, so that the next lot came in on it. */
  readonly downs: ReadonlySet<number>;
  readonly emptied: boolean;
};

/** What a log hears of who falls: all of them (`fell`), those a card or a part of hers felled as her turn ended (`downs`), and whether that end emptied the room. */
type Falling = { readonly fell: Set<number>; readonly downs: Set<number>; emptied: boolean };

/** A log that hears the line's events on the copy, and where in the turn each came, and who fell; it keeps nothing else. */
function listening(heard: SpotHeard[], falling: Falling = { fell: new Set(), downs: new Set(), emptied: false }): EventLog {
  let at: SpotHeard["at"] = "end", hers = false;
  return {
    enabled: true,
    emit(e: GameEvent) {
      if (e.e === "defeated") falling.fell.add(e.enemy);
      if (e.e === "hp" && e.unit.unit === "enemy") hers = e.by?.src === "card" || e.by?.src === "relic";
      if (e.e === "defeated" && at === "end" && hers && e.how === "killed" && e.up === undefined) falling.downs.add(e.enemy);
      // Up again, by his own second part or as Encore has it: he has not fallen for good.
      if (e.e === "arrived") falling.downs.delete(e.was ?? e.enemy);
      if (e.e === "waveIn" && at === "end" && e.why === "cleared") falling.emptied = true;
      if (e.e === "mech" && e.by === DEBT && (e.ev === DEBT_EV.letGo || e.ev === DEBT_EV.sent)) heard.push({ ev: e.ev, n: e.n, told: e.ev === DEBT_EV.sent ? (e.told ?? "") : "", at });
      if (e.e !== "mech" || e.by !== LINE) return;
      const thing = e.ev === LINE_EV.spotMoved ? (e.about?.own as SpotMoved | undefined)?.thing : undefined, off = e.ev === LINE_EV.decayed ? (e.about?.own as Decayed | undefined)?.off : undefined;
      const pays = e.ev === LINE_EV.spotDone ? (e.about?.own as SpotDone | undefined)?.pays : undefined, part = e.about?.relic, fixed = e.ev === LINE_EV.fixed ? (e.about?.own as { readonly of: readonly number[] } | undefined)?.of : undefined;
      heard.push({ ev: e.ev, n: e.n, told: e.told ?? "", at, ...(e.about?.foe === undefined ? {} : { foe: e.about.foe as number }), ...(thing === undefined ? {} : { thing }), ...(pays === undefined ? {} : { pays }), ...(off === undefined ? {} : { off }), ...(part === undefined ? {} : { part: String(part) }), ...(e.ev !== LINE_EV.fired || e.about?.card === undefined ? {} : { card: e.about.card as number }), ...(fixed === undefined ? {} : { fixed }) });
    },
    open(block) {
      if (block === "enemyTurn") at = "foes";
      else if (block === "turnStart") at = "start";
    },
    close() {},
    take: () => [],
  };
}

const copyOf = (s: LineState | null): LineState | null => (s === null ? null : (JSON.parse(JSON.stringify(s)) as LineState));

/** Ends the turn on `payload` on a copy of the fight, runs their turn and her next turn's start, and says what each did; a landing her turn goes on after is all that happens. Changes nothing in `es`. */
function endCopy(es: EncSim, payload: string): EndCopy {
  const state = cloneState(es.state);
  redrawPiles(state, SCREEN_SEED);
  const heard: SpotHeard[] = [], falling: Falling = { fell: new Set(), downs: new Set(), emptied: false }, { fell, downs } = falling;
  const copy = encSim({ game: es.game, state, log: listening(heard, falling) });
  lendHealth(copy, LENT);
  copy.enc.pending = null;
  // A move hidden now is made by no one on the copy, as on core's forecast: the price counts only what she can see.
  for (const e of copy.enc.enemies) if (intentHidden(es, e.uid)) e.intent = null;
  const comes = new Map<number, number>(), stands = new Map<number, number>(), moves = new Map(copy.enc.enemies.map((e) => [e.uid, moveOf(copy, e)]));
  let purse = es.run.gold, stays: LineState["cards"] = [];
  const stand = (): void => {
    purse = copy.run.gold;
    stays = copyOf(lineOf(copy))?.cards ?? [];
    for (const e of copy.enc.enemies) if (e.hp > 0 && !fell.has(e.uid)) stands.set(e.uid, e.hp);
  };
  const ends = endTurnThroughEnemyTurn(copy, payload, undefined, () => {
    stand();
    for (const e of copy.enc.enemies) {
      const hits = e.hp <= 0 ? [] : blowsOf(copy, e);
      if (hits.length > 0) comes.set(e.uid, hits.reduce((n, x) => n + x, 0));
    }
  });
  if (!ends) stand();
  const mid = copyOf(lineOf(copy));
  const collected = (): number => heard.filter((h) => h.ev === FOE_EV.collected).reduce((n, h) => n + h.n, 0);
  if (copy.enc.outcome !== null || !ends) return { mid, after: null, hpAfter: copy.run.hp, energy: null, collected: collected(), nextBlow: null, wears: null, again: [], heard, comes, stands, purse, stays, downs, emptied: falling.emptied };
  startPlayerTurn(copy);
  const who = copy.enc.outcome === null ? atHer(copy) : undefined;
  return { mid, after: copyOf(lineOf(copy)), hpAfter: copy.run.hp, energy: copy.enc.outcome === null ? copy.enc.player.energy : null, collected: collected(), nextBlow: who === undefined ? null : blowOf(copy, who), wears: who === undefined ? null : { by: who.uid as number, n: who.block }, again: copy.enc.outcome === null ? copy.enc.enemies.flatMap((e) => (moveOf(copy, e) !== null && moves.get(e.uid) === moveOf(copy, e) ? [e.uid as number] : [])) : [], heard, comes, stands, purse, stays, downs, emptied: falling.emptied };
}

/** A price that says only `words`: no end of the turn now, or a ride she may not take. */
function quietPrice(payload: string, words: string): EndPrice {
  return { payload, words, takes: 0, grip: 0, wipeOut: false, decay: emptyBar(), closingHit: 0, held: 0, godTrick: null, letsGo: 0, collected: 0 };
}

/**
 * The god trick's line on the button: what her tricks do, and only then its name: "Your flips keep the bar: Four Under.",
 * "Your hand tricks hold off the closing-in hit: Dead Hang, 4 more hanging, 6 in all."; "" for none. What Dead Hang puts off is "hanging" (LN450: "hold" is what she has, a Grip, a blessing).
 */
function godTrickWords(trick: GodTrick | null, holds: number, held: number): string {
  if (trick === "deadHang" && held === 0) return "";
  if (trick === "deadHang") return `Your hand tricks hold off the closing-in hit: ${GOD_TRICK_NAME.deadHang}, ${holds <= 0 || holds === held ? `${held} hanging` : `${holds} more hanging, ${held} in all`}.`;
  if (trick === "lastRail") return `Your grinds keep your Block: ${GOD_TRICK_NAME.lastRail}.`;
  if (trick === "fourUnder") return `Your flips keep every symbol in your line: ${GOD_TRICK_NAME.fourUnder}.`;
  return "";
}

/** When a card of hers does something for a hit that reached her. */
const ANSWERS_A_HIT = ["hit", "hurt", "wipeOut", "gripSpent"] as const satisfies readonly Moment[];

/**
 * The Ride on button's price (promise 4), from the copy: "Ride on: you take 14 and spend 1 Grip. Your line stays, less a spin and a
 * grind." With an empty line there is no other way to end the turn: "Ride on: they close in for 2."
 */
export function ridePrice(es: EncSim, s: LineState): EndPrice {
  const payload = payloadText({ t: "ride" });
  if (es.enc.phase !== "player" || es.enc.outcome !== null) return quietPrice(payload, "");
  const refused = rideRefusal(es, s);
  if (refused !== null) return quietPrice(payload, refused);
  const closing = closingHit(es, s), alone = aloneOf(es);
  const c = endCopy(es, payload);
  const takes = Math.max(0, es.run.hp + LENT - c.hpAfter);
  const spent = c.heard.filter((h) => h.ev === LINE_EV.grip && h.at === "start").length;
  const mid = c.mid ?? s;
  const after = c.after ?? mid;
  // Out of a grab: what it takes is the turn's end's, before anything of theirs.
  const torn = c.heard.find((h) => h.ev === FOE_EV.torn);
  const falls = c.heard.filter((h) => h.ev === LINE_EV.wipedOut), fell = torn?.n === 0 ? falls.find((h) => h.at === "end") : undefined;
  // Any other fall is one of the ride's own, as she rides (Disaster) or once they have hit her.
  const wipes = falls.filter((h) => h !== fell), wiped = wipes.length > 0, more = wipes.reduce((n, h) => n + h.n, 0);
  // What isn't taken off her in their turn, her own tricks have spent: as they ride, or as one lands in the middle of it (Kick Out).
  const gone = Math.max(0, s.grip - (torn?.n ?? 0) - mid.grip);
  const taken = Math.min(gone, c.heard.filter((h) => h.ev === LINE_EV.grip && h.at === "foes").length), tricks = gone - taken;
  // What a loss puts on the bar as her turn starts comes before Decay does, so the bar's own difference would not say it (Seeing Stars).
  const decay = c.heard.find((h) => h.off !== undefined)?.off ?? emptyBar();
  const held = mid.held;
  const landed = c.heard.filter((h) => h.ev === LINE_EV.heldLanded).reduce((n, h) => n + h.n, 0);

  // Where she would fall off, what that does is seen before it as well.
  // And what comes of it before her next turn, where the ride is what brings that about.
  // With a move of theirs hidden, what their turn brings about is not known to her: nothing is promised of it.
  const sure = comesHidden(es) ? c.heard.filter((h) => h.at === "end") : c.heard;
  // What the ride itself would do there is said where it does: whoever it is about may have fallen to her as she rides (Noise Complaint).
  // It is asked with the Block in that comes first (On Guard): under It's All a Ledge that has put a grind on the bar, and he took 66 where 64 was said.
  const rides = asItRides(es, s), lost = rides.s.cards.filter((x) => !mid.cards.some((y) => y.uid === x.uid)), does = would(rides.es, rides.s, { t: "ride" }), comes = does !== null && placeDid(c.heard, does.says);
  const did = (comes ? does : null) ?? (wiped || fell !== undefined ? fallsFor(es, s) : null) ?? spotHears(es, s, sure);
  // Regression (2026-12-24, the wiki's answers played again): Kick Out lands the feat as they hit, the debt was gone, and the ride said
  // nothing of it. A debt the place lets go is in the place's own words.
  const tricked = sure.some((h) => h.ev === LINE_EV.sends), paid = tricked ? sure.flatMap((h) => (h.ev === DEBT_EV.letGo ? [h.n] : [])) : [];
  const pays = [...(tricked ? sure.flatMap((h) => (h.ev === DEBT_EV.sent ? [h.told] : [])) : []), letGoWords(es, paid)].filter((x) => x !== "").join(" ");
  const words: string[] = [];
  const hit = takes - more;
  const health = s.cards.length === 0 && closing > 0 ? `${closes(alone)} for ${closing}${hit > 0 ? `, and you take ${hit}` : ""}` : `you take ${hit > 0 ? hit : "nothing"}`;
  const energy = c.energy === null ? "" : `, and ${c.energy} energy next turn`;
  // A wipe-out that costs nothing (Handplant's first) is said so; one that costs says its health and her energy next turn.
  const free = !s.deathGrip.spent && after.deathGrip.spent;
  const less = (falls.length - (free ? 1 : 0)) * lineTuning(es.game).wipeOut.energy;
  const wipe = !wiped ? "" : less === 0 && more === 0 ? " and wipe out, at no cost this time" : more > 0 ? ` and wipe out: ${more} more${energy}` : ` and wipe out${energy}`;
  words.push(`Ride on: ${health}${spent > 0 ? ` and spend ${spent} Grip` : ""}${wipe}.`);
  const price = words.length;
  if (whistles(es, s, 1) || (mid.blinked === true && !hadEnough(es))) words.push("Every foe loses its turn, and nobody closes in.");
  if (did !== null) words.push(did.says);
  const beside = s.bailed || !c.heard.some((h) => h.ev === LINE_EV.beside) ? null : besideWords(es, s);
  if (beside !== null) words.push(beside);
  // The ride does one thing there, and a landing in the middle of their turn may do the next (Hair Trigger, on Stunt Double's trick).
  const lands = did === does ? sure.findIndex((h) => h.ev === LINE_EV.landed && h.at === "foes") : -1;
  const also = lands < 0 ? undefined : sure.slice(lands).find((h) => h.at === "foes" && (h.ev === LINE_EV.spotDone || h.ev === LINE_EV.spotMoved));
  if (also !== undefined) words.push(also.told);
  if (pays !== "") words.push(pays);
  const mark = markDoes(es, null, false, () => c), blows = blowsAfter(es, () => c);
  if (mark !== null) words.push(mark.says);
  // What the ride makes of the line, on a board where it does (`boards.ts` `rideGrows`).
  if (s.cards.length > 0 && rideTimes(es.game) > 1) words.push(`Your line triples: ${rides.s.trickPoints + rides.s.plainPoints} points to ${(rides.s.trickPoints + rides.s.plainPoints) * rideTimes(es.game)}.`);
  if (torn !== undefined) words.push(torn.n > 0 ? `You tear loose for ${torn.n} Grip.` : fell === undefined ? "You tear loose." : `Tearing loose takes ${lineTuning(es.game).tearLoose.grip} Grip and you have ${s.grip === 0 ? "none" : s.grip}, so you wipe out.`);
  // They pay for the hit as it comes: what her tricks spend as they ride may make it a bigger one.
  const pit = c.heard.find((h) => h.ev === LINE_EV.fired && h.part === "pit_pass" && h.at === "end");
  if (pit !== undefined) words.push(`Every foe takes ${pit.n}.`);
  words.push(...towedWords(es, c.heard), ...shinWords(es, c.heard));
  const offLine = c.heard.filter((h) => h.ev === LINE_EV.crumpled).reduce((n, h) => n + h.n, 0);
  const drops = c.heard.filter((h) => h.ev === LINE_EV.dropsOut).map((h) => cardName(es, h.n)), leaves = drops.length === 0 ? "" : `${andList(drops)} ${drops.length === 1 ? "leaves" : "leave"}`;
  const onLine = offLine > 0 ? `Hits take ${offLine} ${offLine === 1 ? "point" : "points"} off your line${leaves === "" ? "" : `, and ${leaves} it`}.` : leaves === "" ? null : `${leaves} the line.`;
  if (onLine !== null) words.push(onLine);
  const better = (after.learned ?? []).filter((uid) => s.learned?.includes(uid) !== true).map((uid) => ({ uid, n: (after.notches[uid] ?? 0) - (s.notches[uid] ?? 0) })).filter((x) => x.n > 0);
  for (const x of better) words.push(`${cardName(es, x.uid)} has ${x.n} more points for good.`);
  words.push(...stampWords(rides.es, rides.s));
  if (tricks > 0) words.push(`Your tricks spend ${tricks} Grip.`);
  if (taken > 0) words.push(`Their turn takes ${taken} Grip.`);
  if (c.collected > 0) words.push(collectedWords(c, takesAllIn(es) === 0));
  if (lost.length > 0) words.push(`The line loses ${andList(lost.map((x) => cardName(es, x.uid)))}.`);
  const trick = godTrickWords(mid.riding, Math.max(0, held - s.held), held);
  if (trick !== "") words.push(trick);
  const hanging = landed > 0 ? `The ${landed} hanging lands on you.` : null;
  if (hanging !== null) words.push(hanging);
  if (s.bailed) words.push(CAUGHT);
  const signs = spotSigns(es, s, c.heard);
  const collectors = c.heard.flatMap((h) => (h.ev === FOE_EV.collected && h.foe !== undefined ? [{ foe: h.foe, n: h.n }] : []));
  const besides = words.slice(price).filter((w) => w !== hanging);
  // What a hidden move does to the bar by way of her own cards (Kick Out lands the line under it) is no more hers to know than the move.
  const off = comesHidden(es) && ANSWERS_A_HIT.some((on) => listens(es, s, on)) ? "" : barWords(decay), decays = off === "" ? null : `Your line stays, less ${off}.`;
  if (decays !== null) words.push(decays);
  return { payload, words: words.join(" "), ...(beside === null ? {} : { beside }), ...(besides.length === 0 ? {} : { more: besides }), ...(decays === null ? {} : { decays }), ...(less > 0 ? { less } : {}), takes, grip: tricks + taken + spent + (torn?.n ?? 0), wipeOut: wiped || fell !== undefined, decay, closingHit: closing, held, godTrick: mid.riding, letsGo: paid.length, ...(pays === "" ? {} : { gone: pays }), collected: c.collected, ...(onLine === null ? {} : { onLine }), ...(better.length === 0 ? {} : { better }), ...(collectors.length === 0 ? {} : { collectors }), ...(c.nextBlow === null ? {} : { nextBlow: c.nextBlow }), ...(c.again.length === 0 ? {} : { again: c.again }), ...(mark === null ? {} : { mark }), ...(blows === undefined ? {} : { blows }), ...(did === null ? {} : { trick: did }), ...(signs.length === 0 ? {} : { signs }) };
}

// ---- the view -------------------------------------------------------------------------------------------------------------

/**
 * The parts of hers that put points on a line no card is in yet, as she lands or in their turn (Sawdust, the Magazine Shin Guards).
 * Regression (played by thumb, 2026-12-28): 22 stood there as a turn began, and no word said what had put them there.
 */
function leftBy(es: EncSim): Pick<LineView["points"], "from"> {
  const from = (["sawdust", "magazine_shin_guards"] as const).filter((k) => holds(es, k)).map((k) => es.game.content.relics[part(k)]?.name ?? k);
  return from.length === 0 ? {} : { from };
}

/** The view (`LineView`): the line, the bar, Grip, closing in, held, the spot, her marks, both buttons' prices and the counter. Reads; writes nothing. */
export function lineObserve(es: EncSim, s: LineState): Json {
  const open = es.enc.phase === "player" && es.enc.outcome === null;
  const counter = counterOf(es, s);
  const feeds = (s.plays ?? 0) === 0 && holds(es, "can_of_worms");
  const skate = open ? skateFor(es, s) : null;
  const line = counted(es, s, null);
  const reads = kindsReadBy(es.run.relics, Object.values(es.run.deck).map((c) => c.card)), reader = Object.values(es.run.deck).find((c) => c.card === READS_KINDS.card);
  const readBy = { part: reads.part, card: reader === undefined ? null : nameOfCard(es.game, reader.card, reader.tier) };
  const parts = timesNow(es, s);
  const [waits, made, basics] = [holdsFor(es, s), stampOf(es, s), plainCounts(es, s)];
  const ride = ridePrice(es, s);
  const view: LineView = {
    cards: s.cards.map((x) => ({ uid: x.uid, name: cardName(es, x.uid), points: line.framed.has(x) ? x.points : x.points * line.times(x), plain: x.plain, ...(x.plain && basics ? { into: x.points } : (x.into ?? 0) > 0 ? { into: x.into! } : {}), ...(line.framed.has(x) ? { framed: x.framed! } : {}), ...((x.share ?? 1) < 1 ? { stale: x.share! } : (x.share ?? 1) > 1 ? { countsUp: x.share! } : {}), ...(x.lasts === undefined ? {} : { outlasts: x.lasts }), put: Object.fromEntries(KINDS.map((k) => [k, x.put[k] + (x.also?.[k] ?? 0)] as const).filter(([, n]) => n > 0)) })),
    points: { tricks: line.tricks, plain: line.plain, ...(s.cards.length > 0 || line.tricks <= 0 ? {} : leftBy(es)) },
    times: { n: timesOf(parts), parts, was: timesWas(es, s) },
    bar: { ...s.bar },
    inHand: inHand(es, s),
    stars: foursOf(es, s),
    lead: leadOf(barCounted(es, s.bar)),
    grip: s.grip,
    closing: { turns: s.closing, next: closingHit(es, s), anyway: hadEnough(es) },
    held: s.held,
    stayed: stayedShort(es, s),
    spot: { shape: s.spot.shape, kinds: [...s.spot.kinds], ultimate: s.spot.ultimate, bonus: s.spot.bonus, bare: s.spot.bare === true, counts: s.spot.bonus || reads.part || reads.card, readBy, trick: spotView(es, s) },
    energyOver: energyOver(es, s),
    marks: { grabbedBy: s.grabbedBy, ...(s.grabbedBy === null ? {} : { heldTo: heldTo(es, s) }), roped: s.roped, ...(s.ropedOff === undefined ? {} : { ropedOff: s.ropedOff }), whistled: s.whistled, sand: s.sand, marked: s.marked, heckled: s.heckled, lifted: [...s.lifted] },
    tearGrip: lineTuning(es.game).tearLoose.grip,
    stale: open ? staleKind(es, s) : null,
    ...(open ? wornNow(es, s) : { worn: {}, countsUp: {}, outlasts: {}, wornBefore: [] }),
    wheel: wheelNow(es, s),
    brings: open ? handBrings(es, s) : {},
    skipped: open ? handSkipped(es, s) : {},
    idle: open ? Object.fromEntries(es.enc.piles.hand.map((h) => [String(h.uid), idleNow(es, s, h.uid)] as const).filter(([, x]) => x.length > 0)) : {},
    management: managementNow(es, s),
    ...nextIn(es, s),
    nextHits: firstTurnHits(es, s),
    flipsThisTurn: s.flipsThisTurn ?? 0,
    tricksThisTurn: s.tricksThisTurn,
    crowd: crowdView(es, s),
    herLine: herLine(es, s),
    board: boardView(es, s),
    chipper: chipperView(es, s),
    lands: open && landRefusal(es, s) === null ? landable(es, s).map((foe) => landPrice(es, s, foe as EnemyUid as number)) : [],
    comes: s.cards.length > 0 ? comesTo(es, s) : null,
    wants: open ? (thingInReach(es, s)?.all ?? null) : null,
    thing: open && landRefusal(es, s) === null ? thingPrice(es, s) : null,
    unreached: open ? unreached(es, s) : [],
    notYet: open && s.cards.length > 0 ? landRefusal(es, s) : null,
    ride,
    // The payload of Skate with her while it is listed (promise 32), so a screen shows the control and takes it.
    skate: skate === null ? null : payloadText({ t: "skate", foe: skate as number }),
    counter: counter.words,
    missing: counter.missing,
    notches: gainedOf(s),
    company: { meals: s.company.meals.map((m) => ({ name: m.card === null ? null : nameOfCard(es.game, m.card as CardId, m.fixed === true ? 1 : 0), bar: m.bar })), feeds, goes: feeds && mealGoes(es, s), stamped: s.company.stamped, fresh: s.company.fresh ?? [], waits: waits === null ? null : { ...waits, name: cardName(es, waits.uid), full: waitedAll(es, waits) }, takes: takesNow(es, s) },
    grows: growing(es, ride.nextBlow, ride.again),
    readied: readied(es, s),
    stamps: es.enc.turn !== 1 || !holds(es, "stamp_of_approval") ? null : { most: lineTuning(es.game).parts.stampCards, last: made === null ? null : cardName(es, made.last), firsts: (made?.firsts ?? []).map((uid) => ({ uid: uid as number, name: cardName(es, uid) })) },
    owes: holds(es, "crossed_ledger") ? (s.owes ?? []) : [],
    towed: s.towed ?? null,
    once: onceOff(es, s),
    onceDone: s.learned ?? [],
    mark: markView(es, s, open && oneWay(es, s)),
    daemons: deedsNow(es, s),
  };
  return view as unknown as Json;
}

/** What one of the gods' daemons hangs on now, for whoever has no picture of it. */
function deedSays(d: DeedView): readonly string[] {
  const kinds = (xs: readonly Kind[]): string => andList(xs.map((k) => KIND_WORD[k].many));
  if (d.seen !== undefined) return [d.seen.length === 0 ? "last turn you did no trick." : `last turn you did ${kinds(d.seen)}.`, ...(d.fresh === true ? ["This turn you have done another kind."] : [])];
  if (d.under !== undefined) return [`a landing under ${d.under} goes into his belly.${(d.belly ?? 0) > 0 ? ` There are ${d.belly} in there.` : ""}`];
  if (d.held !== undefined) return [d.held.length === 0 ? "no kind in your line holds an arm back." : `${kinds(d.held)} hold an arm back each.`];
  if (d.boards !== undefined) return [`his boards say ${d.boards.map((b) => b.toUpperCase()).join(", then ")}.`];
  if (d.axe !== undefined) return [d.axe ? `the axe comes down this turn.${(d.off ?? 0) > 0 ? ` You have knocked ${d.off} off it.` : ""}` : "the whip this turn, and the axe in the next."];
  return [];
}

// ---- the text game -----------------------------------------------------------------------------------------------------

const SPOT_WORDS: Readonly<Record<LineView["spot"]["shape"], string>> = { stairs: "a stair set", gap: "a gap", rail: "a rail", ledges: "ledges", bowl: "a bowl", ramp: "a ramp", floor: "a floor" };

/** The text game's lines for the line's view. */
export function lineNarrate(view: Json, words: Words): readonly string[] {
  void words;
  const v = view as unknown as LineView;
  const out: string[] = [];
  if (v.cards.length === 0) out.push(v.points.tricks > 0 ? `The line: no card, and ${v.points.tricks} points on it already.` : "The line: empty.");
  else {
    const plain = v.points.plain > 0 ? `, ${v.points.plain} plain` : "";
    const none = ofNoCard(v);
    out.push(`The line: ${v.cards.map((c) => `${c.name} ${c.points}`).join(", ")}${none > 0 ? `, and ${none} without a card` : ""}. ${v.points.tricks} in tricks${plain}.`);
  }
  const bar = barWords(v.bar);
  out.push(`  Its symbols: ${bar === "" ? "none" : bar}.${v.lead === null ? "" : ` ${capitalize(KIND_WORD[v.lead].many)} lead.`}`);
  if (v.inHand !== null) out.push(`  In your hand, for a landing: ${barWords(v.inHand) || "nothing"}.`);
  if (v.times.parts.length > 0) out.push(`  The multiplier: ×${large(v.times.n)}, made of ${partsSaid(v.times.parts)}.`);
  if (v.grip > 0) out.push(`  Grip: ${v.grip}.`);
  const { meals, goes, feeds } = v.company;
  if (meals.length > 0) out.push(`  The worms' meals, the oldest first: ${meals.map((m) => `${m.name === null ? "" : `${m.name}, `}${barWords(m.bar) || "nothing"}`).join("; ")}.${goes ? " The first of them goes with the first card you play." : feeds ? " They eat the first card you play." : ""}`);
  out.push(`  Closing in: the next hit is ${figure(v.closing.next)}${v.closing.turns > 0 ? `, ${v.closing.turns === 1 ? "1 turn" : `${v.closing.turns} turns`} since you landed` : ""}.${v.closing.anyway ? " They've had enough: a landing no longer keeps them off." : ""}`);
  if (v.mark !== null) {
    const { god, n, says, has, last, fell } = v.mark;
    out.push(`  ${capitalize(godName(god))}'s mark hangs here. ${says}${n > 0 ? ` That takes ${n}, and Block doesn't stop it.` : ""}${fell === true ? " Somebody has fallen this turn." : ""}${last == null ? "" : ` Last turn you ${last === "land" ? "landed" : "rode on"}.`}${has == null ? "" : ` He has ${has.name}: ${has.points} points${barSize(has.bar) === 0 ? "" : ` and ${barWords(has.bar)}`}.`}`);
  }
  for (const d of v.daemons) for (const said of deedSays(d)) out.push(`  Foe ${d.uid}: ${said}`);
  if (v.held > 0) out.push(`  Hanging: ${v.held}.`);
  if (v.towed !== null) out.push(`  On the Tow Rope: ${v.towed.name}, who takes the next hit.`);
  const kinds = andList(v.spot.kinds.map((k) => KIND_WORD[k].many));
  const trick = v.spot.trick;
  if (trick !== null) {
    const row = rowOf(trick.key), notes = [...(trick.note === null ? [] : [trick.note]), ...trick.sign.marks.flatMap((x) => (x.does === "grows" ? [`${x.n} ${LEFT_ALONE}`] : []))];
    const pays = row === null || row.pays.length === 0 ? "" : ` Pays: ${payWords(row.pays, row.either)}.`;
    if (trick.state === "open" && trick.says !== "") out.push(`  The spot, ${SPOT_WORDS[v.spot.shape]}: ${trick.says}${notes.length === 0 ? "" : ` (${notes.join("; ")})`}`, `    ${trick.rule}${pays}`);
    else if (trick.state === "done") out.push("  The spot's trick is done.");
    const tag = trick.sign.priced;
    if (tag !== undefined) out.push(`  ${tag.rule} ${tag.says}${tag.due ? "" : " You have paid for every kind this turn."}`);
  } else if (!v.spot.bare) out.push(`  The spot: ${SPOT_WORDS[v.spot.shape]}, for ${kinds}.${v.spot.ultimate ? " The Ultimate bonus." : ""}${v.spot.bonus ? "" : " Its bonus is eaten."}`);
  // That they step in once the room is cleared is in the fight's own line of what clearing it brings.
  if (v.next.length > 0) out.push(`  Next in: ${lotNames(v.next)}. ${nextSaid(v, false)}`);
  if (v.thing !== null) out.push(`  Land on ${v.thing.name}: ${v.thing.words}`);
  if (v.marks.grabbedBy !== null) out.push(`  Grabbed: you land only on ${[...(v.marks.heldTo?.him === false ? [] : ["the grabber"]), ...(v.marks.heldTo?.thing === undefined ? [] : [v.marks.heldTo.thing])].join(" or ")}. Riding on tears you loose, at a price.`);
  if (v.marks.roped) out.push(`  Roped: no ${KIND_WORD[v.marks.ropedOff ?? "grind"].many} this turn.`);
  if (v.marks.whistled) out.push("  Whistled: you cannot ride this turn.");
  if (v.marks.sand > 0) out.push(`  Sand: your next landing deals ${v.marks.sand} less.`);
  if (v.marks.marked) out.push(`  Off Balance: your next landing is ${shareWord(0.2)} smaller.`);
  if (v.marks.heckled) out.push("  Seen before: a trick of the same kind as the one before it scores nothing this turn.");
  if (v.marks.lifted.length > 0) out.push(`  Shorthanded: your draw was ${v.marks.lifted.length} short this turn.`);
  const m = v.management;
  if (m.worms > 0) out.push(`  Worms in your bearings: ${m.worms === 1 ? "one spin" : `${m.worms} spins`} of your landing ${m.worms === 1 ? "counts" : "count"} for nothing.`);
  if (m.hush?.next === true) out.push("  The next trick scores nothing.");
  for (const b of m.bans) out.push(`  A sign says NO ${KIND_WORD[b.kind].many.toUpperCase()}: each one hits you for ${b.hits}.`);
  if (m.long !== null) out.push(`  The Gunner: ${longSays(m.long)}`);
  for (const c of v.cards) if (c.framed !== undefined) out.push(`  Stuck to him: ${c.name} scores only if you land on the foe who has it.`);
  const c = v.crowd;
  if (c !== null && c.asks !== null) out.push(`  The crowd asks what you came to do: ${c.asks.map((x) => `${KIND_WORD[x.kind].many} (${crowdCards(x.tricks)} in your deck)`).join(", ")}. Each card of that kind in a landing adds ${figure(c.step)} more than the last.`);
  if (c !== null && c.called !== null) out.push(`  The crowd wants ${KIND_WORD[c.called].many}: ${c.n === 0 ? "none" : crowdCards(c.n)} in the line, +${figure(c.adds)}. The next adds ${figure(c.next)}.`);
  out.push(...boardSays(v.board).map((x) => `  ${x}`));
  if (v.wheel !== null) out.push(`  ${wheelSays(v.wheel)}`);
  if (v.tricksThisTurn > 0) out.push(`  Tricks this turn: ${v.tricksThisTurn}.`);
  if (v.ride.words !== "") out.push(`  ${v.ride.words}`);
  if (v.skate !== null) out.push("  You can skate with her.");
  if (v.counter !== null) out.push(`  ${v.counter}`);
  return out;
}

/** The narration's words for one of the line's events, or null for the chassis's plain line. */
export function lineTell(ev: MechEvent, words: Words): string | null {
  void words;
  if (ev.by !== LINE) return null;
  switch (ev.ev) {
    case LINE_EV.trick:
      return `+${ev.n} points.`;
    case LINE_EV.round:
      return roundTold(ev.n);
    case LINE_EV.landed: {
      const bar = barWords(unpackBar(ev.n));
      return bar === "" ? "You land the line." : `You land the line with ${bar}.`;
    }
    case LINE_EV.ultimate: {
      // LN509: an Ultimate is a named thing with its own word; spin's is the 720.
      const k = KINDS[ev.n];
      if (k === undefined) return null;
      return k === "spin" ? `A ${GOD_TRICK_NAME.seven20}: spin's Ultimate.` : `An Ultimate: ${kindCount(k, 4)}.`;
    }
    case LINE_EV.hand:
      return `A golden hand comes down: a ${GREETING[handAt(LINE_TUNING, ev.n)?.greeting ?? "golden_five"]}.`;
    case LINE_EV.lapped:
      return ev.n > 1 ? "Round again: everything that says Ride happens once more." : "A lap: everything that says Ride happens.";
    case LINE_EV.shut:
      return ev.n === 1 ? "Whoever was next in stays out." : `The next ${numberWord(ev.n)} lots stay out.`;
    case LINE_EV.crumpled:
      return ev.n === 0 ? "Your line takes it, and has nothing left to lose." : `Your line takes it: ${ev.n} ${ev.n === 1 ? "point" : "points"} off.`;
    case LINE_EV.beside:
      return `Only one is left: ${stepIn(ev.n)}.`;
    case LINE_EV.fed:
      return `The Wood Chipper eats it, and ${ev.n} come out.`;
    case LINE_EV.held:
      return `${GOD_TRICK_NAME.deadHang}: ${ev.n} hanging.`;
    case LINE_EV.heldLanded:
      return `The ${ev.n} hanging lands on you.`;
    case LINE_EV.grip:
      return `A Grip covers their turn. ${ev.n} left.`;
    case LINE_EV.wipedOut:
      return ev.n > 0 ? `You wipe out: ${ev.n} more.` : "You wipe out.";
    case LINE_EV.decayed:
      return ev.n > 0 ? `The ride takes ${ev.n === 1 ? "a symbol" : `${ev.n} symbols`} off your line.` : null;
    case LINE_EV.velvet:
      return "Velvet stops at 1.";
    case LINE_EV.receiver:
      return "Her Highness steps out of her.";
    case LINE_EV.skated:
      return "You skate with her.";
    default:
      return null;
  }
}

/** What a card in hand counts to now (core `amountNow`): cardop.ts `readerNow`. */
export function lineAmountNow(es: EncSim, s: LineState, card: CardUid): AmountNow | null {
  return readerNow(es, s, card);
}
