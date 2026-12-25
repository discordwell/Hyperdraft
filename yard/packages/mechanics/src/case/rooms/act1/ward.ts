// Visiting Hours (fights.md 17): every card you play is a noise, 1 on the step that wakes the ward. More of them in a turn
// than there are visitors, and they stand still that turn (their own move asks the same, as the condition `busy`).

import type { EncSim, EnemyUid } from "@yard/core";
import { enemyDef, hesitate, progressSteps, resume } from "@yard/core";
import { putOn } from "../../spend.ts";
import { settle } from "../../steps.ts";
import { keep } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

const need = (es: EncSim): number => es.enc.enemies.length + 1;
const noisy = (es: EncSim): boolean => es.enc.turnState.played >= need(es);

/** Who stands still for the noise though no move of his asks after it: somebody who came along with them. */
type Hushed = { readonly turn: number; readonly who: readonly EnemyUid[] };

const asks = (es: EncSim, enemy: Parameters<typeof enemyDef>[1]): boolean =>
  (enemyDef(es.game.content, enemy).pattern?.actions ?? []).some((a) => a.effect.some((op) => op.op === "if" && op.cond.cond === "busy"));

/** Read after each card and as they come and go: one more of them, and it is no noise any longer. */
function hush(es: EncSim, was: Hushed | null): void {
  const s = was?.turn === es.enc.turn ? was : { turn: es.enc.turn, who: [] };
  const loud = noisy(es);
  const others = es.enc.enemies.filter((e) => !e.justIn && !asks(es, e.enemy));
  const who = loud ? [...s.who, ...others.filter((e) => hesitate(es, e.uid)).map((e) => e.uid)] : [];
  if (!loud) for (const uid of s.who) resume(es, uid);
  if (who.length !== s.who.length || was?.turn !== s.turn) keep(es, { turn: s.turn, who });
}

export const ward: RoomRule<Hushed | null> = {
  id: "ward",
  hooks: {
    cardDone: (es, s) => {
      hush(es, s);
      // The ward hears it, wherever he has marked that his symbols go first, and he stays where he is.
      const step = progressSteps(es.enc.progress).find((x) => !x.filled);
      if (step === undefined) return;
      putOn(es, step, 1);
      settle(es);
    },
    turnEnd: hush,
  },
  foes: { gone: (es, s) => hush(es, s) },
  observe: (es) => {
    const n = need(es), more = Math.max(0, n - es.enc.turnState.played);
    return { short: more === 0 ? "They stand still" : `${more} more ${more === 1 ? "card" : "cards"}, and they stop`, sign: more === 0 ? { done: true } : { n: more } };
  },
};
