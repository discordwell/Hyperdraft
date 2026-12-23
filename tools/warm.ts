// warm.ts OUT LIT [ENERGY] [won]: a fight of Act 2 with LIT lights, a foe a blow from falling, and so much energy; `won`: just won.
import { writeFileSync } from "node:fs";
const Y = process.env.YARD + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const [out, lit, energy, won] = process.argv.slice(2);
let st: any = core.newRun(game, { seed: core.seed(5), difficulty: "hard" }); st.run.act = 2; st.run.hp = 38; st.run.mech = { ...st.run.mech, wick: { ...st.run.mech?.wick, lit: Number(lit), last: "lit" } };
core.startEncounter({ game, state: st, log: core.createLog(false) }, { caseId: core.caseId("moth_2_mast"), soured: false, street: null });
const enc = st.screen.enc; enc.enemies.splice(1); enc.enemies[0].hp = 6; if (energy) enc.player.energy = Number(energy);
if (won) { const s = core.observe(game, st); const names = Object.fromEntries(s.screen.hand.map((c: any) => [c.uid, c.name])); const k = s.legal.map((l: any) => l.key).find((x: string) => /^play:\d+:e/.test(x) && /First Light|Afterglow/.test(names[Number(x.split(":")[1])])); st = core.step(game, st, core.legalAction(game, st, k).action).state; }
writeFileSync(out!, JSON.stringify(st)); const o = core.observe(game, st); console.log(o.screen.view, st.run.hp, JSON.stringify(st.run.mech.wick.lit), JSON.stringify(o.screen.mech?.wick?.won), o.screen.mech?.wick?.warms);
