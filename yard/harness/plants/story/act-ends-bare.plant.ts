// Default 8 (B 5.14: "cutscenes in between acts, both to cap off the previous act and to provide motivation for the new
// act"), on the built content: the first seam whose acts have both loses the closing of the act that ends and the
// opening of the next. The seam reader reads them from the content (HI-A, 2026-12-09); `story.seams` must say they are
// missing.

import type { Plant } from "../../checks/types.ts";
import type { Game } from "../../checks/types.ts";
import { onContent } from "./base.ts";

/** The game with its first seam's closing and opening taken out, or null when no seam has both. */
function bare(game: Game): Game | null {
  const acts = game.content.acts;
  const i = acts.findIndex((a, j) => j + 1 < acts.length && (a.closing ?? []).length > 0 && (acts[j + 1]!.opening ?? []).length > 0);
  if (i < 0) return null;
  const next = acts.map((a, j) => (j === i ? { ...a, closing: [] } : j === i + 1 ? { ...a, opening: [] } : a));
  return { ...game, content: { ...game.content, acts: next as unknown as typeof acts } };
}

const plant: Plant = {
  id: "story.act-ends-bare",
  rows: ["B5.14-seams"],
  what: "on the built content, the first seam whose acts have both loses the closing cutscene of the act that ends and the opening cutscene of the next",
  make: (game, ctx) => onContent(game, ctx, bare),
};

export default plant;
