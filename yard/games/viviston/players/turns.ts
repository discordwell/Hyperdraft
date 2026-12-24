// What comes at her in each turn of a fight in which she does nothing, and how much of it plain hands can answer (asked for so, 2026-12-23):
//   node players/turns.ts [--difficulty regular] [group...]
// A line for each group: turns 1 to 6, what comes in all and in how many blows; `one`: the share of turns 2 to 5 that comes from one ship; `all`: how many plain
// hands answer the whole of turn 2; `five`: what share of turn 2 five of them can answer at most, by catching a ship or by a container before a bay.

import { parseArgs } from "node:util";
import { book } from "../content/index.ts";
import { door as makeDoor, type Door } from "../fight/door.ts";
import { Fight, RULES } from "../fight/engine.ts";
import type { State } from "../fight/types.ts";
import { meetingOf } from "../rules/reckon.ts";
import { runOf } from "../rules/run.ts";
import type { Difficulty } from "../rules/types.ts";

const { values: said, positionals } = parseArgs({ options: { difficulty: { type: "string", default: "hard" } }, allowPositionals: true });
const door = book.door as Door, k = door.known, TURNS = 6, SEEDS = 6, HANDS = 5;
void makeDoor;
/** The grip of the plain hand she sets out with. */
const GRIP = (k.parts.get("palm") as { readonly part?: { readonly grip: number } } | undefined)?.part?.grip ?? 3;

type Blow = { readonly by: string; readonly n: number; readonly sure: boolean };
type Ship = { readonly id: string; readonly pull: number; readonly blows: readonly number[]; readonly sure: boolean };

function blowsOf(s: State): Blow[] {
  return [...s.foes.filter((f) => f.still <= 0).flatMap((f) => f.acts.flatMap((a) => ((a.t === "shot" || a.t === "lob" || a.t === "blast" || a.t === "graze") && (a.in ?? 0) <= 0 && (a.n ?? 0) > 0 && (a.if === undefined || s.foes.some((g) => g.id === a.if)) ? [{ by: f.id, n: a.n as number, sure: a.always === true }] : [])))];
}
/** What `hands` plain hands stop at most: each ship is caught by as many as its pull takes, or its blows are met by a container each. */
function stops(ships: readonly Ship[], hands: number): number {
  let best = 0;
  const go = (i: number, left: number, sum: number, open: readonly number[]): void => {
    if (i === ships.length) {
      const by = open.flatMap((n) => Array.from({ length: Math.ceil(n / RULES.crate) }, (_, j) => Math.min(RULES.crate, n - j * RULES.crate))).sort((a, b) => b - a);
      best = Math.max(best, sum + by.slice(0, left).reduce((a, b) => a + b, 0));
      return;
    }
    const x = ships[i] as Ship, cost = Math.ceil(x.pull / GRIP);
    if (!x.sure && x.pull < 90 && cost <= left) go(i + 1, left - cost, sum + x.blows.reduce((a, b) => a + b, 0), open);
    go(i + 1, left, sum, [...open, ...x.blows]);
  };
  go(0, hands, 0, []);
  return best;
}
const shipsOf = (s: State): Ship[] => { const f = new Fight(k, s), all = blowsOf(s); return s.foes.map((x) => { const its = all.filter((b) => b.by === x.id); return { id: x.id, pull: f.pullOf(x), blows: its.map((b) => b.n), sure: its.some((b) => b.sure) }; }); };
const mean = (of: readonly number[]): number => (of.length === 0 ? 0 : of.reduce((a, b) => a + b, 0) / of.length);

const rows: string[][] = [["group", "act", ...Array.from({ length: TURNS }, (_, i) => `turn ${i + 1}`), "one", "all", "five"]];
const shares = new Map<string, number[]>();
for (const [group, g] of Object.entries(book.groups)) {
  if (g.act === 0 || (positionals.length > 0 && !positionals.includes(group))) continue;
  const run = { ...runOf(book).newRun({ seed: 3, difficulty: said.difficulty as Difficulty }), act: g.act };
  const sums = Array.from({ length: TURNS }, () => [] as number[]), many = Array.from({ length: TURNS }, () => [] as number[]), ones: number[] = [], all: number[] = [], five: number[] = [];
  for (let seed = 1; seed <= SEEDS; seed++) {
    let s = door.start({ ...meetingOf(book, run, g.rank, group), blood: 9999, bloodMax: 9999, seed });
    for (let turn = 1; turn <= TURNS && s.over === null; turn++) {
      const blows = blowsOf(s), sum = blows.reduce((n, b) => n + b.n, 0);
      sums[turn - 1]?.push(sum); many[turn - 1]?.push(blows.length);
      if (turn > 1 && turn < TURNS && sum > 0) ones.push(Math.max(...s.foes.map((f) => blows.filter((b) => b.by === f.id).reduce((n, b) => n + b.n, 0))) / sum);
      if (turn === 2) { const ships = shipsOf(s); let hands = 0; while (sum > 0 && hands < 20 && stops(ships, hands) < sum) hands++; all.push(hands); five.push(sum === 0 ? 1 : stops(ships, HANDS) / sum); }
      s = { ...door.step(s, { key: "end", kind: "end", moves: false, text: "" }).state, wounds: s.wounds };
    }
  }
  rows.push([`${group}${g.arrives === undefined ? "" : ` (+${[...new Set(g.arrives.map((x) => x.turn))].join()})`}`, `${g.act} ${g.rank}`, ...sums.map((x, i) => `${Math.round(mean(x))}/${mean(many[i] ?? []).toFixed(1)}`), `${Math.round(100 * mean(ones))}%`, mean(all).toFixed(1), `${Math.round(100 * mean(five))}%`]);
  const at = `${g.act} ${g.rank}`; shares.set(at, [...(shares.get(at) ?? []), mean(five)]);
}
const wide = (rows[0] as string[]).map((_, i) => Math.max(...rows.map((r) => (r[i] ?? "").length)));
console.log(rows.map((r) => r.map((x, i) => (i < 2 ? x.padEnd(wide[i] ?? 0) : x.padStart(wide[i] ?? 0))).join("  ")).join("\n"));
console.log([...shares].map(([at, of]) => `${at}: five hands answer ${Math.round(100 * mean(of))}% of turn 2`).join("; "));
