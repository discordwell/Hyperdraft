// Answering an enemy (docs/yard/four-dollars/fights.md, part 8): an action of his may name what stops it, a symbol or a
// price in gold, which may be paid with a card of the hand instead: the dearest, or the one he has his eye on (content ActionDef.answer). Given that in your turn, he Hesitates (rule 57). A card is pitched at him: it
// uses one of the turn's spends, gives the case nothing and counts for neither Hunch nor the Floor, and its Spent: text
// happens, and then whatever a relic or a Habit does when you spend a card. What stops him is asked for whether his intent shows or not (V34f): a room's own rule may rest on it.
//
// A move he shows a turn before he makes it (ActionDef.ahead) can be stopped as he shows it, for the same card and the same
// spend: he Hesitates in the turn he would have made it. So such a move asks something in the turn it is told: this
// hand's symbol for him now, or for the case, trusting the next hand to hold one.
//
// Under the `bribe` rule (Every Man Has His Price) any other card may be spent on a man too, so often for each: the same
// spend, and he Hesitates. A room is not told of it, for he did not get what he asked. Unit: engine (U1).

import type { Action } from "../actions.ts";
import type { Answer } from "../content.ts";
import type { CardUid, EnemyUid } from "../ids.ts";
import type { EncSim } from "../rules.ts";
import type { EnemyState } from "../state.ts";
import type { CardSymbol } from "../symbols.ts";
import { hesitate } from "../ops/changeIntent.ts";
import { runFoeAnswered } from "../mechanic.ts";
import { actionDef, intentHidden, nextOf, patternOf } from "./intents.ts";
import { defOf, faceOf, touchable } from "./lookup.ts";
import { pushEffect, runPushed } from "./interpreter.ts";
import { dearestFirst, takeCard } from "./taken.ts";
import { spendLimit } from "./turn.ts";
import { deadSpendable } from "./drunk.ts";
import { effectiveSymbols, fireHook, firstSeen } from "./triggers.ts";
import { staticsOf } from "./in-force.ts";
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

/**
 * What stops the move this enemy shows for the turn after (ActionDef.ahead); null when he shows none, when nothing stops it,
 * and when it is stopped already. As the player knows it: nothing of a hidden intent, nor of a pick not yet rolled.
 */
export function earlyAnswerOf(es: EncSim, e: EnemyState): Extract<Answer, { readonly symbol: unknown }> | null {
  const pattern = patternOf(es.game, es, { actor: "enemy", uid: e.uid });
  if (e.nextStopped === true || e.intent === null || pattern?.actions.some((a) => a.ahead === true) !== true || intentHidden(es, e.uid)) return null;
  const id = !e.justIn ? nextOf(es, e) : e.intent.hesitate ? null : e.intent.action;
  if (id === null) return null;
  const { ahead, answer } = actionDef(pattern, id, es.run.difficulty);
  return ahead !== true || answer === undefined || "gold" in answer ? null : answer;
}

/** An answer at what it costs now: gold is dearer each time he has been paid. */
export const priced = (es: EncSim, uid: EnemyUid, a: Answer): Answer => ("gold" in a ? { ...a, gold: a.gold + a.more * (es.enc.paidOff?.[uid] ?? 0) } : a);

/** The one he takes in place of his price: the card he has his eye on this turn while you still hold it, and the dearest where he has his eye on none (state.ts `eyed`). */
function cardHeWants(es: EncSim): CardUid[] {
  const { eyed } = es.enc.turnState;
  if (eyed === undefined) return dearestFirst(es).slice(0, 1);
  return es.enc.piles.hand.filter((h) => h.uid === eyed).map((h) => h.uid);
}

/** The cards of the hand that show the answer's symbol, a wild included (rule 27); for a price in gold, the one he takes in its place, if he does. */
export function answeringCards(es: EncSim, a: Answer): CardUid[] {
  if ("gold" in a) return a.orCard === true ? cardHeWants(es) : [];
  const deadOk = deadSpendable(es);
  return es.enc.piles.hand
    .filter((h) => (deadOk || h.dead !== true) && defOf(es.game, es.run, h.uid).type !== "junk")
    .filter((h) => h.dead === true || effectiveSymbols(es, h.uid).some((s) => s === a.symbol || s === "wild" || a.symbol === "wild"))
    .map((h) => h.uid);
}

/** How often he can still be held by any card spent on him (the `bribe` rule): 0 for one just in, one who Hesitates, one nothing of yours reaches, and one who takes any card for something of his own. */
export function bribesLeft(es: EncSim, e: EnemyState): number {
  const times = staticsOf(es, "bribe").reduce((n, s) => n + s.times, 0);
  if (times === 0 || e.intent === null || e.intent.hesitate || e.justIn || !touchable(es).includes(e)) return 0;
  const own = answerOf(es, e);
  if (own !== null && !("gold" in own) && own.symbol === "wild") return 0;
  return Math.max(0, times - (es.enc.bribed?.[e.uid] ?? 0));
}

