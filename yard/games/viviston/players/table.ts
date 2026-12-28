// The table that says what a run is like, from the runs played: what it meets, takes and spends, by act.

import { book } from "../content/index.ts";
import type { Rank, StopKind } from "../rules/types.ts";
import { harderAt } from "../rules/siege.ts";
import { KNOWN, type Learnt } from "./road.ts";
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

/** The first act as several players played it: how far they came, what was left of them on leaving each stop, and what they were lost to. */
export function firstAct(by: readonly (readonly [string, readonly Played[]])[]): string {
  const ways = by.map(([who, runs]) => {
    const stops = runs.map((p) => p.stops.filter((x) => x.act === 1 && x.kind !== "gate"));
    const boss = runs.map((p) => p.fights.find((f) => f.act === 1 && f.rank === "boss"));
    const ends = stops.flatMap((xs) => xs.filter((x) => x.kind === "boss" && !x.lost));
    const killers = new Map<string, number>();
    for (const p of runs) if (!p.won && p.act === 1 && p.end.tally.lostTo) killers.set(p.end.tally.lostTo, (killers.get(p.end.tally.lostTo) ?? 0) + 1);
    return { who, n: runs.length, stops, boss, ends, killers: [...killers].sort((a, b) => b[1] - a[1]) };
  });
  const most = Math.max(...ways.flatMap((w) => w.stops.map((xs) => xs.length)));
  const rows = [
    ["", ...ways.map((w) => w.who)],
    ["runs", ...ways.map((w) => `${w.n}`)],
    ["came to the boss", ...ways.map((w) => pct(w.boss.filter(Boolean).length / w.n))],
    ["broke the boss", ...ways.map((w) => pct(w.boss.filter((f) => f?.won).length / w.n))],
    ["blood on coming to the boss", ...ways.map((w) => f1(mean(w.boss.flatMap((f) => (f ? [f.from] : [])))))],
    ["blood after the boss", ...ways.map((w) => f1(mean(w.ends.map((x) => x.blood))))],
    ["stops made with the boss, by those who broke it", ...ways.map((w) => f1(mean(w.stops.filter((xs) => xs.at(-1)?.kind === "boss" && !xs.at(-1)?.lost).map((xs) => xs.length))))],
    ["days, by those who broke it", ...ways.map((w) => f1(mean(w.ends.map((x) => x.day - 1))))],
    ["lights left, by those who broke it", ...ways.map((w) => f1(mean(w.ends.map((x) => x.lights))))],
    ["turns a fight", ...ways.map((_, i) => f1(mean((by[i]?.[1] ?? []).flatMap((p) => p.fights.map((f) => f.turns)))))],
    ["blood a fight takes, of those won", ...ways.map((_, i) => f1(mean((by[i]?.[1] ?? []).flatMap((p) => p.fights.filter((f) => f.act === 1 && f.rank === "fight" && f.won).map((f) => f.from - f.to)))))],
    ["  a hard one", ...ways.map((_, i) => f1(mean((by[i]?.[1] ?? []).flatMap((p) => p.fights.filter((f) => f.act === 1 && f.rank === "hard" && f.won).map((f) => f.from - f.to)))))],
    ["", ...ways.map(() => "")],
    ["leaving stop", ...ways.map(() => "alive, blood, day")],
    ...Array.from({ length: most }, (_, i) => [`  ${i + 1}`, ...ways.map((w) => {
      const at = w.stops.flatMap((xs) => (xs[i] ? [xs[i]] : []));
      const alive = w.stops.filter((xs) => !xs.slice(0, i + 1).some((x) => x.lost)).length / w.n;
      const well = at.filter((x) => !x.lost);
      return well.length === 0 ? `${pct(alive)}` : `${pct(alive)}  ${f1(mean(well.map((x) => x.blood)))}  ${f1(mean(well.map((x) => x.day)))}`;
    })]),
  ];
  return `${columns(rows)}\n\n${ways.map((w) => `  ${w.who} was lost to: ${w.killers.map(([k, n]) => `${k} ${n}`).join(", ") || "nobody"}`).join("\n")}`;
}

