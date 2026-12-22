// The table that says what a run is like, from the runs played: what it meets, takes and spends, by act.

import { book } from "../content/index.ts";
import type { Rank, StopKind } from "../rules/types.ts";
import type { ActLog, Played } from "./run.ts";

const RANKS: readonly Rank[] = ["fight", "hard", "boss"];
const KINDS: readonly StopKind[] = ["fight", "hard", "port", "quiet", "lifeboat", "graveyard", "signal"];
const mean = (xs: readonly number[]): number => (xs.length === 0 ? Number.NaN : xs.reduce((a, b) => a + b, 0) / xs.length);
const f1 = (x: number): string => (Number.isFinite(x) ? x.toFixed(1) : "-");
const pct = (x: number): string => (Number.isFinite(x) ? `${Math.round(100 * x)}%` : "-");
/** The low and the high tenth, and the middle. */
const spread = (xs: readonly number[]): string => {
  const s = [...xs].sort((a, b) => a - b);
  const at = (q: number): number => s[Math.min(s.length - 1, Math.floor(q * s.length))] ?? Number.NaN;
  return s.length === 0 ? "-" : `${at(0.1)}-${at(0.5)}-${at(0.9)}`;
};

/** Rows in columns, the first to the left and the others to the right. */
export function columns(rows: readonly (readonly string[])[]): string {
  const wide = (rows[0] ?? []).map((_, i) => Math.max(...rows.map((r) => (r[i] ?? "").length)));
  return rows.map((r) => `  ${r.map((c, i) => (i === 0 ? c.padEnd(wide[i] as number) : c.padStart(wide[i] as number))).join("  ")}`.trimEnd()).join("\n");
}

