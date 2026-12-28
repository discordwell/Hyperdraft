// The cage's port onto the engine (types.ts `CagePort`): core's verbs behind the one interface `cage/rules.ts` reads and
// writes the fight through. Owned by the T4 unit "cage": the signatures are the architect's.
//
// Fright lowers a thing's health through core's `loseHp` with the card as its source (LN36, LN115); a burst's half nerve
// is core's `healEnemy`; a door is one `defeatEnemies(es, uids, "caged")`; Cornered is core's `hitBonus` status
// (content/keys.ts `CORNERED`), Starstruck core's `dealsLess` (`STARSTRUCK`; A3 r1, B6: each one stacks, until it is
// caged), a prize core's `hesitate`;
// a held door's price is core's `loseHp` on the player, which Block does not stop; the Counting Man's count and fork
// left's bite are core's `hitBonus` status under the count's key (`COUNTED`).

import type { ActionDef, ActionId, CardFace, CardUid, CaseDef, EffectSource, EncSim, EnemyId, EnemySlot, EnemyState, EnemyUid, FoeAttack, Game, Json, StatusKey, StatusStacks, UnitRef } from "../../../../packages/core/src/index.ts";
import { addBlock, addEnemy, arrivalOrigin, beginModuleChoice, beginPick, caseDef, changeStacks, computeHit, dealHit, defeatEnemies, defOf, drawCards, emitMech, enemyDef, enemyId, enemyMaxHp, gainGold, healEnemy, healPlayer, hesitate, hitFactors, loseBlock, loseHp, mechFoeAttack, nextAction, settle, rngKeys, rollFrom, showMove, statusTableOf, toExhausted, toHandOrDiscard, toldWave, useUpAsPlayed, usedUpAsPlayed, waveSlots, toDiscard, showAgain } from "../../../../packages/core/src/index.ts";
import { BAG, CORNERED, COUNTED, STARSTRUCK } from "../../content/keys.ts";
import type { CagePort, CageState, CardInfo, FoeState, OffAir, ThingData, ThingView } from "../types.ts";
import { CAGE, key } from "../types.ts";
import { handToBox, inHandAnew, outOfBox, playedOut, usedUp } from "./box.ts";
import { firstBlockIsQuiet, drawsNothing } from "./deals.ts";
import { staysHome } from "./house.ts";
import { COMES, placesLeft } from "./let-in.ts";
import { remake } from "./made.ts";
import { harderTimes, riledAll } from "./ops/marks.ts";
import { cardSaid } from "./named.ts";
import { cageOps, caseDataOf, hidersIn, runRow, sizeIn, thingDataOf } from "./data.ts";
import { cageTuning, corneredBy } from "./tuning.ts";
import { keepsReach } from "./progress.ts";
import { ringAhead } from "./ring.ts";
import { inTurnsToCome, leavesAlone } from "./this-turn.ts";
import { SIGN, signText } from "./foes/words.ts";
import { biggestOn, cageSay, thingName } from "./words.ts";

/** A thing with no cage data plays as a Safe thing that pushes with nothing (the cage's check reports it). */
const NO_DATA: ThingData = { push: 0, cls: "safe" };

const asUid = (uid: number): EnemyUid => uid as EnemyUid;
const enemyUnit = (uid: number): UnitRef => ({ unit: "enemy", uid: asUid(uid) });
const PLAYER: UnitRef = { unit: "player" };

/** A thing's stacks of a status of the game's own table (core's `Statuses` type names the classic four). */
export const stacksOf = (e: EnemyState, id: StatusKey): number => (e.statuses as unknown as StatusStacks)[id] ?? 0;

/** The move a thing shows, or undefined for none and for one it loses. */
const moveShown = (es: EncSim, e: EnemyState): ActionDef | undefined => (e.intent === null || e.intent.hesitate ? undefined : moveOf(es, e));
const moveOf = (es: EncSim, e: EnemyState): ActionDef | undefined => enemyDef(es.game.content, e.enemy).pattern.actions.find((a) => a.id === e.intent?.action);
const foeNow = (es: EncSim, uid: number): FoeState | undefined => (es.enc.mech?.[CAGE] as unknown as CageState | undefined)?.foes?.[uid];

export function largestHit(action: ActionDef | undefined): { readonly hit: number; readonly times: number } {
  let best = { hit: 0, times: 0 };
  for (const op of action?.effect ?? []) {
    if (op.op !== "attack" || typeof op.amount !== "number" || op.amount <= best.hit) continue;
    best = { hit: op.amount, times: typeof op.times === "number" ? op.times : 1 };
  }
  return best;
}

/** An attack as the thing's own rule sizes it now (core `FoeRules.attack`), or as its move says; a rule that sizes one and looks at its own thing meets it as its move says. */
let sizing = false;
function sizedNow(es: EncSim, e: EnemyState, as: FoeAttack): { readonly amount: number; readonly times: number } {
  if (sizing) return as;
  sizing = true;
  try {
    return mechFoeAttack(es, e.uid, as) ?? as;
  } finally {
    sizing = false;
  }
}

