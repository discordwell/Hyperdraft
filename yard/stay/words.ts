import { POOL } from "../games/only-skating/mechanics/line/cards.ts";
import { clauseWords } from "../games/only-skating/mechanics/line/effects.ts";
for (const k of process.argv.slice(2)) { const p: any = (POOL as any)[k]; for (const t of [0, 1]) console.log(k + (t ? "+" : ""), "|", (p.fx?.[t] ?? []).map((c: any) => clauseWords(c, p.style === true)).join(" "), p.snap?.[t] ? "[Snap]" : ""); }
