// wave.ts OUT ROOM LIT [fell]: a Hard fight of ROOM (2_shore); `fell`: its first wave just felled by a card.
import { writeFileSync } from "node:fs";
const Y = process.env.YARD + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const [out, room, lit, fell] = process.argv.slice(2);
let st: any = core.newRun(game, { seed: core.seed(5), difficulty: "hard" }); st.run.act = Number(room![0]); st.run.hp = 48; st.run.mech = { ...st.run.mech, wick: { ...st.run.mech?.wick, lit: Number(lit), last: "lit" } };
core.startEncounter({ game, state: st, log: core.createLog(false) }, { caseId: core.caseId("moth_" + room), soured: false, street: null });
if (fell) for (let i = 0; i < 6; i++) { const s = core.observe(game, st); const before = s.screen.enemies.map((e: any) => e.uid).join(); for (const e of st.screen.enc.enemies) e.hp = 1; const names = Object.fromEntries(s.screen.hand.map((c: any) => [c.uid, c.name])); const k = s.legal.map((l: any) => l.key).find((x: string) => /^play:\d+:e/.test(x) && /First Light|Afterglow/.test(names[Number(x.split(":")[1])])); if (!k) break; st = core.step(game, st, core.legalAction(game, st, k).action).state; const now = core.observe(game, st).screen.enemies.map((e: any) => e.uid); if (!now.some((u: any) => before.split(",").includes(String(u)))) break; }
writeFileSync(out!, JSON.stringify(st)); const o = core.observe(game, st); console.log(o.screen.enemies.map((e: any) => e.name + " " + e.hp).join(", "), JSON.stringify(o.screen.mech.foes.foes).slice(0, 400));
