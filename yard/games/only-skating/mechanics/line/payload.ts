// The end of the turn (synthesis 2.1, 2.4, 2.10, 9.1 `endTurn` and `turnEnd`): land on a foe, ride on, or skate with
// Velvet; what each is called, what is refused, and the turn's end itself. Unit `line-ride`.
//
// A landing reads the bar before it deals (7.1: "the bar is read before the damage"): `landed` and each `ultimate` are
// emitted first, so the damage that follows in the step is the landing's (MechAbout.shares), and the debt hears the bar
// the line held. Then the landing deals (`landing.ts` `deal`), brings Her Highness out of Velvet hit at 1 (promise 31),
// pays Dead Hang's held hit while a foe stands (promise 14), gives Marble Bearings' and Patchwork Deck's Block, and the
// line is emptied. Every other end is a ride (`ride.ts` `rideOn`): an empty line can only stay on, and it counts the
// same (2.1; LN652).

import type { CardUid, EncSim, EndTurnPayloads, EnemyUid, Json, TurnEnd } from "../../../../packages/core/src/index.ts";
import { addBlock, callWave, capitalize, cloneState, createLog, defeatEnemies, emitMech, encSim, enemyByUid, enemyDef, gainGold, waveSlots } from "../../../../packages/core/src/index.ts";
import { handGives, handKeeps, markEnds, underFlies } from "./marks.ts";
import { notesEnd, watchedOf } from "./watched.ts";
import { part } from "../../content/keys.ts";
import { featName, featsOn, nearer, settle } from "../feats.ts";
import { blessingWorks, blessingsHeld, debtsOwed, featsInput, lineOf, godsWatch, sendsHome } from "../state.ts";
import { debtTuning } from "../debt/tuning.ts";
import type { BarRead, CardLanding, Debt, Landing, LinePayload, LineState, LineView, Sends } from "../types.ts";
import { KINDS, LINE, LINE_EV, barSize, kindsOn, packBar, parsePayload, payloadText } from "../types.ts";
import { barCounted, barFound, barLands, blessingSize, mostOn } from "./bar.ts";
import { RIDE_FIRST, mustRide } from "./boards.ts";
import { stampOf, stamps, takesLeft, wormsStart } from "./company.ts";
import { answerFirst, crowdCount } from "./crowd.ts";
import { foeLineOf } from "./data.ts";
import { clausesOf, fire, jams, lastTrick, listens, spinsCounted, standing as standing_, staysNow, stood, twoToned } from "./effects.ts";
import { breakAims } from "./foes.ts";
import { habitsAtTurnEnd } from "./habits.ts";
import { giveHand, handFor, tricksIn } from "./hand.ts";
import { deal, dealAll, dealThing, foursOf, heldPuts, landingOf, landingOnAll, landingShares, landingUntold } from "./landing.ts";
import { landPrice, ridePrice, thingPrice } from "./observe.ts";
import { armOut, bringReceiver, heldUp, velvetOf, weigh } from "./park.ts";
import { partBlock, partDid } from "./parts.ts";
import { closeInAnyway, grabber, payHeld, rideOn } from "./ride.ts";
import { oneOf } from "./say.ts";
import { bringsDown, nextOnTurn, landCost, landCosts, spotBehind, spotBeside, spotInTwos, spotLands, spotNow, spotOut, spotOutSays, spotTraits, spotTurnEnds, targetNow } from "./spots.ts";
import type { ThingNow } from "./spots.ts";
import { freshLine, landingOpens } from "./state.ts";
import { lineTuning } from "./tuning.ts";

/** A foe as the screens name it (core Words.foeNumbers): its cast name or its kind's, with its number where a twin stands beside it or the game numbers every foe. */
export function foeLabel(es: EncSim, uid: number): string {
  const e = enemyByUid(es, uid as EnemyUid);
  if (e === null) return `foe ${uid}`;
  const shown = (x: { readonly cast: string | null; readonly enemy: typeof e.enemy }) => x.cast ?? enemyDef(es.game.content, x.enemy).name;
  const name = shown(e);
  const twin = es.enc.enemies.some((o) => o.uid !== e.uid && shown(o) === name);
  return es.game.words?.foeNumbers === "twins" && !twin ? name : `${name} ${uid}`;
}

const standing = (es: EncSim, uid: number): boolean => (enemyByUid(es, uid as EnemyUid)?.hp ?? 0) > 0;
const holdsCard = (s: LineState): boolean => s.cards.length > 0;
const holds = (es: EncSim, k: Parameters<typeof part>[0]): boolean => es.run.relics.includes(part(k));

/** Whether a card may be aimed at this foe now: one that lands the line at whoever she may land on, any other at anybody standing, also at one who is out of reach of a landing or while she is Grabbed. */
export const aimsAt = (es: EncSim, s: LineState, enemy: EnemyUid, card: CardUid): boolean =>
  clausesOf(es, card).some((c) => c.on === "play" && c.do.some((d) => d.act === "land")) ? landable(es, s).includes(enemy) : standing(es, enemy as number);