/**
 * All a move of a thing's would hit him for, each of its hits as core lands it before Block (`computeHit`, as the intent
 * draws it), and `more` harder for what it will have counted by then: 0 for a move that does not hit, and for a move it
 * loses. Prize Nobody Asked For+ turns it into Fright.
 */
function blowOf(es: EncSim, e: EnemyState, action: ActionDef | undefined, more = 0, ahead = 0): number {
  let sum = 0;
  for (const op of action?.effect ?? []) {
    if (op.op !== "attack" || typeof op.amount !== "number") continue;
    const as = { amount: op.amount, times: typeof op.times === "number" ? op.times : 1, flags: op.flags ?? [] };
    const { amount, times } = sizedNow(es, e, as);
    // What Hard adds is in the size already where it is on this turn, and on turn one is not yet.
    const then = harderOn(es, e.enemy, as, ahead) - harderOn(es, e.enemy, as);
    sum += computeHit(amount + more + then, e.statuses, es.enc.player.statuses, true, hitFactors(es.game.content.tuning), statusTableOf(es.game)) * times;
  }
  return sum;
}

/**
 * What a thing that winds up will hit for as the fight stands: the move its order comes to in `turns` turns, with its count,
 * Cornered and Starstruck in it, and what it counts and the doors it reaches through (ring.ts) at each turn's start until then; `n`, as
 * its wind-up is written, made harder the same way, where that move hits nobody. Regression (2026-12-22): O5 wound up for 21
 * with a count of 4 on her, and hit for 25; the Doorman winds up too, who counts and looks into the bag.
 */
export function woundNow(es: EncSim, uid: EnemyUid, turns: 1 | 2 | 3, n: number): number {
  const e = es.enc.enemies.find((x) => x.uid === uid);
  if (e === undefined) return n;
  const d = thingDataOf(es.game, e.enemy);
  const doors = d?.ring === undefined ? 0 : ringAhead(d.ring, (es.enc.mech?.[CAGE] as unknown as CageState | undefined)?.gate, turns);
  const counts = (d?.counts ?? 0) * turns + doors;
  const comes = inTurnsToCome(es.enc.mech?.[CAGE] as unknown as CageState | undefined, () => comesTo(es, e, turns, counts));
  return comes || n + gotOut(es, e, n) + riledMore(es, uid, n) + stacksOf(e, COUNTED) + stacksOf(e, BAG) + counts + harderOn(es, e.enemy, { amount: n, times: 1, flags: [] }, turns);
}

/**
 * How much harder a hit of `hit` lands, in a turn to come, for a thing that got out of the cage: sized from that hit, as that
 * turn's start will size it (rules.ts `turnStartRules`), where its stacks now are sized from the move it shows. Regression
 * (the Mac's word probes, 2026-12-24): a moth that a burst let out while it circled said 11, and hit for 15.
 */
const gotOut = (es: EncSim, e: EnemyState, hit: number): number => corneredBy(hit, (es.enc.mech?.[CAGE] as unknown as CageState | undefined)?.cornered[key(e.uid)] ?? 0, cageTuning(es.game));

/**
 * How much harder a hit of `hit` lands for what a card made of everything loose (Nowhere to Hide, 2026-12-27): sized with
 * the times the thing got out, and past them. It is in the size of the hit (index.ts `FOE_RULES.attack`), so whatever
 * comes in later, or changes its move, hits so too. `uid` null: whoever is still to come in.
 */
export function riledMore(es: EncSim, uid: EnemyUid | null, hit: number): number {
  const s = es.enc.mech?.[CAGE] as unknown as CageState | undefined;
  if (s === undefined || hit <= 0) return 0;
  const t = cageTuning(es.game), out = uid === null ? 0 : (s.cornered[key(uid)] ?? 0);
  return corneredBy(hit, uid === null ? riledAll(s) : harderTimes(s, uid), t) - corneredBy(hit, out, t);
}

/** The blow of the move a thing's order comes to in `turns` turns, `more` harder: 0 where its order is not a round. */
function comesTo(es: EncSim, e: EnemyState, turns: number, more: number): number {
  const { pattern } = enemyDef(es.game.content, e.enemy);
  if (pattern.then.kind !== "cycle") return 0;
  const cursor = structuredClone(e.cursor);
  let id: ActionId | null = null;
  for (let t = 1; t <= turns; t++) id = nextAction(es, { actor: "enemy", uid: e.uid }, pattern, cursor, es.enc.turn + t);
  const move = pattern.actions.find((a) => a.id === id);
  return blowOf(es, e, move, more + gotOut(es, e, largestHit(move).hit) - stacksOf(e, CORNERED), turns);
}

/**
 * A thing loses its next move, whatever takes it. One that only winds up in it has not wound up, so it does it again in the turn
 * after, and the blow comes a turn later (2026-12-28; before, only the wind-up was lost and the blow came all the same). Not one
 * who waits his turn at the gate (gate.ts `takeTurns`): he would wind up on every turn between, and never strike. False when it
 * had no move to lose.
 */
