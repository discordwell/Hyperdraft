// quick.ts DIR [hard|regular]: what ends a fight on turn 1: the Flame it began and ended with, energy had, cards played, and which cards' damage did it.
// YARD must hold the rules the logs were played on.
import { readdirSync, readFileSync } from "node:fs";
const Y = process.env.YARD + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const dir = process.argv[2]!, diff = process.argv[3] ?? "hard"; const F: any[] = []; let won = 0, runs = 0, bad = 0;
const short = (id: string) => String(id).replace("moth_", "");
for (const f of readdirSync(dir)) {
  const L = readFileSync(dir + "/" + f, "utf8").trim().split("\n").map((x) => JSON.parse(x)); let st = core.newRun(game, { seed: core.seed(L[0].setup.seed), difficulty: diff }); let cur: any = null; runs++;
  for (const l of L) { if (l.t !== "act") continue; const o = core.observe(game, st), sc: any = o.screen; const a = core.legalAction(game, st, l.key); if (!a) { bad++; break; }
    if (sc.view === "encounter") { const id = sc.case.id + "." + o.run.day; if (cur?.id !== id) { cur = { id, act: o.run.act, tier: game.content.cases[sc.case.id]?.tier, lit: st.run.mech?.wick?.lit ?? 0, turns: 1, plays: [], by: {}, foe: sc.enemies.reduce((n: number, e: any) => n + e.hp, 0), energy: 0, won: false, relics: st.run.relics.map(short), flame0: sc.statuses?.grit ?? 0 }; F.push(cur); } cur.turns = sc.turn; cur.flame = sc.statuses?.grit ?? 0; if (sc.turn === 1) cur.energy = Math.max(cur.energy, sc.energy); }
    let card = "other"; if (l.key.startsWith("play:")) { const uid = Number(l.key.split(":")[1]); const h = (sc.hand ?? []).find((c: any) => c.uid === uid); card = short(h?.card ?? h?.def ?? st.run.deck[uid]?.card ?? "?"); cur?.plays.push(card); }
    const hp = sc.view === "encounter" ? sc.enemies.reduce((n: number, e: any) => n + e.hp, 0) : 0;
    const r = core.step(game, st, a.action); if (!r.ok) { bad++; break; } st = r.state; const s2: any = core.observe(game, st).screen;
    if (cur && sc.view === "encounter") { const left = s2.view === "encounter" ? s2.enemies.reduce((n: number, e: any) => n + e.hp, 0) : 0; cur.by[card] = (cur.by[card] ?? 0) + Math.max(0, hp - left); if (st.screen.screen !== "encounter") cur.won = st.run.hp > 0; }
  }
  if (L.some((l: any) => l.t === "end") && st.run.hp > 0) won++;
}
const mid = (a: number[]) => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : "-"; };
console.log(`${runs} runs, ${won} won, ${bad} unread`);
for (const act of [1, 2, 3]) { const G = F.filter((f) => f.tier === "normal" && f.act === act && f.won), Q = G.filter((g) => g.turns === 1), S = G.filter((g) => g.turns > 1); if (!Q.length) continue; const by: Record<string, number> = {}, top: Record<string, number> = {}, had: Record<string, number> = {}, had2: Record<string, number> = {};
  for (const q of Q) { const all = Object.values(q.by).reduce((x: any, y: any) => x + y, 0) as number; for (const [c, n] of Object.entries(q.by) as any) by[c] = (by[c] ?? 0) + n / all; const t = (Object.entries(q.by) as any).sort((x: any, y: any) => y[1] - x[1])[0][0]; top[t] = (top[t] ?? 0) + 1; for (const r of new Set(q.relics as string[])) had[r] = (had[r] ?? 0) + 1; } for (const q of S) for (const r of new Set(q.relics as string[])) had2[r] = (had2[r] ?? 0) + 1;
  const list = (m: Record<string, number>, of: number) => Object.entries(m).sort((x, y) => y[1] - x[1]).slice(0, 12).map(([k, n]) => `${k} ${Math.round((100 * n) / of)}`).join("  ");
  console.log(`ACT ${act}: ${Q.length} of ${G.length} on turn 1 (${Math.round((100 * Q.length) / G.length)}%). Quick: foes' health ${mid(Q.map((q) => q.foe))}, lights ${mid(Q.map((q) => q.lit))}, Flame at start ${mid(Q.map((q) => q.flame0))} at end ${mid(Q.map((q) => q.flame))}, energy ${mid(Q.map((q) => q.energy))}, cards ${mid(Q.map((q) => q.plays.length))}. Others: health ${mid(S.map((q) => q.foe))}, lights ${mid(S.map((q) => q.lit))}, Flame at start ${mid(S.map((q) => q.flame0))}, energy ${mid(S.map((q) => q.energy))}`);
  console.log(`  share of the damage: ${list(by, Q.length)}\n  did most: ${list(top, Q.length)}`);
  const lift = Object.keys(had).filter((r) => had[r]! + (had2[r] ?? 0) >= 8).map((r) => [r, had[r]! / (had[r]! + (had2[r] ?? 0)), had[r]! + (had2[r] ?? 0)] as const).sort((x, y) => y[1] - x[1]).slice(0, 10).map(([r, p, n]) => `${r} ${Math.round(100 * p)}/${n}`).join("  "); console.log(`  relics, share of their fights over on turn 1: ${lift}`);
  for (const lights of [0, 1, 2, 3, 4]) { const X = G.filter((g) => (lights === 4 ? g.lit >= 4 : g.lit === lights)); if (X.length) process.stdout.write(`  ${lights}${lights === 4 ? "+" : ""} lights: ${X.filter((x) => x.turns === 1).length}/${X.length}`); } console.log(); }
