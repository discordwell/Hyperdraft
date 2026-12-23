const Y = process.env.YARD + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
import { readFileSync } from "node:fs";
for (const f of process.argv.slice(2)) { const st = JSON.parse(readFileSync(process.env.HOME + `/moth-tools/states/${f}.json`, "utf8")); st.contentHash = game.contentHash ?? st.contentHash; const o = core.observe(game, st); console.log(f, o.screen.energy, JSON.stringify(o.screen.hand[0])); for (const h of o.screen.hand) console.log("  ", h.name, h.cost, h.text); }