function loseMove(es: EncSim, e: EnemyState): boolean {
  if (!hesitate(es, e.uid)) return false;
  const winds = windsUp(es, e);
  if (winds === null) return true;
  const s = es.enc.mech![CAGE] as unknown as CageState;
  s.putOff = (s.putOff ?? 0) + woundNow(es, e.uid, winds.ev === "winds" ? 1 : 2, winds.n);
  showAgain(es, e.uid);
  return true;
}

/** The word a thing winds up with in the move it shows, lost or not, for a blow that comes after it, and that blow as it is written; null for one that does not. */
export function windsUp(es: EncSim, e: EnemyState): { readonly ev: "winds" | "windsLong"; readonly n: number } | null {
  for (const o of moveOf(es, e)?.effect ?? []) if (o.op === "mech" && o.id === CAGE && (o.ev === "winds" || o.ev === "windsLong") && typeof o.n === "number") return { ev: o.ev, n: o.n };
  return null;
}

/** How much harder a thing of this push pushes on Hard in this fight: nothing at the front gate, in a room one hand long, or for one that pushes nothing. */
export function hardPushIn(game: Game, c: Pick<CaseDef, "id" | "act">, push: number): number {
  const { gate, oneHand, push: more = cageTuning(game).hardPush[c.act - 1]! } = caseDataOf(game, c.id);
  return push === 0 || gate !== undefined || oneHand !== undefined ? 0 : more;
}

/**
 * How much harder each hit of a thing's move of `times` hits lands on Hard on turn `turn` of a fight: the room's more
 * (`CaseData.blow`, and `DoormanGate.blow` for the Doorman's second form), shared out over them. Nothing on turn one, half of it on
 * turn two but for a boss, and at the front gate for the Doorman alone. SCP-3125's two fights have none of it.
 * Regression (a player by mouse, 2026-12-25): what a room wound up for on turn one all struck on turn two with the whole of it, 43 to 68 of his 70 health.
 */
export function hardBlowIn(game: Game, c: Pick<CaseDef, "id" | "enemies">, enemy: string, times: number, turn: number): number {
  const { gate, blow: room = 0 } = caseDataOf(game, c.id);
  const his = gate?.fight === "doorman" ? gate : undefined;
  const all = enemy === his?.risen ? (his.blow ?? room) : room, blow = turn === 2 && game.content.cases[c.id]?.tier !== "boss" ? Math.floor(all / 2) : all;
  if (blow === 0 || turn < 2) return 0;
  if (his !== undefined && enemy !== his.risen && !c.enemies.some((x) => x.enemy === enemy)) return 0;
  return Math.ceil(blow / times);
}

/** How much harder each hit of a thing's lands in this fight, `ahead` turns from now, than its kind's: for its size in the room, and for Hard. An attack that hits for nothing stays nothing, and any other hits for 1 at least. */
export function harderOn(es: EncSim, enemy: string, as: FoeAttack, ahead = 0): number {
  if (as.amount <= 0 || as.times <= 0) return 0;
  const size = sizeIn(es.game, es.enc.caseId, enemy);
  const hard = es.run.difficulty !== "hard" || size?.asIs === true ? 0 : hardBlowIn(es.game, caseDef(es.game.content, es.enc.caseId), enemy, as.times, es.enc.turn + ahead);
  return Math.max(1 - as.amount, Math.ceil((size?.blow ?? 0) / as.times) + hard);
}

/** A thing's own push in this fight: its kind's, or its size's in the room, and what Hard adds. */
function pushOn(es: EncSim, enemy: string, its: number): number {
  const size = sizeIn(es.game, es.enc.caseId, enemy), push = size?.push ?? its;
  const own = Math.round((push * cageTuning(es.game).pushBps) / 10000);
  return es.run.difficulty === "hard" && size?.asIs !== true ? own + hardPushIn(es.game, caseDef(es.game.content, es.enc.caseId), push) : own;
}

/** The nerve of a thing that comes into this fight, where its size in the room says another than its kind's: for core's `addEnemy`. */
export function nerveOn(es: EncSim, enemy: string): { readonly hp?: number } {
  const size = sizeIn(es.game, es.enc.caseId, enemy);
  const hp = es.run.difficulty === "hard" ? (size?.hard ?? size?.nerve) : size?.nerve;
  return hp === undefined ? {} : { hp };
}

/** The nerve and the push a thing of this kind would have in this fight. */
export const sizeOf = (es: EncSim, enemy: string): { readonly nerve: number; readonly push: number } => ({ nerve: nerveOn(es, enemy).hp ?? enemyMaxHp(es.game, es.run, enemyDef(es.game.content, enemyId(enemy)), caseDef(es.game.content, es.enc.caseId)), push: pushOn(es, enemy, thingDataOf(es.game, enemy)?.push ?? 0) });

