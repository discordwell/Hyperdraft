// covesave.ts OUT ACT HP GOLD: a Hard run standing at a quiet cove, hurt and with this much gold.
import { writeFileSync } from "node:fs";
const Y = (process.env.YARD || "~/Hyperdraft/yard") + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const [, , out, act = "1", hp = "30", gold = "200"] = process.argv;
for (let n = 5; n < 200; n++) {
  let st: any = core.newRun(game, { seed: core.seed(n), difficulty: "hard" }); const b = core.legalAction(game, st, "leaveRelic"); if (b) st = core.step(game, st, b.action).state;
  st.run.act = Number(act); st.run.map = core.makeMap(game, st.run, st.run.act);
  const stops = st.run.map.stops; const cove = stops.find((s: any) => s.kind === "cove"); if (!cove) continue;
  const way = (s: any): string[] => { const p = stops.find((x: any) => x.to.includes(s.id)); return p ? [...way(p), s.id] : [s.id]; };
  st.run.map = { ...st.run.map, at: cove.id, taken: way(cove) }; st.run.day = cove.row + 1; st.run.hp = hp === "full" ? st.run.maxHp : Number(hp); st.run.gold = Number(gold);
  writeFileSync(out!, JSON.stringify(st)); console.log(out, core.observe(game, st).legal.map((l: any) => l.key).join(" ")); break;
}
