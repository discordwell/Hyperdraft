// node lit.ts DIR: the lights a lantern has as each fight of Acts 2 and 3 begins, over a folder of run logs.
import { readdirSync, readFileSync } from "node:fs";
const Y = (process.env.YARD || process.env.HOME + "/w/cards/yard") + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const n: Record<string, Record<number, number>> = {};
for (const f of readdirSync(process.argv[2]!)) { const L = readFileSync(process.argv[2] + "/" + f, "utf8").trim().split("\n").map((x) => JSON.parse(x)); let st = core.newRun(game, { seed: core.seed(L[0].setup.seed), difficulty: "hard" }); let was = "";
  for (const l of L) { if (l.t !== "act") continue; const a = core.legalAction(game, st, l.key); if (!a) break; const lit = st.run.mech?.wick?.lit ?? 0; const r = core.step(game, st, a.action); if (!r.ok) break; const now = r.state.screen.screen; if (now === "encounter" && was !== "encounter") { const k = `act ${r.state.run.act}`; (n[k] ??= {})[lit] = ((n[k] ??= {})[lit] ?? 0) + 1; } was = now; st = r.state; } }
for (const [k, d] of Object.entries(n)) { const all = Object.values(d).reduce((a, b) => a + b, 0); console.log(k, all, "fights:", Object.entries(d).map(([l, c]) => `${l} ${Math.round((100 * c) / all)}%`).join("  ")); }
