// The Dolan Brothers (fights.md 6): hit one of the two in your turn and not the other, and the other gets mad, there and
// then, so his swing grows as you look at it. Hit him as well before the turn is out, and he calms down again.

import type { EncSim, EnemyUid } from "@yard/core";
import { changeStacks, trial } from "@yard/core";
import { runAtOnce } from "../../steps.ts";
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
    if (es.enc.enemies.some((e) => e.uid === foe)) changeStacks(es, { unit: "enemy", uid: foe }, "grit", -grit(es));
    return keep(es, { hit, mad: null });
  }
  const other = es.enc.enemies.find((e) => e.uid !== foe && !w.hit.includes(e.uid));
  if (other !== undefined) changeStacks(es, { unit: "enemy", uid: other.uid }, "grit", grit(es));
  keep(es, { hit, mad: other?.uid ?? null });
}

export const brothers: RoomRule = {
  id: "brothers",
  // Trial "dolans": the one who has just been told swings at his brother there and then, as hard as he is mad.
  stepFilled: (es, _s, step) => {
    if (!trial("dolans")) return;
    const { told, swing } = roomOf(es).rule as unknown as { told: Readonly<Record<string, readonly [string, string]>>; swing: number };
    const pair = told[step], him = es.enc.enemies.find((e) => e.enemy === pair?.[0]), brother = es.enc.enemies.find((e) => e.enemy === pair?.[1]);
    if (him === undefined || brother === undefined) return;
    runAtOnce(es, [{ op: "damage", amount: swing + (him.statuses.grit ?? 0), times: 1, target: { sel: "chosen" } }], { source: { src: "case" }, target: brother.uid, subject: null, paired: false });
  },
  hooks: { turnStart: (es) => keep(es, { hit: [], mad: null }) },
  foes: { hurt: (es, s, foe) => struck(es, row(s), foe), gone: (es, s, foe) => struck(es, row(s), foe) },
};
