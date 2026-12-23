// What the counted runs show (tools/acts/count.ts): acts a turn and a fight, ours and theirs, by the act of the run and by
// how the run ended; which cards and keepsakes ours came from; what was taken when it was offered. In yard/:
//
//   node tools/acts/page.ts fights.jsonl            everything
//   node tools/acts/page.ts fights.jsonl --usual    writes tools/acts/usual.json, what tools/acts/table.ts reads cards with
//
// An act of ours is a card played or a card pitched. An act of theirs is a move somebody stood ready to make as your turn
// began; it did not come if he was down by then, was made to stand still, or the case had closed.

import { readFileSync, writeFileSync } from "node:fs";
import type { Choice, Did, Fight, Run } from "./count.ts";
import { actsIn } from "./worth.ts";

type Usual = { is: "usual"; counts: Record<string, [number, number]>; aTurn: Record<string, number>; turns: number };
const lines = readFileSync(process.argv[2]!, "utf8").split("\n").filter((l) => l.startsWith("{")).map((l) => JSON.parse(l) as Fight | Choice | Run | Usual);
const fights = lines.filter((l): l is Fight => l.is === "fight"), choices = lines.filter((l): l is Choice => l.is === "choice"), runs = lines.filter((l): l is Run => l.is === "run");
const sum = (v: readonly number[]): number => v.reduce((a, b) => a + b, 0);
const by = <T>(v: readonly T[], f: (x: T) => number): number => sum(v.map(f));
const r = (n: number, d = 1): string => (Number.isFinite(n) ? n.toFixed(d) : "-");
const pc = (a: number, b: number): string => (b === 0 ? "-" : `${Math.round((100 * a) / b)}%`);

if (process.argv.includes("--usual")) {
  const us = lines.filter((l): l is Usual => l.is === "usual");
  const all = sum(us.map((u) => u.turns));
  const counts: Record<string, [number, number]> = {}, aTurn: Record<string, number> = {};
  for (const u of us) { for (const [k, [x, n]] of Object.entries(u.counts)) { const c = (counts[k] ??= [0, 0]); c[0] += x * n; c[1] += n; } for (const [k, n] of Object.entries(u.aTurn)) aTurn[k] = (aTurn[k] ?? 0) + (n * u.turns) / all; }
  const two = (n: number): number => Math.round(n * 100) / 100;
  writeFileSync(new URL("./usual.json", import.meta.url), `${JSON.stringify({ counts: Object.fromEntries(Object.entries(counts).sort().map(([k, [x, n]]) => [k, [two(x / n), n]])), aTurn: Object.fromEntries(Object.entries(aTurn).sort().map(([k, n]) => [k, two(n)])), turns: two(by(fights, (f) => f.turns) / fights.length) }, null, 1)}\n`);
}

console.log(`${runs.length} runs, ${runs.filter((x) => x.won).length} won; lost in act 1/2/3: ${[1, 2, 3].map((a) => runs.filter((x) => !x.won && x.act === a).length).join("/")}; ${fights.length} fights\n`);
const HEAD = "| | fights | turns | acts a turn | played | pitched | energy a turn | energy left | cards drawn | cards left | pitches left | acts a fight | symbols placed a turn | hit a turn | Block a turn | moves ready a turn | made a turn | made a fight | never come | down | held | closed | health | by the steps |";
const line = (name: string, v: readonly Fight[]): void => {
  const t = by(v, (f) => f.turns), n = v.length, s = by(v, (f) => f.shown);
  console.log(`| ${[name, n, r(t / n), r(by(v, (f) => f.plays + f.pitched + f.both) / t, 2), r(by(v, (f) => f.plays) / t, 2), r(by(v, (f) => f.pitched) / t, 2), r(by(v, (f) => f.energy) / t, 2), r(by(v, (f) => f.energyLeft) / t, 2), r(by(v, (f) => f.drawn) / t, 2), r(by(v, (f) => f.cardsLeft) / t, 2), r(by(v, (f) => f.pitchLeft) / t, 2), r(by(v, (f) => f.plays + f.pitched + f.both) / n), r(by(v, (f) => f.placed) / t, 2), r(by(v, (f) => f.damage) / t), r(by(v, (f) => f.block) / t), r(s / t, 2), r(by(v, (f) => f.made) / t, 2), r(by(v, (f) => f.made) / n), pc(s - by(v, (f) => f.made), s), pc(by(v, (f) => f.down), s), pc(by(v, (f) => f.stopped), s), pc(by(v, (f) => f.closed), s), r(by(v, (f) => f.hp0 - f.hp1) / n), pc(v.filter((f) => f.way === "cracked").length, n)].join(" | ")} |`);
};
console.log(HEAD); console.log(HEAD.replace(/[^|]+/g, " --- "));
for (const act of [1, 2, 3]) { const v = fights.filter((f) => f.act === act); if (v.length === 0) continue; line(`Act ${act}`, v); line(`Act ${act}, runs won`, v.filter((f) => f.won)); line(`Act ${act}, runs lost`, v.filter((f) => !f.won)); for (const t of ["normal", "elite", "boss"]) line(`Act ${act}, ${t}`, v.filter((f) => f.tier === t)); }