/** The foes she may land on now: every one standing in reach, or only the grabber while grabbed. */
export function landable(es: EncSim, s: LineState): readonly EnemyUid[] {
  const g = grabber(es, s);
  return g !== null ? [g].filter((uid) => !spotOut(es, s, uid as number)) : es.enc.enemies.filter((e) => e.hp > 0 && !spotOut(es, s, e.uid as number) && !spotBehind(es, s, e.uid as number)).map((e) => e.uid);
}

/** The thing in the row within her reach, whatever her line comes to, or null: none while a foe has her Grabbed, who is all she can land on, unless it is what he holds her over. */
export const thingInReach = (es: EncSim, s: LineState): ThingNow | null => {
  const thing = targetNow(es, s);
  return thing === null || (thing.held !== true && grabber(es, s) !== null) ? null : thing;
};
/** The thing in the row she may land on now, or null: the one in reach, where her line comes to all it takes. */
export const landsOnThing = (es: EncSim, s: LineState): ThingNow | null => {
  const thing = thingInReach(es, s);
  return thing === null || thing.all === undefined || landingUntold(es, s, null).deals >= thing.all ? thing : null;
};

/**
 * Whether all that lies in the line is what stayed there as she last landed: it does not land by itself, and waits for a
 * card of hers. A line can stay for as long as she likes; what comes in after a landing falls to what she does then, and
 * not to what is left standing. The owner, 2026-12-23: "So help figure out how to keep the fun but give it some challenge".
 */
export const onlyStayed = (s: LineState): boolean => holdsCard(s) && s.cards.every((c) => c.kept === true);
/** Why such a line does not land yet: it takes a card that goes into the line, and many a card goes into none. */
export const PLAY_FIRST = "Put another card in the line first.";
/** Why the line does not land now, whoever she would land it on, or null. */
export const landRefusal = (es: EncSim, s: LineState): string | null => answerFirst(es, s) ?? (!holdsCard(s) ? "Your line is empty: there is nothing to land. Ride on to stay on." : mustRide(es, s) ? RIDE_FIRST : onlyStayed(s) ? PLAY_FIRST : null);

/** Why she may not ride now (the crowd waits for her call; whistled, with a card in the line), or null. With an empty line, or one that only stayed, she can always stay on. */
export function rideRefusal(es: EncSim, s: LineState): string | null {
  const first = answerFirst(es, s);
  if (first !== null) return first;
  if (!holdsCard(s) || onlyStayed(s)) return null;
  if (s.whistled) return "You are Whistled: you cannot ride on this turn.";
  return null;
}

/** Whether the bar holds the 8x4: two Emperor's Own Grooves in one line (2.6), as the feats' one function finds them; a bar short of eight of a kind holds none, and is not read further. */
const holds8x4 = (bar: BarRead): boolean => KINDS.every((k) => bar[k] >= 8) && featsOn(bar, "great").length >= 2;

/** The debts she would still owe in the last fight, where the gods watch, once a landing of this bar's feats has paid theirs. */
function owesAfter(es: EncSim, bar: BarRead): readonly Debt[] {
  const gone = new Set(settle(featsInput(es, bar)).sends.map((x) => x.id));
  return debtsOwed(es).filter((d) => !gone.has(d.id));
}

/** Whether she would hold eight blessings free and clear after a landing of this bar's feats (2.10; LN632): eight blessings, and no debt left. */
const freeAndClearAfter = (es: EncSim, bar: BarRead): boolean => blessingsHeld(es).length >= debtTuning(es.game).perRun && owesAfter(es, bar).length === 0;

/** Whether only one way to end the turn is open to her, by somebody's or something's doing: a foe who has hold of her, a whistle, nobody within reach. With nothing in her line she has simply not played. */
export function oneWay(es: EncSim, s: LineState): boolean {
  if (!holdsCard(s)) return false;
  const lands = landRefusal(es, s) === null && (landable(es, s).length > 0 || landsOnThing(es, s) !== null);
  return !lands || rideRefusal(es, s) !== null;
}

/**
 * Velvet's uid when `skate` is listed now (promise 32), else null: she stands at 1, the 8x4 is landed in this fight or in
 * the line now, and eight blessings are free and clear once that line's feats are read. It needs no line of its own: the
 * landing that did it may be the one that put her there. The owner's words, 2026-12-19: "if you can land the double
 * Emperor's Own, then instead of attacking Velvet in her 1 HP stage, you have the option to redeem her."
 */
export function skateFor(es: EncSim, s: LineState): EnemyUid | null {
  const v = heldUp(es);
  if (v === null) return null;
  const bar = barLands(es, s);
  if (!s.doubled && !holds8x4(bar)) return null;
  return freeAndClearAfter(es, bar) ? v.uid : null;
}

/** What a landing can be made on while one of them has her: him, where one reaches him at all, and the thing in the row that he holds her over, by its name. */
export function heldTo(es: EncSim, s: LineState): NonNullable<LineView["marks"]["heldTo"]> {
  const g = grabber(es, s), thing = targetNow(es, s);
  return { him: g !== null && !spotOut(es, s, g as number), ...(thing?.held === true ? { thing: thing.name } : {}) };
}
/** Why it can be made on nobody and nothing else. */
function heldBy(es: EncSim, s: LineState, g: EnemyUid): string {
  const { him, thing } = heldTo(es, s), on = [...(him ? ["him"] : []), ...(thing === undefined ? [] : [thing])];
  return `${oneOf(foeLabel(es, g))} has you Grabbed: you can land only on ${on.join(" or ")}.`;
}

