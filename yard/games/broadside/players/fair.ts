// What each line-up is like for somebody who only just arrives in it.
//
//   node players/fair.ts [--act 2] [--groups after,dial] [--seeds 40] [--fights 6] [--seconds 40]
//
// `hurt`: in how many of the seeds the first turn hurts whatever free course is driven, with no card played: it has to be
// 0. `safe`: the share of free courses that go unhurt. `straight`: what the first turn takes if nothing is touched at all.
// Then so many fights by the person at the wheel, with a deck such as that road meets: won, turns, hull lost of 70.

import { book, fight } from "../content/index.ts";
import type { Fight } from "../fight/index.ts";
import { loose } from "../../../packages/run/src/dice.ts";
import { columns } from "./table.ts";
import { turn } from "./wheel.ts";

const flag = (name: string, or: string): string => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : (process.argv[i + 1] ?? or); };
const until = Date.now() + Number(flag("seconds", "40")) * 1000;
const DECKS: readonly (readonly string[])[] = [
  ["gun", "gun", "gun", "gun", "plate", "plate", "plate", "blast", "pot", "twin"],
  ["gun+", "gun", "gun", "gun", "blast", "plate", "plate", "pot", "twin+", "tally", "chain", "cross", "lookout", "drill"],
  ["gun+", "gun", "gun", "blast+", "plate+", "plate", "pot+", "twin+", "twin", "tally+", "chain+", "cross", "lookout+", "drill+", "prow"],
];
const begin = (group: string, seed: number): Fight => {
  const g = book.groups[group]!;
  const deck = DECKS[g.act - 1]!.map((id, i) => ({ uid: `c${i}`, id: id.replace("+", ""), level: id.endsWith("+") ? 1 : 0 }));
  return fight.start({ seed, act: g.act, rank: g.rank, group, foes: g.foes, deck, artifacts: [], health: 70, healthMax: 70, rules: { ...book.numbers.rules } });
};
const lost = (s: Fight): number => s.hp - fight.forecast(s).health;

const only = flag("groups", "");
const act = Number(flag("act", "0"));
const groups = Object.entries(book.groups).filter(([id, g]) => (only ? only.split(",").includes(id) : act === 0 || g.act === act)).map(([id]) => id);
const rows = groups.map((id) => {
  let [hurt, safe, courses, straight] = [0, 0, 0, 0];
  const seeds = Number(flag("seeds", "40"));
  for (let seed = 1; seed <= seeds; seed++) {
    const s = begin(id, seed);
    const all = fight.legal(s).filter((a) => a.kind === "move").map((a) => lost(fight.step(s, a).state));
    all.push(lost(s));
    if (Math.min(...all) > 0) hurt++;
    safe += all.filter((n) => n === 0).length;
    courses += all.length;
    straight += lost(s);
  }
  return { id, hurt: `${hurt}/${seeds}`, safe: `${Math.round((100 * safe) / courses)}%`, straight: (straight / seeds).toFixed(0), won: 0, turns: [] as number[], took: [] as number[], stuck: 0 };
});
for (let seed = 1; seed <= Number(flag("fights", "6")) && Date.now() < until; seed++) for (const row of rows) {
  let s = begin(row.id, seed);
  const d = loose(seed);
  while (fight.over(s) === null && s.turn < 25) for (const key of turn(s, "person", d)) { const a = fight.read(s, key); if (a === null) throw new Error(key); s = fight.step(s, a).state; }
  if (fight.over(s) === "won") row.won++;
  if (fight.over(s) === null) row.stuck++;
  row.turns.push(s.turn);
  row.took.push(70 - s.hp);
}
const mean = (ns: readonly number[]): string => (ns.length === 0 ? "-" : (ns.reduce((a, b) => a + b, 0) / ns.length).toFixed(1));
console.log(columns([["line-up", "hurt", "safe", "straight", "won", "turns", "longest", "lost", "endless"], ...rows.map((r) => [r.id, r.hurt, r.safe, r.straight, `${r.won}/${r.turns.length}`, mean(r.turns), String(Math.max(0, ...r.turns)), mean(r.took), String(r.stuck)])]));
