// The table that says what a run is like, from the runs played.

import { book, fight, tongue } from "../content/index.ts";
import { loose } from "../rules/dice.ts";
import { rulesOf } from "../rules/reckon.ts";
import type { CardInDeck, Held, Rank, RunState } from "../rules/types.ts";
import type { FightLog, Used } from "./fought.ts";
import { OWNER as HIS } from "./captain.ts";
import type { Played } from "./run.ts";
import { turn, type Wheel } from "./wheel.ts";

const RANKS: readonly Rank[] = ["fight", "hard", "boss"];
const mean = (xs: readonly number[]): number => (xs.length === 0 ? Number.NaN : xs.reduce((a, b) => a + b, 0) / xs.length);
const share = (xs: readonly boolean[]): number => mean(xs.map(Number));
const f1 = (x: number): string => (Number.isFinite(x) ? x.toFixed(1) : "-");
const f0 = (x: number): string => (Number.isFinite(x) ? String(Math.round(x)) : "-");
const pct = (x: number): string => (Number.isFinite(x) ? `${Math.round(100 * x)}%` : "-");
const sign = (x: number): string => (Number.isFinite(x) ? `${x >= 0 ? "+" : ""}${x.toFixed(1)}` : "-");

/** Rows in columns, the first to the left and the others to the right. */
export function columns(rows: readonly (readonly string[])[]): string {
  const wide = (rows[0] ?? []).map((_, i) => Math.max(...rows.map((r) => (r[i] ?? "").length)));
  return rows.map((r) => `  ${r.map((c, i) => (i === 0 ? c.padEnd(wide[i]!) : c.padStart(wide[i]!))).join("  ")}`.trimEnd()).join("\n");
}

// ---------------------------------------------------------------------------
// A built deck against the starter.

/** A fight as a run came to it. */
export type Met = Pick<FightLog, "act" | "rank" | "group" | "hullMax" | "deck" | "artifacts">;
type Went = { readonly lost: number; readonly turns: number; readonly won: boolean };
/** The same fight, from a whole hull and the same dice, with what the run had built and with what it began with. */
export type Pair = { readonly act: number; readonly rank: Rank; readonly built: Went; readonly starter: Went };

export function fightOut(o: { readonly act: number; readonly rank: Rank; readonly group: string; readonly deck: readonly CardInDeck[]; readonly artifacts: readonly Held[]; readonly hull: number; readonly hullMax: number; readonly seed: number }, wheel: Wheel): Went {
  const rules = rulesOf(book, { artifacts: o.artifacts, difficulty: "hard" } as unknown as RunState);
  let s = fight.start({ seed: o.seed, act: o.act, rank: o.rank, group: o.group, foes: book.groups[o.group]!.foes, deck: o.deck, artifacts: o.artifacts, hull: o.hull, hullMax: o.hullMax, rules });
  const d = loose(o.seed);
  while (fight.over(s) === null && s.turn < 60) for (const key of turn(s, wheel, d)) s = fight.step(s, fight.read(s, key)!).state;
  const won = fight.over(s) === "won";
  return { won, turns: s.turn, lost: won ? o.hull - s.hp : o.hull };
}

const STARTER: readonly CardInDeck[] = book.starter.map((id, i) => ({ uid: `c${i + 1}`, id, level: 0 }));

/** The bosses and the first hard fight of each act of a run. */
export function againstStarter(p: Played, wheel: Wheel): Pair[] {
  const fights = [1, 2, 3].flatMap((act) => {
    const mine = p.fights.filter((f) => f.act === act);
    return [mine.find((f) => f.rank === "hard"), mine.find((f) => f.rank === "boss")].filter((f) => f !== undefined);
  });
  return fights.map((f, i) => {
    const same = { act: f.act, rank: f.rank, group: f.group, seed: p.seed * 100 + i, hull: f.hullMax, hullMax: f.hullMax };
    return { act: f.act, rank: f.rank, built: fightOut({ ...same, deck: f.deck, artifacts: f.artifacts }, wheel), starter: fightOut({ ...same, deck: STARTER, artifacts: [] }, wheel) };
  });
}

