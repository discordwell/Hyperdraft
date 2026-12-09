// DESIGN 6.6: a screen list that leaves one line of a parity table unmarked. The plant marks every line of the game's
// tables `ours`, then drops the mark of the last table's first line (the game's own table where it has one), so the
// red is that line and nothing else, on any game.

import { parityTablesOf } from "../../reference/parity.ts";
import type { ParityCtx } from "../../checks/parity/screen-list.check.ts";
import type { Plant } from "../../checks/types.ts";

const plant: Plant = {
  id: "parity.unmarked-line",
  rows: ["L5"],
  what: "one line of a parity table is marked neither present nor absent",
  make: async (game, ctx) => {
    const { readManifest } = await import("../../../packages/core/node/manifest.ts");
    const c = ctx as ParityCtx;
    const manifest = c.parity?.manifest ?? readManifest(ctx.gameId);
    const tables = parityTablesOf(manifest);
    const dropped = tables[tables.length - 1]!;
    const marks = tables.flatMap((t) => t.rows.map((r) => ({ table: t.from, screen: r.screen, mark: "ours" as const }))).filter((x) => !(x.table === dropped.from && x.screen === dropped.rows[0]!.screen));
    const planted: ParityCtx = { ...ctx, parity: { manifest, marks: { marks } } };
    return { game, ctx: planted };
  },
};

export default plant;
