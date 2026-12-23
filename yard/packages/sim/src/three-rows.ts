// The table a builder reads beside a change: the same players on the same seeds, before and after it. Rows in
// (kit-row.ts), text out. Pure: bin/three-rows.ts plays the runs.

import type { KitRow } from "./kit-row.ts";
import { mix, unit } from "./model.ts";

/**
 * One player on the two builds. A side with no rows says why; the two sides' rows are of the same seeds, or are cut to
 * them. `asked`: the runs it was to play on each build; those with no row never came to an end.
 */
export type Played = { readonly player: string; readonly before: readonly KitRow[]; readonly after: readonly KitRow[]; readonly asked?: number; readonly why?: string };

type Pair = { readonly before: KitRow; readonly after: KitRow };

/** A number of a set of runs: a sum over runs over another sum, so that a run counts by what it holds (its fights of an act). */
type Measure = {
  readonly per: (r: KitRow) => readonly [of: number, over: number];
  /** The difference in words, from the two sides' sums. */
  readonly says: (d: Difference) => string;
};

export type Difference = { readonly player: string; readonly before: Side; readonly after: Side; /** After less before, and its 95% interval. */ readonly diff: number; readonly low: number; readonly high: number; readonly pairs: number };
type Side = { readonly of: number; readonly over: number };

const lostIn = (act: number) => (r: KitRow): boolean => r.result === "lost" && r.act === act;
const fightsIn = (act: number, r: KitRow) => r.fights.filter((f) => f.act === act);
const healthLost = (r: KitRow, act: number): number => fightsIn(act, r).reduce((s, f) => s + f.hpIn - f.hpOut, 0);

const actsOf = (rows: readonly KitRow[]): number[] => Array.from({ length: Math.max(3, ...rows.map((r) => r.act)) }, (_, i) => i + 1);

const one = (x: number): string => (Math.round(x * 10) / 10).toFixed(1);
const range = (d: Difference, scale: number, say: (x: number) => string): string => {
  const [a, b] = [d.low * scale, d.high * scale];
  return d.diff > 0 ? `${say(a)} to ${say(b)} more` : `${say(-b)} to ${say(-a)} fewer`;
};
const runs = (d: Difference, what: string): string => `${what} ${d.after.of} of ${d.pairs}, ${d.before.of} before (95% interval ${range(d, d.pairs, (x) => String(Math.round(x)))})`;

function measures(acts: readonly number[]): Measure[] {
  return [
    { per: (r) => [r.result === "won" ? 1 : 0, 1], says: (d) => runs(d, "won") },
    ...acts.map((act): Measure => ({ per: (r) => [lostIn(act)(r) ? 1 : 0, 1], says: (d) => runs(d, `ended in act ${act}`) })),
    ...acts.map((act): Measure => ({
      per: (r) => [healthLost(r, act), fightsIn(act, r).length],
      says: (d) => `health lost a fight in act ${act} ${one(d.after.of / d.after.over)}, ${one(d.before.of / d.before.over)} before (95% interval ${range(d, 1, one).replace("fewer", "less")})`,
    })),
  ];
}

// ---- which differences are real --------------------------------------------------------------------------------------

/** Times the two sides are dealt again. */
const DEALS = 4000;
/** A table of two builds that play alike says something changed once in this many. */
const ONCE_IN = 20;

type Sums = { readonly player: string; readonly measure: Measure; /** For each pair: before's two sums, then after's. */ readonly pairs: readonly (readonly [number, number, number, number])[] };

/** After less before, each pair counted `times`, with its sides changed over where `over`. */
function gap(s: Sums, times: (i: number) => number, over: (i: number) => boolean): number {
  let [a, b, c, d] = [0, 0, 0, 0];
  s.pairs.forEach((p, i) => {
    const n = times(i);
    const x = over(i);
    a += n * (x ? p[2] : p[0]);
    b += n * (x ? p[3] : p[1]);
    c += n * (x ? p[0] : p[2]);
    d += n * (x ? p[1] : p[3]);
  });
  return b === 0 || d === 0 ? 0 : c / d - a / b;
}