// ---------------------------------------------------------------------------

type CardRow = { readonly id: string; readonly offered: number; readonly taken: number; readonly used: Used; readonly further: number; readonly n: readonly [number, number] };

/** For each card and souvenir: how often it was offered and taken, what it was used for, and how much further a run went after taking it than after leaving it. */
function wares(played: readonly Played[]): CardRow[] {
  const stops = (p: Played): number => (p.end.act - 1) * 12 + p.end.path.length + (p.end.place.at === "end" && p.end.place.won ? 1 : 0);
  const all = played.flatMap((p) => p.offers.map((o) => ({ ...o, more: stops(p) - o.at })));
  // How far runs go on from a stop, whatever they take there: later offers are made to runs that will end sooner.
  const usual = new Map<number, number>();
  const by = (at: number): number => Math.floor(at / 3);
  for (const k of new Set(all.map((o) => by(o.at)))) usual.set(k, mean(all.filter((o) => by(o.at) === k).map((o) => o.more)));
  const used: Record<string, Used> = {};
  for (const p of played) for (const f of p.fights) for (const [id, u] of Object.entries(f.used)) {
    const to = (used[id] ??= { loaded: 0, wheel: 0, idle: 0, harm: 0 });
    for (const k of ["loaded", "wheel", "idle", "harm"] as const) to[k] += u[k];
  }
  const ids = [...new Set([...Object.keys(book.cards), ...all.map((o) => o.id)])];
  return ids.map((id) => {
    const mine = all.filter((o) => o.id === id);
    const more = (taken: boolean): number[] => mine.filter((o) => o.taken === taken).map((o) => o.more - (usual.get(by(o.at)) ?? 0));
    const [yes, no] = [more(true), more(false)];
    return { id, offered: mine.length, taken: yes.length, used: used[id] ?? { loaded: 0, wheel: 0, idle: 0, harm: 0 }, further: mean(yes) - mean(no), n: [yes.length, no.length] };
  });
}

