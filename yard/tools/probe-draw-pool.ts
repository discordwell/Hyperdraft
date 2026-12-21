// Prints every beast card whose words draw, with its words, rarity, Loud and keywords, on both faces (probe, draw lens).
import { game } from "../games/beast/content/index.ts";
import { cageCardText } from "../games/beast/mechanics/cage/words.ts";
const cards = (game.content as any).cards;
const DRAW_EVS = new Set(["draw", "drawByHype", "drawByBars", "drawByHeads", "drawByDrawn", "drawMore"]);
for (const [id, c] of Object.entries<any>(cards)) {
  const draws = ["base", "upgraded"].some((f) => (c[f]?.effect ?? []).some((o: any) => o.op === "mech" && DRAW_EVS.has(o.ev)));
  if (!draws) continue;
  for (const f of ["base", "upgraded"]) {
    let words = "";
    try { words = cageCardText(game, c, f === "upgraded" ? 1 : 0) ?? ""; } catch (e) { words = `(words: ${String(e).slice(0, 80)})`; }
    console.log(`${c.name}\t${f}\t${c.rarity}\t${(c[f].keywords ?? []).join(",")}\t${c.fenceOnly ? "Nan's shelf only" : ""}\t${words}`);
  }
}