/** Why no landing can be named on this one of them, whatever line it is, in the words that refuse it; null where one can. */
function refusedOn(es: EncSim, s: LineState, foe: number): string | null {
  if (spotOut(es, s, foe)) return spotOutSays(es, s, foe) ?? (targetNow(es, s)?.all === undefined ? `${foeLabel(es, foe)} is roped off this turn.` : `${foeLabel(es, foe)} stands behind ${targetNow(es, s)!.name}: tip it first.`);
  if (spotBehind(es, s, foe)) return `They stand before ${foeLabel(es, foe)}: land on one of them, and it goes on through.`;
  const g = grabber(es, s);
  return g !== null && g !== foe ? heldBy(es, s, g) : null;
}

/** What stands on one of them (`SpotRow.stands`) where it says why no landing reaches him. */
const SAYS_WHY: ReadonlySet<string> = new Set(["in_the_air", "at_back", "across", "behind_pots", "his_only", "behind_sword", "clean_floor"]);

/** Those who stand and whom she can't land on this turn, each with why (`LineView.unreached`): in the words that stand on him, else in those that refuse the landing. */
export function unreached(es: EncSim, s: LineState): LineView["unreached"] {
  const reached = new Set(landable(es, s));
  return es.enc.enemies
    .filter((e) => e.hp > 0 && !reached.has(e.uid))
    .flatMap((e) => {
      const foe = e.uid as number, on = spotTraits(es, s, e.uid), why = on.find((t) => SAYS_WHY.has(t.id));
      const kind = why?.id === "his_only" ? KINDS.find((k) => on.some((t) => t.id === `his_${k}`)) : undefined;
      if (why !== undefined) return [{ foe, name: why.name, says: why.says, ...(kind === undefined ? {} : { kind }), ...(why.n === undefined ? {} : { n: why.n }) }];
      const [name, says] = (refusedOn(es, s, foe) ?? "").split(": ");
      return name === undefined || name === "" ? [] : [{ foe, name, says: says === undefined ? "" : capitalize(says) }];
    });
}

/** The ends of the turn the line takes now, in order: a landing on each foe she may land on (while the line holds a card), the ride, and skating with Velvet where it is open. */
function menuOf(es: EncSim): readonly string[] {
  const s = lineOfFight(es);
  if (s === null) return [payloadText({ t: "ride" })];
  const lands = landRefusal(es, s) === null;
  const out = lands ? landable(es, s).map((foe) => payloadText({ t: "land", foe })) : [];
  if (lands && landsOnThing(es, s) !== null) out.push(payloadText({ t: "thing" }));
  if (rideRefusal(es, s) === null) out.push(payloadText({ t: "ride" }));
  const v = skateFor(es, s);
  if (v !== null) out.push(payloadText({ t: "skate", foe: v }));
  return out;
}

const lineOfFight = (es: EncSim): LineState | null => (es.enc.mech?.[LINE] as unknown as LineState | undefined) ?? null;

/** Why the line does not take this payload now, in its words, or null. */
function problemOf(es: EncSim, payload: string): string | null {
  const p = parsePayload(payload);
  if (p === null) return `"${payload}" does not end the turn: land the line on a foe, or ride on.`;
  const s = lineOfFight(es);
  if (s === null) return p.t === "ride" ? null : "There is no line to land.";
  switch (p.t) {
    case "ride":
      return rideRefusal(es, s);
    case "thing": {
      const thing = targetNow(es, s);
      if (holdsCard(s) && thing === null) return "There is nothing here to land on but them.";
      const refused = landRefusal(es, s);
      if (refused !== null) return refused;
      if (thing?.all !== undefined && landingUntold(es, s, null).deals < thing.all) return `It takes a landing of ${thing.all} to tip ${thing.name}.`;
      const g = grabber(es, s);
      return g === null || thing?.held === true ? null : heldBy(es, s, g);
    }
    case "land": {
      if (holdsCard(s) && !standing(es, p.foe)) return `No foe ${p.foe} stands to land on.`;
      const refused = landRefusal(es, s);
      if (refused !== null) return refused;
      return refusedOn(es, s, p.foe);
    }
    case "skate":
      return skateFor(es, s) === p.foe ? null : "You can skate with her only while she stands at 1, with the 8x4 landed and all eight blessings free and clear.";
  }
}

/** A payload's name: with the fight, the button's price in words (observe.ts); without it, "Ride on", "Land on foe 3", "Skate with her". */
function nameOf(payload: string, fight?: EncSim): string {
  const p = parsePayload(payload);
  if (p === null) return payload;
  if (p.t === "skate") return "Skate with her";
  const s = fight === undefined ? null : lineOfFight(fight);
  if (p.t === "ride") return fight === undefined || s === null ? "Ride on" : ridePrice(fight, s).words;
  if (p.t === "thing") {
    const on = fight === undefined || s === null ? null : thingPrice(fight, s);
    return on === null ? "Land on the thing in the row" : `Land on ${on.name}: ${on.words}`;
  }
  if (fight === undefined || s === null || !standing(fight, p.foe)) return `Land on foe ${p.foe}`;
  return `Land on ${foeLabel(fight, p.foe)}: ${landPrice(fight, s, p.foe).words}`;
}