/** What a thing's first move hits for as the next turn starts, before anything but Hard adds to it. */
function firstBlow(es: EncSim, { enemy, opensWith }: Pick<EnemySlot, "enemy" | "opensWith">): number {
  const { pattern } = enemyDef(es.game.content, enemy);
  const first = opensWith?.[0] ?? pattern.opener[0] ?? (pattern.then.kind === "cycle" ? pattern.then.order[0] : undefined);
  const hits = (pattern.actions.find((a) => a.id === first)?.effect ?? []).flatMap((op) => {
    if (op.op !== "attack" || typeof op.amount !== "number") return [];
    const as = { amount: op.amount, times: typeof op.times === "number" ? op.times : 1, flags: op.flags ?? [] };
    return [(as.amount + harderOn(es, enemy, as, 1) + riledMore(es, null, as.amount)) * as.times];
  });
  return hits.reduce((n, x) => n + x, 0);
}

/** What each thing that comes in as the next turn starts first hits him for, as its move says: shown over its dark figure (`CageView.coming`). */
export function comingBlows(es: EncSim): readonly { readonly enemy: string; readonly hit: number }[] {
  const next = toldWave(es.enc);
  if (next === null) return [];
  return waveSlots(es, next).map((slot) => ({ enemy: slot.enemy, hit: firstBlow(es, slot) }));
}

/** Who comes in on a turn of its own that is further off than the next, and on which: they stand there dark until then (`CageView.later`). */
export const comingLater = (es: EncSim): readonly { readonly enemy: string; readonly turn: number }[] =>
  es.enc.waves.flatMap((w, i) => {
    const { due } = w;
    return w.came === 0 && typeof due === "number" && due > es.enc.turn + 1 ? waveSlots(es, i).map((slot) => ({ enemy: slot.enemy as string, turn: due })) : [];
  });

/** A thing on the board as the rules read it (types.ts `ThingView`): its nerve and what is left of it, its data, its shown hit. */
export function viewOf(es: EncSim, e: EnemyState, hiders: ReadonlySet<string> = hidersIn(es.game, es.enc.caseId)): ThingView {
  const d = thingDataOf(es.game, e.enemy) ?? NO_DATA;
  const move = moveShown(es, e);
  const { hit, times } = largestHit(move);
  return {
    uid: e.uid,
    enemy: e.enemy,
    nerve: e.maxHp,
    left: e.hp,
    push: pushOn(es, e.enemy, d.push) / 2 ** (foeNow(es, e.uid)?.halved ?? 0),
    cls: d.cls,
    hides: hiders.has(e.enemy),
    counts: d.counts ?? 0,
    ...(d.allOne === undefined ? {} : { allOne: d.allOne }),
    ...(d.wanes === undefined ? {} : { wanes: d.wanes }),
    hit,
    times,
    blow: () => blowOf(es, e, move),
    bonus: stacksOf(e, CORNERED) + stacksOf(e, COUNTED) + riledMore(es, e.uid, hit),
    star: stacksOf(e, STARSTRUCK) > 0,
    stars: stacksOf(e, STARSTRUCK),
    ...(move === undefined ? {} : { move: move.name }),
    ...(e.justIn ? { justIn: true as const } : {}),
  };
}

/** The card a port is made for, as the rules read it (types.ts `CardInfo`), or null. A3 r1 contract. */
/** A thing's move by its name, one its pattern picks or one only its own rule shows. */
export const moveNamed = (es: EncSim, uid: EnemyUid, name: string): ActionId => moveIdOf(es.game, es.enc.enemies.find((e) => e.uid === uid)!.enemy, name);

/** The id of a kind's own move, by its name. */
export function moveIdOf(game: Game, enemy: EnemyId, name: string): ActionId {
  const move = enemyDef(game.content, enemy).pattern.actions.find((m) => m.name === name);
  if (move === undefined) throw new Error(`${enemy} has no move ${name}`);
  return move.id;
}

/** A face is a quiet Block card: it guards him and its Loud number is none (2.2, promise 13). Where a deal makes every Block card of his first deck loud, any Block card. */
export function quietBlock(game: Game, face: CardFace | null): boolean {
  return face !== null && face.effect.some((o) => o.op === "block") && (!firstBlockIsQuiet(game) || cageOps(face.effect).every((o) => o.ev !== "loud" || o.n === 0));
}

export function cardInfo(es: EncSim, card: CardUid | null): CardInfo | null {
  if (card === null) return null;
  const def = defOf(es.game, es.run, card);
  if (def.type === "junk") return { uid: card, kind: def.id, name: def.name, usedUp: true, aimed: false };
  const tier = es.run.deck[card]?.tier ?? 0;
  const face = tier > 0 ? def.upgraded : def.base;
  return { uid: card, kind: def.id, name: def.name, usedUp: face.keywords.includes("exhaust") || usedUpAsPlayed(es, card), aimed: def.type === "attack", words: cageOps(face.effect).map((o) => o.ev), ...(quietBlock(es.game, face) ? { quietBlock: true as const } : {}) };
}

