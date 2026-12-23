// moved.ts DIR [hard|regular]: ordinary fights by act: over before any foe has made a move, over on your first turn, the turn it ended on, health lost, deaths; then hard fights and bosses. YARD holds the rules the logs were played on.
import { readdirSync, readFileSync } from "node:fs";
const Y = process.env.YARD + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const dir = process.argv[2]!, diff = process.argv[3] ?? "hard"; let runs = 0, won = 0, bad = 0; const F: any[] = []; const at: Record<string, number> = {};
const acts = (b: any): number => (b?.kind === "enemyAct" || b?.block === "enemyAct" ? 1 : 0) + (b?.children ?? []).reduce((n: number, c: any) => n + acts(c), 0);
for (const f of readdirSync(dir)) {
  const L = readFileSync(dir + "/" + f, "utf8").trim().split("\n").map((x) => JSON.parse(x)); let st = core.newRun(game, { seed: core.seed(L[0].setup.seed), difficulty: diff }); let cur: any = null; runs++;
  for (const l of L) { if (l.t !== "act") continue; const a = core.legalAction(game, st, l.key); if (!a) { bad++; break; } const sc: any = st.screen;
    if (sc.screen === "encounter" && cur === null) { const c = game.content.cases[sc.enc.caseId]; cur = { act: st.run.act, tier: c.tier, hp: st.run.hp, moves: 0, turn: 1 }; }
    if (cur) cur.turn = sc.enc?.turn ?? cur.turn;
    const r = core.step(game, st, a.action); if (!r.ok) { bad++; break; } st = r.state; if (cur) cur.moves += r.events.reduce((n: number, b: any) => n + acts(b), 0);
    if (cur && st.screen.screen !== "encounter") { cur.dead = st.run.hp <= 0; cur.mine = cur.turn === 1 && !l.key.startsWith("endTurn"); cur.lost = cur.hp - Math.max(0, st.run.hp); F.push(cur); if (cur.dead) at[cur.act] = (at[cur.act] ?? 0) + 1; cur = null; } }
  if (L.some((l: any) => l.t === "end" && l.summary?.result === "won")) won++; }
console.log(`${runs} runs, ${won} won, lost in act ${JSON.stringify(at)}${bad ? `, ${bad} UNREAD` : ""}`);
const pct = (a: number, b: number) => `${b ? Math.round((100 * a) / b) : 0}`; const avg = (a: number[]) => (a.reduce((x, y) => x + y, 0) / (a.length || 1)).toFixed(1);
for (const tier of ["normal", "elite", "boss"]) for (const act of [1, 2, 3]) { const G = F.filter((f) => f.tier === tier && f.act === act); if (G.length) console.log(`${tier} act ${act}: ${G.length} fights; ${pct(G.filter((g) => !g.dead && g.moves === 0).length, G.length)} in 100 over before a foe moved (${pct(G.filter((g) => !g.dead && g.mine).length, G.length)} by a card of turn 1); ${avg(G.map((g) => g.turn))} turns; ${avg(G.map((g) => g.lost))} health; ${G.filter((g) => g.dead).length} died`); }
const N = F.filter((f) => f.tier === "normal"); console.log(`all ordinary fights: ${pct(N.filter((g) => !g.dead && g.moves === 0).length, N.length)} in 100 over before a foe moved`);
