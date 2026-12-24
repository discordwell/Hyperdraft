// A game whose operations report who ran them, for the screen-truth property
// tests: every event is tagged with the source of the operation that emitted
// it (a card, an enemy, the Scene, a relic's trigger, ...), and a hit with the
// statuses of the hitter and the target as the hit was worked out.

import type { EffectSource, EncSim, EventLog, Game, GameEvent, Op, OpRegistry, Statuses } from "@yard/core";
import { selectUnits, staticTotal, statusesOf } from "@yard/core";

export type Tagged = {
  readonly e: GameEvent;
  /** The source of the innermost operation running as it was emitted; null outside any operation (a play's start and end, a choice answered). */
  readonly by: EffectSource | null;
  /** The innermost operation running. */
  readonly op: Op | null;
  /**
   * As that operation started: your statuses, its one target's statuses (null for none or several), every card a scry
   * could reveal (rule 90: the unseen pile and the discard pile), every card a draw could reach, and the scry bonus of
   * statics with a condition that held (F1: Shiner, Shot Glass).
   */
  readonly at: { readonly you: Statuses; readonly target: Statuses | null; readonly revealable: number; readonly drawable: number; readonly scryWhen: number } | null;
};

/** An operation as it started to run; `seq`, how many events were tagged before it, since the last take. */
export type Started = { readonly by: EffectSource; readonly op: Op; readonly at: NonNullable<Tagged["at"]>; readonly seq: number };

/** `take` hands over the events tagged since the last take, and the operations started since then. */
export type Instrumented = { readonly game: Game; readonly log: EventLog; take(): Tagged[]; started(): Started[] };

export function instrument(base: Game): Instrumented {
  const running: Started[] = [];
  let tagged: Tagged[] = [];
  let starts: Started[] = [];
  const ops = Object.fromEntries(
    Object.entries(base.rules.ops).map(([kind, mod]) => {
      const m = mod as { readonly execute: (op: Op, ctx: Parameters<OpRegistry["damage"]["execute"]>[1], es: EncSim) => void; readonly text: unknown };
      return [
        kind,
        {
          ...m,
          execute(op: Op, ctx: Parameters<OpRegistry["damage"]["execute"]>[1], es: EncSim) {
            const targets = "target" in op && op.target !== undefined ? selectUnits(es, op.target as never, ctx) : [];
            const only = targets.length === 1 ? targets[0]! : null;
            const p = es.enc.piles;
            // A case that deals its cards once (CaseDef `dealt`) never shuffles what was played back in, nor does a turn a card played once in it (rule 196).
            const again = es.game.content.cases[es.enc.caseId]?.dealt === undefined ? p.discard.filter((uid) => es.enc.turnState.out?.includes(uid) !== true).length : 0;
            const scryWhen = staticTotal(es, "scryBonus") - staticTotal(es, "scryBonus", "unseen");
            const at = { you: { ...es.enc.player.statuses }, target: only === null ? null : { ...statusesOf(es, only) }, revealable: p.unseen.length + again, drawable: p.window.length + p.unseen.length + again, scryWhen };
            running.push({ by: ctx.source, op, at, seq: tagged.length });
            starts.push({ by: ctx.source, op, at, seq: tagged.length });
            try {
              m.execute(op, ctx, es);
            } finally {
              running.pop();
            }
          },
        },
      ];
    }),
  ) as unknown as OpRegistry;
  const log: EventLog = {
    enabled: true,
    emit(e) {
      const top = running[running.length - 1];
      tagged.push({ e, by: top?.by ?? null, op: top?.op ?? null, at: top?.at ?? null });
    },
    retract(e) {
      const at = tagged.findLastIndex((t) => t.e === e);
      if (at !== -1) tagged.splice(at, 1);
    },
    open() {},
    close() {},
    take: () => [],
  };
  return {
    game: { content: base.content, rules: { ...base.rules, ops } },
    log,
    take() {
      const out = tagged;
      tagged = [];
      return out;
    },
    started() {
      const out = starts;
      starts = [];
      return out;
    },
  };
}
