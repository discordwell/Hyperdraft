// What everybody in the room is going to do until the limit is whole again.

import type { EncSim, EnemyUid, Game, GameState, IntentView } from "../../../packages/core/src/index.ts";
import { SCREEN_SEED, UNHURT, changeStacks, cloneState, createLog, encSim, endTurn, forecastTurn, planOf, redrawPiles } from "../../../packages/core/src/index.ts";
import { shifts } from "./deeds.ts";
import { now, set, turnNow, type Turn } from "./night.ts";

/** One turn to come: its name, and by foe what it does then, as the page draws this turn's (null: nothing it shows). A foe who is not there then is not in it. */
export type TurnAhead = { readonly turn: Turn; readonly foes: ReadonlyMap<EnemyUid, IntentView | null>; /** What one that was put off does after that in the same turn. */ readonly also: ReadonlyMap<EnemyUid, IntentView> };

/** The put-off move of everybody who makes it in this turn, read on a copy where it is the only one: with the Grit the first gives him. */
function putOff(game: Game, state: GameState, es: EncSim, first: ReadonlyMap<EnemyUid, IntentView | null>): ReadonlyMap<EnemyUid, IntentView> {
  const due = Object.entries(now(es).later ?? {}).filter(([, l]) => l.turn === es.enc.turn), also = new Map<EnemyUid, IntentView>();
  for (const [key, { move }] of due) {
    const uid = Number(key) as EnemyUid, does = first.get(uid) ?? null, there = es.enc.enemies.find((e) => e.uid === uid);
    if (there === undefined || there.intent === null || there.intent.hesitate) continue;
    const copy = encSim({ game, state: cloneState(state, game), log: createLog(false) }), foe = copy.enc.enemies.find((e) => e.uid === uid)!;
    foe.intent = { action: move as never, hesitate: false };
    for (const p of does?.parts ?? []) if (p.part === "status" && p.on === "self") changeStacks(copy, { unit: "enemy", uid }, p.status, p.stacks);
    set(copy, { later: {} });
    const then = planOf(copy, forecastTurn(copy)).actors.find((a) => a.uid === uid)?.intent ?? null;
    if (then !== null) also.set(uid, then);
  }
  return also;
}

/**
 * For every foe what it does as this turn ends and as each one after it does, up to the reset: this turn first, the dry turn last. It is
 * what happens if he does nothing till then, for it is played out on a copy that knows no more than he does; a blow that shuts a tap
 * changes it, and then this says the new thing. Empty between fights.
 */
export function ahead(game: Game, state: GameState): readonly TurnAhead[] {
  if (state.screen.screen !== "encounter" || state.screen.enc.outcome !== null) return [];
  const copy = cloneState(state, game);
  redrawPiles(copy, SCREEN_SEED);
  copy.run.hp += UNHURT;
  copy.run.maxHp += UNHURT;
  const es: EncSim = encSim({ game, state: copy, log: createLog(false) });
  const turns: TurnAhead[] = [];
  for (;;) {
    const { left } = now(es), foes = new Map<EnemyUid, IntentView | null>();
    for (const a of planOf(es, forecastTurn(es)).actors) if (a.uid !== null && a.arrival === null) foes.set(a.uid, shifts(es) ? null : a.intent);
    turns.push({ turn: turnNow(now(es)), foes, also: shifts(es) ? new Map() : putOff(game, copy, es, foes) });
    if (left <= 1) return turns;
    endTurn(es, "");
    if (es.enc.outcome !== null) return turns;
  }
}
