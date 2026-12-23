// What each way a fight can begin costs: the hull lost with it, less the hull lost without it, on the same fights.
//
//   node players/begins.ts [--fights 24] [--act 1] [--only tailed,seen]

import { parseArgs } from "node:util";
import { book, fight } from "../content/index.ts";
import type { Fight } from "../fight/index.ts";
import { loose } from "../../../packages/run/src/dice.ts";
import type { Begin } from "../../../packages/run/src/types.ts";
import { turn } from "./wheel.ts";

const { values } = parseArgs({ options: { fights: { type: "string", default: "24" }, act: { type: "string", default: "1" }, only: { type: "string" }, from: { type: "string", default: "0" }, json: { type: "boolean" } } });
const act = Number(values.act);
const groups = Object.entries(book.groups).filter(([, g]) => g.act === act && g.rank === "fight");
const deck = ["gun", "gun", "gun", "gun", "gun", "blast", "plate", "plate", "plate", "pot", "twin", "tally", "lookout", "chain"].map((id, i) => ({ uid: `c${i}`, id, level: i % 4 === 0 && act > 1 ? 1 : 0 }));
const HULL = 400;

function lost(seed: number, begins: readonly Begin[]): number {
  const [group, g] = groups[seed % groups.length]!;
  const d = loose(seed);
  let f = book.door.start({ seed, act, rank: g.rank, group, foes: g.foes, deck, artifacts: [], hull: HULL, hullMax: HULL, rules: book.numbers.rules, begins }) as Fight;
  while (fight.over(f) === null) for (const key of turn(f, "person", d)) f = fight.step(f, fight.read(f, key)!).state;
  return HULL - book.door.health(f).you;
}

const seeds = Array.from({ length: Number(values.fights) }, (_, i) => i + 1 + Number(values.from));
const plain = seeds.map((s) => lost(s, []));
const mean = (a: readonly number[]): number => a.reduce((x, y) => x + y, 0) / a.length;
if (!values.json) console.log(`act ${act}, ${seeds.length} fights: ${mean(plain).toFixed(1)} hull lost without`);
for (const b of ["tailed", "wrongWay", "cold", "noBrakes", "seen", "deaf"] as const) {
  if (values.only && !values.only.split(",").includes(b)) continue;
  const more = seeds.map((s, i) => lost(s, [b]) - plain[i]!);
  if (values.json) { console.log(JSON.stringify({ act, b, more })); continue; }
  const m = mean(more);
  const sd = Math.sqrt(mean(more.map((x) => (x - m) ** 2)) / more.length);
  console.log(`${b.padEnd(9)} ${m >= 0 ? "+" : ""}${m.toFixed(1)} (± ${sd.toFixed(1)})`);
}