/**
 * A card's draw (cage.put-back; L26, beast A1 2026-12-17): it takes the cards below the ones put back on top of the draw
 * pile (core's `window`, which only `topdeck` fills in this game), the discard shuffled in beneath them when nothing
 * else is left, and never the cards put back: with nothing below them it draws fewer. So a card put back waits for the
 * next hand, as the card that puts it back says, and a second card put back goes on top of the first. Before, the second
 * New Plan drew the card the first put back, so putting back twice undid the first put-back (the reordering L26
 * asks never to be). Regression (A1 r2, the verifier's finding 2): a draw with nothing below took the cards put back, so
 * the card's "it waits for your next hand" was false on a thin pile.
 */
export function drawBelowPutBack(es: EncSim, n: number): number {
  const piles = es.enc.piles;
  const putBack = piles.window.splice(0);
  try {
    return drawCards(es, n);
  } finally {
    // Anything put back during the draw (none of this game's cards does) is newer, so it stays above.
    piles.window.push(...putBack);
  }
}

/** Whether a card is kept (core `kept`): the means LN153 asks every deck to hold, which no give-away of the cage's takes. */
const isKept = (es: EncSim, uid: CardUid): boolean => (defOf(es.game, es.run, uid) as { readonly kept?: true }).kept === true;

/**
 * A port that reads the board as the real one does and changes nothing (cage.picks' edge: index.ts `spentForNothing`).
 * Each verb that would change the fight marks the port touched instead. A draw of one or more and a prize mark it
 * whatever the piles and the thing's move hold, so a card it reads as doing nothing surely does nothing.
 */
export function dryPort(es: EncSim): { readonly port: CagePort; readonly touched: () => boolean } {
  const real = cagePort(es, null);
  const find = (uid: number): EnemyState | undefined => es.enc.enemies.find((e) => e.uid === uid);
  let touched = false;
  const touch = (yes: boolean): void => {
    if (yes) touched = true;
  };
  const port: CagePort = {
    answered: () => touched,
    things: real.things,
    health: real.health,
    row: real.row,
    came: real.came,
    loseNerve: (uid, n) => {
      const e = find(uid);
      const took = e === undefined || n <= 0 ? 0 : Math.min(n, e.hp);
      touch(took > 0);
      return took;
    },
    restoreNerve: (uid, left) => {
      const e = find(uid);
      touch(e !== undefined && left > e.hp);
    },
    cage: (uids) => touch(uids.length > 0),
    stays: () => touch(true),
    corner: (uid, stacks) => {
      const e = find(uid);
      touch(e !== undefined && Math.max(0, stacks) !== stacksOf(e, CORNERED));
    },
    star: (uid) => touch(find(uid) !== undefined),
    hesitate: () => {
      touched = true;
      return true;
    },
    offAir: () => touch(true),
    count: (uid, n) => touch(n > 0 && find(uid) !== undefined),
    draw: (n) => {
      if (drawsNothing(es.game)) return 0;
      touch(n > 0);
      return Math.max(0, n);
    },
    replace: (n) => (touch(n > 0), Math.max(0, n)),
    block: (n) => touch(n > 0),
    hurt: (n) => touch(n > 0),
    heal: (n) => {
      const got = Math.min(Math.max(0, n), es.run.maxHp - es.run.hp);
      touch(got > 0);
      return got;
    },
    emit: () => undefined,
    sign: () => touch(true),
    strikeFlat: (_by, n) => touch(n > 0),
    lands: real.lands,
    card: real.card,
    firstCard: real.firstCard,
    loseNerveFrom: (uid, n) => port.loseNerve(uid, n),
    setStars: (uid, n) => {
      const e = find(uid);
      touch(e !== undefined && Math.max(0, n) !== stacksOf(e, STARSTRUCK));
    },
    counted: real.counted,
    uncount: (uid, n) => {
      const e = find(uid);
      touch(e !== undefined && n > 0 && stacksOf(e, COUNTED) > 0);
    },
    useUpCard: () => touch(true),
    blockNow: real.blockNow,
    loseBlock: (n) => {
      const took = Math.min(Math.max(0, n), real.blockNow());
      touch(took > 0);
      return took;
    },
    usedUp: real.usedUp,
    handSize: real.handSize,
    useUpHand: () => {
      const n = real.handSize();
      touch(n > 0);
      return n;
    },
    askHand: (_ev, n) => touch(Math.min(n, real.handSize()) > 0),
    askPick: () => touch(true),
    showMove: () => touch(true),
    calls: real.calls,
    cardName: real.cardName,
    hand: real.hand,
    deck: real.deck,
    take: () => touch(true),
    letGo: () => touch(true),
    remake: () => (touch(true), true),
    biggestOn: real.biggestOn,
    give: (cards) => touch(cards.length > 0),
    playedOut: real.playedOut,
    purse: real.purse,
    pay: (n) => touch(n > 0),
    earn: (n) => touch(n > 0),
    bring: () => (touch(true), -1),
    fall: (uids) => touch(uids.length > 0),
    letOut: (kinds) => {
      touch(kinds.length > 0);
      return [];
    },
    places: real.places,
    bringIn: (n) => {
      touch(Math.min(n, real.places()) > 0);
      return [];
    },
    bringBack: (kinds) => {
      touch(kinds.some((kind) => !staysHome(es.game, kind)));
      return [];
    },
    moveOut: () => touch(true),
    layEgg: () => touch(true),
    handToBox: () => touch(true),
    fromBox: (uids) => touch(uids.length > 0),
  };
  return { port, touched: () => touched };
}