/** What each group took from her, the dearest first within its act and rank: for whoever sets the foes' numbers. */
export function byGroup(played: readonly Played[]): string {
  const fights = played.flatMap((p) => p.fights);
  const groups = [...new Set(fights.map((f) => f.group))].map((group) => {
    const xs = fights.filter((f) => f.group === group);
    const won = xs.filter((f) => f.won);
    const [one] = xs as [(typeof xs)[number]];
    const lost = won.map((f) => f.from - f.to);
    return { group, act: one.act, rank: one.rank, n: xs.length, dies: 1 - won.length / xs.length, lost, from: mean(xs.map((f) => f.from)), turns: mean(xs.map((f) => f.turns)), held: mean(won.map((f) => f.held)), foes: one.foes };
  }).sort((a, b) => a.act - b.act || RANKS.indexOf(a.rank) - RANKS.indexOf(b.rank) || b.dies * 60 + mean(b.lost) - a.dies * 60 - mean(a.lost));
  return columns([["", "act", "rank", "met", "sinks her", "blood before", "takes when won", "low tenth, middle, high tenth", "turns", "wrecks held"],
    ...groups.map((g) => [g.group, `${g.act}`, g.rank, `${g.n}`, pct(g.dies), f1(g.from), f1(mean(g.lost)), spread(g.lost), f1(g.turns), `${f1(g.held)} of ${g.foes}`])]);
}

/** How narrow winning is: in how many of the decks that won each part stands at the end, against how often it was there to take. */
export function narrow(played: readonly Played[]): string {
  const won = played.filter((p) => p.won);
  const ids = [...new Set(won.flatMap((p) => [...Object.keys(p.offers), ...p.end.deck.map((c) => c.id)]))];
  const rows = ids.map((id) => {
    const copies = won.map((p) => p.end.deck.filter((c) => c.id === id));
    const shown = won.reduce((n, p) => n + (p.offers[id]?.[0] ?? 0), 0);
    const took = won.reduce((n, p) => n + (p.offers[id]?.[1] ?? 0), 0);
    const all = copies.flat();
    return { id, decks: copies.filter((c) => c.length > 0).length / won.length, copies: all.length / won.length, own: all.filter((c) => c.way === "own").length, metal: all.filter((c) => c.way === "metal").length, all: all.length, shown: shown / won.length, seen: won.filter((p) => (p.offers[id]?.[0] ?? 0) > 0).length / won.length, took: took / shown };
  }).sort((a, b) => b.decks - a.decks || b.took - a.took);
  return columns([["", "in decks that won", "copies", "its own way", "metal", "runs that were shown it", "shown a run", "taken when shown"],
    ...rows.map((r) => [r.id, pct(r.decks), r.copies.toFixed(2), pct(r.own / r.all), pct(r.metal / r.all), pct(r.seen), r.shown.toFixed(2), pct(r.took)])]);
}

/** What the player who plans its way should know of fights (`road.ts`), from the runs it has just played. */
export function learnt(played: readonly Played[]): Learnt {
  const fights = played.flatMap((p) => p.fights);
  const by = (rank: Rank, act: number) => fights.filter((f) => f.rank === rank && f.act === act);
  // Where too few were fought, what was known stays.
  const each = (what: "takes" | "tail", of: (xs: readonly Played["fights"][number][]) => number): Record<Rank, number[]> =>
    Object.fromEntries(RANKS.map((r) => [r, [1, 2, 3].map((act) => (by(r, act).length < 20 ? (KNOWN[what][r][act - 1] as number) : Math.round(10 * of(by(r, act))) / 10))])) as Record<Rank, number[]>;
  return {
    takes: each("takes", (xs) => mean(xs.filter((f) => f.won).map((f) => f.from - f.to))),
    // One more fight, half lost, is added: so that nothing is thought to be certain.
    tail: each("tail", (xs) => mean(xs.map((f) => f.from)) / -Math.log((xs.filter((f) => !f.won).length + 0.5) / (xs.length + 1))),
    harder: [1, 2, 3].map((act) => { const xs = fights.filter((f) => f.act === act); return xs.length < 20 ? (KNOWN.harder[act - 1] as number) : Math.round(10 * mean(xs.map((f) => harderAt(f.lights)))) / 10; }),
  };
}

