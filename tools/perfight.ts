// node perfight.ts DIR [hard|regular]: one line a fight: how often met, won, health lost, turns, by who waits there.
import { readdirSync, readFileSync } from "node:fs";
const Y = (process.env.YARD || "~/Hyperdraft/yard") + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const dir = process.argv[2]!, diff = process.argv[3] ?? "hard"; const M = new Map<string, any>();
for (const f of readdirSync(dir)) {
  const L = readFileSync(dir + "/" + f, "utf8").trim().split("\n").map((x) => JSON.parse(x)); let st = core.newRun(game, { seed: core.seed(L[0].setup.seed), difficulty: diff }); let cur: any = null;
  for (const l of L) { if (l.t !== "act") continue; const a = core.legalAction(game, st, l.key); if (!a) break; const enc = st.screen.screen === "encounter" ? st.screen.enc : null;
    if (enc && cur?.key !== enc.key) { cur = { key: enc.key, id: enc.caseId, hp0: st.run.hp }; const m = M.get(cur.id) ?? M.set(cur.id, { n: 0, won: 0, lost: [], turns: [], start: 0 }).get(cur.id); m.n++; m.start += enc.enemies.reduce((s: number, e: any) => s + e.hp, 0); }
    const turn = enc?.turn; const r = core.step(game, st, a.action, { events: false }); if (!r.ok) break; st = r.state;
    if (enc && st.screen.screen !== "encounter") { const m = M.get(cur.id); if (st.run.hp > 0) { m.turns.push(turn); m.won++; m.lost.push(cur.hp0 - st.run.hp); } cur = null; } }
}
const mean = (a: number[]) => (a.reduce((x, y) => x + y, 0) / Math.max(1, a.length));
for (const c of Object.values(game.content.cases) as any[]) { const m = M.get(c.id); if (!m) { console.log(c.id.padEnd(16), "never met"); continue; } const T: any = {}; for (const t of m.turns) T[t] = (T[t] ?? 0) + 1;
  console.log(c.id.replace("moth_", "").padEnd(12), c.tier.padEnd(6), c.enemies.map((s: any) => core.enemyDef(game.content, s.enemy).name).join("+").padEnd(34).slice(0, 34), `hp ${String(Math.round(m.start / m.n)).padStart(3)} n ${String(m.n).padStart(3)} won ${String(Math.round((100 * m.won) / m.n)).padStart(3)}% lost ${mean(m.lost).toFixed(1).padStart(5)} turns ${mean(m.turns).toFixed(1)} T1 ${Math.round((100 * (T[1] ?? 0)) / m.n)}% ${JSON.stringify(T)}`); }
