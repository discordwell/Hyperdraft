// lastdark.ts OUT: a Hard fight of the last beacon with The Last Dark just come up, for a look at its plate.
import { writeFileSync } from "node:fs";
const Y = process.env.YARD + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
let st: any = core.newRun(game, { seed: core.seed(5), difficulty: "hard" }); st.run.act = 3; st.run.hp = 60; st.run.mech = { ...st.run.mech, wick: { ...st.run.mech?.wick, lit: 6, last: "lit" } };
core.startEncounter({ game, state: st, log: core.createLog(false) }, { caseId: core.caseId("moth_3_beacon"), soured: false, street: null });
const go = (k: string) => { const a = core.legalAction(game, st, k); if (!a) throw new Error(k + " not in " + core.observe(game, st).legal.map((l: any) => l.key).join(" ")); st = core.step(game, st, a.action).state; };
for (let i = 0; i < 12; i++) {
  const s = core.observe(game, st).screen; if (s.enemies[0]?.name === "The Last Dark") break;
  st.screen.enc.enemies[0].hp = 1; const k = core.observe(game, st).legal.map((l: any) => l.key);
  const names = Object.fromEntries(s.hand.map((c: any) => [c.uid, c.name]));
  const hit = k.find((x: string) => /^play:\d+:e/.test(x) && /First Light|Afterglow/.test(names[Number(x.split(":")[1])]));
  st.run.hp = 60; go(hit ?? "endTurn:"); if (core.observe(game, st).screen.enemies[0]?.name !== "The Last Dark" && hit) go("endTurn:");
}
writeFileSync(process.argv[2]!, JSON.stringify(st)); const s = core.observe(game, st).screen; console.log(s.enemies.map((e: any) => e.name + " " + e.hp), s.statuses, JSON.stringify(s.mech.foes));
