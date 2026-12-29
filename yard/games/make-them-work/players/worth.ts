// What somebody in his row is worth by what the rules make of it, before any card: the hours a row hands over in its first three days, the third of them a night.
//   node games/make-them-work/players/worth.ts [--rows 400]
// First how the hours of a row grow with how many sit in it, then what each kind adds to a row of so many others, in the place that suits them best and in the worst.

import { parseArgs } from "node:util";
import { PEOPLE } from "../fight/people.ts";
import { type Ev, type Fight, apply, clone, start } from "../fight/rules.ts";

export const WHITE = Object.keys(PEOPLE).filter((who) => PEOPLE[who]!.rung === "white" && who !== "doug"), HIGHER = Object.keys(PEOPLE).filter((who) => PEOPLE[who]!.rung === "executive");

const PLAIN = { offer: 0, mends: 0, price: 1, rest: 1, foeHits: 1 };
/** The hours of three days, END TURN, END TURN, OVERTIME, against a week that has no end; and those of the first day alone, and of the night. */
export function hours(row: readonly string[], step = 1): { readonly all: number; readonly day: number; readonly night: number; readonly shrugs: number } {
  let f: Fight = start({ seed: 1, group: "villa", deck: [], rules: { ...PLAIN, energy: 3, cards: 0, on: 1, late: 10 }, patience: 1e9, most: 1e9, along: row });
  f = clone(f);
  for (const m of f.crew) if (m.id > 1) m.step = step;
  f.lift = [];
  f.room = [{ id: 9999, who: "partner", step: 1, free: 1e9, week: 1e9, cans: 0, asleep: false, rivals: [], more: 0, full: false }];
  f.aim = [9999];
  const did: number[] = [];
  let shrugs = 0;
  for (const key of ["end", "end", "ot"]) {
    const ev: Ev[] = [];
    f = apply(f, key, ev);
    did.push(ev.reduce((n, x) => n + (x.t === "strike" && x.side === 0 ? x.n - x.held : 0), 0));
    shrugs += ev.reduce((n, x) => n + (x.t === "make" && x.side === 0 && x.what === "shrug" ? x.n : 0), 0);
  }
  return { all: did[0]! + did[1]! + did[2]!, day: did[0]!, night: did[2]!, shrugs };
}

let r = 12345;
const die = (): number => ((r = (Math.imul(r, 1103515245) + 12345) >>> 0) >>> 8) / 2 ** 24;
const pick = <T>(of: readonly T[]): T => of[Math.floor(die() * of.length)]!;
/** Somebody as they come: one in five of them higher up. */
const anybody = (): string => (die() < 0.2 ? pick(HIGHER) : pick(WHITE));
const mean = (of: readonly number[]): number => of.reduce((a, b) => a + b, 0) / Math.max(1, of.length);
const mid = (of: readonly number[]): number => [...of].sort((a, b) => a - b)[of.length >> 1] ?? 0;

if (process.argv[1] === import.meta.filename) {
  const { values: v } = parseArgs({ options: { rows: { type: "string", default: "400" } } }), rows = Number(v.rows);
  console.log("how many sit besides him: hours in three days, the last a night (middle, mean), of the first day alone, and what one more adds to the middle");
  let had = 0;
  for (let n = 0; n <= 9; n++) {
    const of = Array.from({ length: rows }, () => hours(Array.from({ length: n }, anybody))), now = mid(of.map((x) => x.all));
    console.log(`${n}  ${String(now).padStart(6)} ${mean(of.map((x) => x.all)).toFixed(0).padStart(7)}  day ${String(mid(of.map((x) => x.day))).padStart(4)}  +${now - had}`);
    had = now;
  }
  for (const n of [1, 2, 3, 5, 7]) {
    const rowsOf = Array.from({ length: Math.min(rows, 200) }, () => Array.from({ length: n }, anybody)), base = rowsOf.map((x) => hours(x).all);
    const adds = [...WHITE, ...HIGHER, "rival"].map((who) => {
      const each = rowsOf.map((row, i) => { const at = Array.from({ length: n + 1 }, (_, to) => hours(row.toSpliced(to, 0, who)).all); return { best: Math.max(...at) - base[i]!, worst: Math.min(...at) - base[i]!, last: at.at(-1)! - base[i]!, first: at[0]! - base[i]! }; });
      return { who, best: mean(each.map((x) => x.best)), worst: mean(each.map((x) => x.worst)), last: mean(each.map((x) => x.last)), first: mean(each.map((x) => x.first)) };
    }).sort((a, b) => b.best - a.best);
    console.log(`beside ${n} others (they make ${mean(base).toFixed(0)}): who adds what, in the best place / first / last / worst`);
    console.log(adds.map((a) => `  ${a.who.padEnd(11)} ${a.best.toFixed(0).padStart(5)} ${a.first.toFixed(0).padStart(5)} ${a.last.toFixed(0).padStart(5)} ${a.worst.toFixed(0).padStart(5)}`).join("\n"));
  }
  console.log("alone:", [...WHITE, ...HIGHER, "rival"].map((who) => [who, hours([who])] as const).sort((a, b) => b[1].all - a[1].all).map(([w, h]) => `${w} ${h.all}${h.shrugs > 0 ? ` (${h.shrugs} shrugs)` : ""}`).join(", "));
}