/**
 * A thing is in the room with some of its nerve gone already: it waited at the gate (index.ts `letThrough`), or was in the
 * cage before he walked in (one-hand.ts `openOneHand`). No Fright lands on it, so the loss is told with the other of core's
 * two causes, which neither the page (client/beats.tsx) nor the sound (audio/cues.ts) plays.
 */
export function nerveGone(es: EncSim, uid: number, n: number): void {
  const e = es.enc.enemies.find((x) => x.uid === uid);
  const gone = Math.min(n, e?.hp ?? 0);
  if (e === undefined || gone <= 0) return;
  e.hp -= gone;
  es.log.emit({ e: "hp", unit: enemyUnit(uid), delta: -gone, after: e.hp, cause: "damage" });
}

/**
 * A thing's egg stands at the end of the row (cage/foes/scp_3199.ts): half of all it has is in it, another of its kind,
 * which takes its first move next turn. The nerve they have left between them stays what it was, but that nothing loose is
 * ever at 0, so the last point of it is on both.
 */
function layEgg(es: EncSim, by: EnemyUid): void {
  const s = es.enc.mech![CAGE] as unknown as CageState;
  const e = es.enc.enemies.find((x) => x.uid === by)!;
  const me = s.foes![by]!;
  const half = e.maxHp / 2;
  const left = Math.floor(e.hp / 2);
  me.halved = (me.halved ?? 0) + 1;
  keepsReach(s);
  s.written++;
  const egg = addEnemy(es, e.enemy, { origin: arrivalOrigin(es, e.enemy), cast: null, ownStep: null, from: null, hp: half, left: Math.max(1, left) });
  s.arrived[String(egg)] = es.enc.turn;
  s.foes![egg] = { ask: me.ask, halved: me.halved, egg: true };
  // Its own half goes as the egg stands there with it: the page shows both numbers in one moment.
  nerveGone(es, by, left);
  e.maxHp = half;
}

/**
 * The real port, for one card (the source of its Fright, LN115: core's `loseHp` names it, so the strength measure and
 * the balance page credit the card and not Bleeding) or for none (the turn's end and start, an enemy's word). Its
 * events are the cage's (`emitMech`), about the thing they name and the card where there is one, worded by the cage's
 * `tell`.
 */
