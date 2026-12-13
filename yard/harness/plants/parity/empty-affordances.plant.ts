// A game's own parity table with a row that marks nothing on its screen (ask T1-parity-empty, 2026-12-13): the sixth
// game's verifier planted "affordances: []" and a blank affordance in a copy of its table, and both loaded. The plant
// gives the game a documents folder outside the repository whose parity.json holds one good row and one with an empty
// list. parity.screen-list must fail it, never mark against fewer lines.

import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { ParityCtx } from "../../checks/parity/screen-list.check.ts";
import type { Plant } from "../../checks/types.ts";

const plant: Plant = {
  id: "parity.empty-affordances",
  rows: ["L5"],
  what: "the game's own parity table holds a row whose affordances are an empty list",
  make: async (game, ctx) => {
    const { readManifest } = await import("../../../packages/core/node/manifest.ts");
    const c = ctx as ParityCtx;
    const manifest = c.parity?.manifest ?? readManifest(ctx.gameId);
    const root = mkdtempSync(join(tmpdir(), "yard-plant-parity-"));
    const docs = "docs/yard/planted";
    mkdirSync(join(root, docs, "research"), { recursive: true });
    const row = (screen: string, affordances: string[]) => ({ screen, affordances, words_at_rest: "none", serves: "a planted line", source: "the plant", checked: "2026-12-13" });
    writeFileSync(join(root, docs, "research", "parity.json"), `${JSON.stringify({ meta: { game: "a planted founder" }, screens: { rows: [row("Title", ["start a run"]), row("Map", [])] } }, null, 1)}\n`);
    const planted: ParityCtx = { ...ctx, parity: { manifest: { ...manifest, root, docs }, marks: { marks: [] } } };
    return { game, ctx: planted };
  },
};

export default plant;
