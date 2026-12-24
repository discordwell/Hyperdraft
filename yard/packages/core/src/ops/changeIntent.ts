// The `changeIntent` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Rule 56: each named enemy's shown intent becomes Hesitate; its pattern cursor is untouched. The Scene's never (rule 49).
// Text, for example: make an enemy Hesitate; make every enemy Hesitate (V17)

import type { ActionId, EnemyUid } from "../ids.ts";
import type { EncSim, OpModule } from "../rules.ts";
import { selectEnemies } from "../engine/interpreter.ts";
import { namedPhrase } from "../text/grammar.ts";

/**
 * Rule 56: the enemy's shown intent becomes Hesitate, its pattern cursor untouched: it loses its next move. A verb a
 * module calls too (X4b; delve's night thing shying from a light). False when it had no intent or hesitates already.
 */
export function hesitate(es: EncSim, uid: EnemyUid): boolean {
  const intent = es.enc.enemies.find((e) => e.uid === uid)?.intent;
  if (intent === null || intent === undefined || intent.hesitate) return false;
  intent.hesitate = true;
  es.log.emit({ e: "intent", actor: uid, action: intent.action, hesitate: true });
  return true;
}

/**
 * The enemy shows another of its moves in place of the one it shows, and makes that one at its turn; its pattern cursor is
 * untouched, and a turn lost to a Hesitate stays lost. A verb a module calls for a foe whose rule changes its mind in the
 * middle of a turn (beast and delve, 2026-12-22; its `FoeRules.move` answers for the turns to come). False when it has no
 * move to show or shows that one. `how`: what the event says of it.
 */
export function showMove(es: EncSim, uid: EnemyUid, action: ActionId, how: { readonly goaded?: true } = {}): boolean {
  const intent = es.enc.enemies.find((e) => e.uid === uid)?.intent;
  if (intent === null || intent === undefined || intent.action === action) return false;
  intent.action = action;
  es.log.emit({ e: "intent", actor: uid, action, hesitate: intent.hesitate, ...how });
  return true;
}

/**
 * A move lost to a Hesitate is the enemy's again, the one it showed. A verb a module calls for a foe held still only while
 * something lasts (beast's SCP-173, that moves once he looks away; 2026-12-22). False when it has lost none.
 */
export function resume(es: EncSim, uid: EnemyUid): boolean {
  const intent = es.enc.enemies.find((e) => e.uid === uid)?.intent;
  if (intent === null || intent === undefined || !intent.hesitate) return false;
  intent.hesitate = false;
  es.log.emit({ e: "intent", actor: uid, action: intent.action, hesitate: false, again: true });
  return true;
}

/**
 * The move an enemy shows is its next one too, lost or not, and its order goes on from there. A verb a module calls as the
 * turn ends (beast's SCP-173, that does not even wind up while he looks; 2026-12-22). False when it shows none.
 */
export function showAgain(es: EncSim, uid: EnemyUid): boolean {
  const e = es.enc.enemies.find((x) => x.uid === uid);
  if (e === undefined || e.intent === null) return false;
  e.cursor.first = [e.intent.action, ...(e.cursor.first ?? [])];
  return true;
}

/**
 * What an enemy shows on its next turns: these moves, `turns` times over, before its order goes on from where it stood. One
 * that moves more than once a turn has a move of each of its times in `moves`. Turns it was to do them in already count, so
 * two that ask the same of one turn are one. A verb a module calls once the foes have acted, and before they show what is
 * next (`hooks.foesDone`): called sooner, a foe that moves again would make the move in the same turn.
 */
export function showsNext(es: EncSim, uid: EnemyUid, moves: readonly ActionId[], turns: number): void {
  const e = es.enc.enemies.find((x) => x.uid === uid);
  if (e === undefined || moves.length === 0) return;
  const first = e.cursor.first ?? [];
  let there = 0;
  while (there < turns && moves.every((m, i) => first[there * moves.length + i] === m)) there += 1;
  const more = Array.from({ length: turns - there }, () => moves).flat();
  if (more.length > 0) e.cursor.first = [...more, ...first];
}

export const changeIntent: OpModule<"changeIntent"> = {
  execute(op, ctx, es) {
    for (const uid of selectEnemies(es, op.target, ctx)) hesitate(es, uid);
  },
  text(op, tc) {
    const whose = op.target.sel === "allEnemies" ? "every enemy" : op.target.sel === "named" ? namedPhrase(tc, op.target, "every") : "an enemy";
    return `make ${whose} Hesitate`;
  },
};
