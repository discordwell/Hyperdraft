// Intake (DESIGN 1.4, steps 2 to 4): the judge restates the message and marks each remark; the code binds each by
// 1.5's table. Nothing here writes: apply.ts records the message, writes the rows and appends the late notes.

import { STAGES } from "../graph.ts";
import type { LedgerRow } from "../ledger/schema.ts";
import { bind, forbidden } from "./rules.ts";
import type { IntakeResult, Judge, JudgeContext, Message } from "./types.ts";

export const contextFor = (game: string, rows: readonly LedgerRow[]): JudgeContext => ({
  game,
  everyGame: rows.filter((r) => r.scope === "every-game"),
  stages: STAGES.map((s) => s.id),
});

export async function intake(message: Message, judge: Judge, rows: readonly LedgerRow[]): Promise<IntakeResult> {
  const ctx = contextFor(message.game, rows);
  const reading = await judge.read(message, ctx);
  const date = message.at.slice(0, 10);
  const bound = reading.remarks.map((r) => bind(r, message.game, date));
  for (const b of bound) {
    const wrong = forbidden(b.row);
    // bind() makes none of these; a fault here is intake's own bug, never the judge's reading.
    if (wrong.length > 0) throw new Error(`intake bound "${b.row.rule}" against DESIGN 1.5: ${wrong.join("; ")}`);
  }
  const known = new Set(ctx.everyGame.map((r) => r.id));
  const conflicts = reading.remarks.flatMap((r) => r.conflicts.filter((id) => known.has(id)).map((row) => ({ remark: r.rule, row })));
  return { judge: judge.id, restate: reading.restate, bound, conflicts };
}
