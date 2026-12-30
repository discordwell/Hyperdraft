// What whole runs are like, fight by fight: how long, how large the largest turn, what patience is left, and where runs end.
//   node games/make-them-work/players/tell.ts [--runs 20] [--seed 1] [--who knows|looks] [--difficulty hard|regular] [--json]
//       [--without seating,night]   the one who knows, and never takes these cards nor these people along
//       [--still]                   nobody is relocated
//       [--rule carries=1,moving=2]   numbers of the fight's rules, for this count only
// With --json a line for each run, so that several of these can go side by side.

import { parseArgs } from "node:util";
import type { Difficulty } from "../../../packages/run/src/index.ts";
import { game } from "../content/index.ts";
import type { Shown } from "../fight/door.ts";
import { words } from "../content/words.ts";
import { PEOPLE } from "../fight/people.ts";
import { type Fight, MOVING, cardOf } from "../fight/rules.ts";
import { pilots, still, without } from "./run.ts";

export type Fought = { readonly group: string; readonly act: number; readonly rank: string; readonly days: number; readonly from: number; readonly to: number; readonly most: number; readonly nights: number; /** How often somebody was relocated, and on how many days. */ readonly seats: number; readonly seatDays: number; /** On how many of those days he left a card in his hand that the energy would have paid for; and whom he moved: his or theirs, what they do, the day. */ readonly instead: number; readonly who: readonly string[]; readonly signed: number; readonly along: readonly string[]; readonly won: boolean };
export type Told = { readonly seed: number; readonly who: string; readonly difficulty: string; readonly won: boolean; readonly act: number; readonly lostTo: string | null; readonly keys: number; readonly ms: number; readonly fights: readonly Fought[]; readonly deck: readonly string[]; /** Of each act he came through: his presses in it, and how many cards he had as it ended. */ readonly acts: readonly { readonly keys: number; readonly cards: number }[] };

export function tell(seed: number, who: "knows" | "looks", difficulty: Difficulty, never: readonly string[] = [], stays = false): Told {
  const run = game.rules, player = never.length > 0 ? without(new Set(never))(seed) : (stays ? still : pilots)[who](seed), began = performance.now(), fights: Fought[] = [], acts: { keys: number; cards: number }[] = [];
  let s = run.newRun({ seed, difficulty }), keys = 0, now: { group: string; act: number; rank: string; from: number; most: number; nights: number; seats: number; seatDays: Set<number>; instead: number; who: string[]; along: readonly string[]; last: Fight } | null = null;
  for (; run.ended(s) === null; keys++) {
    if (keys > 20_000) throw new Error(`seed ${seed}: a run that does not end`);
    const key = player(s), r = run.step(s, key);
    if (!r.ok) throw new Error(`seed ${seed}, after ${keys} acts, ${key}: ${r.why}`);
    if (s.place.at === "fight" && s.asks.length === 0) {
      now ??= { group: s.place.group, act: s.act, rank: s.place.rank, from: s.health, most: 0, nights: 0, seats: 0, seatDays: new Set(), instead: 0, who: [], along: s.own.along, last: s.place.fight as Fight };
      if (key.startsWith("f:seat")) {
        const id = Number(key.split(":")[2]), his = now.last.crew.find((m) => m.id === id), m = his ?? now.last.room.find((x) => x.id === id)!;
        now.seats++;
        now.seatDays.add(now.last.day);
        now.who.push(`${his === undefined ? "theirs" : "his"} ${PEOPLE[m.who]!.does} ${now.last.day}`);
      }
      if ((key === "f:end" || key === "f:ot") && now.seatDays.has(now.last.day)) {
        const f = now.last, paid = now.who.filter((w) => w.endsWith(` ${f.day}`)).length * MOVING;
        if (f.hand.some((uid) => ((c) => { const { cost } = words.face(c.id, c.level); return cost !== null && cost > f.energy && cost <= f.energy + paid; })(cardOf(f, uid)))) now.instead++;
      }
      for (const e of r.events) {
        if (e.e !== "fight") continue;
        const { ev, fight } = e.event as Shown, hours = ev.reduce((n, x) => n + (x.t === "strike" && x.side === 0 ? x.n - x.held : 0), 0);
        now.last = fight;
        if (key === "f:end" || key === "f:ot") now.most = Math.max(now.most, hours);
        if (key === "f:ot") now.nights++;
      }
      if (now.last.over !== null) {
        const { group, act, rank, from, most, nights, seats, seatDays, instead, who: moved, along, last } = now;
        fights.push({ group, act, rank, days: last.day, from, to: last.patience, most, nights, seats, seatDays: seatDays.size, instead, who: moved, signed: last.crew.length - 1 - along.length, along, won: last.over === "won" });
        now = null;
      }
    }
    if (r.state.act > s.act) acts.push({ keys: keys + 1 - acts.reduce((n, a) => n + a.keys, 0), cards: r.state.deck.length });
    s = r.state;
  }
  return { seed, who, difficulty, won: run.ended(s) === "won", act: s.act, lostTo: s.tally.lostTo, keys, ms: Math.round(performance.now() - began), fights, deck: s.deck.map((c) => c.id + "+".repeat(c.level)), acts };
}

