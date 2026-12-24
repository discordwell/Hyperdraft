// What stands between a man and his fall: his health, less what the symbols laid on him are worth (mechanics case/lays.ts;
// what is laid and what is hit add up). Every price a leaf puts on a foe's health reads it here.

import type { CaseProgress, EnemyId } from "@yard/core";

export function healthLeft(progress: CaseProgress, e: { readonly enemy: EnemyId; readonly hp: number }): number {
  for (const b of progress.beats)
    for (const s of b.steps) {
      if (s.filled) continue;
      const [fall] = s.def.goals;
      if (fall.goal !== "defeat" || fall.enemy !== e.enemy) continue;
      for (const g of s.def.goals) if (g.goal === "symbols" && g.worth !== undefined) return Math.max(0, e.hp - s.placed * g.worth);
    }
  return e.hp;
}
