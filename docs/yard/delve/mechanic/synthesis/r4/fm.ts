// fm.ts [--set path=value ...] [--difficulty hard|regular] [--seeds N] [--fights 1,2]: fork fell-turn's measure (the
// Fell's first minute) on its own population through its own runner, on the pack with these tuning sets.
import { parseArgs } from "node:util";
import type { Difficulty, TuningValue } from "../packages/core/src/index.ts";
import { seedsOf } from "../packages/sim/src/index.ts";
import { game as pack } from "../games/delve/content/index.ts";
import { fightId } from "../games/delve/content/fights.ts";
import { POPULATIONS, REFERENCE, applySets, playUnits } from "../games/delve/players/forks.ts";
import * as M from "../games/delve/players/measures.ts";
import type { FightRecord } from "../games/delve/players/record.ts";

const { values } = parseArgs({ options: { set: { type: "string", multiple: true, default: [] }, difficulty: { type: "string", default: "hard" }, seeds: { type: "string", default: "20" }, fights: { type: "string", default: "" }, name: { type: "string", default: "arm" } } });
const sets: Record<string, TuningValue> = {};
for (const s of values.set ?? []) {
  const i = s.indexOf("=");
  const v = s.slice(i + 1);
  sets[s.slice(0, i)] = v === "true" || v === "false" ? v === "true" : v.startsWith("[") ? JSON.parse(v) : Number.isNaN(Number(v)) ? v : Number(v);
}
const game = applySets(pack, sets, values.name!);
const pop = POPULATIONS["fell-turn"]!;
const only = values.fights === "" ? null : values.fights!.split(",").map((n) => fightId(Number(n)));
const units = pop.units(game, seedsOf((process.env["POOL"] ?? "dev") as "dev", Number(values.seeds), 0)).filter((u) => only === null || only.includes(u.caseId as never));
const t0 = performance.now();
const recs = playUnits(game, pop, units, REFERENCE, values.difficulty as Difficulty) as FightRecord[];
const m = M.fellTurn(recs);
const by = (deck: string | null, fight: string | null) => recs.filter((r) => (deck === null || r.deck === deck) && (fight === null || r.fight === fight));
const won = (rs: readonly FightRecord[]) => (rs.length === 0 ? 0 : rs.filter((r) => r.won).length / rs.length);
const lost = (rs: readonly FightRecord[]) => (rs.length === 0 ? 0 : rs.reduce((a, r) => a + (r.hpStart - r.hpEnd), 0) / rs.length);
const starter1 = M.fellTurn(by("starter", fightId(1)));
const ts = recs.flatMap((r) => r.turns.map((t) => ({ ...t, deck: r.deck })));
const hist: Record<string, { n: number; a: number }> = {};
for (const t of ts) {
  const k = `laid${t.laid}`;
  (hist[k] ??= { n: 0, a: 0 }).n++;
  if (M.orderBeatsRandom(t)) hist[k]!.a++;
}
const byDeck = Object.fromEntries(Object.entries(m.byDeck).map(([d, x]) => [d, [x.turns, +(100 * x.orderBeatsRandom).toFixed(1), +(100 * x.budgetTurn).toFixed(1), +x.freeBlocksMean.toFixed(2)]]));
const fights = [...new Set(recs.map((r) => r.fight))];
const byFight = Object.fromEntries(fights.map((f) => { const x = M.fellTurn(by(null, f)); const rs = by(null, f); return [f, [x.turns, +(100 * x.orderBeatsRandom).toFixed(1), +(100 * won(rs)).toFixed(0), +lost(rs).toFixed(1)]]; }));
console.log(JSON.stringify({ byFight, hist, byDeck, turns: ts.length, name: values.name, difficulty: values.difficulty, sets, fights: recs.length, a: m.orderBeatsRandom, b: m.budgetTurn, free: m.freeBlocksMean, won: won(recs), hpLost: lost(recs), starterWon: won(by("starter", null)), starterHpLost: lost(by("starter", null)), fight1Starter: { a: starter1.orderBeatsRandom, b: starter1.budgetTurn, won: won(by("starter", fightId(1))), turn1: by("starter", fightId(1)).filter((r) => r.won && r.turns.length === 1).length }, torStarterWon: won(by("starter", fightId(7))), seconds: (performance.now() - t0) / 1000 }));