export function tableOf(played: readonly Played[], pairs: readonly Pair[]) {
  const fights = played.flatMap((p) => p.fights);
  const lost = played.filter((p) => run(p) === "lost");
  const n = played.length;
  const ends = {
    act1: lost.filter((p) => p.end.act === 1).length / n, act2: lost.filter((p) => p.end.act === 2).length / n, act3: lost.filter((p) => p.end.act === 3).length / n,
    won: (n - lost.length) / n,
    at: RANKS.map((r) => lost.filter((p) => p.fights.at(-1)?.rank === r).length / Math.max(1, lost.length)),
  };
  const sunkBy = new Map<string, number>();
  for (const p of lost) sunkBy.set(p.end.tally.sunkBy ?? "?", (sunkBy.get(p.end.tally.sunkBy ?? "?") ?? 0) + 1);

  const kinds = [1, 2, 3].flatMap((act) => RANKS.map((rank) => {
    const xs = fights.filter((f) => f.act === act && f.rank === rank);
    return { act, rank, met: xs.length, came: mean(xs.map((f) => f.hull / f.hullMax)), lost: mean(xs.map((f) => f.lost)), share: mean(xs.map((f) => f.lost / f.hullMax)), died: share(xs.map((f) => !f.won)), turns: mean(xs.map((f) => f.turns)) };
  })).filter((x) => x.met > 0);
  const groups = [...new Set(fights.map((f) => f.group))].map((group) => {
    const xs = fights.filter((f) => f.group === group);
    return { group, act: xs[0]!.act, rank: xs[0]!.rank, met: xs.length, share: mean(xs.map((f) => f.lost / f.hullMax)), died: share(xs.map((f) => !f.won)), turns: mean(xs.map((f) => f.turns)) };
  }).sort((a, b) => a.act - b.act || RANKS.indexOf(a.rank) - RANKS.indexOf(b.rank));

  const t = (of: (s: RunState["tally"]) => number): number => mean(played.map((p) => of(p.end.tally)));
  const coins = {
    earned: t((x) => x.goldEarned), cards: t((x) => x.goldSpent.cards), artifacts: t((x) => x.goldSpent.artifacts), odd: t((x) => x.goldSpent.odd), removal: t((x) => x.goldSpent.removal), events: t((x) => x.goldSpent.events),
    left: mean(played.map((p) => p.end.gold)), entering: mean(played.flatMap((p) => p.shops.map((x) => x.gold))), spent: mean(played.flatMap((p) => p.shops.map((x) => x.spent))),
  };
  const deck = { cards: mean(played.map((p) => p.end.deck.length)), upgraded: mean(played.map((p) => p.end.deck.filter((c) => c.level > 0).length)), artifacts: mean(played.map((p) => p.end.artifacts.length)), passed: t((x) => x.passed) };
  const sum = (k: keyof Played["habits"]): number => played.reduce((a, p) => a + p.habits[k], 0);
  const habits = { tunes: sum("tuned") / sum("rests"), hard: sum("hard") / sum("open") };

  const rows = wares(played);
  const cards = rows.filter((r) => book.cards[r.id] && book.cards[r.id]?.rarity !== "curse");
  const souvenirs = rows.filter((r) => !book.cards[r.id] && r.offered > 0);
  const duel = [1, 2, 3].flatMap((act) => (["hard", "boss"] as const).map((rank) => {
    const xs = pairs.filter((p) => p.act === act && p.rank === rank);
    const of = (k: "built" | "starter") => ({ lost: mean(xs.map((x) => x[k].lost)), turns: mean(xs.map((x) => x[k].turns)), won: share(xs.map((x) => x[k].won)) });
    return { act, rank, n: xs.length, built: of("built"), starter: of("starter") };
  })).filter((x) => x.n > 0);

  const drawn = (u: Used): number => u.loaded + u.wheel + u.idle;
  const cost = (rank: Rank) => kinds.find((k) => k.act === 1 && k.rank === rank)?.share ?? Number.NaN;
  const built = (act: number, rank: Rank, k: "lost" | "turns") => { const x = duel.find((y) => y.act === act && y.rank === rank); return x ? `${f0(x.built[k])} / ${f0(x.starter[k])}` : "-"; };
  // The aims of docs/yard/broadside/run.md and the brief, on Hard, beside what came out.
  const aims = [
    ["", "through Act 1", "won", "Act 1 fight", "hard fight", "boss", "turns: a fight", "turns: a hard fight", "turns: the boss", "lost in Act 2", "Act 3", "hull lost, built / starter: boss 1", "hard 2", "boss 2", "turns: boss 1", "boss 2"],
    ["aim, a person", "50%", "few", "17%", "33%", "45%", "5-7", "5-7", "8-10", "most", "", "far less", "far less", "far less", "sooner", "sooner"],
    ["aim, strong", "all", "33-50%", ...Array<string>(13).fill("")],
    ["came out", pct(1 - ends.act1), pct(ends.won), pct(cost("fight")), pct(cost("hard")), pct(cost("boss")), ...RANKS.map((r) => f1(kinds.find((k) => k.act === 1 && k.rank === r)?.turns ?? Number.NaN)), pct(ends.act2), pct(ends.act3), built(1, "boss", "lost"), built(2, "hard", "lost"), built(2, "boss", "lost"), built(1, "boss", "turns"), built(2, "boss", "turns")],
  ];
  const turned = (aims[0] as string[]).map((_, i) => aims.map((r) => r[i] ?? ""));
  const brief = `${columns(turned)}\n  tunes up ${pct(habits.tunes)}, open hard fights ${pct(habits.hard)}`;
  const text = [
    "THE AIMS",
    columns(turned),
    "",
    `WHERE RUNS END   in Act 1: ${pct(ends.act1)}   Act 2: ${pct(ends.act2)}   Act 3: ${pct(ends.act3)}   won: ${pct(ends.won)}        through Act 1: ${pct(1 - ends.act1)}`,
    `  lost to a fight ${pct(ends.at[0]!)}, a hard fight ${pct(ends.at[1]!)}, a boss ${pct(ends.at[2]!)}   ${[...sunkBy].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([g, k]) => `${g} ${k}`).join(", ")}`,
    "",
    "WHAT A FIGHT COSTS",
    columns([["", "met", "comes with", "hull lost", "of the hull", "dies", "turns"], ...kinds.map((k) => [`Act ${k.act} ${k.rank}`, String(k.met), pct(k.came), f1(k.lost), pct(k.share), pct(k.died), f1(k.turns)])]),
    "",
    columns([["by line-up", "met", "of the hull", "dies", "turns"], ...groups.map((g) => [g.group, String(g.met), pct(g.share), pct(g.died), f1(g.turns)])]),
    "",
    `COINS A RUN   earned ${f0(coins.earned)}, spent on cards ${f0(coins.cards)}, souvenirs ${f0(coins.artifacts)}, odd things ${f0(coins.odd)}, removal ${f0(coins.removal)}, events ${f0(coins.events)}, left ${f0(coins.left)}; a shop is entered with ${f0(coins.entering)} and takes ${f0(coins.spent)}`,
    `DECK AT THE END   ${f1(deck.cards)} cards, ${f1(deck.upgraded)} tuned up, ${f1(deck.artifacts)} souvenirs, ${f1(deck.passed)} offers passed`,
    `HABITS   tunes up at ${pct(habits.tunes)} of rests (the owner ${pct(HIS.tunesUp)}), takes ${pct(habits.hard)} of open hard fights (the owner ${pct(HIS.takesHard)})`,
    "",
    "A BUILT DECK AGAINST THE STARTER   the same fight from a whole hull",
    columns([["", "n", "built: lost", "turns", "wins", "starter: lost", "turns", "wins"], ...duel.map((x) => [`Act ${x.act} ${x.rank}`, String(x.n), f1(x.built.lost), f1(x.built.turns), pct(x.built.won), f1(x.starter.lost), f1(x.starter.turns), pct(x.starter.won)])]),
    "",
    "CARDS   of the times drawn: loaded, to the wheel, neither. Harm: what it took off drivers each time it was loaded. Further: stops a run went on after taking it, more than after leaving it (n taken, n left)",
    columns([["", "build", "offered", "taken", "drawn", "loaded", "wheel", "idle", "harm", "further", ""], ...cards.sort((a, b) => (book.cards[a.id]!.build < book.cards[b.id]!.build ? -1 : 1)).map((r) => {
      const d = drawn(r.used);
      return [`${r.id} (${tongue.name(r.id)})`, book.cards[r.id]!.build, String(r.offered), pct(r.taken / r.offered), String(d), pct(r.used.loaded / d), pct(r.used.wheel / d), pct(r.used.idle / d), f1(r.used.harm / r.used.loaded), sign(r.further), r.offered > 0 ? `(${r.n[0]}, ${r.n[1]})` : ""];
    })]),
    "",
    "SOUVENIRS",
    columns([["", "offered", "taken", "further", ""], ...souvenirs.sort((a, b) => b.further - a.further).map((r) => [`${r.id} (${tongue.name(r.id)})`, String(r.offered), pct(r.taken / r.offered), sign(r.further), `(${r.n[0]}, ${r.n[1]})`])]),
  ].join("\n");
  return { text, brief, data: { runs: n, ends, kinds, groups, coins, deck, habits, duel, cards, souvenirs } };
}

const run = (p: Played): "won" | "lost" => (p.end.place.at === "end" && p.end.place.won ? "won" : "lost");
export type { FightLog };
