// Frost on blocks a foe chooses (2026-12-22, the foes' rule 4), or on those she leaves empty with Freeze and Thaw (2026-12-24):
// no card can be laid there in Wren's next turn, and it thaws as that Work ends. It is the course's (`CourseState.rime`), so
// it outlasts its foe.

import type { EncSim } from "../../../../../packages/core/src/index.ts";
import type { CourseState } from "../../types.ts";
import { workRules } from "../data.ts";
import { saltedNow } from "../ops/row.ts";
import { goesBeside } from "../standing.ts";
import { freeBlocks } from "../work.ts";
import type { FoeCtx } from "./foe.ts";

/** Freezes these blocks, those of them where nothing stands, and gives them. The last free block never freezes: of all of them the leftmost stays open. None freezes while Salt the Ice holds. */
export function frozen(es: EncSim, c: CourseState, blocks: readonly number[]): readonly number[] {
  if (saltedNow(c)) return [];
  const until = es.enc.turn + 1, r = workRules(es.game, c.place);
  // As a Work ends, what goes beside the blocks has not left its own yet.
  const built = c.built.filter((t) => t.at < 0 || !goesBeside(r.data(t.card), r.t));
  const free = freeBlocks({ ...c, built }, until, r).flatMap((f, b) => (f && !built.some((t) => t.at <= b && b < t.at + t.width) ? [b] : []));
  const struck = free.filter((b) => blocks.includes(b));
  const at = struck.length === free.length ? struck.slice(1) : struck;
  if (at.length === 0) return [];
  const now = c.rime.until === until ? c.rime : { n: 0, until };
  c.rime = { ...now, n: now.n + at.length, at: [...(now.at ?? []), ...at] };
  return at;
}

/** A foe freezes these blocks (`frozen`), and says so. */
export function freeze({ es, c, sign }: FoeCtx, blocks: readonly number[]): void {
  for (const block of frozen(es, c, blocks)) sign("frost", { block });
}
