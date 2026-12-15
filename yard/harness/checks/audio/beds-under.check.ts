// Every page a run reaches has a bed under it (LN202, the owner 2026-12-13: "we should have audio for all the games, by
// the way: ambient soundtracks"). A census, read off the game's own sound table (packages/shell/src/game.ts GameAudio,
// as hear.tsx reads it): each kind of page in each act, in a boss's fight and out of one, whose bed the table names none
// of or names one it does not hold, and each page of the game's frames whose bed the table names none of. A game with no
// table it can play is one entry.

import type { Check, Verdict } from "../types.ts";
import { heardOf } from "./heard-of.ts";

const check: Check = {
  id: "audio.beds-under",
  rows: ["LN202"],
  level: "engine",
  cls: "advisory",
  holds: { stage: false, why: "a list of beds under pages" },
  stages: ["G5", "J1"],
  plants: ["audio.bed-missing"],
  async run(game, ctx): Promise<Verdict> {
    const h = await heardOf(ctx, game.content.acts.length);
    if ("state" in h) return { check: check.id, state: h.state, examined: 0, stamp: ctx.stamp, evidence: h.why };
    if (h.heard.kind !== "read") return { check: check.id, state: "pass", examined: 1, stamp: ctx.stamp, entries: [{ path: `${ctx.gameId}: no page has a bed (its client gives no sound table the shell plays)` }], evidence: "no sound table" };
    const where = (b: { readonly page: string; readonly act: number | null; readonly boss: boolean }) => `${b.page}, act ${b.act ?? "none"}${b.boss ? ", a boss's fight" : ""}`;
    const entries = [
      ...h.heard.census.filter((b) => !b.held).map((b) => ({ path: b.wants === null ? `${where(b)}: no bed` : `${where(b)}: the bed ${b.wants}, which the table does not hold` })),
      ...h.heard.pages.filter((p) => p.wants === null).map((p) => ({ path: `${p.frame}, ${where(p)}: no bed` })),
    ];
    return { check: check.id, state: "pass", examined: h.heard.census.length + h.heard.pages.length, stamp: ctx.stamp, entries, evidence: `${h.heard.census.length} pages of the table (every kind, in ${game.content.acts.length} acts) and ${h.heard.pages.length} pages of the game's frames; ${entries.length} without a bed` };
  },
};

export default check;