/**
 * The differences that are the change's and not luck's. Were the two builds alike, each seed's two runs could as well
 * change places. So they are dealt again, at random, many times, and a number is said only where it stands further apart
 * than the furthest of ALL the table's numbers does in 19 of 20 deals: a table holds some twenty numbers, and one of
 * them is often far apart by luck alone. The interval is the plain one of the number itself, seeds drawn again.
 */
export function differences(played: readonly Played[]): (Difference & { readonly says: string })[] {
  const all: Sums[] = played.flatMap(({ player, before, after }) => {
    const pairs = paired(before, after);
    return measures(actsOf([...before, ...after])).map((measure) => ({ player, measure, pairs: pairs.map((p) => [...measure.per(p.before), ...measure.per(p.after)] as const) }));
  });
  const seen = all.map((s) => gap(s, () => 1, () => false));
  // One deal changes the same seeds of a player over in each of its numbers: they rise and fall together.
  const who = played.map((p) => p.player);
  const dealt = Array.from({ length: DEALS }, (_, n) => all.map((s) => gap(s, () => 1, (i) => unit(mix(n, i, who.indexOf(s.player))) < 0.5)));
  const size = all.map((_, k) => Math.sqrt(dealt.reduce((s, d) => s + d[k]! ** 2, 0) / DEALS));
  const far = (gaps: readonly number[], k: number): number => (size[k] === 0 ? 0 : Math.abs(gaps[k]!) / size[k]!);
  const furthest = dealt.map((d) => Math.max(...all.map((_, k) => far(d, k)))).sort((x, y) => x - y);
  const bar = furthest[Math.ceil(DEALS * (1 - 1 / ONCE_IN)) - 1]!;
  return all.flatMap((s, k) => {
    if (far(seen, k) <= bar) return [];
    const drawn = Array.from({ length: DEALS }, (_, n) => {
      const times = new Array<number>(s.pairs.length).fill(0);
      for (let i = 0; i < times.length; i++) times[Math.floor(unit(mix(n, i, 11)) * times.length)]!++;
      return gap(s, (i) => times[i]!, () => false);
    }).sort((x, y) => x - y);
    const [low, high] = [drawn[Math.floor(DEALS * 0.025)]!, drawn[Math.ceil(DEALS * 0.975) - 1]!];
    if (low <= 0 && high >= 0) return [];
    const side = (at: 0 | 2): Side => ({ of: s.pairs.reduce((x, p) => x + p[at], 0), over: s.pairs.reduce((x, p) => x + p[at + 1]!, 0) });
    const d: Difference = { player: s.player, before: side(0), after: side(2), diff: seen[k]!, low, high, pairs: s.pairs.length };
    return [{ ...d, says: s.measure.says(d) }];
  });
}

/** The two runs of each seed both sides played. */
function paired(before: readonly KitRow[], after: readonly KitRow[]): Pair[] {
  const bySeed = new Map(before.map((r) => [r.seed, r]));
  return after.flatMap((r) => {
    const b = bySeed.get(r.seed);
    return b === undefined ? [] : [{ before: b, after: r }];
  });
}

/**
 * How many more runs each player gets, `most` at the most, when a run of each takes `cost` seconds: they have the same
 * share of `seconds`, and what a quick player leaves of its share goes to the slower ones.
 */
export function shared(cost: readonly number[], seconds: number, most: number): number[] {
  const runs = cost.map(() => 0);
  let left = Math.max(0, seconds);
  const quickFirst = cost.map((each, i) => ({ each, i })).sort((a, b) => a.each - b.each);
  quickFirst.forEach(({ each, i }, done) => {
    runs[i] = each === 0 ? most : Math.min(most, Math.floor(left / (cost.length - done) / each));
    left -= runs[i]! * each;
  });
  return runs;
}