export function tableOf(played: readonly Played[]) {
  const n = played.length;
  const acts = [1, 2, 3].map((act) => played.flatMap((p) => p.acts.filter((a) => a.act === act)));
  // Only acts played to their end say what an act pays and costs.
  const whole = acts.map((xs) => xs.filter((a) => !a.over || a.tally.won.boss > 0));
  const row = (name: string, of: (a: ActLog) => number): string[] => [name, ...whole.map((xs) => f1(mean(xs.map(of)))), f1(whole.reduce((sum, xs) => sum + mean(xs.map(of)), 0))];
  /** Something she has, not something she did: a run's sum of it says nothing. */
  const stock = (name: string, of: (a: ActLog) => number): string[] => [...row(name, of).slice(0, 4), ""];
  const line = (name: string, of: (a: ActLog) => string | number): string[] => [name, ...whole.map((xs) => spread(xs.map((a) => Number(of(a))))), ""];
  const made = (a: ActLog): number => KINDS.reduce((sum, k) => sum + a.tally.stops[k], 0);
  const bags = (r: Readonly<Record<string, number>>): number => Object.values(r).reduce((a, b) => a + b, 0);

  const ends = { won: played.filter((p) => p.won).length / n, lost: [1, 2, 3].map((act) => played.filter((p) => !p.won && p.act === act).length / n), by: RANKS.map((r) => played.filter((p) => !p.won && p.fights.at(-1)?.rank === r).length / Math.max(1, played.filter((p) => !p.won).length)) };
  const fights = played.flatMap((p) => p.fights);
  const kinds = [1, 2, 3].flatMap((act) => RANKS.map((rank) => {
    const xs = fights.filter((f) => f.act === act && f.rank === rank);
    const won = xs.filter((f) => f.won);
    return { act, rank, met: xs.length / n, from: mean(xs.map((f) => f.from)), lost: mean(won.map((f) => f.from - f.to)), dies: 1 - won.length / xs.length, turns: mean(won.map((f) => f.turns)), held: mean(won.map((f) => f.held)), of: mean(won.map((f) => f.foes)), thrown: mean(won.map((f) => f.thrown)) };
  })).filter((k) => k.met > 0);
  const winners = played.filter((p) => p.won);
  const last = fights.filter((f) => f.act === 3 && f.rank === "boss");
  const byLights = [[0, 0], [1, 7], [8, 14], [15, 40]].map(([lo, hi]) => ({ lo, hi, xs: last.filter((f) => f.lights >= (lo as number) && f.lights <= (hi as number)) })).filter((b) => b.xs.length > 0);

  const meets = [
    ["", "act 1", "act 2", "act 3", "run"],
    row("stops made, the boss not counted", made),
    ...KINDS.map((k) => [`  ${k}`, ...whole.map((xs) => `${f1(mean(xs.map((a) => a.tally.stops[k])))} of ${f1(mean(xs.map((a) => a.chart[k])))}`), f1(whole.reduce((sum, xs) => sum + mean(xs.map((a) => a.tally.stops[k])), 0))]),
    line("  low tenth, middle, high tenth", made),
    row("days", (a) => a.days),
    row("  sailing", (a) => a.tally.days.lanes),
    row("  sailing, for each stop made", (a) => a.tally.days.lanes / (made(a) + 1)).slice(0, 4).concat(""),
    row("  lying in quiet water", (a) => a.tally.days.quiet),
    row("  at signals", (a) => a.tally.days.other),
    line("  low tenth, middle, high tenth", (a) => a.days),
    stock("lights left at the end", (a) => a.lights[1]),
    line("  low tenth, middle, high tenth", (a) => a.lights[1]),
  ];
  const takes = [
    ["", "act 1", "act 2", "act 3", "run"],
    row("wrecks held", (a) => bags(a.tally.fates)),
    row("  grafted", (a) => a.tally.fates.graft),
    row("  eaten", (a) => a.tally.fates.eat),
    row("  stripped", (a) => a.tally.fates.strip),
    row("parts shown to her", (a) => bags(a.tally.seen)),
    row("parts that joined", (a) => bags(a.tally.joined)),
    row("  common", (a) => a.tally.joined.common),
    row("  uncommon", (a) => a.tally.joined.uncommon),
    row("  rare", (a) => a.tally.joined.rare),
    row("parts grown further", (a) => a.tally.furthered),
    row("went home", (a) => a.tally.home),
    stock("racks with a part, at the end", (a) => a.parts[1]),
    stock("cards in the deck, at the end", (a) => a.deck),
    stock("people aboard, at the end", (a) => a.people),
  ];
  const spends = [
    ["", "act 1", "act 2", "act 3", "run"],
    row("blood lost", (a) => a.tally.bloodLost),
    row("blood back", (a) => bags(a.tally.bloodBack)),
    ...(["eaten", "quiet", "port", "seam", "other"] as const).map((k) => row(`  ${k}`, (a) => a.tally.bloodBack[k])),
    stock("blood at the end", (a) => a.blood[1]),
    row("containers taken on", (a) => a.tally.gained),
    row("  thrown in fights", (a) => a.tally.thrown),
    row("  paid", (a) => a.tally.paid),
    row("  overboard for a part", (a) => a.tally.overboard),
    stock("containers at the end", (a) => a.containers[1]),
  ];
  const won = mean(winners.map((p) => p.end.containers));
  const text = [
    `WHERE RUNS END   act 1: ${pct(ends.lost[0] as number)}   act 2: ${pct(ends.lost[1] as number)}   act 3: ${pct(ends.lost[2] as number)}   won: ${pct(ends.won)}      lost to a fight ${pct(ends.by[0] as number)}, a hard fight ${pct(ends.by[1] as number)}, a boss ${pct(ends.by[2] as number)}`,
    "",
    "WHAT A RUN MEETS   acts played to their end",
    columns(meets),
    "",
    "WHAT IT TAKES",
    columns(takes),
    "",
    "WHAT IT SPENDS",
    columns(spends),
    "",
    "WHAT A FIGHT COSTS   of the fights won",
    columns([["", "met a run", "blood before", "blood lost", "lost", "turns", "wrecks held", "containers thrown"], ...kinds.map((k) => [`act ${k.act} ${k.rank}`, k.met.toFixed(2), f1(k.from), f1(k.lost), pct(k.dies), f1(k.turns), `${f1(k.held)} of ${f1(k.of)}`, f1(k.thrown)])]),
    "",
    `THE LAST FIGHT, BY LIGHTS   ${byLights.map((b) => `${b.lo === b.hi ? b.lo : `${b.lo}-${b.hi}`}: ${pct(b.xs.filter((f) => f.won).length / b.xs.length)} won of ${b.xs.length}`).join("   ")}`,
    `RUNS WON   ${winners.length}: ${f1(won)} containers arrive, ${f1(mean(winners.map((p) => p.end.lights)))} lights, ${f1(mean(winners.map((p) => p.end.deck.length)))} cards, ${f1(mean(winners.map((p) => p.end.people.length)))} people, day ${f1(mean(winners.map((p) => p.end.day)))}`,
  ].join("\n");
  const brief = `won ${pct(ends.won)}   lost in act 1 ${pct(ends.lost[0] as number)}, 2 ${pct(ends.lost[1] as number)}, 3 ${pct(ends.lost[2] as number)}   stops ${whole.map((xs) => f1(mean(xs.map(made)))).join(" ")}   days ${whole.map((xs) => f1(mean(xs.map((a) => a.days)))).join(" ")}   lights at the last fight ${f1(mean(last.map((f) => f.lights)))}   parts joined ${f1(mean(played.map((p) => bags(p.end.tally.joined))))}   lost blood by rank ${kinds.map((k) => `${k.act}${k.rank[0]} ${f1(k.lost)}`).join(", ")}`;
  return { text, brief, data: { runs: n, ends, kinds, stops: whole.map((xs) => Object.fromEntries(KINDS.map((k) => [k, mean(xs.map((a) => a.tally.stops[k]))]))), days: whole.map((xs) => mean(xs.map((a) => a.days))), numbers: book.numbers } };
}
