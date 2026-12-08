// A batch the art check can read only in part (T6 round 1's referee, finding F1; ask T6-partial). A style draft saves
// its pictures by figure and pose (`wren.idle.png`), not by the catalog's names, so the check placed two of a
// draft's 28 pictures, read its hue on those two and its busyness on no plate, and passed it. Here the game's kept
// finals keep two cast pictures under their own names and every other picture is read under a draft's name (its
// catalog kind dropped). `art.hue-spread` and `art.vibrancy-and-busyness` must fail it and name each such picture.
// The second game's own copy of the defect is `art-runs/yard-delve/plants/partial-read/batch` (tools/art/check tests).

import { readdirSync } from "node:fs";
import type { Plant } from "../../checks/types.ts";
import { GROUP, parseName } from "../../../tools/art/check/batch.ts";
import { plantSource } from "../../checks/art/run.ts";

/** A draft's name for a catalog file name: its kind dropped (`char.wren.idle` is `wren.idle`), so the check cannot place it. */
export function draftName(file: string): string {
  const rest = file.split(".").slice(1).join(".");
  return rest !== "" && parseName(rest).kind === "other" ? rest : `draft.${file}`;
}

const plant: Plant = {
  id: "art.partial-read",
  rows: ["P10"],
  what: "the game's kept finals with all but two cast pictures saved under a style draft's names; the art check reads two and must fail the batch and name the rest",
  make: async (game, ctx) => ({
    game,
    ...(await plantSource(ctx, (_, own) => {
      const names = [...new Set(readdirSync(own.dir).filter((f) => /\.(png|webp|jpe?g)$/i.test(f)).map((f) => f.replace(/\.(png|webp|jpe?g)$/i, "")))].sort();
      const kept = names.filter((n) => GROUP[parseName(n).kind] === "cast").slice(0, 2);
      const rename = Object.fromEntries(names.filter((n) => !kept.includes(n)).map((n) => [n, draftName(n)]));
      return { ...own, what: `${own.what}, all but ${kept.join(" and ")} under a draft's names`, rename };
    })),
  }),
};

export default plant;