// ---- the table -----------------------------------------------------------------------------------------------------

/** The fights that ended the most runs, each with how many runs met it. */
export function deadliest(rows: readonly KitRow[], most = 2): { readonly name: string; readonly ended: number; readonly met: number }[] {
  const ended = new Map<string, number>();
  // By the name on the screen: a fight that comes in two acts may be two cases of the game's, and is one fight to who plays it.
  for (const { end } of rows) if (end !== null) ended.set(end.name, (ended.get(end.name) ?? 0) + 1);
  return [...ended]
    .map(([name, n]) => ({ name, ended: n, met: rows.filter((r) => r.fights.some((f) => f.name === name)).length }))
    .sort((a, b) => b.ended - a.ended || a.met - b.met || a.name.localeCompare(b.name))
    .slice(0, most);
}

function lineOf(rows: readonly KitRow[], acts: readonly number[]): string[] {
  const capped = rows.filter((r) => r.result === "capped").length;
  const lost = acts.map((act) => {
    const fights = rows.reduce((s, r) => s + fightsIn(act, r).length, 0);
    return fights === 0 ? "-" : one(rows.reduce((s, r) => s + healthLost(r, act), 0) / fights);
  });
  return [
    `${rows.filter((r) => r.result === "won").length} of ${rows.length}`,
    acts.map((act) => rows.filter(lostIn(act)).length).join(" / ") + (capped === 0 ? "" : `, ${capped} never ended`),
    lost.join(" / "),
    deadliest(rows).map((f) => `${f.name} ${f.ended} of ${f.met}`).join(", "),
  ];
}

/** The runs that never came to an end, in words; null where all did. */
function lacking({ player, before, after, asked = 0 }: Played): string | null {
  const [b, a] = [asked - before.length, asked - after.length];
  if (b <= 0 && a <= 0) return null;
  return `${player}: ${Math.max(0, b)} of its ${asked} runs before and ${Math.max(0, a)} after never came to an end (given up as too long, or failed) and are left out on both sides. A won run takes longer than a lost one, so the wins may be too few`;
}

/** The whole answer: a table, two lines a player, and under it what changed and what is missing. */
export function tableOf(played: readonly Played[]): string {
  const cut = played.map((p) => {
    const pairs = paired(p.before, p.after);
    return { ...p, before: pairs.map((x) => x.before), after: pairs.map((x) => x.after) };
  });
  const acts = actsOf(cut.flatMap((p) => [...p.before, ...p.after]));
  const heads = ["", "", "won", `ended in act ${acts.join(" / ")}`, `health lost a fight, act ${acts.join(" / ")}`, "the fights that ended most runs, of the runs that met them"];
  const lines = cut.flatMap((p) => (p.after.length === 0 ? [[p.player, "", p.why ?? "no run ended", "", "", ""]] : [[p.player, "before", ...lineOf(p.before, acts)], ["", "after", ...lineOf(p.after, acts)]]));
  const grid = [heads, ...lines];
  // A line that says why a player has no runs may run on over the columns.
  const wide = heads.map((_, c) => Math.max(...grid.filter((l) => l[3] !== "").map((l) => l[c]!.length), c === 0 ? Math.max(...grid.map((l) => l[0]!.length)) : 0));
  const said = differences(cut.filter((p) => p.after.length > 0));
  const changed = cut
    .filter((p) => p.after.length > 0)
    .flatMap((p) => {
      const its = said.filter((d) => d.player === p.player);
      return its.length === 0 ? [`${p.player}: no difference ${p.after.length} runs can show`] : its.map((d) => `${p.player}: ${d.says}`);
    });
  const missing = played.filter((p) => p.why === undefined).flatMap((p) => lacking(p) ?? []);
  return [...grid.map((l) => l.map((x, c) => x.padEnd(wide[c]!)).join("  ").trimEnd()), "", ...changed, ...missing].join("\n");
}
