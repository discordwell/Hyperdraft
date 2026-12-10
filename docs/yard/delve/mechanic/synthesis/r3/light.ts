// light.ts [--set path=value ...] [--difficulty hard|regular] [--seeds N]: in the caves' and the Old Country's fights
// (fork walls' population: each place's fights x its four decks, the reference player), how often a light is laid, the
// health a fight costs and the fights won, by place and by deck.
import { parseArgs } from "node:util";
import type { Difficulty, TuningValue } from "../packages/core/src/index.ts";
import { seedsOf } from "../packages/sim/src/index.ts";
import { game as pack } from "../games/delve/content/index.ts";
import { POPULATIONS, REFERENCE, applySets, playUnits } from "../games/delve/players/forks.ts";
import type { FightRecord } from "../games/delve/players/record.ts";

const { values } = parseArgs({ options: { set: { type: "string", multiple: true, default: [] }, difficulty: { type: "string", default: "hard" }, seeds: { type: "string", default: "20" }, name: { type: "string", default: "arm" } } });
const sets: Record<string, TuningValue> = {};
for (const s of values.set ?? []) {
  const i = s.indexOf("=");
  const v = s.slice(i + 1);
  sets[s.slice(0, i)] = v === "true" || v === "false" ? v === "true" : v.startsWith("[") ? JSON.parse(v) : Number.isNaN(Number(v)) ? v : Number(v);
}
const game = applySets(pack, sets, values.name!);
const pop = POPULATIONS["walls"]!;
const units = pop.units(game, seedsOf("dev", Number(values.seeds), 0)).filter((u) => u.place !== "fell");
const recs = playUnits(game, pop, units, REFERENCE, values.difficulty as Difficulty) as FightRecord[];
const row = (rs: readonly FightRecord[]) => ({
  fights: rs.length,
  lightLaid: rs.filter((r) => r.turns.some((t) => t.lightLaid)).length / Math.max(1, rs.length),
  hpLost: rs.reduce((a, r) => a + (r.hpStart - r.hpEnd), 0) / Math.max(1, rs.length),
  won: rs.filter((r) => r.won).length / Math.max(1, rs.length),
  firstTurnLight: rs.filter((r) => r.turns[0]?.lightLaid === true).length / Math.max(1, rs.length),
});
const out: Record<string, unknown> = { name: values.name, difficulty: values.difficulty, sets };
for (const place of ["salt", "hall"]) {
  const rs = recs.filter((r) => r.place === place);
  out[place] = { all: row(rs), ...Object.fromEntries([...new Set(rs.map((r) => r.deck))].map((d) => [d, row(rs.filter((r) => r.deck === d))])) };
}
console.log(JSON.stringify(out));
