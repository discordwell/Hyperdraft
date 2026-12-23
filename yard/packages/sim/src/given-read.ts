// What each thing given (given.ts) was worth, read of the fights played with it and without it: health saved, moves of
// the foes that never came, fights won; and the same against what an ordinary thing did for the very same fight, which
// leaves out the luck of the fight as it came to be.

import { give, mean } from "./acts-read.ts";
import type { KitRow } from "./kit-row.ts";

type One = { readonly act: number; readonly tier: string; readonly lost: number; readonly foes: number; readonly won: boolean };
type Pair = { readonly fight: string; readonly without: One; readonly with: One };
export type Share = { readonly mean: number; readonly give: number };
export type Worth = {
  readonly thing: string;
  readonly fights: number;
  /** Health saved a fight, a lost fight having cost all there was. */
  readonly health: Share;
  /** Against the mean of the ordinary things on the same fights, where half of them or more were played; null without such a fight. */
  readonly beside: Share | null;
  /** Moves of the foes fewer, of the fights won both ways. */
  readonly foes: Share;
  /** Fights won with it and without it. */
  readonly won: readonly [number, number];
  /** Health saved by act and by kind of fight. */
  readonly by: Readonly<Record<string, Share>>;
};

const share = (xs: readonly number[]): Share => ({ mean: mean(xs), give: give(xs) });

function oneOf(r: KitRow): One | null {
  const f = r.fights[0];
  return f === undefined || r.acts === undefined ? null : { act: f.act, tier: f.tier, lost: f.hpIn - f.hpOut, foes: r.acts.turns.reduce((s, t) => s + t.foes.did, 0), won: f.won };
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
    pairs.set(thing, (pairs.get(thing) ?? new Map<string, Pair>()).set(fight, r.had === true ? { fight, without: its, with: as } : { fight, without: as, with: its }));
  }
  const saved = (p: Pair): number => p.without.lost - p.with.lost;
  const usual = (fight: string, but: string): number | null => {
    const others = ordinary.filter((t) => t !== but);
    const its = others.flatMap((t) => pairs.get(t)?.get(fight) ?? []).map(saved);
    // One of seven, played alone, says what luck did and not what an ordinary thing does.
    return its.length === 0 || its.length * 2 < others.length ? null : mean(its);
  };
  return [...pairs].map(([thing, m]) => {
    const ps = [...m.values()];
    const beside = ps.flatMap((p) => { const u = usual(p.fight, thing); return u === null ? [] : [saved(p) - u]; });
    const kinds = [...new Set(ps.flatMap((p) => [`act ${p.with.act}`, p.with.tier]))].sort();
    const of = (k: string): number[] => ps.filter((p) => k === p.with.tier || k === `act ${p.with.act}`).map(saved);
    return {
      thing, fights: ps.length, health: share(ps.map(saved)), beside: beside.length === 0 ? null : share(beside),
      foes: share(ps.filter((p) => p.with.won && p.without.won).map((p) => p.without.foes - p.with.foes)),
      won: [ps.filter((p) => p.with.won).length, ps.filter((p) => p.without.won).length] as const,
      by: Object.fromEntries(kinds.map((k) => [k, share(of(k))])),
    };
  }).sort((x, y) => (y.beside ?? y.health).mean - (x.beside ?? x.health).mean);
}

const said = (s: Share): string => `${s.mean < 0 ? "" : "+"}${s.mean.toFixed(1)}${Number.isNaN(s.give) ? "" : ` ±${s.give.toFixed(1)}`}`;

/** The table, best first. */
export function givenTable(worth: readonly Worth[]): string {
  const kinds = [...new Set(worth.flatMap((w) => Object.keys(w.by)))].sort();
  const row = (cells: readonly string[]): string => `| ${cells.join(" | ")} |`;
  const head = ["thing", "fights", "health saved a fight", "beside an ordinary one", "foes' acts fewer", "won with it / without", ...kinds.map((k) => `health, ${k}`)];
  return [row(head), row(head.map(() => "---")), ...worth.map((w) => row([w.thing, String(w.fights), said(w.health), w.beside === null ? "-" : said(w.beside), said(w.foes), w.won.join(" / "), ...kinds.map((k) => (w.by[k] === undefined ? "-" : said(w.by[k])))]))].join("\n");
}
