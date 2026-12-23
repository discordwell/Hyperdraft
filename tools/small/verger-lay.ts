// verger-lay.ts OUT SNAP SEED [ROOM]: a real run's deck and relics, shuffled by SEED, before the Verger.
import { readFileSync, writeFileSync } from "node:fs";
const Y = process.env.YARD + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const [out, snap, sd, room = "2_doors"] = process.argv.slice(2); const s = JSON.parse(readFileSync("~/moth-tools/snaps.json", "utf8")).filter((x: any) => x.act === 2)[Number(snap)];
const st = core.newRun(game, { seed: core.seed(Number(sd)), difficulty: "hard", relics: s.relics, deck: s.deck.map(([card, t]: any) => ({ card, upgraded: t > 0 })) }); st.run.act = 2; st.run.hp = Math.max(s.hp, 45); st.run.maxHp = 64; st.run.gold = s.gold; st.run.mech = { ...st.run.mech, wick: { ...st.run.mech?.wick, lit: s.lit, last: s.lit > 0 ? "lit" : "out" } };
core.startEncounter({ game, state: st, log: core.createLog(false) }, { caseId: "moth_" + room, soured: false, street: null }); writeFileSync(out!, JSON.stringify(st)); console.log(s.relics.join(" "));