/**
 * A turn's end typed in the line's words, or null: "ride", "ride on", "end turn", "end"; "land:3", "land 3", "land on #3",
 * a landing's name with its foe's number before the price ("Land on Trooper 2: 17 × 1.5 = 25"); "skate:4", "skate 4".
 */
function readTyped(typed: string): string | null {
  const w = typed.trim().toLowerCase().replace(/\s+/g, " ");
  if (w === "ride" || w === "ride on" || w === "end turn" || w === "end" || w.startsWith("ride on:") || w.startsWith("end turn:")) return payloadText({ t: "ride" });
  if (w === "thing" || /^land on the [a-z]+(?::.*)?$/.test(w)) return payloadText({ t: "thing" });
  const land = /^land(?::| on| at)? ?#?(\d+)$/.exec(w) ?? /^land (?:on|at) [^:]*?#?(\d+)(?::.*)?$/.exec(w);
  if (land !== null) return payloadText({ t: "land", foe: Number(land[1]) });
  const skate = /^skate(?::| with her)? ?#?(\d+)$/.exec(w);
  return skate === null ? null : payloadText({ t: "skate", foe: Number(skate[1]) });
}

/**
 * The end that does least, which the line takes in every state: the ride (with an empty line she can only stay on, and
 * it counts the same), or where she may not ride, a landing on the sturdiest foe she may land on. The forecast, the
 * screen's intents and the harness's walks end turns on it, so it must be one `problem` takes (T5 r3, looker-first-timer
 * 4: a landing on the first foe read "it will not live to act" over a landing she had not chosen). While the crowd of the
 * last fight waits for her call, no turn ends, and it is still the ride: what they show is what comes of doing nothing.
 */
function noneOf(es: EncSim): string {
  const s = lineOfFight(es);
  if (s === null || answerFirst(es, s) !== null || rideRefusal(es, s) === null) return payloadText({ t: "ride" });
  const sturdy = (uid: number): number => {
    const e = enemyByUid(es, uid as EnemyUid);
    return e === null ? -1 : e.hp + e.block;
  };
  const foe = [...landable(es, s)].sort((a, b) => sturdy(b) - sturdy(a))[0];
  return foe === undefined ? payloadText({ t: "ride" }) : payloadText({ t: "land", foe });
}

/**
 * `none` is the ride where she may ride (see `noneOf`). `menu` lists `land:<uid>` for each foe she may land on (only the
 * grabber while grabbed) when the line holds a card, then `ride`, then `skate:<uid>` where listed. `problem` refuses a
 * landing on an empty line, `ride` while whistled with a card in the line, `skate` unless `skateFor` names that
 * foe. `name` says the price (observe.ts). `cards` is empty: a payload commits no card. `search.seeds` are the payloads;
 * `search.reorder` is set, since a reader reads the bar as it is played.
 */
export const lineEndTurn: EndTurnPayloads = {
  none: noneOf,
  menu: menuOf,
  problem: problemOf,
  name: (payload, _card, fight) => nameOf(payload, fight),
  goesOn: (es, payload) => {
    const p = parsePayload(payload);
    const s = lineOfFight(es);
    if ((p?.t !== "land" && p?.t !== "thing") || s === null || !landsFree(es, s)) return null;
    return () => {
      const made = stampOf(es, s);
      if (p.t === "land") landOn(es, s, p.foe as EnemyUid);
      else landOnThing(es, s);
      if (es.enc.outcome === "victory") stamps(es, s, made);
      partDid(es, "double_set", 1);
    };
  },
  cards: () => [],
  read: (typed) => readTyped(typed),
  search: {
    seeds: (es) => menuOf(es),
    reorder: true,
  },
};

/** The landing's public events, read off the bar before it deals: `landed` with the bar packed (and a card's own landing), then an `ultimate` for each kind that has its four. */
function emitLanded(es: EncSim, s: LineState, foe: EnemyUid, bar: BarRead, own?: CardLanding): void {
  emitMech(es, LINE, LINE_EV.landed, packBar(bar), undefined, { foe, shares: landingShares(es, s), ...(own === undefined ? {} : { own: own as unknown as Json }) });
  for (const k of foursOf(es, s, bar)) emitMech(es, LINE, LINE_EV.ultimate, KINDS.indexOf(k), undefined, { foe });
  const wanted = crowdCount(s);
  if (wanted > 0) emitMech(es, LINE, LINE_EV.roared, wanted, undefined, { foe });
}

/** Who goes home by the landing's feats, said before its blow as LAND said it: the debt does just that once the landing is over (`debt/fight.ts`). */
function emitSends(es: EncSim, bar: BarRead, fells: readonly number[]): void {
  const { sends } = settle(featsInput(es, bar, fells));
  sendsHome(es, godsWatch(es) ? [] : sends.map((x) => x.id));
  if (sends.length > 0) emitMech(es, LINE, LINE_EV.sends, sends.length, undefined, { own: { who: sends.map((x) => ({ id: x.id, feat: featName(x.feat) })) } satisfies Sends });
}

