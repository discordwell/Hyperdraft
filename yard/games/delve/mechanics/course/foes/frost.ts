// Frost a foe leaves on blocks of its choosing (2026-12-22, the foes' rule 4): no card can be laid there in Wren's next
// turn, and it thaws as that Work ends. It is the course's (`CourseState.rime`), so it outlasts its foe.

import { workRules } from "../data.ts";
import { saltedNow } from "../ops/row.ts";
import { freeBlocks } from "../work.ts";
import type { FoeCtx } from "./foe.ts";

/** Freezes these blocks, those of them where nothing stands, and says so. The last free block never freezes: of all of them the leftmost stays open. None freezes while Sand the Blocks holds. */
export function freeze({ es, c, sign }: FoeCtx, blocks: readonly number[]): void {
  if (saltedNow(c)) return;
  const until = es.enc.turn + 1;
  const free = freeBlocks(c, until, workRules(es.game, c.place)).flatMap((f, b) => (f && !c.built.some((t) => t.at <= b && b < t.at + t.width) ? [b] : []));
  const struck = free.filter((b) => blocks.includes(b));
  const at = struck.length === free.length ? struck.slice(1) : struck;
  if (at.length === 0) return;
  const now = c.rime.until === until ? c.rime : { n: 0, until };
  c.rime = { ...now, n: now.n + at.length, at: [...(now.at ?? []), ...at] };
  for (const block of at) sign("frost", { block });
}
