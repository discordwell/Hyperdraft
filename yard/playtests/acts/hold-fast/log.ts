// A fight told turn by turn, with every act that a thing gave, saved, returned or denied at the turn it did: what a number of the
// second answer is made of.
//
//   node log.ts YARD --fights DIR --thing maud [--from TWO-looks] [--who TWO] [--i 0] [--n 60]
//
// `--i`: which of the fights of without.ts it is laid into, with the same `--n`; the shuffle is the same as there.

import { flag, load, nameOf, type Who } from "./build.ts";
import { fight } from "./fight.ts";
import type { FightRow } from "./runs.ts";
import { read } from "./turns.ts";
import { blanked, diceFor, laid, sample } from "./without.ts";

const b = await load(process.argv[2] as string), known = blanked(b), thing = flag("thing", ""), who = flag("who", "TWO") as Who, i = Number(flag("i", "0"));
const f = sample(read<FightRow>(flag("fights", "."), "fights", flag("from", "TWO-looks")), Number(flag("n", "60")))[i] as FightRow;
const told = new Map<number, { board: string; keys: string[] }>();
const face = (a: any): string => `${nameOf(b, a.way ? `${a.card}/${a.way}` : a.card)}(${a.id}${a.on ? ` on ${a.on}` : ""}, ${a.grip})`;
const board = (s: any): string => {
  const g = new b.engine.Fight(known, s);
  return `blood ${s.blood}; ${s.foes.map((x: any) => `${x.id} hull ${x.hull} pull ${g.pullOf(x)}${g.caught(x) ? " caught" : ""}: ${x.acts.map((a: any) => `${a.t}${a.n ?? ""}${(a.in ?? 0) > 0 ? ` in ${a.in}` : ""}`).join(", ")}`).join(" | ")}\n    hands ${s.arms.map(face).join(", ")}`;
};
const r = fight(b, laid(b, f.setup, thing), who, { known, dice: diceFor(b, known, f.setup, 1 + 1000 * i), hears: (s, key) => {
  const t = told.get(s.turn) ?? { board: board(s), keys: [] };
  t.keys.push(key);
  told.set(s.turn, t);
} });
console.log(`${nameOf(b, thing)} in fight ${i}: act ${f.act}, ${f.case} (${f.tier}); ${r.won ? "won" : "lost"} in ${r.turns} turns, ${r.acts} acts, theirs ${r.theirs}, blood ${f.from} to ${r.to}`);
for (const row of r.book.turns) {
  const t = told.get(row.turn), { foes } = row;
  console.log(`\nturn ${row.turn}: ${t?.board ?? ""}\n    she: ${t?.keys.join(" ") ?? ""}   [acts ${row.done}, by itself ${row.self}, idle ${row.idle}]\n    ships meant ${foes.meant}, did ${foes.did}; dead ${foes.denied.dead}, held ${foes.denied.held}, other ${foes.denied.other}`);
  for (const n of r.book.notes.filter((n) => n.turn === row.turn && n.by === thing)) console.log(`    * ${n.what} ${Math.round(n.n * 100) / 100}: ${n.how}`);
}
const t = r.book.of(thing);
console.log(`\nin all: gives ${t.give}, saves ${t.save}, returns ${t.return}, denies ${Math.round(t.deny * 100) / 100}, takes ${t.take}`);
