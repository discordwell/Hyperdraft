// ended.ts LOGDIR: how each run ended (won, or the fight that ended it), and by lights: fights begun lit by act.
import { readdirSync, readFileSync } from "node:fs";
const Y = (process.env.YARD || "~/Hyperdraft/yard") + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const by: Record<string, number> = {}; let won = 0, n = 0, open = 0; const met: Record<string, number> = {};
for (const f of readdirSync(process.argv[2]!)) { const L = readFileSync(process.argv[2] + "/" + f, "utf8").trim().split("\n").map((x) => JSON.parse(x)); const h = L[0].setup;
  const tuning = process.argv[3]; const g = tuning ? core.gameForRun(game, { tuning }) : game; let st: any = core.newRun(g, { seed: core.seed(h.seed), difficulty: h.difficulty }); let last = "", seen = "";
  for (const l of L) { if (l.t !== "act") continue; const o = core.observe(g, st); if (o.screen.view === "encounter") { last = `act ${o.run.act} ${o.screen.case.name}`; if (last !== seen) { met[last] = (met[last] ?? 0) + 1; seen = last; } } else seen = ""; const a = core.legalAction(g, st, l.key); if (!a) break; const r = core.step(g, st, a.action); if (!r.ok) break; st = r.state; }
  const o = core.observe(g, st); if (st.screen.screen !== "over") { open++; continue; } n++; if (st.run.hp > 0) won++; else by[last] = (by[last] ?? 0) + 1; }
console.log(`${won} won of ${n} ended, ${open} open`); console.log(Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v} of ${met[k]}`).join("\n"));
