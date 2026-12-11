// A scene read against no line (ask T6-scene-line: both painted drafts of the third game's style stage moved their Act 1
// close out of the screens' folder, and nothing read it): the game's scenes (else the first game's intro pictures, read
// as scenes) against its references with every reading for scenes taken out. `art.screens` must fail them, never pass
// them unread.

import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";
import type { ArtCtx } from "../../checks/art/run.ts";
import { plantSource, screensSource } from "../../checks/art/run.ts";
import { scenesOf } from "./busy-scene.plant.ts";

const plant: Plant = {
  id: "art.scene-no-line",
  rows: ["L57"],
  what: "the game's scenes (else the first game's intro pictures) read against its references with no reading for scenes",
  async make(game, ctx) {
    const { referencesAt } = await import("../../../tools/art/check/game.ts");
    const at = (ctx as ArtCtx).refs ?? referencesAt(ctx.gameId);
    const raw = JSON.parse(readFileSync(at.file, "utf8")) as { picked?: Record<string, unknown> | null; accepted?: Record<string, unknown> | null };
    if (raw.picked) delete raw.picked["scenes"];
    if (raw.accepted) delete raw.accepted["scenes"];
    const file = join(mkdtempSync(join(tmpdir(), "yard-no-scene-line-")), "references.json");
    writeFileSync(file, JSON.stringify(raw));
    const planted = await plantSource(
      ctx,
      (runs, own) => {
        const f = scenesOf(runs, own, "art.scene-no-line");
        return { what: f.what, dir: f.dir, scenes: true, ...(f.only === null ? {} : { only: f.only }) };
      },
      screensSource,
    );
    const refs = { file, shown: `${at.shown}, its readings for scenes taken out`, from: at.from };
    return { game, ctx: { ...planted.ctx, refs } as ArtCtx };
  },
};

export default plant;
