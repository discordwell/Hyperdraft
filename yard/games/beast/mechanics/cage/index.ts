// `cage`, the defining module (synthesis 13.1): the cage, its bars and its door, Fright and panic, Hype, the turn's Loud,
// the run-in, the end of the turn's two payloads, Cornered, the block, on the mechanic contract
// (docs/yard/harness/X4-contract.md, HR-A's members included). Owned by the T4 unit "cage": the members' names and their
// wiring to the other units' files are the architect's; the unit fills each body and keeps the export.
//
// Its parts, by file: the rules (rules.ts: unit "rules"); its port onto the engine, its data, its trophies and its check
// (port.ts, data.ts: this unit); its worth and its counts (value.ts, counts.ts: unit "worth"); its words and its
// statement of what a card grows with (words.ts, scales.ts: unit "words").
//
// Members, as 13.1 has them: `atZero: "stays"`; `aimable` core's default (no thing at 0, which is every thing in the
// cage) less a figure that stands aside (A4 r3: the front gate's door, terminal and portal, types.ts `ThingData.aside`);
// `init` an empty cage (The Tickle Monster's Hype), the first hand's quiet Block card ordered into the hand (promise 13),
// `written` from the case's enemies and waves; `run` the block (`close` on a win and on a loss, LN229: the fight's
// cells to the block, prize money by the square of each cell's heads on a win); `hooks.turnStart` `turnStartRules`; `hooks.turnEnd` `endOfTurn` on the
// payload; `cardOp.apply` `applyCardEv` through a port made for the card; `enemyOp` `cut`, `call`, and A4's `open`
// and `forget` (the front gate's queue and SCP-3125; `cleared` brings the rest of the queue); `canPlay` refuses A
// Hundred Days with the cage empty and Last One In with no thing to pick (by the room, never by a target: 13.5, G2), and
// a used-up card that would do nothing at all (`spentForNothing`);
// `endTurn` `press` and `hold` (`hold` listed only when `canHold`), no `grow` (cards are the chassis's plays; every seed
// is scored); no `draw` (the chassis's five); `intentHidden` a hider no card has been aimed at this fight; `progress`
// the things caged over those the fight wrote (and every arrival), never falling; `value`, `counts`, `scales`,
// `cardText` and the words from their files.
//
// The things a fight writes are counted as it starts: those on the board, every written wave's and the case's call list
// (types.ts `CaseData` `calls`), each of which comes in at most once, and at the front gate the queue of things walked
// past (`CaseData` `queue`). So an arrival never lowers `progress` (promise 23).

import type { CardFace, CardUid, Effect, EncSim, EnemyUid, FoeRules, Json, Mechanic, PickAsk } from "../../../../packages/core/src/index.ts";
import { CLEARED_MOST, addEnemy, arrivalOrigin, caseHere, copyState, defOf, enemyDef, enemyId, faceNow, faceOf, gainGold, hasStatic, mechState } from "../../../../packages/core/src/index.ts";
import type { CageCardEv, CageRun, CageState, Cell, DoorPayload, PaidExtra, StepOwed, ThingView } from "../types.ts";
import { AIMED_EVS, BUILT_ENEMY_EVS, CAGE, CAGE_CARD_EVS, TROPHY_KEYS, key } from "../types.ts";
import { trophyId } from "../../content/keys.ts";
import { IDLE_BESIDE } from "../../content/relics.ts";
import { acts, at, poolRefusal, poolRelicText } from "./ops/index.ts";
import { filmed } from "./ops/show.ts";
import { comesBack } from "./ops/clean.ts";
import { stillNow } from "./ops/dread.ts";
import { opensPage, pickBest, pickLays, pickList, pickRefused, pickTake, pickWords } from "./ops/picks.ts";
import { CHOICE_WORDS, blockKept, dealtShort, pickChosen, takeChosen } from "./ops/turn.ts";
import { CLEARS, pickName, useUpName } from "./ops/giveaway.ts";
import { heldBack, inHandAnew } from "./box.ts";
import { cageCounts } from "./counts.ts";
import { comeBack, holdsOne, holdsWholeDeck, neverFirst, nextUp, oneDraw, openTrousers, porridgePlay, shutInLast, sleepersOf, stopsHim, trousersDraw } from "./deals.ts";
import { OPEN_MOST, cageCheck, cageOps, cardDataOf, caseDataOf, hidersIn, queueOf, ruleCtx, thingDataOf, trophiesOf } from "./data.ts";
import { madeFace, madeOf, unmake } from "./made.ts";
import { FOES, foeAt, foeFalls, foesClose, foesEnter, foesHandBack, foesReach, foesShut, foeStays, putsOf } from "./foes/index.ts";
import { atTheDoor } from "./foes/forecast.ts";
import { BEHIND, behindSays } from "./foes/scp_1471.ts";
import { lockToThrow, throwLock } from "./foes/scp_2317.ts";
import { bitesSay } from "./foes/scp_939.ts";
import { keepsReach, progressOf } from "./progress.ts";
import { pointOf } from "./point.ts";
import { plainPays } from "./plain.ts";
import { cagePort, cardInfo, dryPort, harderOn, moveIdOf, moveNamed, nerveGone, nerveOn, quietBlock, riledMore, woundNow } from "./port.ts";
import { aloneHere, applyCardEv, breakBars, canHold, cardMisses, emptyCage, endOfTurn, burstNow, frightenShort, holdRefused, shutByItsDoor, keptOut, kitOf, lastIn, loose, pickLock, pickRunners, shareFloor, swapOf, swapsHimself, turnStartRules, find, walkPrice, wholeOf } from "./rules.ts";
import { fieldAfterCard } from "./field.ts";
import { standsAt } from "./hard-rooms.ts";
import { cageScales } from "./scales.ts";
import { leavesAlone } from "./this-turn.ts";
import { closeStep, stepHub, stepValue, stepView } from "./steps.ts";
import { afterDoors, gateCleared, gateStart, gateTurnEnd, gateTurnStart, gateView, gateWonBy, gateWonWhen, gateWrites, goesOn as onward, hangKey } from "./gate.ts";
import { closeOneHand, endOneHand, oneHandView, oneHandWorth, openOneHand, playedIn, staysPut } from "./one-hand.ts";
import { cageOffer } from "./pays.ts";
import { comeAlong, noHouse, staysHome, waitsOn } from "./house.ts";
import { lights, thingsMove } from "./off-air.ts";
import { goesOn } from "./to-come.ts";
import { cageTells, mapTells, runTells, shotText } from "./tells.ts";
import { hatWaits } from "./trophies.ts";
import { CAGE_TUNING, cageTuning } from "./tuning.ts";
import { cageCardWorth, cageRelicWorth, cageValue, cellPay } from "./value.ts";
import { SHOOT, callsMore, closeVideo, picksVideo, startVideos, videoInto, viewersMark, viewersPlay, worksOnceMore } from "./videos.ts";
import { CAGE_RULES, CAGE_TROPHY_KEYS, NOBODY_COMES, REFUSED, cageCardText, cageObserve, cageOpText, cageRulesAt, cageTell, cageTrophyText, endForecast, enemyOpText, payloadName, walksNow } from "./words.ts";

/** The cage's fight state, as the contract hands it over. */
export const cageOf = (s: Json): CageState => s as unknown as CageState;
/** The block, as the contract hands it over. */
export const blockOf = (r: Json): CageRun => r as unknown as CageRun;

/** The block the run has kept, or null before it keeps one. */
function keptOf(es: EncSim): CageRun | null {
  const r = es.run.mech?.[CAGE];
  return r === null || r === undefined ? null : blockOf(r);
}

/** The cage's state in this fight, or null before it keeps one. */
const stateIn = (es: EncSim): CageState | null => {
  const s = mechState(es, cage);
  return s === null ? null : cageOf(s);
};

