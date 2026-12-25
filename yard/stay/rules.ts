import { game } from "./lib.ts";
import { lineRules } from "../games/only-skating/mechanics/line/words.ts";
import { debtRules } from "../games/only-skating/mechanics/debt/observe.ts";
for (const r of [...lineRules(), ...debtRules()] as any[]) console.log("-", r.id, ":", r.text);
