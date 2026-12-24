// The people an enemy lives on (docs/yard/four-dollars/fights.md, 54; content StepDef `life`): each is a step of the case
// and a part of his health. Unit: engine (U1).

import type { Life } from "../content.ts";
import type { EncSim } from "../rules.ts";
import type { EnemyState, StepState } from "../state.ts";
import { progressSteps } from "../query.ts";

/** Whoever lives on them, while he stands. */
export const livesOn = (es: EncSim, life: Life): EnemyState | null => es.enc.enemies.find((e) => e.enemy === life.enemy) ?? null;

/**
 * What can still be dealt him before this one is gone: 0 once it has been, or he is dead of it. Null for one who is not
 * next (another comes before them), who is safe, or whom nobody lives on.
 */
export function lifeLeft(es: EncSim, s: StepState): number | null {
  const life = s.def.life;
  if (life === undefined || s.filled || progressSteps(es.enc.progress).find((x) => !x.filled && x.def.life?.enemy === life.enemy) !== s) return null;
  const e = livesOn(es, life);
  return e === null ? 0 : Math.max(0, e.hp - (e.maxHp - life.each));
}

/** One of them leaves his health, with what is theirs of it (`home`), or with nothing left of it. */
export function lifeLeaves(es: EncSim, life: Life, home: boolean): void {
  const e = livesOn(es, life);
  if (e === null) return;
  e.maxHp -= life.each;
  if (!home) return;
  e.hp -= life.each;
  es.log.emit({ e: "hp", unit: { unit: "enemy", uid: e.uid }, delta: -life.each, after: e.hp, cause: "damage" });
}
