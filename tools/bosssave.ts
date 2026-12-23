// bosssave.ts SEED ROOM OUT [HP] [LIT]: the state at the first turn of ROOM (as moth_1_beacon) in a Hard run the expert would play, its foes set to HP health, the lantern to LIT lights as if won before.
import { writeFileSync } from "node:fs";
const Y = (process.env.YARD || "~/Hyperdraft/yard") + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const [, , sd, room, out, hp, lit] = process.argv; const st: any = core.newRun(game, { seed: core.seed(Number(sd)), difficulty: "hard" });
st.run.act = Number(room![5]); if (lit) st.run.mech = { ...st.run.mech, wick: { ...st.run.mech?.wick, lit: Number(lit) } };
core.startEncounter({ game, state: st, log: core.createLog(false) }, { caseId: core.caseId(room), soured: false, street: null });
if (hp) for (const e of st.screen.enc.enemies) e.hp = Number(hp);
writeFileSync(out!, JSON.stringify(st)); const s = core.observe(game, st).screen; console.log(s.energy, s.hand.map((c: any) => `${c.uid} ${c.name} ${c.cost}`).join(" | "), s.enemies.map((e: any) => e.name + e.hp + JSON.stringify(e.uid)).join(","), s.legal ?? "", core.observe(game, st).legal.map((l: any) => l.key).join(" "));
