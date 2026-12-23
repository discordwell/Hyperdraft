// fightsave.ts ROOM OUT [LIT] [PLAYS]: a Hard run standing in a fight of this room, after so many plays of the first legal cards.
import { writeFileSync } from "node:fs";
const Y = (process.env.YARD || "~/Hyperdraft/yard") + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const [, , room, out, lit = "0", plays = "0"] = process.argv;
let st: any = core.newRun(game, { seed: core.seed(5), difficulty: "hard" }); const b = core.legalAction(game, st, "leaveRelic"); if (b) st = core.step(game, st, b.action).state;
st.run.act = Number(room![0]); if (st.run.act > 1) st.run.map = core.makeMap(game, st.run, st.run.act); st.run.mech = { ...st.run.mech, wick: { ...st.run.mech.wick, lit: Number(lit), last: "lit" } };
core.startEncounter({ game, state: st, log: core.createLog(false) }, { caseId: core.caseId("moth_" + room), soured: false, street: null });
for (let i = 0; i < Number(plays); i++) { const l = core.observe(game, st).legal.find((x: any) => x.key.startsWith("play:")); if (l) st = core.step(game, st, l.action).state; }
writeFileSync(out!, JSON.stringify(st)); const s = core.observe(game, st).screen; console.log(room, s.enemies?.map((e: any) => `${e.name} ${e.hp} ${e.intent?.text}`).join(" | "), JSON.stringify(s.mech?.foes?.foes));
