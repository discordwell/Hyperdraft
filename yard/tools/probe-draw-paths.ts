// Prints every draw operation in beast's content as a content path and its number (probe, draw lens).
import { game } from "../games/beast/content/index.ts";
const cards = (game.content as any).cards;
console.log("cards is", Array.isArray(cards) ? "array" : typeof cards, Object.keys(cards).length);
const DRAW_EVS = new Set(["draw", "drawByHype", "drawByBars", "drawByHeads", "drawByDrawn", "drawMore"]);
for (const [id, c] of Object.entries<any>(cards)) {
  for (const face of ["base", "upgraded"]) {
    const eff = c[face]?.effect ?? [];
    eff.forEach((o: any, i: number) => {
      if ((o.op === "mech" && DRAW_EVS.has(o.ev)) || o.op === "draw" || o.op === "topdeck" || o.op === "exhaustFromHand")
        console.log(`${c.name}\t${face}\tcards.${id}.${face}.effect.${i}\t${o.op}:${o.ev ?? ""}\t${o.n}`);
    });
  }
}
const relics = (game.content as any).relics;
console.log("relics is", Array.isArray(relics) ? "array" : typeof relics);