const middle = (of: readonly number[]): number => [...of].sort((a, b) => a - b)[of.length >> 1] ?? 0;
export function say(all: readonly Told[]): string {
  const lines = [`${all.length} runs: ${Math.round((100 * all.filter((t) => t.won).length) / all.length)}% won; past act 1 ${all.filter((t) => t.act > 1 || t.won).length}, act 2 ${all.filter((t) => t.act > 2 || t.won).length}, act 3 ${all.filter((t) => t.act > 3 || t.won).length}; ${middle(all.map((t) => t.fights.length))} fights, ${middle(all.map((t) => t.fights.reduce((n, f) => n + f.days, 0)))} days, ${middle(all.map((t) => t.keys))} presses, ${Math.round(middle(all.map((t) => t.ms)) / 1000)} s a run`];
  const fights = all.flatMap((t) => t.fights), sum = (of: (f: Fought) => number): number => fights.reduce((n, f) => n + of(f), 0);
  lines.push(`somebody is relocated ${(sum((f) => f.seats) / Math.max(1, all.length)).toFixed(1)} times a run, in ${Math.round((100 * sum((f) => (f.seats > 0 ? 1 : 0))) / Math.max(1, fights.length))}% of the fights and on ${Math.round((100 * sum((f) => f.seatDays)) / Math.max(1, sum((f) => f.days)))}% of the days; on ${Math.round((100 * sum((f) => f.instead)) / Math.max(1, sum((f) => f.seatDays)))}% of those in place of a card he could have paid for`);
  for (const act of [1, 2, 3]) {
    const through = all.filter((t) => t.acts.length >= act);
    if (through.length > 0) lines.push(`act ${act}, by those who came through it: ${middle(through.map((t) => t.acts[act - 1]!.keys))} presses, ${middle(through.map((t) => t.fights.filter((f) => f.act === act).reduce((n, f) => n + f.days, 0)))} days in ${middle(through.map((t) => t.fights.filter((f) => f.act === act).length))} fights, ${middle(through.map((t) => t.acts[act - 1]!.cards))} cards at its end`);
  }
  for (const act of [1, 2, 3, 4]) for (const rank of ["fight", "hard", "boss"]) {
    const of = all.flatMap((t) => t.fights).filter((f) => f.act === act && f.rank === rank), won = of.filter((f) => f.won);
    if (of.length === 0) continue;
    const by = [...new Set(of.map((f) => f.group))].map((g) => ((q) => `${g} ${q.filter((f) => f.won).length}/${q.length}`)(of.filter((f) => f.group === g)));
    lines.push(`act ${act} ${rank.padEnd(5)} won ${String(Math.round((100 * won.length) / of.length)).padStart(3)}% of ${String(of.length).padStart(3)}  days ${middle(won.map((f) => f.days))}  nights ${middle(won.map((f) => f.nights))}  largest turn ${middle(won.map((f) => f.most))}  signed ${middle(won.map((f) => f.signed))}  patience ${middle(won.map((f) => f.from))} to ${middle(won.map((f) => f.to))}  | ${by.join(", ")}`);
  }
  return lines.join("\n");
}

if (process.argv[1] === import.meta.filename) {
  const { values: v } = parseArgs({ options: { runs: { type: "string", default: "20" }, seed: { type: "string", default: "1" }, step: { type: "string", default: "1" }, who: { type: "string", default: "knows" }, difficulty: { type: "string", default: "hard" }, without: { type: "string", default: "" }, still: { type: "boolean", default: false }, rule: { type: "string", default: "" }, json: { type: "boolean", default: false } } });
  const all: Told[] = [];
  for (const [name, n] of v.rule.split(",").filter(Boolean).map((x) => x.split("=") as [string, string])) (game.content.numbers.rules as Record<string, number>)[name] = Number(n);
  for (let i = 0; i < Number(v.runs); i++) {
    const t = tell(Number(v.seed) + i * Number(v.step), v.who as "knows", v.difficulty as Difficulty, v.without.split(",").filter(Boolean), v.still);
    all.push(t);
    if (v.json) console.log(JSON.stringify(t));
  }
  if (!v.json) console.log(say(all));
}
