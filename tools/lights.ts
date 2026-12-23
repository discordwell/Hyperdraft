// lights.ts LOGDIR: by act, how many fights begin with 0, 1, 2, 3+ lights, what each cost, how the lights went; and by how each fight was won (energy left).
import { readdirSync, readFileSync } from "node:fs";
const Y = (process.env.YARD || "~/Hyperdraft/yard") + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const t: Record<string, { n: number; hp: number; turns: number; t1: number; died: number; pct: number }> = {}; const won: Record<string, number> = {}; const longest: number[] = []; let bad = 0; const sparks: Record<string, [number, number]> = {};
for (const f of readdirSync(process.argv[2]!)) {
  const L = readFileSync(process.argv[2] + "/" + f, "utf8").trim().split("\n").map((x) => JSON.parse(x)); let st: any = core.newRun(game, { seed: core.seed(L[0].setup.seed), difficulty: L[0].setup.difficulty, ...(L[0].setup.tuning ? { tuning: L[0].setup.tuning } : {}) });
  let cur: any = null, most = 0;
  for (const l of L) { if (l.t !== "act") continue; const o = core.observe(game, st), s = o.screen; const lit = st.run.mech?.wick?.lit ?? 0; most = Math.max(most, lit);
    if (s.view === "encounter") {
      if (cur === null) cur = { act: o.run.act, lit, hp: o.run.hp, turn: 1, e: 0 };
      cur.turn = s.turn; cur.e = s.energy;
      if (l.key === "endTurn:") { const k = "act" + o.run.act; sparks[k] ??= [0, 0]; sparks[k][1]++; if (s.energy === 1) sparks[k][0]++; }
    }
    const a = core.legalAction(game, st, l.key); if (!a) { bad++; break; } const r = core.step(game, st, a.action); if (!r.ok) { bad++; break; } st = r.state;
    const n = core.observe(game, st);
    if (cur !== null && n.screen.view !== "encounter") { const k = `act${cur.act} lit ${Math.min(cur.lit, 4)}${cur.lit >= 4 ? "+" : ""}`; const x = (t[k] ??= { n: 0, hp: 0, turns: 0, t1: 0, died: 0, pct: 0 }); x.n++; x.hp += Math.max(0, cur.hp - n.run.hp); x.turns += cur.turn; if (cur.turn === 1) x.t1++; if (n.run.hp <= 0) x.died++; const now = st.run.mech?.wick?.lit ?? 0; const w = `act${cur.act} ${now > cur.lit ? "gained" : now === 0 && cur.lit > 0 ? "lost" : now === 0 ? "stayed dark" : "kept"}`; won[w] = (won[w] ?? 0) + 1; cur = null; }
  } longest.push(most);
}
for (const k of Object.keys(t).sort()) { const x = t[k]!; console.log(k.padEnd(12), String(x.n).padStart(4), "fights, health", (x.hp / x.n).toFixed(1), "turns", (x.turns / x.n).toFixed(2), "over on turn 1", (100 * x.t1 / x.n).toFixed(0) + "%", "died", x.died); }
console.log(won); console.log("turns ended on 1", Object.fromEntries(Object.entries(sparks).map(([k, [a, b]]) => [k, `${a} of ${b}`]))); console.log("most lights in a run", longest.sort((a, b) => a - b).join(" "), "broken", bad);
