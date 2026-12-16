// DESIGN 6.6, parity with the reference game: at T2 and G2 every line of the parity tables is marked, `ours`,
// `changed` with how, or `absent` with why; a line with neither fails, and so does a mark that names a line no table
// read holds (a table that lost a line, or a game's own table not found). The tables are the reference game's and, where a
// game's theme names a second reference game, the game's own from its documents (T1-parity, 2026-12-08: the second
// game marked its founder's seventeen lines by hand because no check read its table). The marks are the game's
// bible's `screens.json`, which the story stage writes (reference/parity.ts). Its own group: the story group holds the
// fifteen rules of the story lint and nothing else.

import type { Manifest } from "../../../packages/core/node/manifest.ts";
import { ParityError, type ScreenMarks, marksPath, parityTablesOf, readMarks, strayMarks, unmarkedLines } from "../../reference/parity.ts";
import type { Check, Ctx } from "../types.ts";

/** What the check reads beyond the context: the game's manifest and its marks. A plant or a test gives its own. */
export type ParityCtx = Ctx & { readonly parity?: { readonly manifest?: Manifest; readonly marks?: ScreenMarks } };

const FIX = "mark the line in the game's bible/screens.json: ours, changed with how, or absent with why";
const STRAY_FIX = "put the line back in its table (a game's own is <docs>/research/parity.json), or correct or remove the mark in bible/screens.json";

const check: Check = {
  id: "parity.screen-list",
  rows: ["L5", "L80"],
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "a parity mark" },
  stages: ["T2", "G2"],
  plants: ["parity.unmarked-line", "parity.empty-affordances"],
  async run(_game, ctx) {
    const { readManifest } = await import("../../../packages/core/node/manifest.ts");
    const c = ctx as ParityCtx;
    const m = c.parity?.manifest ?? readManifest(ctx.gameId);
    let tables: ReturnType<typeof parityTablesOf>;
    try {
      tables = parityTablesOf(m);
    } catch (e) {
      if (!(e instanceof ParityError)) throw e;
      // A table that does not read is no line to mark against: the gate fails with it, never a pass on fewer lines.
      return { check: check.id, state: "fail", examined: 0, stamp: ctx.stamp, faults: [{ code: "parity.table-unread", path: e.message.split(": ")[0] ?? m.id, message: e.message, row: "L5", fix: "give each row of the table its screen, the affordances on it (one or more, none blank) and its words at rest" }], evidence: `a parity table did not read: ${e.message}` };
    }
    const lines = tables.reduce((n, t) => n + t.rows.length, 0);
    const from = tables.map((t) => `${t.from} (${t.rows.length})`).join(" and ");
    const marks = c.parity?.marks ?? readMarks(m);
    if ("missing" in marks)
      return { check: check.id, state: "fail", examined: 0, stamp: ctx.stamp, faults: [{ code: "parity.no-marks", path: marksPath(m.id), message: marks.missing, row: "L5", fix: FIX }], evidence: `no marks read against ${from}` };
    const open = unmarkedLines(tables, marks);
    // A mark for a line no table read holds: a table lost the line, or the game's own table was not found.
    const stray = strayMarks(tables, marks);
    const faults = [
      ...open.map((u) => ({ code: "parity.unmarked", path: `${u.table}: ${u.screen}`, message: u.why, row: "L5" as const, fix: FIX })),
      ...stray.map((u) => ({ code: "parity.stray-mark", path: `${u.table}: ${u.screen}`, message: u.why, row: "L5" as const, fix: STRAY_FIX })),
    ];
    return {
      check: check.id,
      state: faults.length === 0 ? "pass" : "fail",
      examined: lines,
      stamp: ctx.stamp,
      ...(faults.length > 0 ? { faults } : {}),
      evidence: `${lines - open.length} of ${lines} lines marked, from ${from}${stray.length > 0 ? `; ${stray.length} mark${stray.length > 1 ? "s" : ""} name${stray.length > 1 ? "" : "s"} a line no table read holds` : ""}`,
    };
  },
};

export default check;