/** The usual way through an act played to its end: how many stops it makes with the boss, and which, in the order they mostly come. */
function usualWay(played: readonly Played[], act: number): string {
  const ways = played.map((p) => p.stops.filter((x) => x.act === act && x.kind !== "gate")).filter((xs) => xs.at(-1)?.kind === "boss" && !xs.at(-1)?.lost).map((xs) => xs.map((x) => x.kind));
  const long = ways.map((w) => w.length).sort((a, b) => a - b);
  const places = KINDS.flatMap((kind) => [0, 1, 2, 3, 4].map((nth) => {
    const at = ways.flatMap((w) => w.flatMap((k, i) => (k === kind && w.slice(0, i).filter((x) => x === kind).length === nth ? [i / w.length] : [])));
    return { kind, met: at.length, at: mean(at) };
  }));
  const usual = places.sort((a, b) => b.met - a.met).slice(0, Math.round(mean(long)) - 1).sort((a, b) => a.at - b.at);
  return `  act ${act}: ${[...usual.map((x) => x.kind), "boss"].join(", ")}   ${long[Math.floor(long.length / 20)]} to ${long[Math.floor(long.length * 0.95)]} stops, ${f1(mean(long))} on average`;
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
    return { act, rank, met: xs.length / n, from: mean(xs.map((f) => f.from)), lost: mean(won.map((f) => f.from - f.to)), each: spread(won.map((f) => f.from - f.to)), dies: 1 - won.length / xs.length, turns: mean(won.map((f) => f.turns)), held: mean(won.map((f) => f.held)), of: mean(won.map((f) => f.foes)), thrown: mean(won.map((f) => f.thrown)) };
  })).filter((k) => k.met > 0);
  const winners = played.filter((p) => p.won);
  const bosses = [1, 2, 3].map((act) => fights.filter((f) => f.act === act && f.rank === "boss"));
  const atBoss = (name: string, of: (f: Played["fights"][number]) => number): string[] => [name, ...bosses.map((xs) => f1(mean(xs.map(of)))), ...bosses.map((xs) => spread(xs.map(of)))];
  const offers = new Map<string, [number, number]>();
  for (const p of played) for (const [id, [shown, taken]] of Object.entries(p.offers)) offers.set(id, [(offers.get(id)?.[0] ?? 0) + shown, (offers.get(id)?.[1] ?? 0) + taken]);
  const taken = [...offers].filter(([, [shown]]) => shown >= Math.min(20, n / 10)).map(([id, [shown, took]]) => ({ id, shown, share: took / shown })).sort((a, b) => b.share - a.share);
  const listed = (xs: typeof taken): string => xs.map((x) => `${x.id} ${pct(x.share)} of ${x.shown}`).join(", ");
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
    [ "  of those, taken", ...whole.map((xs) => pct(mean(xs.map((a) => bags(a.tally.joined))) / mean(xs.map((a) => bags(a.tally.seen))))), ""],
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
  const stuck = played.flatMap((p) => (p.stuck === null ? [] : [`seed ${p.seed} in ${p.stuck}`]));
  const text = [
    ...(stuck.length > 0 ? [`GIVEN UP, a fight that went on for ever: ${stuck.join(", ")}`, ""] : []),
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
    columns([["", "met a run", "blood before", "takes when won", "low tenth, middle, high tenth", "sinks her", "turns", "wrecks held", "containers thrown"], ...kinds.map((k) => [`act ${k.act} ${k.rank}`, k.met.toFixed(2), f1(k.from), f1(k.lost), k.each, pct(k.dies), f1(k.turns), `${f1(k.held)} of ${f1(k.of)}`, f1(k.thrown)])]),
    "",
    "EACH GROUP",
    byGroup(played),
    "",
    "AS SHE COMES TO EACH BOSS   on average, then the low tenth, the middle and the high tenth",
    columns([["", "act 1", "act 2", "act 3", "act 1", "act 2", "act 3"], atBoss("day of the run", (f) => f.day), atBoss("lights", (f) => f.lights), atBoss("blood", (f) => f.from), atBoss("racks with nothing in them", (f) => f.empty), atBoss("containers", (f) => f.containers),
      atBoss("parts grown further", (f) => f.deck.filter((c) => c.includes("/")).length), atBoss("cards in the deck", (f) => f.deck.length), atBoss("people", (f) => f.people.length)]),
    "",
    `TAKEN WHEN SHOWN   on wrecks and in quiet water; most: ${listed(taken.slice(0, 10))}`,
    `  least: ${listed(taken.slice(-10).reverse())}`,
    "",
    "THE DECKS THAT WON   shown and taken on wrecks and in quiet water alone",
    narrow(played),
    "",
    `ABOARD AS SHE WON   ${[...new Set(winners.flatMap((p) => p.end.people.map((h) => h.id)))].map((id) => ({ id, share: winners.filter((p) => p.end.people.some((h) => h.id === id)).length / winners.length })).sort((a, b) => b.share - a.share).map((x) => `${x.id} ${pct(x.share)}`).join(", ")}`,
    "",
    "THE USUAL WAY   with the boss; the middle nine tenths of runs",
    ...[1, 2, 3].map((act) => usualWay(played, act)),
    "",
    `THE LAST FIGHT, BY LIGHTS   ${byLights.map((b) => `${b.lo === b.hi ? b.lo : `${b.lo}-${b.hi}`}: ${pct(b.xs.filter((f) => f.won).length / b.xs.length)} won of ${b.xs.length}`).join("   ")}`,
    `RUNS WON   ${winners.length}: ${f1(won)} containers arrive, ${f1(mean(winners.map((p) => p.end.lights)))} lights, ${f1(mean(winners.map((p) => p.end.deck.length)))} cards, ${f1(mean(winners.map((p) => p.end.people.length)))} people, day ${f1(mean(winners.map((p) => p.end.day)))}`,
  ].join("\n");
  const brief = `won ${pct(ends.won)}   lost in act 1 ${pct(ends.lost[0] as number)}, 2 ${pct(ends.lost[1] as number)}, 3 ${pct(ends.lost[2] as number)}   fights won ${f1(mean(played.map((p) => p.fights.filter((f) => f.won).length)))}   stops ${whole.map((xs) => f1(mean(xs.map(made)))).join(" ")}   days ${whole.map((xs) => f1(mean(xs.map((a) => a.days)))).join(" ")}   lights at the last fight ${f1(mean(last.map((f) => f.lights)))}   parts joined ${whole.map((xs) => f1(mean(xs.map((a) => bags(a.tally.joined))))).join(" ")}, furthered ${whole.map((xs) => f1(mean(xs.map((a) => a.tally.furthered)))).join(" ")}, containers paid ${whole.map((xs) => f1(mean(xs.map((a) => a.tally.paid)))).join(" ")}, left ${whole.map((xs) => f1(mean(xs.map((a) => a.containers[1])))).join(" ")}   lost blood by rank ${kinds.map((k) => `${k.act}${k.rank[0]} ${f1(k.lost)}`).join(", ")}`;
  return { text, brief, data: { runs: n, ends, kinds, stops: whole.map((xs) => Object.fromEntries(KINDS.map((k) => [k, mean(xs.map((a) => a.tally.stops[k]))]))), days: whole.map((xs) => mean(xs.map((a) => a.days))), numbers: book.numbers } };
}
