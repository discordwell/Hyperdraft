// Answering an enemy (docs/yard/four-dollars/fights.md, part 8): an action of his may name what stops it, a symbol or a
// price in gold, which may be paid with the dearest card of the hand instead (content ActionDef.answer). Given that in your turn, he Hesitates (rule 57). A card is pitched at him: it
// uses one of the turn's spends, gives the case nothing and counts for neither Hunch nor the Floor, and its Spent: text
// happens. What stops him is asked for whether his intent shows or not (V34f): a room's own rule may rest on it. Unit: engine (U1).

import type { Action } from "../actions.ts";
import type { Answer } from "../content.ts";
import type { CardUid, EnemyUid } from "../ids.ts";
import type { EncSim } from "../rules.ts";
import type { EnemyState } from "../state.ts";
import { hesitate } from "../ops/changeIntent.ts";
import { runFoeAnswered } from "../mechanic.ts";
import { actionDef, patternOf } from "./intents.ts";
import { defOf, faceOf } from "./lookup.ts";
import { runEffect } from "./interpreter.ts";
import { dearestFirst, takeCard } from "./taken.ts";
import { spendLimit } from "./turn.ts";
import { deadSpendable } from "./drunk.ts";
import { effectiveSymbols } from "./triggers.ts";
import { putAway } from "./held.ts";
import { inPurse } from "./energy.ts";
import { noteSpent } from "./zones.ts";

/**
 * What stops the action this enemy means to do, at its price now; null when nothing does, or he is not about to act. One
 * who Hesitates has nothing left to stop, but where giving it is the room's own deed (`does`: say he is dead, lift his
 * towel) it can be done to him all the same.
 */
export function answerOf(es: EncSim, e: EnemyState): Answer | null {
  if (e.intent === null || e.justIn) return null;
  const a = actionDef(patternOf(es.game, es, { actor: "enemy", uid: e.uid }), e.intent.action, es.run.difficulty).answer;
  if (a === undefined || (e.intent.hesitate && !("does" in a && a.does !== undefined && a.does.once !== true))) return null;
  return priced(es, e.uid, a);
}

/** An answer at what it costs now: gold is dearer each time he has been paid. */
export const priced = (es: EncSim, uid: EnemyUid, a: Answer): Answer => ("gold" in a ? { ...a, gold: a.gold + a.more * (es.enc.paidOff?.[uid] ?? 0) } : a);

/** The cards of the hand that show the answer's symbol, a wild included (rule 27); for a price in gold, the one he takes in its place, if he does. */
export function answeringCards(es: EncSim, a: Answer): CardUid[] {
  if ("gold" in a) return a.orCard === true ? dearestFirst(es).slice(0, 1) : [];
  const deadOk = deadSpendable(es);
  return es.enc.piles.hand
    .filter((h) => (deadOk || h.dead !== true) && defOf(es.game, es.run, h.uid).type !== "junk")
    .filter((h) => h.dead === true || effectiveSymbols(es, h.uid).some((s) => s === a.symbol || s === "wild" || a.symbol === "wild"))
    .map((h) => h.uid);
}

/** Every answer you can give this enemy now: a card each, in hand order, or the gold. */
export function answersTo(es: EncSim, e: EnemyState): Action[] {
  const a = answerOf(es, e);
  if (a === null) return [];
  const cards = answeringCards(es, a).map((card): Action => ({ t: "answer", enemy: e.uid, card }));
  if ("gold" in a) return [...(es.run.gold >= a.gold ? [{ t: "answer", enemy: e.uid, card: null } as const] : []), ...cards];
  return spendLimit(es) < 1 ? [] : cards;
}

export function giveAnswer(es: EncSim, uid: EnemyUid, card: CardUid | null): void {
  const { enc, run, log } = es;
  const e = enc.enemies.find((x) => x.uid === uid);
  const a = e === undefined ? null : answerOf(es, e);
  if (a === null) throw new Error(`enemy ${uid} asks nothing now`);
  if ("gold" in a && card !== null) {
    log.emit({ e: "answered", enemy: uid, card, gold: 0 });
    takeCard(es, card, uid, true);
    hesitate(es, uid);
    runFoeAnswered(es, uid);
    return;
  }
  if ("gold" in a) {
    run.gold -= a.gold;
    enc.goldPaid = (enc.goldPaid ?? 0) + a.gold;
    enc.paidOff = { ...enc.paidOff, [uid]: (enc.paidOff?.[uid] ?? 0) + 1 };
    log.emit({ e: "answered", enemy: uid, card: null, gold: a.gold });
    log.emit({ e: "gold", delta: -a.gold, after: run.gold });
    inPurse(es);
    hesitate(es, uid);
    runFoeAnswered(es, uid);
    return;
  }
  const held = enc.piles.hand.find((h) => h.uid === card);
  if (held === undefined) throw new Error(`card ${card} is not in the hand`);
  const paired = held.paired;
  enc.turnState.answered = (enc.turnState.answered ?? 0) + 1;
  log.emit({ e: "answered", enemy: uid, card: held.uid, gold: 0 });
  noteSpent(es, [held.uid]);
  putAway(es, held.uid);
  hesitate(es, uid);
  runFoeAnswered(es, uid);
  const spent = faceOf(es.game, es.run, held.uid)?.spent ?? [];
  if (spent.length > 0) runEffect(es, spent, { source: { src: "card", card: held.uid, attack: false }, target: null, subject: { subj: "card", uid: held.uid }, paired }, null);
}
