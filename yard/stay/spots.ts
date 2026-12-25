import { game } from "../games/only-skating/content/index.ts";
import { caseLineOf } from "../games/only-skating/mechanics/line/data.ts";
import { FIGHTS } from "../games/only-skating/content/keys.ts";
const by: any = {};
for (const [k, f] of Object.entries(FIGHTS) as any) { const c = caseLineOf(game, k as any) as any; if (!c) continue; const a = (by[f.act] ??= {}); const key = c.kinds.join("+"); (a[key] ??= []).push(k); }
for (const a of Object.keys(by)) { console.log("act", a); for (const k of Object.keys(by[a])) console.log("  ", k, by[a][k].length, by[a][k].join(" ")); }