/**
 * A card lands the line in the middle of her turn, and the turn goes on: on every foe for `all`, else on the foe it was
 * aimed at, or on the one with the least health she may land on where it was aimed at none. All a landing does happens;
 * her hand, energy, Block and count of tricks stay. The foes it reached: 0 where there was nothing to land.
 */
export function landMidTurn(es: EncSim, s: LineState, aim: EnemyUid | "all" | null): number {
  const open = landable(es, s);
  if (!holdsCard(s) || open.length === 0 || mustRide(es, s)) return 0;
  const hp = (uid: EnemyUid): number => enemyByUid(es, uid)?.hp ?? 0;
  const least = [...open].sort((a, b) => hp(a) - hp(b))[0]!;
  const foe = aim !== null && aim !== "all" && open.includes(aim) ? aim : least;
  const all = aim === "all";
  const reached = all ? open.length : 1;
  const made = stampOf(es, s);
  landOn(es, s, foe, { all });
  if (es.enc.outcome === null) weigh(es, s);
  // One that wins the fight ends the turn with it.
  else if (es.enc.outcome === "victory") stamps(es, s, made);
  return reached;
}

/** Whether a landing now leaves her turn going on: the first of a turn, under Double Set. */
export const landsFree = (es: EncSim, s: LineState): boolean => s.landedOn.length === 0 && holds(es, "double_set");

/** What pays for the landing that wins a fight. */
function winPays(es: EncSim, s: LineState): void {
  const t = lineTuning(es.game).parts;
  for (const [key, coin] of [["hat_on_the_ground", t.hatWin], ["strongbox", t.strongboxPays]] as const) {
    if (!holds(es, key)) continue;
    gainGold(es, coin);
    s.paid -= coin;
    partDid(es, key, coin);
  }
}

/** What the place does as her turn ends, and whether that has won the fight (the tram). */
function spotWins(es: EncSim, s: LineState): boolean {
  spotTurnEnds(es, s);
  return es.enc.outcome === "victory";
}

/** The coin a landing would have thrown in the Hat on the Ground: nothing unless it wins the fight. */
export const hatCoin = (es: EncSim, landing: Landing): number => (landing.endsFight && holds(es, "hat_on_the_ground") ? lineTuning(es.game).parts.hatWin : 0);

/** The Notched Deck: the trick that a landing which fells a foe gives more points for good, the last of the line; none after a fight's first turn, and never a card that is hers for this fight alone. */
export const notched = (es: EncSim, s: LineState, landing: Landing): LineState["cards"][number] | undefined =>
  es.enc.turn === 1 && landing.fells.length > 0 && holds(es, "notched_deck") ? s.cards.findLast((c) => !c.plain && es.run.deck[c.uid as CardUid]?.lifetime === "run") : undefined;
/** It has them, now too if it stays in the line. */
function notchLast(es: EncSim, s: LineState, landing: Landing): void {
  const last = notched(es, s, landing), n = lineTuning(es.game).parts.notch;
  if (last === undefined) return;
  s.notches = { ...s.notches, [last.uid]: (s.notches[last.uid] ?? 0) + n };
  last.points += n;
  s.trickPoints += n;
  partDid(es, "notched_deck", n);
}

/** Lands the line on the thing in the row: on each of them, his share of it. */
function landOnThing(es: EncSim, s: LineState): void {
  const on = landsOnThing(es, s);
  const first = es.enc.enemies.find((e) => e.hp > 0);
  if (on !== null && first !== undefined) landOn(es, s, first.uid, { all: true, on });
}