export function cagePort(es: EncSim, card: CardUid | null): CagePort {
  const cardName = (uid: number): string => cardSaid(es, uid as CardUid);
  const find = (uid: number): EnemyState | undefined => es.enc.enemies.find((e) => e.uid === uid);
  const by: EffectSource | undefined = card === null ? undefined : { src: "card", card, attack: false };
  const cage = (): CageState | undefined => es.enc.mech?.[CAGE] as unknown as CageState | undefined;
  /** The one place his extra cards are counted (`CageState.drawn`): what `come` brings to his hand. Returns how many came. */
  const extra = (come: () => void): number => {
    const before = es.enc.piles.hand.length;
    come();
    const got = es.enc.piles.hand.length - before;
    const s = cage();
    if (s !== undefined) s.drawn += got;
    return got;
  };
  const lose = (uid: number, n: number, from: EffectSource | undefined): number => {
    const e = find(uid);
    if (e === undefined || n <= 0) return 0;
    const took = Math.min(n, e.hp);
    if (took > 0) loseHp(es, enemyUnit(uid), took, from);
    return took;
  };
  const setStacks = (uid: number, status: StatusKey, n: number): void => {
    const e = find(uid);
    if (e === undefined) return;
    const now = stacksOf(e, status);
    if (n !== now) changeStacks(es, enemyUnit(uid), status, n - now);
  };
  return {
    things: () => {
      const hiders = hidersIn(es.game, es.enc.caseId);
      // A4 r3 (the act-three author): a figure that stands aside (the front gate's door, terminal and portal) is no
      // thing of the cage's: the rules never see it (types.ts `ThingData.aside`).
      return es.enc.enemies.filter((e) => thingDataOf(es.game, e.enemy)?.aside !== true).map((e) => viewOf(es, e, hiders));
    },
    loseNerve: (uid, n) => lose(uid, n, by),
    restoreNerve: (uid, left) => {
      const e = find(uid);
      if (e !== undefined && left > e.hp) healEnemy(es, asUid(uid), left - e.hp);
    },
    // A door on whoever stays in there alone shuts nobody away, and may leave the room empty all the same.
    cage: (uids) => void (uids.length === 0 ? settle(es) : defeatEnemies(es, uids.map(asUid), "caged")),
    stays: (uid) => {
      const e = find(uid);
      if (e !== undefined) e.beside = true;
    },
    corner: (uid, stacks) => setStacks(uid, CORNERED, Math.max(0, stacks)),
    // A3 r1 (synthesis 3, B6): each Starstruck stacks, read by Meet and Greet and counted by One More Thing; it
    // lasts until the thing is caged (content/statuses.ts: no tick, no cap).
    star: (uid) => {
      if (find(uid) !== undefined) changeStacks(es, enemyUnit(uid), STARSTRUCK, 1);
    },
    hesitate: (uid) => ((e) => e !== undefined && loseMove(es, e))(find(uid)),
    offAir: (who, on, n) => {
      const his = es.enc.enemies.filter((e) => who.includes(e.uid));
      const own: OffAir = { block: es.enc.player.block, blow: his.reduce((sum, e) => sum + blowOf(es, e, moveShown(es, e)), 0) };
      const said = (): string | null => cageSay(es, cage()!, "offAir", n, on);
      emitMech(es, CAGE, "offAir", n, said, { foe: asUid(on), ...(card === null ? {} : { card }), own });
      for (const e of his) loseMove(es, e);
    },
    count: (uid, n) => {
      if (n > 0 && find(uid) !== undefined) changeStacks(es, enemyUnit(uid), COUNTED, n);
    },
    draw: (n) => extra(() => void (n > 0 && !drawsNothing(es.game) && drawBelowPutBack(es, n))),
    replace: (n) => extra(() => void (n > 0 && drawBelowPutBack(es, n))),
    block: (n) => addBlock(es, PLAYER, n),
    hurt: (n) => {
      if (n > 0) loseHp(es, PLAYER, n);
    },
    heal: (n) => {
      const got = n > 0 ? healPlayer(es.run, n) : 0;
      if (got > 0) es.log.emit({ e: "hp", unit: { unit: "player" }, delta: got, after: es.run.hp, cause: "heal" });
      return got;
    },
    health: () => es.run.hp,
    row: () => runRow(es.game, es.run),
    came: (uid) => {
      const all = [...es.enc.enemies.map((e) => ({ uid: e.uid as number, enemy: e.enemy })), ...es.enc.defeated.flatMap((d) => (d.caged === undefined ? [] : [{ uid: d.caged as number, enemy: d.enemy }]))], kind = all.find((x) => x.uid === uid)?.enemy;
      return all.filter((x) => x.enemy === kind && x.uid < uid).length;
    },
    emit: (ev, n, foe) => {
      const about = { ...(foe === undefined ? {} : { foe: asUid(foe) }), ...(card === null ? {} : { card }) };
      // The log's line names the thing and gives a count's new total ("D-Class 1 runs into the cage.", "You put up 6
      // bars, to 12."), which the module's `tell` cannot: it is given the event alone, with no board.
      const say = (): string | null => {
        const s = es.enc.mech?.[CAGE] as unknown as CageState | undefined;
        return s === undefined ? null : cageSay(es, s, ev, n, foe);
      };
      emitMech(es, CAGE, ev, n, say, Object.keys(about).length === 0 ? undefined : about);
    },
    sign: (sign) => {
      const about = { foe: asUid(sign.foe), ...("card" in sign.on ? { card: sign.on.card as CardUid } : {}), own: sign as unknown as Json };
      emitMech(es, CAGE, SIGN, sign.n ?? 1, () => signText(sign, (uid) => thingName(es, uid), cardName), about);
    },
    // No attack to core, so no status adds to it or takes from it (core `computeHit`).
    strikeFlat: (uid, amount) => {
      if (amount > 0 && find(uid) !== undefined && !leavesAlone(cage(), uid)) dealHit(es, { src: "enemy", enemy: asUid(uid) }, enemyUnit(uid), PLAYER, amount, false);
    },
    lands: (uid, amount, how) => {
      const e = find(uid);
      return e === undefined ? 0 : computeHit(amount + (how === undefined ? harderOn(es, e.enemy, { amount, times: 1, flags: [] }) : 0), e.statuses, es.enc.player.statuses, true, hitFactors(es.game.content.tuning), statusTableOf(es.game));
    },
    // ---- the pool's verbs (A3 r1 contract; types.ts `CagePort`) ----
    card: () => cardInfo(es, card),
    firstCard: () => es.enc.turnState.played === 0,
    loseNerveFrom: (uid, n, from) => lose(uid, n, from === null ? undefined : { src: "card", card: from as CardUid, attack: false }),
    setStars: (uid, n) => setStacks(uid, STARSTRUCK, Math.max(0, n)),
    counted: (uid) => {
      const e = find(uid);
      return e === undefined ? 0 : stacksOf(e, COUNTED);
    },
    uncount: (uid, n) => {
      const e = find(uid);
      if (e !== undefined && n > 0) setStacks(uid, COUNTED, Math.max(0, stacksOf(e, COUNTED) - n));
    },
    // Only while it resolves: a card's words never run but in its play.
    useUpCard: () => {
      if (card !== null && es.enc.piles.resolving === card) useUpAsPlayed(es, card);
    },
    blockNow: () => es.enc.player.block,
    loseBlock: (n) => (n > 0 ? loseBlock(es, PLAYER, n) : 0),
    usedUp: () => usedUp(es).length,
    handSize: () => es.enc.piles.hand.length,
    // Every card of the hand but a kept one (core `kept`: the means LN153 asks every deck to hold stays his; synthesis 9.7).
    // Core's `toExhausted` takes a card from wherever it is: the hand, while the card that gives it away resolves (core's
    // `removeFromHand` is a play's, and refuses while one resolves).
    useUpHand: () => {
      const gone = es.enc.piles.hand.filter((h) => !isKept(es, h.uid)).map((h) => h.uid);
      for (const uid of gone) toExhausted(es, uid);
      return gone.length;
    },
    askHand: (ev, n, must) => beginModuleChoice(es, { id: CAGE, ev }, n, must),
    askPick: (ev, n) => beginPick(es, { id: CAGE, ev }, n),
    showMove: (uid, name) => void showMove(es, asUid(uid), moveNamed(es, asUid(uid), name)),
    calls: (round, pool) => rollFrom(es.run, rngKeys.calls(es.enc.key, round), pool, String)!,
    cardName,
    hand: () => es.enc.piles.hand.flatMap((h) => cardInfo(es, h.uid) ?? []),
    deck: () => [...es.enc.piles.hand.map((h) => h.uid), ...es.enc.piles.window, ...es.enc.piles.unseen, ...es.enc.piles.discard].flatMap((uid) => cardInfo(es, uid) ?? []),
    take: (uid) => {
      toExhausted(es, uid as CardUid);
      const s = cage();
      if (s !== undefined) (s.tookNow ??= []).push(uid);
    },
    letGo: (uid) => toDiscard(es, uid as CardUid),
    remake: (uid, to, n) => remake(es, uid as CardUid, to, n),
    biggestOn: (uid) => biggestOn(es, uid as CardUid),
    give: (cards) => {
      // One it took this turn has come this turn once already, and so has one he played (Just a Rehearsal).
      const back = (uid: number): boolean => cage()?.tookNow?.includes(uid) === true || es.enc.turnState.out?.includes(uid as CardUid) === true;
      const into = (uid: number): void => {
        toHandOrDiscard(es, uid as CardUid);
        inHandAnew(es, uid as CardUid);
      };
      for (const uid of cards) if (back(uid)) into(uid); else extra(() => into(uid));
    },
    playedOut: () => playedOut(es),
    purse: () => es.run.gold,
    pay: (n) => {
      if (n > 0) gainGold(es, -n);
    },
    earn: (n) => {
      if (n > 0) gainGold(es, n);
    },
    bring: (kind) => {
      const id = enemyId(kind), s = cage()!;
      keepsReach(s);
      s.written++;
      const uid = addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null, ...nerveOn(es, id) });
      s.arrived[key(uid)] = es.enc.turn;
      return uid;
    },
    // None of them will ever be shut in, so the fight has as many fewer to shut in, and `progress` never falls.
    fall: (uids) => {
      const s = cage()!, gone = uids.flatMap((uid) => find(uid) ?? []);
      if (gone.length === 0) return;
      s.written -= gone.length;
      s.fell = [...(s.fell ?? []), ...gone.map((e) => ({ uid: e.uid as number, enemy: e.enemy as string }))];
      defeatEnemies(es, gone.map((e) => e.uid), "killed");
    },
    // The last cell's are the last the chassis caged: each comes in now, and is among the caged no more.
    letOut: (kinds) => {
      const last = es.enc.defeated.flatMap((d) => d.caged ?? []).slice(-kinds.length);
      return kinds.map((kind, i) => {
        const id = enemyId(kind);
        return { uid: addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null, was: last[i]!, ...nerveOn(es, id) }), turn: es.enc.turn };
      });
    },
    places: () => placesLeft(es, cage() ?? { cells: [] }),
    bringIn: (n) => {
      const s = cage()!;
      keepsReach(s);
      return Array.from({ length: Math.min(n, placesLeft(es, s)) }, () => {
        const uid = addEnemy(es, COMES, { origin: arrivalOrigin(es, COMES), cast: null, ownStep: null, from: null });
        s.arrived[String(uid)] = es.enc.turn;
        s.letIn = [...(s.letIn ?? []), uid];
        s.written++;
        return uid;
      });
    },
    bringBack: (kinds) => {
      const shut = es.enc.defeated.flatMap((d) => d.caged ?? []).slice(-kinds.length);
      return kinds.flatMap((kind, place) => {
        const id = enemyId(kind);
        return staysHome(es.game, kind) ? [] : [{ place, uid: addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null, was: shut[place]!, left: 0, acts: true }) }];
      });
    },
    moveOut: (uid) => void defeatEnemies(es, [asUid(uid)], "fled"),
    layEgg: (uid) => layEgg(es, asUid(uid)),
    handToBox: (box) => handToBox(es, box),
    fromBox: (uids, kept) => {
      const own = uids.length - kept;
      extra(() => outOfBox(es, uids.slice(0, own)));
      outOfBox(es, uids.slice(own));
    },
  };
}