/** The cards of the hand he can be held with by the `bribe` rule, in hand order: any you may spend, but what he asks for himself, which costs none of its times. */
export function bribingCards(es: EncSim, e: EnemyState): CardUid[] {
  if (bribesLeft(es, e) === 0) return [];
  const a = answerOf(es, e), own = a === null ? [] : answeringCards(es, a);
  const deadOk = deadSpendable(es);
  return es.enc.piles.hand.filter((h) => (deadOk || h.dead !== true) && defOf(es.game, es.run, h.uid).type !== "junk" && !own.includes(h.uid)).map((h) => h.uid);
}

/** Every answer you can give this enemy now: a card each, in hand order, or the gold, and then the cards that would only hold him. */
export function answersTo(es: EncSim, e: EnemyState): Action[] {
  const held = spendLimit(es) < 1 ? [] : bribingCards(es, e).map((card): Action => ({ t: "answer", enemy: e.uid, card }));
  const own = ownAnswersTo(es, e);
  return held.length === 0 ? own : [...own, ...held];
}

/** What he asks for himself, as far as you can give it now. */
export function ownAnswersTo(es: EncSim, e: EnemyState): Action[] {
  const a = answerOf(es, e);
  if (a === null) return [];
  const cards = answeringCards(es, a).map((card): Action => ({ t: "answer", enemy: e.uid, card }));
  if ("gold" in a) return [...(es.run.gold >= a.gold ? [{ t: "answer", enemy: e.uid, card: null } as const] : []), ...cards];
  return spendLimit(es) < 1 ? [] : cards;
}

/** Every card you can give this enemy now for the move he shows for the turn after, in hand order. */
export function earlyAnswersTo(es: EncSim, e: EnemyState): Action[] {
  const a = spendLimit(es) < 1 ? null : earlyAnswerOf(es, e);
  return a === null ? [] : answeringCards(es, a).map((card): Action => ({ t: "answer", enemy: e.uid, card, ahead: true }));
}

/** The enemies who take this card now for the move they mean to make, where another card has you spend it (choose.ts): no spend of the turn's is asked for. */
export const takersOf = (es: EncSim, card: CardUid): readonly EnemyUid[] =>
  es.enc.enemies.filter((e) => {
    const a = answerOf(es, e);
    return (a !== null && !("gold" in a) && answeringCards(es, a).includes(card)) || bribingCards(es, e).includes(card);
  }).map((e) => e.uid);

/** Gives this enemy what stops him. `over`: a card spent past the turn's limit, which uses none of its spends. */
export function giveAnswer(es: EncSim, uid: EnemyUid, card: CardUid | null, ahead?: true, over = false): void {
  const { enc, run, log } = es;
  const e = enc.enemies.find((x) => x.uid === uid);
  if (e === undefined) throw new Error(`enemy ${uid} is not here`);
  const bribe = ahead !== true && card !== null && bribingCards(es, e).includes(card);
  const a = bribe ? null : ahead === true ? earlyAnswerOf(es, e) : answerOf(es, e);
  if (a === null && !bribe) throw new Error(`enemy ${uid} asks nothing now`);
  if (a !== null && "gold" in a && card !== null) {
    log.emit({ e: "answered", enemy: uid, card, gold: 0 });
    takeCard(es, card, uid, true);
    hesitate(es, uid);
    runFoeAnswered(es, uid);
    return;
  }
  if (a !== null && "gold" in a) {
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
  const shows: readonly CardSymbol[] = held.dead === true ? ["wild"] : effectiveSymbols(es, held.uid);
  if (!over) enc.turnState.answered = (enc.turnState.answered ?? 0) + 1;
  log.emit({ e: "answered", enemy: uid, card: held.uid, gold: 0, ...(ahead === true ? { ahead } : {}), ...(a?.does?.acts === true ? { acts: true as const } : {}), ...(bribe ? { bribe } : {}) });
  noteSpent(es, [held.uid]);
  putAway(es, held.uid);
  if (bribe) enc.bribed = { ...enc.bribed, [uid]: (enc.bribed?.[uid] ?? 0) + 1 };
  if (ahead === true) e.nextStopped = true;
  else {
    hesitate(es, uid);
    if (!bribe) runFoeAnswered(es, uid);
  }
  // As for a card spent on the case (mechanics case/spend.ts, step 6): the last pushed happens first. Regression (2026-12-24):
  // "Whenever you spend a boot card" did nothing for a boot spent on a man.
  const spent = faceOf(es.game, es.run, held.uid)?.spent ?? [];
  runPushed(es, () => {
    for (const waited of firstSeen(es, shows)) fireHook(es, { on: "symbolSpent" }, waited);
    fireHook(es, { on: "cardSpent", card: held.uid, paired, shows });
    if (spent.length > 0) pushEffect(es, spent, { source: { src: "card", card: held.uid, attack: false }, target: null, subject: { subj: "card", uid: held.uid }, paired }, null);
  });
}