/** The things the fight writes as it starts: those on the board, every written wave's, and the case's call list or, at the gate, its line. */
function writtenOf(es: EncSim, waiting: readonly string[]): number {
  const c = caseHere(es);
  // A4 r3: the last fights write who comes in later from the start too (gate.ts), so `progress` never falls as they do.
  const gate = gateWrites(es);
  const data = caseDataOf(es.game, es.enc.caseId);
  const there = es.enc.enemies.filter((e) => thingDataOf(es.game, e.enemy)?.aside !== true).length;
  return there + c.waves.reduce((n, w) => n + w.enemies.length, 0) + (data.queue === true ? waiting.length : data.again === true ? 0 : (data.calls?.length ?? 0)) + gate;
}

/**
 * The line a fight starts with: at the front gate, the run's walked-past Hard rooms' things, then the room's own (its
 * `calls`), so what a run walked past is who comes through first; else none. Until the Hard tuning (2026-12-22) the
 * room's own two came first, and in a fight of five turns the run met one of up to nine it had walked past. The order
 * costs no more health: 40 arrivals played both ways lost 0.7 less (within 1.9) with the line than with the guard and
 * the walker alone. Two or three come in before he is shut in, and the first in line are Act 1's, about their size.
 */
function queueAt(es: EncSim): string[] {
  const data = caseDataOf(es.game, es.enc.caseId);
  return data.queue === true ? [...queueOf(es.game, es.run.flags), ...(data.calls ?? [])] : [];
}

/**
 * One thing from the front of the gate's queue comes in through core's `addEnemy`, as a call's does, and acts a turn
 * later. One the run walked past has waited, and part of its nerve is gone already (`CaseData.waited`).
 */
function letThrough(es: EncSim, s: CageState): void {
  const enemy = s.waiting?.shift();
  if (enemy === undefined) return;
  const id = enemyId(enemy);
  const uid = addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null });
  s.arrived[key(uid)] = es.enc.turn;
  const port = cagePort(es, null);
  port.emit("arrived", 1, uid);
  const waited = queueOf(es.game, es.run.flags).includes(enemy) ? (caseDataOf(es.game, es.enc.caseId).waited ?? 0) : 0;
  nerveGone(es, uid, shareFloor(es.enc.enemies.find((e) => e.uid === uid)?.maxHp ?? 0, waited));
}

/**
 * The gate's After you (12.4, A4; the Porter's until the Doorman took his place, LN696, and his second form's now): the
 * next thing waiting at the gate comes through while fewer than `n` things are on the board (nothing is in the cage on
 * the things' turn, promise 9, so every one is loose). It never opens the cage. Where his own door has just shut on him
 * (`swing`, a move before its end), it lets nobody in.
 */
function open(es: EncSim, s: CageState, n: number, by: EnemyUid | null): void {
  if (by !== null && !es.enc.enemies.some((e) => e.uid === by)) return;
  if (es.enc.enemies.length < n) letThrough(es, s);
}

/**
 * SCP-3125's word at its move (12.4, A4): on a turn no card was aimed at it, `n` of the Fright on it is gone, never past
 * its nerve; then it hides again until a card is aimed at it, aimed this turn or not ("found again only on a turn a card
 * is aimed at it"). The Fright goes through the chassis's heal, which the narration tells.
 */
function forget(es: EncSim, s: CageState, n: number, by: EnemyUid | null): void {
  if (by === null) return;
  const aimed = s.found.includes(by);
  s.found = s.found.filter((u) => u !== by);
  if (aimed || n <= 0) return;
  const th = cagePort(es, null).things().find((x) => x.uid === by);
  if (th === undefined || th.left >= th.nerve) return;
  cagePort(es, null).restoreNerve(by, Math.min(th.nerve, th.left + n));
}

/** Whether the move a thing makes now ends in the door swinging back (its shown intent's `swing`). */
function swings(es: EncSim, by: EnemyUid): boolean {
  const e = es.enc.enemies.find((x) => x.uid === by);
  const move = e?.intent == null ? undefined : enemyDef(es.game.content, e.enemy).pattern.actions.find((a) => a.id === e.intent!.action);
  return move?.effect.some((o) => o.op === "mech" && o.id === CAGE && o.ev === "swing") === true;
}

/**
 * The Doorman's own door (the Hard tuning, 2026-12-22), said after his move's hits: where none of them got past his Block
 * or his bars (`beforeBlock` marks one that does, `through`), it swings back on him for `n` Fright. At the last of his
 * nerve it shuts on him, and he is in, whatever the bars. 2026-12-22: it stopped 1 short of his nerve, and in 63 Hard
 * fights he stood at that 1 nerve on 35 turns, each a turn with nothing new to answer.
 */
function swing(es: EncSim, s: CageState, n: number, by: EnemyUid | null): void {
  if (by === null || (s.through ?? []).includes(by)) return;
  const port = cagePort(es, null);
  const him = port.things().find((th) => th.uid === by);
  if (him !== undefined && him.left <= n) {
    port.emit("swung", him.left, by);
    shutByItsDoor(s, port, ruleCtx(es), by);
    afterDoors(es, s);
    return;
  }
  const lands = frightenShort(s, port, ruleCtx(es), by, n);
  if (lands > 0) port.emit("swung", lands, by);
}

/**
 * The opening (2.2, promise 13): the first hand holds a quiet Block card when the deck has one. If none is among the
 * cards the first turn draws, the first quiet Block card below them moves up to be the hand's last, and every card
 * between moves down one. Only the order of the draw pile changes (the contract's check holds it), and the pile below
 * the hand keeps the shuffle's order, so what the shuffle's event says is what is there (round 1's regression: a swap
 * left the hand's last card deep in the pile, where Tier 0's fold read another pile than the fight's).
 */
function openingBlock(es: EncSim, on: boolean): void {
  if (!on) return;
  const pile = es.enc.piles.unseen;
  const quiet = (i: number): boolean => quietBlock(es.game, faceOf(es.game, es.run, pile[i]!));
  const n = Math.min(pile.length, es.game.content.tuning.draw, es.game.content.economy.handCap);
  if (n === 0) return;
  for (let i = 0; i < n; i++) if (quiet(i)) return;
  for (let j = n; j < pile.length; j++) {
    if (!quiet(j)) continue;
    const [guard] = pile.splice(j, 1);
    pile.splice(n - 1, 0, guard!);
    return;
  }
}

/**
 * Whether a used-up face would do nothing at all if played now (cage.picks' edge): each of its operations is the cage's
 * and aims at nothing, and played in order on a copy of the cage through a port that changes nothing (port.ts
 * `dryPort`), they change neither the copy nor the board. Its Loud is played with the rest, so a noise that lands, or
 * The Stick of Chalk's Fright waiting for the next card, is something done. An aimed face is never refused here: its
 * thing is picked after (13.5, G2).
 *
 * Regression (A1 r2, the verifier's finding 1): this read one face's printed operations (Go Viral's quiet face at no
 * Hype), so Make Some Noise! with its power already down, and a card of Loud 1 under Indoor Voice, were spent for nothing.
 */
function spentForNothing(es: EncSim, s: CageState, face: CardFace): boolean {
  if (!face.keywords.includes("exhaust")) return false;
  if (!face.effect.every((o) => o.op === "mech" && o.id === CAGE && o.target === undefined)) return false;
  const copy = copyState(s);
  const dry = dryPort(es);
  const ctx = ruleCtx(es);
  for (const o of cageOps(face.effect)) applyCardEv(copy, dry.port, o.ev as CageCardEv, o.n, null, ctx);
  return !dry.touched() && JSON.stringify(copy) === JSON.stringify(s);
}

/** Why a used-up face that would do nothing now is refused: its own act's reason, and its noise's where it has a Loud. */
function nothingWhy(face: CardFace): string {
  const ops = cageOps(face.effect);
  const evs = ops.map((o) => o.ev);
  const loud = ops.some((o) => o.ev === "loud" && o.n > 0);
  if (evs.includes("doubleHype")) return REFUSED.hypeNone(loud);
  // A3 r1 (the fixer's F4): a power's second copy adds to its count, so a power is never spent for nothing.
  return REFUSED.nothing();
}