/** Lands the line on `foe` (see the header); `mid`, from a card in the middle of her turn, on every foe where it says `all`; `on`: on the thing in the row. */
function landOn(es: EncSim, s: LineState, foe: EnemyUid, mid?: { readonly all: boolean; readonly on?: ThingNow }): void {
  const t = lineTuning(es.game);
  const spot = spotNow(es, s);
  const thing = mid?.on;
  landingOpens(es);
  // It is counted whole: nobody who steps in after it takes a point of it.
  delete s.crumples;
  // The bar as it lies there, and as the landing, the gods and her parts count it.
  const lies: BarRead = { ...s.bar }, found = barFound(es, s);
  const bar = barCounted(es, found);
  const velvet = velvetOf(es);
  const before = velvet === null ? null : { uid: velvet.uid, hp: velvet.hp };
  const hand = handFor(es, s);
  s.longest = Math.max(s.longest, tricksIn(es, s));
  const started = new Map(es.enc.enemies.map((e) => [e.uid as number, e.maxHp]));
  // The cards that changed this landing's multiplier are heard as it is counted.
  if (standing_(es, s, "allSpin") > 0 && barSize(bar) > bar.spin) stood(es, s, "allSpin");
  if (spinsCounted(es, s, bar) > 2) stood(es, s, "pastTwo");
  if (s.grip > 0) stood(es, s, "gripTimes");
  if (bar.flip > 0) stood(es, s, "flipTimes");
  if (es.enc.piles.hand.length > 0) stood(es, s, "handTimes");
  stood(es, s, "styleTimes");
  emitLanded(es, s, foe, bar, mid === undefined ? undefined : thing === undefined ? { all: mid.all, landing: landingOf(es, s, foe) } : { all: true, thing: true, landing: landingOf(es, s, null, thing) });
  if (before !== null && holds8x4(bar)) s.doubled = true;
  const lands = thing !== undefined ? landingUntold(es, s, null, thing) : mid?.all === true ? landingOnAll(es, s) : landingUntold(es, s, foe);
  emitSends(es, bar, lands.fells);
  // What it costs her at the place is what the button said: asked before the blow, which may fell whoever it hangs on or bring in the next.
  const costs = landCosts(es, s, lands);
  // A thing that holds so much goes over first, and then what was in it comes down on them.
  const tips = thing?.all !== undefined;
  if (tips) spotLands(spot, { t: "thing", landing: lands });
  const landing: Landing = bringsDown(lands, () => underFlies(es, lands.flies, () => (thing !== undefined ? dealThing(es, s, thing) : mid?.all === true ? dealAll(es, s) : deal(es, s, foe))));
  // Each part of hers that counted in the landing is seen to; one that multiplies says the points it brought.
  for (const i of landing.items) if (i.by !== undefined) partDid(es, i.by, i.by === "gods_wheels" ? Math.round(landing.deals * (1 - 1 / i.n)) : i.n);
  // Whoever was landed on owes her nothing more (the Hit List).
  if (thing === undefined && s.owes !== undefined) s.owes = mid?.all === true ? [] : s.owes.filter((x) => x.foe !== (foe as number));
  const most = landing.parts.find((p) => p.what === "most");
  if (most !== undefined) partDid(es, "training_wheels", most.n);
  if (holds(es, "grip_tape_halo")) partDid(es, "grip_tape_halo", barSize(bar) - barSize(found));
  partDid(es, "hand_me_downs", barSize(found) - barSize(lies));
  if (twoToned(es, bar)) partDid(es, "two_tone_deck", t.adds.kinds[2] + t.parts.twoTone);
  notchLast(es, s, landing);
  // The golden hand answers the blow itself, before anything the landing sets off.
  if (hand !== null) giveHand(es, hand);
  // Velvet: the landing reached her when `deal` put her among the foes landed on this turn.
  if (before !== null && es.enc.outcome === null && s.landedOn.includes(before.uid as number)) {
    const after = enemyByUid(es, before.uid);
    if (before.hp <= t.velvetFloor) bringReceiver(es, s, before.uid, owesAfter(es, bar));
    else if (after !== null && after.hp <= t.velvetFloor) emitMech(es, LINE, LINE_EV.velvet, after.hp, undefined, { foe: before.uid });
  }
  // The spot's trick, if this was it, before what they were holding over her: it may be the end of the fight.
  if (!tips) spotLands(spot, thing === undefined ? { t: "land", foe: foe as number, landing } : { t: "thing", landing });
  // What pays for the landing that wins a fight pays for one that wins it by the place too.
  if (es.enc.outcome === "victory") winPays(es, s);
  // Dead Hang's bill (promise 14): what is held lands while a foe still stands; a landing that ends the fight pays none.
  if (es.enc.outcome === null && s.held > 0) payHeld(es, s);
  s.landings += 1;
  s.biggest = Math.max(s.biggest ?? 0, landing.deals);
  s.near = nearer(s.near, bar);
  if (es.enc.outcome === null) {
    const ultimates = KINDS.filter((k) => bar[k] >= 4).length;
    if (ultimates > 0 && holds(es, "marble_bearings")) partBlock(es, "marble_bearings", ultimates * t.parts.marbleBearings);
    const kinds = kindsOn(bar).length;
    if (kinds >= 3 && holds(es, "patchwork_deck")) partBlock(es, "patchwork_deck", kinds >= 4 ? t.parts.patchworkFour : t.parts.patchworkDeck);
  }
  // What comes later in the same turn may end the fight (the tram): the line she landed won it all the same.
  s.landedWith = { ...lies };
  const landed = s.cards;
  // Bolts: the trick that stays is worth more each time.
  const bolted = holds(es, "bolts") ? lastTrick(s) : null;
  if (bolted !== null) {
    s.trickPoints += bolted.points * (t.parts.boltsTimes - 1);
    bolted.points *= t.parts.boltsTimes;
  }
  const stays = staysNow(es, s);
  if (stays.cards.size > 0 || (stays.spins && lies.spin > 0)) stood(es, s, "stays");
  if (es.enc.outcome === null && bolted !== null && stays.cards.has(bolted)) partDid(es, "bolts", bolted.points);
  const puts = heldPuts(s);
  const { mult, gave, trickPoints } = s;
  const counted = landed.reduce((n, c) => n + (c.into ?? 0), 0);
  freshLine(es, s);
  const came = s.trickPoints;
  if (es.enc.outcome === null) wormsStart(es, s);
  if (es.enc.outcome === null && barSize(lies) > 0 && holds(es, "folded_deck")) {
    s.bar[mostOn(lies)] += t.parts.foldStays;
    partDid(es, "folded_deck", t.parts.foldStays);
  }
  // What stays keeps its points, and its symbols that were still on the bar.
  landed.forEach((c, i) => {
    if (!stays.cards.has(c)) return;
    Object.assign(c.put, puts[i]);
    c.kept = true;
    // What a plain card counted was the landing's: what stays of it is plain.
    delete c.into;
    delete c.also;
    delete c.grips;
    s.cards.push(c);
    if (c.plain) s.plainPoints += c.points;
    else s.trickPoints += c.points;
    for (const k of KINDS) s.bar[k] += c.put[k];
  });
  if (stays.spins) s.bar.spin = Math.max(s.bar.spin, lies.spin);
  // The whole line but the cards that leave it: what is on the bar and in the sum with no card of its own stays too.
  if (stays.rest) {
    s.mult = mult;
    if (gave !== undefined) s.gave = gave;
    s.trickPoints = came + landed.reduce((n, c) => n - (stays.cards.has(c) || c.plain ? 0 : c.points), trickPoints - counted);
    for (const k of KINDS) s.bar[k] = landed.reduce((n, c, i) => n - (stays.cards.has(c) ? 0 : puts[i]![k]), lies[k]);
  }
  jams(es, s);
  // What a landed card does as it lands is done on the empty line her next turn starts from.
  fire(es, s, "land", { bar: lies, landed }, landed);
  fire(es, s, "end", { bar: lies, landed }, landed);
  if (landing.seven20) fire(es, s, "seven20", { bar: lies }, landed);
  // A foe that falls to what another's fall set off (Dominoes) sets it off again.
  // One the flies get up again pays for his fall when he stays down.
  for (let fallen: readonly number[] = landing.fells.filter((uid) => lands.flies?.includes(uid) !== true); fallen.length > 0; ) {
    const up = es.enc.enemies.filter((e) => e.hp > 0).map((e) => e.uid as number);
    for (const uid of fallen) fire(es, s, "fell", { bar: lies, foe: uid as EnemyUid, others: new Set([...started.keys()].filter((x) => x !== uid)), lost: started.get(uid) ?? 0 }, landed);
    fallen = up.filter((uid) => !standing(es, uid));
  }
  // What the place asks comes last: a fight that anything the landing set off has won asks nothing.
  if (es.enc.outcome !== null || costs === null) return;
  landCost(es, s, costs);
}

