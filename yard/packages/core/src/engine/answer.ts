// Answering an enemy (docs/yard/four-dollars/fights.md, part 8): an action of his may name what stops it, a symbol or a
// price in gold (content ActionDef.answer). Given that in your turn, he Hesitates (rule 57). A card is pitched at him: it
// uses one of the turn's spends, gives the case nothing and counts for neither Hunch nor the Floor, and its Spent: text
// happens. Unit: engine (U1).

import type { Action } from "../actions.ts";
import type { Answer } from "../content.ts";
import type { CardUid, EnemyUid } from "../ids.ts";
import type { EncSim } from "../rules.ts";
import type { EnemyState } from "../state.ts";
import { hesitate } from "../ops/changeIntent.ts";
import { actionDef, intentHidden, patternOf } from "./intents.ts";
import { defOf, faceOf } from "./lookup.ts";
import { runEffect } from "./interpreter.ts";
import { spendLimit } from "./turn.ts";
import { deadSpendable } from "./drunk.ts";
import { effectiveSymbols } from "./triggers.ts";
import { toDiscard } from "./zones.ts";

/** What stops the action this enemy shows, at its price now; null when nothing does, or he is not about to act. */
export function answerOf(es: EncSim, e: EnemyState): Answer | null {
  if (e.intent === null || e.intent.hesitate || e.justIn || intentHidden(es, e.uid)) return null;
  const a = actionDef(patternOf(es.game, es, { actor: "enemy", uid: e.uid }), e.intent.action, es.run.difficulty).answer;
  if (a === undefined) return null;
  return "gold" in a ? { gold: a.gold + a.more * (es.enc.paidOff?.[e.uid] ?? 0), more: a.more } : a;
}

/** The cards of the hand that show the answer's symbol, a wild included (rule 27); none for a price in gold. */
export function answeringCards(es: EncSim, a: Answer): CardUid[] {
  if ("gold" in a) return [];
  const deadOk = deadSpendable(es);
  return es.enc.piles.hand
    .filter((h) => (deadOk || h.dead !== true) && defOf(es.game, es.run, h.uid).type !== "junk")
    .filter((h) => h.dead === true || effectiveSymbols(es, h.uid).some((s) => s === a.symbol || s === "wild"))
    .map((h) => h.uid);
}

/** Every answer you can give this enemy now: a card each, in hand order, or the gold. */
export function answersTo(es: EncSim, e: EnemyState): Action[] {
  const a = answerOf(es, e);
  if (a === null) return [];
  if ("gold" in a) return es.run.gold >= a.gold ? [{ t: "answer", enemy: e.uid, card: null }] : [];
  return spendLimit(es) < 1 ? [] : answeringCards(es, a).map((card) => ({ t: "answer", enemy: e.uid, card }));
}

export function giveAnswer(es: EncSim, uid: EnemyUid, card: CardUid | null): void {
  const { enc, run, log } = es;
  const e = enc.enemies.find((x) => x.uid === uid);
  const a = e === undefined ? null : answerOf(es, e);
  if (a === null) throw new Error(`enemy ${uid} asks nothing now`);
  if ("gold" in a) {
    run.gold -= a.gold;
    enc.goldPaid = (enc.goldPaid ?? 0) + a.gold;
    enc.paidOff = { ...enc.paidOff, [uid]: (enc.paidOff?.[uid] ?? 0) + 1 };
    log.emit({ e: "answered", enemy: uid, card: null, gold: a.gold });
    log.emit({ e: "gold", delta: -a.gold, after: run.gold });
    hesitate(es, uid);
    return;
  }
  const held = enc.piles.hand.find((h) => h.uid === card);
  if (held === undefined) throw new Error(`card ${card} is not in the hand`);
  const paired = held.paired;
  enc.turnState.answered = (enc.turnState.answered ?? 0) + 1;
  log.emit({ e: "answered", enemy: uid, card: held.uid, gold: 0 });
  enc.spent = (enc.spent ?? 0) + 1;
  toDiscard(es, held.uid);
  hesitate(es, uid);
  const spent = faceOf(es.game, es.run, held.uid)?.spent ?? [];
  if (spent.length > 0) runEffect(es, spent, { source: { src: "card", card: held.uid, attack: false }, target: null, subject: { subj: "card", uid: held.uid }, paired }, null);
}
