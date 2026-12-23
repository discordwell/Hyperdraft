// boardsave.ts OUT ACT LIT [won]: a Hard run on the chart of ACT with LIT lights; `won`: on the reward page after a fight that put the lantern out.
import { writeFileSync } from "node:fs";
const Y = process.env.YARD + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const [out, act, lit, won] = process.argv.slice(2);
let st: any = core.newRun(game, { seed: core.seed(9), difficulty: "hard" }); st = core.step(game, st, core.legalActions(game, st)[0].action).state;
st.run.act = Number(act); st.run.hp = 41; st.run.map = core.makeMap(game, st.run, Number(act)); st.run.mech = { ...st.run.mech, wick: { ...st.run.mech?.wick, lit: Number(lit), last: Number(lit) ? "lit" : "dark" } };
if (won) { const t = core.legalActions(game, st).find((l: any) => l.key.startsWith("travel")); st = core.step(game, st, t.action).state; for (let i = 0; i < 40 && st.screen.screen === "encounter"; i++) { for (const e of st.screen.enc.enemies) { e.hp = 1; e.block = 0; } const L = core.legalActions(game, st); st = core.step(game, st, (L.find((l: any) => /^play:\d+:e/.test(l.key)) ?? L.find((l: any) => l.key.startsWith("endTurn"))).action).state; } }
writeFileSync(out!, JSON.stringify(st)); console.log(st.screen.screen, JSON.stringify(st.run.mech.wick).slice(0, 120));