/** Skates with Velvet (promise 32): the line's feats are landed for the gods, and the fight is won with the secret ending. */
function skateWith(es: EncSim, s: LineState, velvet: EnemyUid): void {
  emitLanded(es, s, velvet, barLands(es, s));
  emitSends(es, barLands(es, s), []);
  emitMech(es, LINE, LINE_EV.skated, velvet as number, undefined, { foe: velvet });
  freshLine(es, s);
  defeatEnemies(
    es,
    es.enc.enemies.map((e) => e.uid),
    "fled",
  );
}

/** The payload a turn ended on, or null for one the line did not list or take (the engine checks `problem` first). */
const payloadOf = (end: TurnEnd): LinePayload | null => parsePayload(end.payload);

/** The Block that comes before the end itself: On Guard's for the Grip she has, then Spare Pads' where she'd end the turn with none. */
function guardsUp(es: EncSim, s: LineState): void {
  if (blessingWorks(es, "foresight")) addBlock(es, { unit: "player" }, s.grip * blessingSize(es, "foresight", "block", 0));
  if (es.enc.player.block <= 0 && holds(es, "wire_pads")) partBlock(es, "wire_pads", lineTuning(es.game).parts.wirePads);
}

/** Long Ride Home: the bar of the first line that could win the fight, noted as her turn ends, whichever way she ends it. */
function notesFirstWin(es: EncSim, s: LineState): void {
  if (s.firstWin !== undefined || !holds(es, "long_ride_home") || es.enc.outcome !== null || landRefusal(es, s) !== null) return;
  const thing = landsOnThing(es, s);
  if (landable(es, s).some((foe) => landingUntold(es, s, foe).endsFight) || (thing !== null && landingUntold(es, s, null, thing).endsFight)) s.firstWin = { ...s.bar };
}

/** Who a landing aimed at `foe` is on: him, or the first she may land on where that Block has just felled him (Gravel Rash); null with nobody left. */
export const aimed = (es: EncSim, s: LineState, foe: EnemyUid): EnemyUid | null => (standing(es, foe as number) ? foe : es.enc.outcome === null ? (landable(es, s)[0] ?? null) : null);

/** The fight once that Block is hers, on a copy: null where nothing she has out answers Block, and it is the fight itself. */
function guarded(es: EncSim, s: LineState): { readonly es: EncSim; readonly s: LineState } | null {
  if (!listens(es, s, "blockGained") && standing_(es, s, "blockPoints") === 0) return null;
  const at = encSim({ game: es.game, state: cloneState(es.state), log: createLog(false) }), line = lineOf(at);
  if (line === null) return null;
  guardsUp(at, line);
  return { es: at, s: line };
}

/** A copy of the fight, to be changed and not heard of. */
const apart = (es: EncSim): { readonly es: EncSim; readonly s: LineState } => ((at) => ({ es: at, s: lineOf(at)! }))(encSim({ game: es.game, state: cloneState(es.state), log: createLog(false) }));
/** The fight as a ride finds it, for what is said of the place before it: the same Block comes first, and may have put a grind on the bar; and what the long hand took is back. */
export function asItRides(es: EncSim, s: LineState): { readonly es: EncSim; readonly s: LineState } {
  const at = guarded(es, s);
  if (watchedOf(s).hand === null) return at ?? { es, s };
  const rides = at ?? apart(es);
  handGives(rides.es, rides.s);
  return rides;
}

