import { POOL } from "../games/only-skating/mechanics/line/cards.ts";
import { clauseWords } from "../games/only-skating/mechanics/line/effects.ts";
import { PART_ROWS } from "../games/only-skating/mechanics/line/parts.ts";
import { LINE_TUNING } from "../games/only-skating/mechanics/line/tuning.ts";
for (const [k, p] of Object.entries(POOL as any) as any[]) { const w = [0, 1].map((t) => (p.fx?.[t] ?? p.fx?.[0] ?? []).map((c: any) => clauseWords(c, p.style === true)).join(" ") + (p.snap?.[t] ? " [Snap]" : "")); console.log(`${k} (${p.rarity}, ${p.cost}) ${w[0]}${w[1] === w[0] ? "" : " // " + w[1]}`); }
console.log("\nPARTS"); for (const [k, r] of Object.entries(PART_ROWS as any) as any[]) console.log(`${k}: ${r.says(LINE_TUNING.parts, LINE_TUNING)}`);