// Whether a run was going to be won shows in which number? Each run's own mean over an act, the won against the lost, in standard deviations.
const MARKS: readonly [string, (v: readonly Fight[]) => number][] = [
  ["acts a turn", (v) => by(v, (f) => f.plays + f.pitched + f.both) / by(v, (f) => f.turns)], ["cards played a turn", (v) => by(v, (f) => f.plays) / by(v, (f) => f.turns)], ["pitched a turn", (v) => by(v, (f) => f.pitched) / by(v, (f) => f.turns)],
  ["energy a turn", (v) => by(v, (f) => f.energy) / by(v, (f) => f.turns)], ["cards drawn a turn", (v) => by(v, (f) => f.drawn) / by(v, (f) => f.turns)],
  ["damage a card played", (v) => by(v, (f) => f.damage) / by(v, (f) => f.plays)], ["Block a card played", (v) => by(v, (f) => f.block) / by(v, (f) => f.plays)], ["symbols placed a card pitched", (v) => by(v, (f) => f.placed) / by(v, (f) => f.pitched)], ["symbols placed a turn", (v) => by(v, (f) => f.placed) / by(v, (f) => f.turns)],
  ["turns a fight", (v) => by(v, (f) => f.turns) / v.length], ["their moves made a turn", (v) => by(v, (f) => f.made) / by(v, (f) => f.turns)], ["their moves made a fight", (v) => by(v, (f) => f.made) / v.length], ["share of theirs that never comes", (v) => 1 - by(v, (f) => f.made) / Math.max(1, by(v, (f) => f.shown))], ["health lost a move made", (v) => by(v, (f) => f.hp0 - f.hp1) / Math.max(1, by(v, (f) => f.made))], ["cards in the deck", (v) => by(v, (f) => f.deck) / v.length], ["keepsakes", (v) => by(v, (f) => f.relics) / v.length],
];
console.log("\n| The mean of a run's fights | " + [1, 2, 3].map((a) => `Act ${a}, won | lost | apart`).join(" | ") + " |\n| --- |" + " --- |".repeat(9));
for (const [name, f] of MARKS) console.log(`| ${name} | ${[1, 2, 3].map((act) => {
  const of = (won: boolean): number[] => runs.filter((x) => x.won === won).map((x) => fights.filter((y) => y.act === act && y.s === x.s && y.row === x.row)).filter((v) => v.length > 1).map(f).filter(Number.isFinite);
  const [a, b] = [of(true), of(false)]; const m = (v: readonly number[]): number => sum(v) / v.length; const sd = (v: readonly number[]): number => Math.sqrt(sum(v.map((x) => (x - m(v)) ** 2)) / Math.max(1, v.length - 1));
  const s = Math.sqrt((sd(a) ** 2 + sd(b) ** 2) / 2);
  return `${r(m(a), 2)} (${a.length}) | ${r(m(b), 2)} (${b.length}) | ${r((m(a) - m(b)) / s)}`;
}).join(" | ")} |`);