/** Why a pool word of this face is refused by its family now (Force It Shut where its bars hold nobody), or null. */
function refusedByPool(es: EncSim, s: CageState, face: CardFace): string | null {
  const port = cagePort(es, null);
  const ctx = ruleCtx(es);
  const more = goesOn(es, s);
  for (const { ev, n } of cageOps(face.effect)) {
    const why = poolRefusal(ev, { s, port, ctx, n: Number.isFinite(n) ? n : 0, more });
    if (why !== null) return why;
  }
  return null;
}

/**
 * The payload a turn ends on: `hold`, or `press` for anything else the module took (`none` is `press`). `shut` and
 * `burst` are `press` typed as what it does ("End turn: shut the door on two"), each taken only while press does that
 * (`problem`).
 */
const payloadOf = (payload: string): DoorPayload => (payload === "hold" ? "hold" : "press");

/**
 * A bare "End turn" typed with nothing after it (`endTurn.read`): `press`, but refused where the control offers two ends,
 * a burst and a hold, so it names both (T5 r7, looker-screen S1: it played the burst; round 4's S29).
 */
const BARE = "end";
/** "Walk on" typed, a room one hand long's own name for its end while nobody there is awake (one-hand.ts `walksOn`; 2026-12-24). */
const WALK = "walk";

/**
 * Why a press typed as what it does is refused now, or null where press does it (promise 10): `shut` while the bars hold
 * a cage with something in it, `burst` while they are short of one. T5 r5 triage F1: a typed "End turn: shut the door on
 * one" pressed a short cage, which burst (6 to 12 health and Cornered), or passed a turn on an empty one.
 */
function pressRefusal(es: EncSim, payload: "shut" | "burst"): string | null {
  const does = endForecast(es)?.press ?? "none";
  // In a room one hand long the control says "Shut the door" once somebody is awake, with nobody in the cage too.
  return does === payload || (payload === "shut" && does === "none" && walksNow(es) === false) ? null : REFUSED.press(payload, does, stateIn(es)!);
}

/** Whether the door can be held as the turn ends, the cage as the door will judge it (foes/forecast.ts). */
function holds(es: EncSim, s: CageState | null): boolean {
  if (s === null) return false;
  const at = atTheDoor(es);
  return canHold(at === es ? s : stateIn(at)!, cagePort(at, null), ruleCtx(at));
}

/**
 * What the end-turn control may end on now: `press`, and `hold` while the cage is short and holding leaves him alive
 * (2.6).
 */
function menuOf(es: EncSim): readonly string[] {
  const s = stateIn(es);
  return holds(es, s) ? ["press", "hold"] : ["press"];
}

/** Why `hold` is refused now, in the words' terms, the cage as the door will judge it. */
function holdRefusal(es: EncSim): string {
  const at = atTheDoor(es);
  const s = stateIn(at);
  return REFUSED.hold((s === null ? null : holdRefused(s, cagePort(at, null), ruleCtx(at))) ?? "not-short");
}

/**
 * Whom a call for the `n`th on the case's list brings in as things stand, or null: each place on the list comes once a
 * fight, or every time where the case says `again`. At the front gate the list stands in the line, so it is the first in
 * line, while there is room for one more.
 */
function whoComes(es: EncSim, s: CageState, n: number): string | null {
  const data = caseDataOf(es.game, es.enc.caseId);
  if (data.queue === true) return es.enc.enemies.length < OPEN_MOST ? (s.waiting?.[0] ?? null) : null;
  return s.called.includes(n) && data.again !== true ? null : ((data.calls ?? [])[n] ?? null);
}

/**
 * A boss calls a thing in (12.4; the arrival path of 13.4): the case's call list's `n`th thing comes in through core's
 * `addEnemy` and acts a turn later, noted with the turn it came in. Each place on the list comes in at most once a
 * fight (they are `written` from the start), so a place called again, or past the list, brings no one, but where the case
 * says `again`: there each call brings one, and it is written as it comes. At the front gate
 * its list stands in the line, so a call there (SCP-049's, walked past) lets in the first in line. Regression (the Hard
 * tuning, 2026-12-22): it brought the gate's guard in, and the line brought the same guard again.
 */
function call(es: EncSim, s: CageState, n: number): void {
  const data = caseDataOf(es.game, es.enc.caseId);
  if (data.queue === true) return open(es, s, OPEN_MOST, null);
  const enemy = whoComes(es, s, n);
  if (enemy === null) return;
  if (data.again === true) (keepsReach(s), s.written++);
  if (!s.called.includes(n)) s.called.push(n);
  const id = enemyId(enemy);
  const uid = addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null, ...nerveOn(es, id) });
  s.arrived[key(uid)] = es.enc.turn;
  cagePort(es, null).emit("arrived", 1, uid);
}

/**
 * The things one word of a card acts on: the one it is aimed at, unless a thing's own rule sends the card elsewhere
 * (cage/foes `reaches`; 2026-12-22), on others, on more or on none, and none it misses (`misses`). Read once a card, as it is aimed, and kept until it is
 * done. A word that is not aimed acts once whatever the aim, as does every word of a card nothing sends on.
 */
function landsOn(es: EncSim, s: CageState, ev: CageCardEv, card: CardUid, target: EnemyUid | null): readonly (number | null)[] {
  if (ev === "aimed") {
    delete s.lands;
    // One in the cage is reached as it is: what sends a card on stands loose.
    if (target === null || s.foes === undefined || (eitherSide(es, card) && s.inCage.includes(target))) return [target];
    wholeOf(s).at = target;
    const to = foesReach(pointOf(es, s, card), cardInfo(es, card)!, target);
    const on = (to ?? [target]).filter((uid) => !cardMisses(s, uid));
    if (to !== null || on.length === 0) {
      s.lands = { card, on };
      const port = cagePort(es, card);
      const at = port.things().find((th) => th.uid === target);
      if (at !== undefined) find(s, port, at);
    }
  }
  const sent = s.lands?.card === card ? s.lands.on : null;
  if (ev === "loud") delete s.lands;
  return sent === null || !AIMED_EVS.includes(ev) ? [target] : sent;
}

/** Whether a card's face has one of these words. */
const says = (es: EncSim, card: CardUid, ...words: readonly CageCardEv[]): boolean => faceNow(es, card)?.effect.some((o) => o.op === "mech" && words.some((ev) => o.ev === ev)) === true;

/** Whether a card goes on a thing in the cage as on a loose one (Trick or Treat). */
const eitherSide = (es: EncSim, card: CardUid): boolean => says(es, card, "eitherSide");

/** Whether a card changes a loose thing for one in the cage (Switcheroo). */
const swaps = (es: EncSim, card: CardUid): boolean => says(es, card, "swap", "swapNear");

/** Whether a card changes him for nobody: Switcheroo with an empty cage, which aims at nobody (rules.ts `swapsHimself`). */
const himself = (es: EncSim, s: CageState, card: CardUid): boolean => swapsHimself(s) && swaps(es, card);

/**
 * Whether the one card he holds under One More Crisp goes to nobody, as only what stands aside is there: SCP-3125's second
 * fight starts with the portal alone. Regression (2026-12-25): a card that aims could not be played then, and no next one came up.
 */
const forNobody = (es: EncSim): boolean => holdsOne(es.game) && es.enc.enemies.every((e) => thingDataOf(es.game, e.enemy)?.aside === true);

/** The loose things a card aimed at this one would land on now (`landsOn`), read with nothing changed. */
function wouldLand(es: EncSim, s: CageState, card: CardUid, enemy: EnemyUid): readonly ThingView[] {
  const p = { ...pointOf(es, s, card), port: dryPort(es).port };
  const lands = s.foes === undefined ? [enemy] : (foesReach(p, cardInfo(es, card)!, enemy) ?? [enemy]);
  return p.kit.loose().filter((th) => lands.includes(th.uid as EnemyUid) && !cardMisses(s, th.uid));
}

