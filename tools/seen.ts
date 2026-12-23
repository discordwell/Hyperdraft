// How much of the deck a turn and a fight see, by act: node seen.ts DIR [hard|regular]
import { readdirSync, readFileSync } from "node:fs";
const Y = (process.env.YARD || "~/Hyperdraft/yard") + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const T: Record<string, { deck: number[]; t1: number[]; turn: number[]; fight: number[]; dead: number[] }> = {};
const flat = (l: any[]): any[] => l.flatMap((x) => ("children" in x ? flat(x.children) : [x]));
for (const f of readdirSync(process.argv[2]!)) { const L = readFileSync(process.argv[2] + "/" + f, "utf8").trim().split("\n").map((x) => JSON.parse(x)); let st = core.newRun(game, { seed: core.seed(L[0].setup.seed), difficulty: process.argv[3] ?? "hard" }); let seen = new Set<number>(), turnSeen = new Set<number>(), turn = 0, id = "";
  const close = (o: any) => {}; 
  for (const l of L) { if (l.t !== "act") continue; const a = core.legalAction(game, st, l.key); if (!a) break; const o = core.observe(game, st), sc = o.screen;
    if (sc.view === "encounter") { const k = o.run.act + "." + o.run.day; const b = (T["act " + o.run.act] ??= { deck: [], t1: [], turn: [], fight: [], dead: [] }); const n = o.run.deck.length;
      if (k !== id) { id = k; seen = new Set(); turnSeen = new Set(); turn = 1; b.deck.push(n); } if (sc.turn !== turn) { turn = sc.turn; turnSeen = new Set(); }
      for (const h of sc.hand) { seen.add(h.uid); turnSeen.add(h.uid); } (b as any).cur = [turnSeen.size / n, seen.size / n, turn];
      const r = core.step(game, st, a.action); if (!r.ok) break; const ended = r.state.screen.screen !== "encounter" || l.key.startsWith("endTurn"); if (ended) { b.turn.push(turnSeen.size / n); if (turn === 1) b.t1.push(turnSeen.size / n); b.dead.push(r.state.screen.screen !== "encounter" ? 0 : sc.hand.length); if (r.state.screen.screen !== "encounter") b.fight.push(seen.size / n); } st = r.state; continue; }
    const r = core.step(game, st, a.action); if (!r.ok) break; st = r.state; } }
const m = (a: number[]) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length); for (const [k, b] of Object.entries(T)) console.log(`${k}: deck ${m(b.deck).toFixed(1)} cards; a turn holds ${(100 * m(b.turn)).toFixed(0)}% of it, turn 1 ${(100 * m(b.t1)).toFixed(0)}%, a fight ${(100 * m(b.fight)).toFixed(0)}%; turns that hold 80% or more: ${(100 * b.turn.filter((x) => x >= 0.8).length / b.turn.length).toFixed(0)}%; cards left in hand at the end of a turn ${m(b.dead).toFixed(1)}`);
