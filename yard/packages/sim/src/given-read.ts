// What each thing given (given.ts) was worth, read of the fights played with it and without it: health saved, moves of
// the foes that never came, fights won; and the same against what an ordinary thing did for the very same fight, which
// leaves out the luck of the fight as it came to be. Every interval is over runs: fights of one run are of one deck.

import { give, mean } from "./acts-read.ts";
import { fightName } from "./given.ts";
import type { KitRow } from "./kit-row.ts";

type One = { readonly run: number; readonly act: number; readonly tier: string; readonly left: number; readonly foes: number; readonly won: boolean };
/** `once`: health the thing brought along. */
type Pair = { readonly fight: string; readonly without: One; readonly with: One; readonly once: number };
export type Share = { readonly mean: number; readonly give: number };
export type Worth = {
  readonly thing: string;
  readonly fights: number;
  /** The runs those fights are of. */
  readonly runs: number;
  /** Health left after a fight, more than without the thing: none after a lost one, and what it brought along not counted. */
  readonly health: Share;
  /** The health it brings along, once a run and not a fight: a relic that raises the most health. */
  readonly once: number;
  /** Against the mean of the ordinary things on the same fights, where half of them or more were played; null without such a fight. */
  readonly beside: Share | null;
  /** Moves of the foes fewer, of the fights won both ways. */
  readonly foes: Share;
  /** Fights won with it and without it. */
  readonly won: readonly [number, number];
  /** Health saved by act and by kind of fight. */
  readonly by: Readonly<Record<string, Share>>;
};

type Of = { readonly run: number; readonly n: number };
const share = (xs: readonly Of[]): Share => ({ mean: mean(xs.map((x) => x.n)), give: give(xs.map((x) => x.n), xs.map((x) => x.run)) });

function oneOf(r: KitRow): One | null {
  const f = r.fights[0];
  return f === undefined || r.acts === undefined ? null : { run: r.seed, act: f.act, tier: f.tier, left: f.hpOut, foes: r.acts.turns.reduce((s, t) => s + t.foes.did, 0), won: f.won };
}

/** Whose rows cannot be read so, and why; null where all can. */
export function unreadable(rows: readonly KitRow[], ordinary: readonly string[] = []): string | null {
  const things = new Set(rows.flatMap((r) => r.start?.split(" | ").slice(1) ?? []));
  if (things.size === 0) return "no row holds a fight with a thing given: play-build.ts --again ROWS --given THINGS.json writes them";
  if (rows.every((r) => r.acts === undefined)) return "the rows say nothing of the foes' acts: play them with --acts";
  // Rows of before 23 December 2026, 13:00, name one fight and hold the next where the game's runs open in a fight.
  const other = rows.filter((r) => r.start !== undefined && r.fights[0] !== undefined && r.start.split(" | ")[0] !== fightName(r, r.fights[0]));
  if (other.length > 0) return `${other.length} of ${rows.length} rows hold another fight than the one they are named by (${other[0]!.start}: ${fightName(other[0]!, other[0]!.fights[0]!)}): play them again`;
  const strange = ordinary.filter((t) => !things.has(t));
  return strange.length === 0 ? null : `--ordinary: nothing called ${strange.join(", ")} was given (${[...things].join(", ")})`;
}

export function worthOf(rows: readonly KitRow[], ordinary: readonly string[] = []): Worth[] {
  const came = new Map<string, One>();
  for (const r of rows) {
    const one = oneOf(r);
    if (one !== null && r.start !== undefined && !r.start.includes(" | ")) came.set(r.start, one);
  }
  const pairs = new Map<string, Map<string, Pair>>();
  for (const r of rows) {
    const [fight, thing] = (r.start ?? "").split(" | ") as [string, string?];
    const [its, as] = [oneOf(r), came.get(fight)];
    if (thing === undefined || its === null || as === undefined) continue;
    pairs.set(thing, (pairs.get(thing) ?? new Map<string, Pair>()).set(fight, r.had === true ? { fight, without: its, with: as, once: -(r.gave ?? 0) } : { fight, without: as, with: its, once: r.gave ?? 0 }));
  }
  const saved = (p: Pair): number => (p.with.left + p.without.left === 0 ? 0 : p.with.left - p.without.left - p.once);
  const of = (ps: readonly Pair[], n: (p: Pair) => number): Of[] => ps.map((p) => ({ run: p.with.run, n: n(p) }));
  const usual = (fight: string, but: string): number | null => {
    const others = ordinary.filter((t) => t !== but);
    const its = others.flatMap((t) => pairs.get(t)?.get(fight) ?? []).map(saved);
    // One of seven, played alone, says what luck did and not what an ordinary thing does.
    return its.length === 0 || its.length * 2 < others.length ? null : mean(its);
  };
  return [...pairs].map(([thing, m]) => {
    const ps = [...m.values()];
    const beside = ps.flatMap((p) => { const u = usual(p.fight, thing); return u === null ? [] : [{ run: p.with.run, n: saved(p) - u }]; });
    const kinds = [...new Set(ps.flatMap((p) => [`act ${p.with.act}`, p.with.tier]))].sort();
    const here = (k: string): Pair[] => ps.filter((p) => k === p.with.tier || k === `act ${p.with.act}`);
    return {
      thing, fights: ps.length, runs: new Set(ps.map((p) => p.with.run)).size, health: share(of(ps, saved)), once: mean(ps.map((p) => p.once)), beside: beside.length === 0 ? null : share(beside),
      foes: share(of(ps.filter((p) => p.with.won && p.without.won), (p) => p.without.foes - p.with.foes)),
      won: [ps.filter((p) => p.with.won).length, ps.filter((p) => p.without.won).length] as const,
      by: Object.fromEntries(kinds.map((k) => [k, share(of(here(k), saved))])),
    };
  }).sort((x, y) => (y.beside ?? y.health).mean - (x.beside ?? x.health).mean);
}

const said = (s: Share): string => `${s.mean < 0 ? "" : "+"}${s.mean.toFixed(1)}${Number.isNaN(s.give) ? "" : ` ±${s.give.toFixed(1)}`}`;

/** Under so many runs an interval is as much luck as the mean. */
const FEW = 5;

/** The table, best first. */
export function givenTable(worth: readonly Worth[]): string {
  const kinds = [...new Set(worth.flatMap((w) => Object.keys(w.by)))].sort();
  const row = (cells: readonly string[]): string => `| ${cells.join(" | ")} |`;
  const head = ["thing", "fights", "of runs", "health saved a fight", "beside an ordinary one", "foes' acts fewer", "won with it / without", ...kinds.map((k) => `health, ${k}`)];
  const few = worth.filter((w) => w.runs < FEW).length;
  const note = few === 0 ? [] : ["", `${few} of ${worth.length} things have fights of fewer than ${FEW} runs: their intervals say little, a narrow one too, and they rank nothing.`];
  return [row(head), row(head.map(() => "---")), ...worth.map((w) => row([`${w.thing}${w.once === 0 ? "" : ` (and ${w.once.toFixed(0)} health once)`}`, String(w.fights), String(w.runs), said(w.health), w.beside === null ? "-" : said(w.beside), said(w.foes), w.won.join(" / "), ...kinds.map((k) => (w.by[k] === undefined ? "-" : said(w.by[k])))])), ...note].join("\n");
}
