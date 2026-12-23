// snaps.ts DIR OUT [hard|regular]: from a trial's logs, the decks, relics, lights and health its runs brought to a fight of each act (one an act a run). Read with the content the trial was played on.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
const Y = process.env.YARD + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const [, , dir, out, diff = "hard"] = process.argv; const all: any[] = [];
for (const [i, f] of readdirSync(dir!).sort().entries()) {
  const L = readFileSync(dir + "/" + f, "utf8").trim().split("\n").map((x) => JSON.parse(x)); let st = core.newRun(game, { seed: core.seed(L[0].setup.seed), difficulty: diff }); const met: any[] = []; let was = "";
  for (const l of L) { if (l.t !== "act") continue; const a = core.legalAction(game, st, l.key); if (!a) break; const r = core.step(game, st, a.action); if (!r.ok) break; st = r.state;
    const id = st.screen.screen === "encounter" ? `${st.run.act}.${st.run.day}` : ""; if (id === "" || id === was) continue; was = id;
    met.push({ act: st.run.act, hp: st.run.hp, maxHp: st.run.maxHp, gold: st.run.gold, relics: st.run.relics, lit: st.run.mech?.wick?.lit ?? 0, deck: Object.values(st.run.deck).filter((c: any) => c.lifetime !== "encounter").map((c: any) => [c.card, c.tier]) }); }
  for (const act of [1, 2, 3]) { const mine = met.filter((m) => m.act === act); if (mine.length > 0) all.push(mine[(i * 7 + act) % mine.length]); }
}
writeFileSync(out!, JSON.stringify(all)); console.log([1, 2, 3].map((a) => `act ${a}: ${all.filter((x) => x.act === a).length}`).join(", "));