/** Who would change places if Switcheroo were aimed at this thing now, by uid: the one it lands on, and the one that comes out. Null where nobody would. */
export function swapsAt(es: EncSim, s: CageState, card: CardUid, enemy: EnemyUid): { readonly in: number; readonly out: number } | null {
  for (const th of wouldLand(es, s, card, enemy)) {
    const out = swapOf(s, dryPort(es).port, th);
    if (out !== null) return { in: th.uid, out };
  }
  return null;
}

/** Whom Switcheroo would land on, aimed at this thing now, where something keeps that one out of the cage; null where it would go in, and with nobody in there to change places with. */
export function keptFromSwap(es: EncSim, s: CageState, card: CardUid, enemy: EnemyUid): number | null {
  if (lastIn(s) === null || swapsAt(es, s, card, enemy) !== null) return null;
  return wouldLand(es, s, card, enemy)[0]?.uid ?? null;
}

/**
 * Why a card that is nothing without whom it lands on is refused while an aim goes over each loose thing (SCP-4723), or null.
 * Regression (a player, 2026-12-28): with him alone loose, I'll Pay You to Get In said that nothing was loose.
 */
function goesOverAll(es: EncSim, s: CageState, card: CardUid): string | null {
  const loose = pointOf(es, s, card).kit.loose(), first = es.enc.enemies.find((e) => e.uid === loose[0]?.uid);
  return first !== undefined && loose.every((th) => wouldLand(es, s, card, th.uid as EnemyUid).length === 0) ? REFUSED.goesOver(es.game.content.enemies[first.enemy]!.name) : null;
}

/** Why Switcheroo is refused while something keeps every loose thing out of the cage, or it goes over each, or null. With nothing loose there is nobody to aim it at, and core says so. */
function nobodyToSwap(es: EncSim, s: CageState, card: CardUid): string | null {
  if (!swaps(es, card) || himself(es, s, card)) return null;
  const loose = es.enc.enemies.filter((e) => !s.inCage.includes(e.uid));
  return loose.length > 0 && loose.every((e) => keptFromSwap(es, s, card, e.uid) !== null) ? REFUSED.allKept() : goesOverAll(es, s, card);
}

/** For how much Fright a card pays 1 prize money (I'll Pay You to Get In), or null for every other card. */
const payRate = (es: EncSim, card: CardUid): number | null => faceNow(es, card)?.effect.flatMap((o) => (o.op === "mech" && o.ev === "payIn" && typeof o.n === "number" ? [o.n] : []))[0] ?? null;

/**
 * What a thing asks for walking in, were a card that pays aimed at this one now (I'll Pay You to Get In, 2026-12-24): `of`,
 * the thing the card would land on, who is the one that asks; `price`, in prize money, once what the aim itself does to it is
 * done (Jittery, Star Power); and why it would not walk in, where it wouldn't. Null for a card that pays nobody, and where it
 * lands on nobody.
 */
export function asksAt(es: EncSim, s: CageState, card: CardUid, enemy: EnemyUid): { readonly of: number; readonly price: number; readonly not: "kept" | "dear" | null } | null {
  const rate = payRate(es, card);
  const on = rate === null ? [] : wouldLand(es, s, card, enemy);
  const th = on.find((x) => x.uid === (enemy as number)) ?? on[0];
  if (rate === null || th === undefined) return null;
  const { port } = dryPort(es);
  if (keptOut(s, port, th)) return { of: th.uid, price: walkPrice(th.left, rate), not: "kept" };
  // Each it lands on is paid (SCP-3579): the price is for all of them.
  const price = on.reduce((n, x) => n + (keptOut(s, port, x) ? 0 : walkPrice(x.left - frightOfAim(es, s, card, x), rate)), 0);
  return { of: th.uid, price, not: price > port.purse() ? "dear" : null };
}

/** Why a card that pays is refused while nobody loose would walk in for what he has, or it goes over each, or null. With nothing loose there is nobody to aim it at, and core says so. */
function nobodyToPay(es: EncSim, s: CageState, card: CardUid): string | null {
  if (payRate(es, card) === null) return null;
  const asks = es.enc.enemies.flatMap((e) => (s.inCage.includes(e.uid) ? [] : (asksAt(es, s, card, e.uid) ?? [])));
  if (asks.length === 0) return goesOverAll(es, s, card);
  if (asks.some((a) => a.not === null)) return null;
  const dear = asks.filter((a) => a.not === "dear").map((a) => a.price);
  return dear.length === 0 ? REFUSED.allKept() : REFUSED.tooDear(Math.min(...dear), es.run.gold);
}

/** Why a card that has a thing move out is refused now (You Won a House!), or null: where his next fight has no room for one, with nobody loose but a boss, and for the last one left (as asked, 2026-12-24). */
function nobodyMoves(es: EncSim, s: CageState, card: CardUid): string | null {
  if (!says(es, card, "moveOut", "moveIn")) return null;
  const no = noHouse(es.game, es.run);
  if (no !== null) return REFUSED.noHouse[no];
  const left = loose(s, cagePort(es, null));
  if (left.length > 0 && left.every((th) => staysHome(es.game, th.enemy))) return REFUSED.staysHome();
  return left.length === 1 && !goesOn(es, s) ? REFUSED.lastStays() : null;
}

/** Whether whom a card would have move out stays all the same: under One More Crisp the one card he holds is played where any other run refuses it, for nothing. */
const stays = (es: EncSim, s: CageState, ev: string, card: CardUid, target: number | null): boolean =>
  (ev === "moveOut" || ev === "moveIn") && (nobodyMoves(es, s, card) !== null || es.enc.enemies.some((e) => e.uid === target && staysHome(es.game, e.enemy)));

/** The Fright the aim of a card itself lands on a thing, before the card's own words: `aimed`, done on a copy. */
function frightOfAim(es: EncSim, s: CageState, card: CardUid, th: ThingView): number {
  const { port } = dryPort(es);
  let took = 0;
  const things = (): readonly ThingView[] => port.things().map((x) => (x.uid === th.uid ? { ...x, left: x.left - took } : x));
  const loseNerve = (uid: number, n: number): number => {
    if (uid !== th.uid) return port.loseNerve(uid, n);
    const got = Math.min(Math.max(0, n), th.left - took);
    took += got;
    return got;
  };
  applyCardEv(copyState(s), { ...port, card: () => cardInfo(es, card), things, loseNerve }, "aimed", 0, th.uid, ruleCtx(es));
  return took;
}

/** A thing and its rule, where it has the one asked for. That is looked up before the point is made: every read of a thing's hit asks here. */
const askedOf = (es: EncSim, s: Json, foe: EnemyUid, k: "puts" | "picks" | "blow" | "acts" | "after"): ReturnType<typeof foeAt> => {
  const own = cageOf(s).foes?.[foe];
  return own === undefined || FOES[own.ask]?.[k] === undefined ? null : foeAt(pointOf(es, cageOf(s)), foe);
};

/** Whether a thing sits out the things' turn in the cage, behind a door that stayed open (Foot in the Door); what stays in there for good has its own say. */
const waitsInside = (s: CageState, foe: EnemyUid): boolean => s.inCage.includes(foe) && !foeStays(s, foe);