/**
 * The fight as a landing on `foe` (or on the thing in the row: null) finds it, for what is said of one before it is done:
 * the Block that comes first may put a grind on the bar (It's All a Ledge), take health off them (Gravel Rash) or be points
 * on the line (No Pads). It is the fight itself where nothing she has out answers Block, for nothing else a landing reads
 * goes by it, where her turn goes on after it (Double Set: no Block comes before that one), and where that Block wins it
 * (`won`): then nothing is landed.
 */
export function asItEnds<Foe extends EnemyUid | null>(es: EncSim, s: LineState, foe: Foe): { readonly es: EncSim; readonly s: LineState; readonly foe: Foe | EnemyUid; readonly won: boolean } {
  const as = { es, s, foe, won: false };
  const after = landsFree(es, s) ? null : guarded(es, s);
  if (after === null) return as;
  const { es: at, s: line } = after;
  const on = foe === null ? foe : aimed(at, line, foe);
  if (at.enc.outcome !== null) return { ...as, won: at.enc.outcome === "victory" };
  return foe !== null && on === null ? as : { es: at, s: line, foe: on as Foe | EnemyUid, won: false };
}

/**
 * With only one of them left as her turn ends, whoever is next steps in beside him (`SpotRow.beside`): Act 2's rule on Hard, where it is not done beside one who has
 * only just come in, for he is the room she has still to clear; and Act 3's, where it is.
 * Whoever stands counts, one of the gods' too. In one of the gods' own fight (daemons.md, 3) the next steps in as every second
 * turn ends, however many stand, but not in the turn in which a cleared room has let somebody in already.
 */
function stepsInBeside(es: EncSim, s: LineState): void {
  const up = es.enc.enemies.filter((e) => e.hp > 0), next = es.enc.waves.findIndex((w) => w.came === 0), on = nextOnTurn(es);
  if (es.enc.outcome !== null || next === -1 || up.length === 0) return;
  if (on === null ? up.length !== 1 || !spotBeside(es, s) || (up[0]!.justIn === true && !spotInTwos(es, s)) : on !== es.enc.turn || up.some((e) => e.justIn === true && /^w\d/.test(e.origin))) return;
  emitMech(es, LINE, LINE_EV.beside, waveSlots(es, next).length);
  callWave(es);
}

/**
 * The turn's end (see the header). A landing deals (`landing.ts` `deal`) after `landed` and each `ultimate`, brings the
 * Receiver when Velvet is hit at 1 (promise 31), pays Dead Hang's held hit if a foe stands, gives Marble Bearings' and
 * Patchwork Deck's Block, then empties the line. Before either, On Guard gives its Block for the Grip she has, then Spare Pads give a turn that ended with no Block theirs. A ride takes the closing-in hit or holds it, sets the ride's god trick
 * and `rode` (ride.ts `rideOn`). `skate` wins the fight with the secret ending (promise 32). Whistled and Roped were put
 * on her in their turn for this one, and end with it.
 */
export function lineTurnEnd(es: EncSim, s: LineState, end: TurnEnd): void {
  s.rode = false;
  s.tookOnRide = false;
  s.scratched = false;
  s.landedWith = null;
  const p = payloadOf(end);
  guardsUp(es, s);
  notesFirstWin(es, s);
  const aim = p?.t === "land" && holdsCard(s) ? aimed(es, s, p.foe as EnemyUid) : null;
  const lands = aim !== null || (p?.t === "thing" && holdsCard(s) && landsOnThing(es, s) !== null);
  notesEnd(es, s, lands ? "land" : "ride", oneWay(es, s));
  // What the long hand took is back before anything of the ride is counted.
  if (!lands) handGives(es, s);
  const made = stampOf(es, s);
  if (lands) {
    if (aim !== null) landOn(es, s, aim);
    else landOnThing(es, s);
    if (es.enc.outcome === null) closeInAnyway(es, s);
  } else if (p !== null && p.t === "skate" && skateFor(es, s) === p.foe) skateWith(es, s, p.foe as EnemyUid);
  else if (es.enc.outcome === null) rideOn(es, s);
  stepsInBeside(es, s);
  if (es.enc.outcome !== "loss") stamps(es, s, made);
  if (es.enc.outcome === null && spotWins(es, s) && s.landedWith !== null) winPays(es, s);
  if (lands) handKeeps(es, s);
  markEnds(es, s);
  if (es.enc.outcome === null) habitsAtTurnEnd(es, s);
  if (es.enc.outcome === null) takesLeft(es, s);
  if (es.enc.outcome === null) breakAims(es, s);
  if (es.enc.outcome === null) armOut(es);
  if (es.enc.outcome === null) weigh(es, s);
  if (es.enc.outcome === null && holds(es, "cargo_shorts")) partDid(es, "cargo_shorts", es.enc.piles.hand.length);
  s.whistled = false;
  s.roped = false;
  delete s.ropedOff;
  s.heckled = false;
  s.lifted = [];
}
