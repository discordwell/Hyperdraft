// node snap.ts LOGDIR ACT N: the decks of N runs as they start ACT, as lines decks.ts reads.
import { readdirSync, readFileSync } from "node:fs";
const Y = (process.env.YARD || "~/w/cards/yard") + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const [dir, act, n] = [process.argv[2]!, Number(process.argv[3]), Number(process.argv[4])]; let k = 0;
for (const f of readdirSync(dir)) { if (k >= n) break; const L = readFileSync(dir + "/" + f, "utf8").trim().split("\n").map((x) => JSON.parse(x)); let st = core.newRun(game, { seed: core.seed(L[0].setup.seed), difficulty: "hard" });
  for (const l of L) { if (l.t !== "act") continue; const a = core.legalAction(game, st, l.key); if (!a) break; const r = core.step(game, st, a.action); if (!r.ok) break; st = r.state;
    if (st.run.act === act && st.screen.screen === "encounter") { const cards = Object.values(st.run.deck).filter((c: any) => c.lifetime === "run" || c.lifetime !== "encounter").map((c: any) => c.card.replace("moth_", "") + (c.tier > 0 ? "+" : "")); console.log(`r${++k}: -beam*3 -wake*2 -fold*5 -dust -soot ${cards.join(" ")} ${st.run.relics.map((r: string) => "@" + r.replace("moth_", "")).join(" ")} lit=${st.run.mech?.wick?.lit ?? 0}`); break; } } }