/** What a thing does by a rule of its own around its move (core `FoeRules`), answered by the table (cage/foes). */
const FOE_RULES: FoeRules = {
  came: (es, s) => foesEnter(pointOf(es, cageOf(s))),
  gone: (es, s, foe) => {
    if (cageOf(s).foes?.[foe] !== undefined) foeFalls(pointOf(es, cageOf(s)), foe, es.enc.defeated.at(-1)?.caged === foe ? "shut" : "gone");
  },
  move: (es, s, foe, picked) => {
    // One that came in during the things' own turn has not taken up its rule yet: core tells of arrivals in his turn alone.
    if (cageOf(s).foes?.[foe] === undefined) foesEnter(pointOf(es, cageOf(s)));
    const own = askedOf(es, s, foe, "picks");
    if (own?.foe.picks !== undefined) return moveNamed(es, foe, own.foe.picks(own.x));
    const a = askedOf(es, s, foe, "puts");
    return a?.foe.puts?.when(a.x) === true ? moveNamed(es, foe, a.foe.puts.move) : picked;
  },
  attack: (es, s, foe, as) => {
    if (staysPut(es, cageOf(s), foe)) return { amount: 0, times: 1 };
    if (leavesAlone(cageOf(s), foe)) return { amount: 0, times: 0, flags: [] };
    const a = askedOf(es, s, foe, "blow");
    const own = a?.foe.blow === undefined ? null : a.foe.blow(a.x, as);
    const who = es.enc.enemies.find((e) => e.uid === foe);
    const sized = { ...as, ...own };
    // Hits that are still counted say what each would be, so they are as hard with none yet as with one.
    const more = who === undefined ? 0 : harderOn(es, who.enemy, own?.counting === true ? { ...sized, times: Math.max(1, sized.times) } : sized) + riledMore(es, foe, sized.amount);
    return more === 0 ? own : { ...own, amount: (own ?? as).amount + more, times: (own ?? as).times };
  },
  acts: (es, s, foe) => {
    if (staysPut(es, cageOf(s), foe) || waitsInside(cageOf(s), foe)) return true;
    const a = askedOf(es, s, foe, "acts");
    const instead = a?.foe.acts !== undefined && a.x.move !== null && a.foe.acts(a.x) === true;
    if (acts("acted")) at.acted(pointOf(es, cageOf(s)));
    return instead;
  },
  acted: (es, s, foe) => {
    if (waitsInside(cageOf(s), foe)) return;
    const a = askedOf(es, s, foe, "after");
    if (a?.foe.after !== undefined && a.x.move !== null) a.foe.after(a.x);
    if (acts("acted")) at.acted(pointOf(es, cageOf(s)));
    endOneHand(es, cageOf(s), foe);
  },
};

/**
 * Buffering, the card Hard puts into his deck, as he plays it: it does nothing, is quiet and used up. BRIEF 5.202: what the
 * game puts on the player "can be paid off by everybody". Before, it could never be played. It ends on its Loud as every
 * card does, so what happens as a card is done happens for it too.
 */
const STUCK: CardFace = { cost: 0, keywords: ["exhaust"], effect: [{ op: "mech", id: CAGE, ev: "loud", n: 0 }] };

