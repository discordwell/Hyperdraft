// The Dolan Brothers (fights.md 6): hit one of the two in your turn and not the other, and the other gets mad, there and
// then, so his swing grows as you look at it. Hit him as well before the turn is out, and he calms down again.

import type { EncSim, EnemyUid } from "@yard/core";
import { changeStacks } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Who has been hit this turn, and who got mad about it. */
type Row = { readonly hit: readonly EnemyUid[]; readonly mad: EnemyUid | null };
const row = (s: unknown): Row => (s as Row | null) ?? { hit: [], mad: null };
const grit = (es: EncSim): number => Number(roomOf(es).rule!["grit"]);

function struck(es: EncSim, w: Row, foe: EnemyUid): void {
  if (es.enc.phase !== "player" || w.hit.includes(foe)) return;
  const hit = [...w.hit, foe];
  if (w.mad === foe) {
    // The blow that calms him may have put him down.
    if (es.enc.enemies.some((e) => e.uid === foe && e.hp > 0)) changeStacks(es, { unit: "enemy", uid: foe }, "grit", -grit(es));
    return keep(es, { hit, mad: null });
  }
  const other = es.enc.enemies.find((e) => e.uid !== foe && !w.hit.includes(e.uid));
  if (other !== undefined) changeStacks(es, { unit: "enemy", uid: other.uid }, "grit", grit(es));
  keep(es, { hit, mad: other?.uid ?? null });
}

export const brothers: RoomRule = {
  id: "brothers",
  hooks: { turnStart: (es) => keep(es, { hit: [], mad: null }) },
  // A blow that puts one of them down is a hit on him too.
  afterFoeHit: (es, s, { foe, attack, lost }) => { if (attack && lost > 0) struck(es, row(s), foe); },
};