for (const act of [1, 2, 3]) {
  const v = fights.filter((f) => f.act === act); if (v.length === 0) continue;
  const turns = by(v, (f) => f.turns), all = by(v, (f) => f.plays + f.pitched + f.both);
  const of = new Map<string, { acts: number; held: number; hurt: number; turns: number; plays: number }>();
  for (const f of v) for (const [k, d] of Object.entries(f.by) as [string, Partial<Did>][]) { const x = of.get(k) ?? { acts: 0, held: 0, hurt: 0, turns: 0, plays: 0 }; x.acts += actsIn(d); x.held += (d.held ?? 0) + (d.out ?? 0); x.hurt += d.damage ?? 0; x.turns += f.turns; x.plays += d.plays ?? 0; of.set(k, x); }
  const cards = [...of].filter(([k]) => !k.startsWith("rule:")), more = sum(cards.map(([, x]) => x.acts));
  console.log(`\nAct ${act}: ${r(all / turns, 2)} acts a turn; cards and keepsakes gave ${r(more / turns, 2)} of them; ${[...of].filter(([k]) => k.startsWith("rule:")).map(([k, x]) => `${k} ${r(x.acts / turns, 2)}`).join(", ")}`);
  console.log(`  acts from: ${cards.sort((a, b) => b[1].acts - a[1].acts).slice(0, 24).map(([k, x]) => `${k} ${r(x.acts / turns, 2)} (${r(x.plays > 0 ? x.acts / x.plays : x.acts / x.turns, 2)} each, ${x.plays || `${x.turns} turns`})`).join("; ")}`);
  console.log(`  held from: ${cards.filter(([, x]) => x.held > 0).sort((a, b) => b[1].held - a[1].held).slice(0, 14).map(([k, x]) => `${k} ${x.held} in ${x.plays}`).join("; ")}`);
  console.log(`  damage from: ${cards.sort((a, b) => b[1].hurt - a[1].hurt).slice(0, 14).map(([k, x]) => `${k} ${x.hurt}`).join("; ")}`);
}

// What becomes of a card in hand: played for its deed, pitched for its symbols, or thrown away as the turn ends.
const use = new Map<string, [number, number, number]>();
for (const f of fights) for (const [k, d] of Object.entries(f.by) as [string, Partial<Did>][]) if (/^\w+\+?$/.test(k)) { const u = use.get(k) ?? [0, 0, 0]; u[0] += d.plays ?? 0; u[1] += d.pitched ?? 0; u[2] += d.left ?? 0; use.set(k, u); }
const often = [...use].filter(([, u]) => sum(u) >= 25).sort((a, b) => b[1][0] / sum(b[1]) - a[1][0] / sum(a[1]));
console.log(`\nPlayed, pitched, left in the hand (of the times seen; 25 at least): ${often.map(([k, u]) => `${k} ${pc(u[0], sum(u))}/${pc(u[1], sum(u))}/${pc(u[2], sum(u))} (${sum(u)})`).join("; ")}`);

console.log("\nCHOICES");
const kinds = [...new Set(choices.map((c) => c.what))];
for (const k of kinds) for (const act of [1, 2, 3]) {
  const v = choices.filter((c) => c.what === k && c.act === act); if (v.length === 0) continue;
  const got = new Map<string, number>(); for (const c of v) for (const x of c.took.length === 0 ? ["(nothing)"] : c.took) got.set(x, (got.get(x) ?? 0) + 1);
  console.log(`${k}, act ${act}: ${v.length}, nothing taken ${pc(v.filter((c) => c.took.length === 0).length, v.length)}; ${k === "card" || k === "lead" ? "" : [...got].sort((a, b) => b[1] - a[1]).slice(0, 26).map(([x, n]) => `${x} ${n}`).join(", ")}`);
}
for (const what of ["card", "eliteRelic", "bossRelic", "prizeRelic", "shop"]) {
  const tally = new Map<string, [number, number, number, number]>();
  for (const c of choices.filter((x) => x.what === what)) for (const o of new Set(c.of.map((x) => x.replace("+", "")))) { const t = tally.get(o) ?? [0, 0, 0, 0]; t[1]++; if (c.took.includes(o)) { t[0]++; if (c.won) t[2]++; } else if (c.won) t[3]++; tally.set(o, t); }
  const list = [...tally].filter(([, t]) => t[1] >= 4).sort((a, b) => b[1][0] / b[1][1] - a[1][0] / a[1][1] || b[1][1] - a[1][1]);
  const words = ([k, t]: (typeof list)[number]): string => `${k} ${t[0]}/${t[1]}`;
  console.log(`\n${what}, taken most: ${list.slice(0, 40).map(words).join(", ")}\n${what}, taken least: ${list.slice(-60).reverse().map(words).join(", ")}`);
}
// Holding it: runs won of the runs that held it by the end of Act 1, against all that got so far.
console.log(`\nTurns in which every card the limit lets go was pitched: ${pc(by(fights, (f) => f.full), by(fights, (f) => f.turns))}`);