export const cage: Mechanic = {
  id: CAGE,
  role: "defining",
  secondWay: false,
  atZero: "stays",
  // Every loose thing, one kept waiting at its nerve too, and nothing in the cage (cage/foes; 2026-12-22). A4 r3 (the
  // act-three author): no card aims at a figure that stands aside, as no rule reads one (port.ts `things`). Under One
  // More Crisp, with nobody loose, what is in the cage, and with nobody there at all nobody (`atNobody`): the card he holds can always be played.
  // 2026-12-24: Trick or Treat goes on a thing in the cage too, once a turn. A card may itself take one loose thing and not another (Switcheroo, `swapsAt`; I'll Pay You to Get In, `asksAt`; You Won a House!, `staysHome`).
  aimable: (es: EncSim, s: Json, enemy: EnemyUid, card: CardUid): boolean => {
    const can = (inside: boolean) => (e: { readonly uid: EnemyUid; readonly enemy: string }): boolean => cageOf(s).inCage.includes(e.uid) === inside && thingDataOf(es.game, e.enemy)?.aside !== true;
    const e = es.enc.enemies.find((x) => x.uid === enemy);
    if (e === undefined || himself(es, cageOf(s), card)) return false;
    if (can(false)(e)) {
      if (holdsOne(es.game)) return true;
      if (payRate(es, card) !== null) return asksAt(es, cageOf(s), card, enemy)?.not === null;
      if (says(es, card, "moveOut", "moveIn")) return !staysHome(es.game, e.enemy);
      return !swaps(es, card) || swapsAt(es, cageOf(s), card, enemy) !== null;
    }
    if (!can(true)(e)) return false;
    // One it keeps from pushing already is no place for a second.
    if (eitherSide(es, card)) return !stillNow(cageOf(s), enemy);
    return holdsOne(es.game) && !es.enc.enemies.some(can(false));
  },
  atNobody: (es: EncSim, s: Json, card: CardUid): boolean => himself(es, cageOf(s), card) || forNobody(es),
  // 13.1 `writes`: its own state; enemies' health (Fright, a burst's half nerve); statuses (Cornered, Starstruck, the
  // count); intents (a prize); the defeated (a door); arrivals (a boss's call); the hand (draws); his health (a held door);
  // the run's money (what a thing asks for walking in).
  writes: [CAGE, "enemies", "statuses", "intents", "defeated", "arrivals", "hand", "health", "gold"],
  tuning: CAGE_TUNING,
  rules: CAGE_RULES,
  rulesAt: cageRulesAt,
  check: cageCheck,
  init: (es: EncSim): Json => {
    const t = cageTuning(es.game);
    const kept = keptOf(es);
    openingBlock(es, t.firstHandBlock && !holdsOne(es.game));
    const waiting = queueAt(es);
    // Before the room is counted: whoever comes along is one of its own.
    const along = comeAlong(es, kept);
    const s: CageState = { ...emptyCage(writtenOf(es, waiting), trophiesOf(es).biscuit ? t.tin : 0), ...sleepersOf(es, kept) };
    openOneHand(es, s);
    if (kept?.better !== undefined) s.better = kept.better;
    if (waiting.length > 0) s.waiting = waiting;
    if (along.all.length > 0) s.cameAlong = along.all;
    if (along.free.length > 0) s.letIn = along.free;
    videoInto(es, s, kept);
    s.inCage.push(...along.caged);
    // A4 r3: the last fights (gate.ts).
    const gate = gateStart(es);
    if (gate !== undefined) s.gate = gate;
    // A3 r1: the families' `init` (Josie the Half-Cat, Complete Multitool, Eric's Toy, The Tally Wall...), with the run's block.
    if (acts("init")) {
      const ctx = ruleCtx(es);
      const port = cagePort(es, null);
      at.init({ s, port, ctx, kit: kitOf(s, port, ctx), block: kept?.cells ?? [] });
    }
    return s as unknown as Json;
  },
  run: {
    init: (_game, run): Json => ({ cells: [], ...startVideos(run) }) satisfies CageRun,
    // 2.8, 12.2, promise 22: the fight's cells go to the block, won or lost (LN229); a won fight pays each cell the
    // square of its head count. Nothing reads the turns the fight took or the days on a door.
    close: (es: EncSim, s: Json, r: Json): Json => {
      const cells: readonly Cell[] = s === null ? [] : cageOf(s).cells;
      const won = es.enc.outcome === "victory";
      if (s !== null && cageOf(s).foes !== undefined) foesClose(pointOf(es, cageOf(s)));
      unmake(es.run);
      // A3 r1: the families' `close` (The Money Cat), won or lost; what it returns is paid on a win.
      const more = s !== null && acts("close") ? at.close({ es, s: cageOf(s), ctx: ruleCtx(es), won }) : 0;
      let owed: StepOwed | undefined;
      const extra: PaidExtra[] = [];
      if (won) {
        const rungs = s !== null && cageOf(s).oneHand !== undefined;
        const pay = rungs ? closeOneHand(es, cageOf(s)) : cells.reduce((sum, c) => sum + cellPay(c), 0);
        // Why the fight pays, before the chassis's line of the money (T5 r7, looker-first-timer F2). The cells' pay alone: a family's money more (The Money Cat) says its own line (A3 r1's integrator, P-giveaway's report).
        if (pay > 0) cagePort(es, null).emit(rungs ? "paidRungs" : "paid", pay);
        if (pay + more > 0) gainGold(es, pay + more);
        // A4 r1 (the fixer; ask A1-optional-steps): the room's optional step, met and paid now, or owed to the reward
        // page in place of the prize money just paid (steps.ts).
        const step = s === null ? null : closeStep(es, cageOf(s), pay + more);
        owed = step?.owed;
        if (rungs && pay > 0) extra.push({ from: "rung", n: pay });
        if (more > 0) {
          // Named by the trophy that paid, where one did; what no plain use paid is The Money Cat's cards.
          const plain = plainPays(es, cageOf(s!), trophiesOf(es));
          const by = new Set(plain.map((x) => x.trophy));
          if (more > plain.reduce((n, x) => n + x.n, 0)) by.add("donation_box");
          extra.push({ from: "trophy", n: more, ...(by.size === 1 ? { by: [...by][0]! } : {}) });
        }
        if (step !== null && step.money > 0) extra.push({ from: "step", n: step.money });
        // Regression (a player by mouse, 2026-12-25): his purse went from 40 to 57, and the page said +9: what the lizards gave back was nowhere on it.
        const back = s === null ? 0 : (cageOf(s).gaveBack ?? 0);
        if (back > 0) extra.push({ from: "back", n: back });
      }
      // The act's video: what it counted, and its gifts as the act's boss falls (videos.ts).
      const { video, paid: filmPays } = closeVideo(es, s === null ? null : cageOf(s), blockOf(r));
      if (filmPays > 0) extra.push({ from: "video", n: filmPays });
      // A step owed by an earlier fight is gone with its reward page.
      const better = s === null ? blockOf(r).better : cageOf(s).better;
      return {
        cells: [...blockOf(r).cells, ...cells],
        ...(owed === undefined ? {} : { owed }),
        ...(extra.length === 0 ? {} : { extra }),
        ...shutInLast(es, cells),
        ...waitsOn(es, s === null ? null : cageOf(s), blockOf(r)),
        ...((better ?? 0) > 0 ? { better: better! } : {}),
        ...(video === undefined ? {} : { video }),
      } satisfies CageRun;
    },
    carried: (game, _r, _fight, run) => (run === undefined ? null : runTells(game, run)),
    // No run line for the block (A4, ask T5-block-job): its count of cells and its biggest are read by no card, trophy
    // or page, so the line said a number with no job (LN172). Of the block, the things shut in are read, at a fight's
    // start (`init` above; ops/build.ts `caughtInRun`: Tally Marks, The Tally Wall).
  },
  offer: cageOffer,
  offersRelic: (_game, run, relic) => !TROPHY_KEYS.some((k) => trophyId(k) === relic && IDLE_BESIDE[k] !== undefined && run.relics.includes(trophyId(IDLE_BESIDE[k]!))),
  // A4 r1 (the fixer; ask A1-optional-steps): a step taken in place of the prize money, offered on the fight's reward page
  // (steps.ts `stepHub`); the players weigh it against the prize money it gives back.
  hub: {
    // The two ways once the Doorman is shut in for good, on the page between the fights (gate.ts `goesOn`; 2026-12-25).
    menu: (game, run, r, at) => (at?.screen === "board" ? [...onward.menu(game, run), ...picksVideo.menu(run, r === null ? null : blockOf(r))] : stepHub.menu(game, run, r === null ? null : blockOf(r), at)),
    apply: (sim, r, payload) => (onward.apply(sim, payload) ? r! : payload.startsWith(SHOOT) ? (picksVideo.apply(sim, blockOf(r!), payload) as unknown as Json) : (stepHub.apply(sim, r === null ? null : blockOf(r), payload) as unknown as Json)),
    starts: (_game, run) => run.onward ?? null,
    leave: stepHub.leave,
    owes: (game, run) => mapTells(game, run),
    stands: (game, run, _r, stop) => standsAt(game, run, stop),
  },
  hooks: {
    // A4 r3: the front gate's chain after the cage's own turn start (gate.ts: the script's turn), and around its turn's
    // end (the choice at the open door before the door; what a door that shut his second form leaves, and the script's
    // turn ends, after it).
    turnStart: (es: EncSim, s: Json): void => {
      // A one-hand room has no second turn: what burst out and lost its hit (a prize) has none to wait for.
      if (es.enc.turn > 1 && cageOf(s).oneHand !== undefined) {
        es.enc.outcome = "victory";
        return;
      }
      if (es.enc.turn === 1) openTrousers(es);
      const back = comeBack(es);
      if (back > 0) cagePort(es, null).emit("back", back);
      neverFirst(es);
      lights(es, cageOf(s));
      turnStartRules(cageOf(s), cagePort(es, null), ruleCtx(es), es.enc.turn);
      gateTurnStart(es, cageOf(s));
    },
    // The card he played is noted for a room one hand long (one-hand.ts), and then One More Crisp's next card comes up (deals.ts).
    cardDone: (es: EncSim, s: Json, card): void => {
      playedIn(es, cageOf(s), card);
      nextUp(es);
      if (es.enc.outcome === null) at.done(pointOf(es, cageOf(s)));
    },
    // One More Crisp (deals.ts): Buffering bursts the cage as it comes up. And a card that does something while he holds it starts anew.
    cardDrawn: (es: EncSim, s: Json, card: CardUid): void => {
      inHandAnew(es, card);
      if (stopsHim(es, card)) burstNow(cageOf(s), cagePort(es, null), ruleCtx(es));
    },
    afterDraw: (es: EncSim, s: Json): void => {
      if (acts("afterDraw")) at.afterDraw({ ...pointOf(es, cageOf(s)), turn: es.enc.turn });
      at.done(pointOf(es, cageOf(s)));
      viewersMark(es, cageOf(s));
    },
    turnEnd: (es: EncSim, s: Json, end): void => {
      endOfTurn(cageOf(s), cagePort(es, null), payloadOf(end.payload), ruleCtx(es));
      gateTurnEnd(es, cageOf(s));
      endOneHand(es, cageOf(s), null);
      thingsMove(cageOf(s));
    },
  },
  // 13.5, G2: a card is refused by the room, never by a target. A Hundred Days and Squeeze In need a thing in the cage;
  // Last One In a loose thing at half its nerve or more; any other used-up card something it would do.
  canPlay: (es: EncSim, s: Json, card: CardUid, face: CardFace): string | null => {
    const st = cageOf(s);
    // One More Crisp (deals.ts): the one card he holds may always be played, for nothing too, or no next one would come up.
    // Regression (2026-12-25): with somebody in the cage Group Photo and Force It Shut were refused, and all he could do was end the turn.
    if (holdsOne(es.game)) return null;
    const evs = cageOps(face.effect).map((o) => o.ev);
    if (evs.includes("lockOne") && pickLock(st, cagePort(es, null), ruleCtx(es)) === null) return REFUSED.lockEmpty(st.inCage.length === 0);
    // Squeeze In, used up, reads the push in the cage: on an empty one it would be spent for nothing (T5 r9, looker-screen
    // S6), so it is refused as A Hundred Days is.
    if (evs.includes("barsByPush") && st.inCage.length === 0) return REFUSED.pushEmpty();
    // Peer Pressure reads what everything but its thing pushes with: one thing alone has nobody to push it.
    if (evs.includes("scareByPush") && aloneHere(st, cagePort(es, null))) return REFUSED.nobodyElse();
    if (evs.includes("runNow") && pickRunners(st, cagePort(es, null)).length === 0) return REFUSED.runNone();
    // A card a thing on the board keeps him from playing (cage/foes; 2026-12-22).
    const kept = st.foes === undefined ? null : foesShut(pointOf(es, st), cardInfo(es, card)!);
    if (kept !== null) return kept;
    const why = refusedByPool(es, st, face) ?? nobodyToSwap(es, st, card) ?? nobodyToPay(es, st, card) ?? nobodyMoves(es, st, card) ?? pickRefused(es, st, face);
    if (why !== null) return why;
    // A used-up card that would do nothing at all is refused, so it is not spent for nothing (cage.picks' edge); but Buffering is played to be rid of it.
    // Nor is the last card of his hand spent for nothing where an empty hand draws (Top Hat).
    return defOf(es.game, es.run, card).type !== "junk" && !(hatWaits(es, st) && es.enc.piles.hand.length === 1) && spentForNothing(es, st, face) ? nothingWhy(face) : null;
  },
  cardOp: {
    apply: (es: EncSim, s: Json, ev: string, n: number, at: { readonly card: CardUid; readonly target: EnemyUid | null }): void => {
      if (!CAGE_CARD_EVS.includes(ev as CageCardEv)) throw new Error(`a card says ${ev} to the cage, a word it does not know (cage.check refuses it)`);
      porridgePlay(es, cageOf(s), at.card);
      for (const target of landsOn(es, cageOf(s), ev as CageCardEv, at.card, at.target)) if (!stays(es, cageOf(s), ev, at.card, target)) applyCardEv(cageOf(s), cagePort(es, at.card), ev as CageCardEv, n, target, ruleCtx(es));
      // A4 r3: a door a card shut in the middle of the turn on the Doorman's second form (gate.ts).
      afterDoors(es, cageOf(s));
      // A4 r3 (the integrator; LN698, LN701): the card is done at its Loud, its last operation: the antimemetic field
      // discards from the hand where it stands (field.ts).
      if (ev === "loud" && !worksOnceMore(cageOf(s))) {
        const { gate } = cageOf(s), taken: readonly number[] = fieldAfterCard(es);
        if (taken.length > 0 && gate?.stage === "part") gate.taken = [...(gate.taken ?? []).filter((c) => !taken.includes(c)), ...taken];
        if (cardDataOf(es.game, defOf(es.game, es.run, at.card))?.power === true) hangKey(es, cageOf(s));
      }
    },
    text: cageOpText,
  },
  // SUBSCRIBERS PICK (videos.ts): the card the viewers marked works twice.
  playing: (es: EncSim, s: Json, card: CardUid, _cost: number, effect: Effect): Effect => viewersPlay(es, cageOf(s), card, effect),
  // A card a thing on the board gives back to him as it is done (cage/foes; 2026-12-22).
  // And one whose thing ran in calm (Got Your Nose!, 2026-12-24).
  playedTo: (_es: EncSim, s: Json, card: CardUid) => (foesHandBack(cageOf(s), card) || comesBack(cageOf(s), card) ? "hand" : null),
  // Cards of his hand a card's word asks for: New Plan's discards (ops/turn.ts), and the name Clear the Shelves clears (ops/giveaway.ts).
  handChoice: {
    take: (es: EncSim, s: Json, ev: string, card: CardUid): void => (ev === CLEARS.ev ? useUpName(es, cageOf(s), card) : takeChosen(es, cageOf(s), ev, card)),
    words: (ev: string) => (ev === CLEARS.ev ? CLEARS.words : CHOICE_WORDS[ev]!),
    pick: (es: EncSim, s: Json, ev: string): CardUid | null => (ev === CLEARS.ev ? pickName(es, cageOf(s)) : pickChosen(es, ev)),
  },
  // The cards a card lets him choose from a page (ops/picks.ts; as asked, 2026-12-24).
  picks: {
    first: (es: EncSim, s: Json, card: CardUid) => opensPage(es, cageOf(s), faceNow(es, card)),
    lays: (es: EncSim, s: Json, ev: string, n: number) => pickLays(es, cageOf(s), ev, n),
    list: (es: EncSim, s: Json, ask: PickAsk) => pickList(es, cageOf(s), ask),
    take: (es: EncSim, s: Json, ask: PickAsk, card: CardUid): void => pickTake(pointOf(es, cageOf(s), es.enc.piles.resolving), es, ask, card),
    words: pickWords,
    pick: (es: EncSim, s: Json, ask: PickAsk): CardUid | null => pickBest(es, cageOf(s), ask),
  },
  // Take Cover's Block, and the cards in Wait For It's box and those things took, which core keeps in the exhausted pile (box.ts).
  keepsBlock: (es: EncSim, s: Json): number => blockKept(es, cageOf(s)),
  // Enormous Trousers (deals.ts): his deck is his hand, so all of it stays, and a turn draws what he does not hold.
  keepsHand: (es: EncSim) => (holdsWholeDeck(es.game) ? es.enc.piles.hand.map((h) => h.uid) : []),
  // Sneak Peek (2026-12-27): the turn after it is dealt a card fewer.
  draw: (es: EncSim, s: Json, chassis: number): number => (holdsOne(es.game) ? oneDraw(es) : Math.max(0, trousersDraw(es, chassis) - dealtShort(cageOf(s)))),
  standing: heldBack,
  foes: FOE_RULES,
  hitWords: (_game, flag, at) => bitesSay(flag) ?? (flag === BEHIND ? behindSays(at === undefined ? undefined : (at.es.enc.mech?.[CAGE] as unknown as CageState | undefined)?.foes?.[at.enemy]?.away) : null),
  enemyOp: {
    apply: (es: EncSim, s: Json, ev: string, n: number, by: EnemyUid | null): void => {
      const st = cageOf(s);
      if (ev === "cut") {
        // A move that cuts the bars (12.1), told with what it took.
        const { port, kit } = pointOf(es, st);
        const took = kit.cutBars(n);
        if (took > 0) port.emit("cut", took, by ?? undefined);
        return;
      }
      if (ev === "call") return call(es, st, n);
      if (ev === "open") return open(es, st, n, by);
      if (ev === "forget") return forget(es, st, n, by);
      if (ev === "swing") return swing(es, st, n, by);
      if (ev === "burn") {
        // Said before it opens, so that the page shows him at the cell and then who comes out of it.
        const { port, kit } = pointOf(es, st);
        if (st.cells.length > 0 && by !== null) port.sign({ foe: by, kind: "burns", on: { cell: st.cells.length - 1 } });
        kit.openCell();
        return;
      }
      if (ev === "winds" || ev === "windsLong") {
        // It changes nothing: the blow it says is a move of its own, next turn's or the one after.
        if (by !== null) pointOf(es, st).port.sign({ foe: by, kind: ev, on: { thing: by }, n: woundNow(es, by, ev === "winds" ? 1 : 2, n) });
        return;
      }
      if (ev === "throws") {
        if (by !== null) throwLock(pointOf(es, st), by, n);
        return;
      }
      if (ev === "lays") {
        const port = cagePort(es, null);
        port.sign({ foe: by!, kind: "lays", on: { thing: by! } });
        return port.layEgg(by!);
      }
      if (ev === "hatches") {
        delete st.foes![by!]!.egg;
        pointOf(es, st).port.sign({ foe: by!, kind: "hatches", on: { thing: by! } });
        return;
      }
      // A4 r3: a limb's Derealizing does nothing at its move; the gate takes it away as the turn ends (gate.ts).
      if (ev === "fade") return;
      throw new Error(`a thing says ${ev} to the cage, which hears ${BUILT_ENEMY_EVS.join(", ")} (cage.check refuses it)`);
    },
    text: enemyOpText,
    // Regression (2026-12-25): SCP-035, met later in a room that holds nobody for it, said it called one more in, and nobody came.
    now: (es: EncSim, s: Json, ev: string, n: number, by: EnemyUid): number =>
      ev === "winds" ? woundNow(es, by, 1, n) : ev === "windsLong" ? woundNow(es, by, 2, n) : ev === "throws" && lockToThrow(cageOf(s)) === null ? 0 : ev === "call" && whoComes(es, cageOf(s), n) === null ? NOBODY_COMES : n,
  },
  // A4 (story 6.2; ask G2-gate-crowd): a front gate cleared with things still waiting brings the next of them, as many as
  // the gate's door lets stand at once, so every thing marked for the gate is fought and none is lost. Core lets a
  // module hold a room open CLEARED_MOST times, which with OPEN_MOST a time covers a queue of nine, three Hard rooms an act.
  cleared: {
    most: CLEARED_MOST,
    say: (es: EncSim, s: Json): void => {
      const st = s === null ? null : cageOf(s);
      if (st === null) return;
      // A4 r3: in the last fights, what follows there (gate.ts) in place of the queue's next three. What came is the
      // clear's (`brought`), with the push of the door's cell that cleared it, if one shut since the last clear (a door
      // makes one cell), each priced at a leaf (value.ts `roomsBrought`).
      const before = new Set(es.enc.enemies.map((e) => e.uid));
      if (!gateCleared(es, st)) for (let i = 0; i < OPEN_MOST; i++) letThrough(es, st);
      const came = es.enc.enemies.filter((e) => !before.has(e.uid)).map((e) => e.enemy as string);
      if (came.length === 0) return;
      const last = st.cells.length > (st.brought?.at(-1)?.cells ?? 0) ? st.cells.at(-1) : undefined;
      const bars = (last?.kinds ?? []).reduce((n, k) => n + (thingDataOf(es.game, k)?.push ?? 0), 0);
      (st.brought ??= []).push({ came, cells: st.cells.length, bars });
    },
  },
  // Until 2026-12-25 the goal said in the last fights was to cage everybody who stood there.
  fellToWin: (es: EncSim, s: Json) => (s === null ? [] : gateWonBy(es, cageOf(s))),
  wonWhen: (_es: EncSim, s: Json) => (s === null ? null : gateWonWhen(cageOf(s))),
  // ONE MORE! (videos.ts): weighed with the cards and undone like one.
  acts: {
    menu: (es: EncSim, s: Json) => callsMore.menu(es, cageOf(s)),
    problem: (es: EncSim, s: Json, payload: string) => callsMore.problem(es, cageOf(s), payload),
    name: (es: EncSim, s: Json) => callsMore.name(es, cageOf(s)),
    apply: (es: EncSim, s: Json) => callsMore.apply(es, cageOf(s)),
    play: true,
  },
  endTurn: {
    none: () => "press",
    menu: menuOf,
    problem: (es: EncSim, payload: string): string | null => {
      if (payload === "press") return null;
      if (payload === BARE) {
        const s = stateIn(es);
        return s !== null && menuOf(es).includes("hold") ? REFUSED.bare(endForecast(es)!) : null;
      }
      if (payload === "shut" || payload === "burst") return pressRefusal(es, payload);
      if (payload === WALK) return walksNow(es) === true ? null : REFUSED.walk();
      if (payload !== "hold") return REFUSED.unknown(payload);
      return menuOf(es).includes("hold") ? null : holdRefusal(es);
    },
    name: (payload: string, _card, fight?: EncSim) => payloadName(payload, fight),
    cards: () => [],
    // Butler's Hand Bell keeps the first card of the hand as it is laid (BRIEF 5.182, 2026-12-26); beside Sticky Fingers every one stays.
    readsHand: (es: EncSim) => hasStatic(es, "endOfTurnKeep") && !trophiesOf(es).sticky_fingers && !holdsWholeDeck(es.game),
    // A turn's end typed in the control's words: "End turn: hold the door (take 4)" holds it; "End turn" presses; "End
    // turn: shut the door on two" presses where it shuts and "End turn: the cage bursts (2 get out)" where it bursts,
    // each refused where press would do otherwise (`problem`; T5 r5 triage F1).
    read: (typed: string): string | null => {
      const w = typed.trim().toLowerCase().replace(/^end turn\b:?\s*/, "");
      if (/^hold\b/.test(w)) return "hold";
      if (/^walk on\b/.test(w)) return WALK;
      if (w === "") return BARE;
      if (/^press\b/.test(w)) return "press";
      if (/^shut the door: the cage bursts\b/.test(w)) return "burst";
      if (/^(shut|the door shuts)\b/.test(w)) return "shut";
      if (/^the (bars (hold|give)|door stays open)\b/.test(w)) return "press";
      if (/^(the cage bursts|let it burst|burst)\b/.test(w)) return "burst";
      return null;
    },
    // The plays' order matters past the turn search's beam (core `search.reorder`; A2 r1): Duck's calm after the noise
    // that panics the cage, Hello, Everybody! before a thing is in it, Double Take after the Fright it doubles.
    search: { seeds: (es: EncSim): readonly string[] => menuOf(es), reorder: true },
  },
  // A4 r3 (the integrator, 2026-12-21; LN704, LN717, LN719): a hit by a thing that broke out of the cage at this turn's
  // end breaks the bars still up first, and only the rest goes on to his Block and his health (rules.ts `breakBars`).
  // The forecast plays the things' turn on a copy, so Incoming, the end's preview and the fight read this one step.
  beforeBlock: (es: EncSim, s: Json, hit) => {
    if (s === null || hit.source.src !== "enemy") return { pass: hit.amount, block: true };
    const st = cageOf(s);
    const by = hit.source.enemy;
    const pass = breakBars(st, cagePort(es, null), by, hit.amount);
    if (pass > es.enc.player.block && swings(es, by)) st.through = [...new Set([...(st.through ?? []), by as number])];
    return { pass, block: true };
  },
  // Reaction Shot: a hit that has reached him, stopped by his Block or not; one the bars took whole has not (2026-12-24).
  afterHit: (es: EncSim, s: Json, hit) => {
    if (s !== null && hit.source.src === "enemy" && (hit.absorbed ?? 0) + (hit.lost ?? 0) > 0) filmed(pointOf(es, cageOf(s)), hit.source.enemy);
  },
  // 10, promise 15: a hider's intent is hidden until a card is aimed at it this fight.
  intentHidden: (es: EncSim, s: Json, enemy: EnemyUid): boolean => {
    const e = es.enc.enemies.find((x) => x.uid === enemy);
    return e !== undefined && hidersIn(es.game, es.enc.caseId).has(e.enemy) && !(s === null ? [] : cageOf(s).found).includes(enemy);
  },
  // Promise 23: the things caged over those the fight writes, counted from its start; a burst takes back no cell.
  progress: (es: EncSim, s: Json): number => progressOf(cageOf(s)) ?? (es.enc.enemies.length === 0 ? 1 : 0),
  // A4 r1 (the fixer): the room's optional step at the leaf (steps.ts `stepValue`), so a searching player plays for it.
  value: (es: EncSim, s: Json, runWorth = 1) => cageValue(es, cageOf(s), runWorth, oneHandWorth(es, cageOf(s))) + stepValue(es, cageOf(s), runWorth),
  // What each trophy it reads by its id is worth to a run a fight (T5 r7; ask T5-relic-value).
  relicWorth: cageRelicWorth,
  // What one play of each card does through the cage (T5 r8, looker-rules finding 2; ask T5-run-blind).
  cardWorth: cageCardWorth,
  scales: cageScales,
  counts: cageCounts(),
  // A3 r1 (TT-0.3): a trophy's words from the data its rule reads: the probe's thirteen of the cage's here (words.ts
  // `cageTrophyText`), each new one by the family that builds it.
  relicText: (game, relic, run) => {
    const k = TROPHY_KEYS.find((x) => trophyId(x) === relic.id);
    if (k === undefined) return null;
    const own = CAGE_TROPHY_KEYS.find((x) => x === k);
    return own === undefined ? poolRelicText(game, k, run) : cageTrophyText(game, own);
  },
  cardText: cageCardText,
  // Under One More Crisp it ends his turn as it comes up, and is not played.
  junkFace: (es) => (holdsOne(es.game) ? null : STUCK),
  // What a thing has made of a card of his for this fight (made.ts), wherever its face is read.
  face: (run, _card, face, uid) => madeFace(face, madeOf(run, uid)),
  // A4 r1 (the fixer): the room's optional step beside the cage's own view (steps.ts `stepView`).
  // A4 r3: the front gate's chain beside it (gate.ts `gateView`: its stage, and the turn of it, for the captions).
  foePuts: (game, enemy) => {
    const put = putsOf(enemy);
    return put === null ? null : { ...put, move: moveIdOf(game, enemy, put.move) };
  },
  observe: (es: EncSim, s: Json) => ({
    ...(cageObserve(es, cageOf(s)) as Record<string, Json>),
    ...(stepView(es, cageOf(s)) as unknown as Record<string, Json>),
    ...(oneHandView(es, cageOf(s), cageOf(atTheDoor(es).enc.mech![CAGE]!).inCage) as unknown as Record<string, Json>),
    ...(gateView(es, cageOf(s)) as unknown as Record<string, Json>),
  }),
  narrate: cageTells,
  intentText: shotText,
  tell: cageTell,
};

