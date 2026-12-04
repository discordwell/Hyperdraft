// Questions about content that more than one package asks: every operation
// inside an effect, and every enemy type a case can bring.

import type { CaseDef, Content, EnemySlot, PatternDef, StepDef } from "./content.ts";
import type { EnemyId } from "./ids.ts";
import type { Effect, Op, Trigger } from "./ops.ts";

/** Every operation in an effect, depth first, with those inside `if`, `delay` and a rewritten step's on-fill effect. */
export function opsIn(effect: Effect): Op[] {
  const out: Op[] = [];
  const walk = (e: Effect): void => {
    for (const op of e) {
      out.push(op);
      if (op.op === "if") {
        walk(op.then);
        walk(op.else);
      } else if (op.op === "delay") walk(op.effect);
      else if (op.op === "rewriteStep") walk(op.to.onFill);
    }
  };
  walk(effect);
  return out;
}

const patternEffects = (p: PatternDef | null): Effect[] => (p === null ? [] : p.actions.map((a) => a.effect));
const triggerEffects = (ts: readonly Trigger[]): Effect[] => ts.map((t) => t.effect);
const stepEffects = (s: StepDef): Effect[] => [s.onFill];

/** Every effect a case holds: its Scene, steps, optional step, rival and on-close effect. */
export function caseEffects(def: CaseDef): Effect[] {
  return [
    ...patternEffects(def.scene.pattern),
    ...def.steps.flatMap(stepEffects),
    ...(def.optional === null ? [] : [def.optional.reward]),
    ...(def.rival === null ? [] : [def.rival.result]),
    def.onClose,
  ];
}

/** Every enemy slot of a case: its first wave, then its later waves in order (rule 176). */
export function caseSlots(def: CaseDef): EnemySlot[] {
  return [...def.enemies, ...def.waves.flatMap((w) => w.enemies)];
}

/** Every enemy type a case can bring: its waves' slots, and every summon in its effects and in the patterns and triggers of the enemies it brings. */
export function enemiesOfCase(content: Content, def: CaseDef): ReadonlySet<EnemyId> {
  const found = new Set<EnemyId>();
  const scan = (effects: readonly Effect[]): void => {
    for (const e of effects) for (const op of opsIn(e)) if (op.op === "summon") add(op.enemy);
  };
  const add = (id: EnemyId): void => {
    if (found.has(id)) return;
    found.add(id);
    const enemy = content.enemies[id];
    if (enemy !== undefined) scan([...patternEffects(enemy.pattern), ...triggerEffects(enemy.triggers)]);
  };
  for (const slot of caseSlots(def)) add(slot.enemy);
  scan(caseEffects(def));
  return found;
}
