// A test player for whole runs, and the table of what runs pay.
//
//   node players/run.ts [--runs 200] [--seed 1] [--difficulty hard] [--risk some|none|all] [--json file]
//
// It takes the card worth most to its deck, sails the way whose stops are worth most to a ship with its hull, and
// fights one play at a time, always the best next one. `none` never takes a hard fight or a choice that hurts; `all`
// takes every one it can.

import { writeFileSync } from "node:fs";
import { book, run, tongue } from "../content/index.ts";
import { ahead, stopOf } from "../rules/chart.ts";
import type { FightAct } from "../rules/fight-door.ts";
import { asked, berthsOf, lookOf, rulesOf } from "../rules/reckon.ts";
import type { Act, Ask, Difficulty, Rank, RunState, Sold, Stop, StopKind, Tally, Use } from "../rules/types.ts";

export type Risk = "some" | "none" | "all";

const { door, numbers } = book;
const GOLD = 1 / 3;
/** What the player expects a fight to cost, by act: measured on its own runs. */
const COST: Readonly<Record<Rank, readonly number[]>> = { fight: [6, 9, 11], hard: [15, 20, 22], boss: [22, 28, 0] };
/** How much worse a fight can go than it is expected to. */
const BAD = 1.8;

// ---------------------------------------------------------------------------
// A fight: the best next play, until none is better than ending the turn.

export function fightAct(f: unknown): FightAct {
  const acts = door.legal(f);
  const end = acts.find((a) => a.kind === "end") as FightAct;
  // What the fight comes to if the turn ended there.
  const worth = (g: unknown): number => {
    const next = door.forecast(g);
    return door.over(next) === "won" ? 1e6 + door.health(next).you : door.value(next);
  };
  let best = end;
  let most = worth(f) + 0.01;
  for (const a of acts) {
    if (a === end) continue;
    const w = worth(door.step(f, a).state);
    if (w > most) [best, most] = [a, w];
  }
  return best;
}

// ---------------------------------------------------------------------------
// The way: every path to the boss, weighed by what its stops give to a ship with this hull and purse.

function wayOn(s: RunState, risk: Risk): Stop {
  const act = s.act - 1;
  const late = (4 - s.act) / 3;
  const weigh = (stop: Stop, hull: number, gold: number): number => {
    let worth = 0;
    const { kind } = stop;
    if (kind === "fight" || kind === "hard") {
      const cost = COST[kind][act] as number;
      // The bad case must leave the ship afloat, or the way is no way.
      const danger = Math.max(0, cost * BAD - (hull - 8));
      worth += kind === "hard" ? (risk === "none" ? -500 : risk === "all" ? 500 : 26 + 40 * late) : 12;
      worth -= risk === "all" ? 0 : cost + danger * 6;
      hull = Math.max(1, hull - cost);
      gold += kind === "hard" ? 31 : 15;
    } else if (kind === "shop") {
      worth += Math.min(gold, 240) * GOLD * 0.75;
      gold = Math.max(0, gold - 200);
    } else if (kind === "dock") {
      const mend = Math.min(s.hullMax - hull, s.hullMax * 0.3);
      worth += Math.max(mend * (hull < s.hullMax * 0.5 ? 1.6 : 1), 16);
      if (mend > 16) hull += mend;
    } else if (kind === "unknown") worth += 14;
    else if (kind === "boss") return worth - Math.max(0, (COST.boss[act] as number) * BAD - hull) * 3;
    return worth + Math.max(...stop.next.map((id) => weigh(stopOf(s.chart, id), hull, gold)));
  };
  return best(ahead(s.chart, s.path), (stop) => weigh(stop, s.hull, s.gold));
}

// ---------------------------------------------------------------------------
// Everything else: the choice worth most.

function best<T>(from: readonly T[], worth: (x: T) => number): T {
  return from.reduce((a, b) => (worth(b) > worth(a) ? b : a));
}

/** What a card adds to the deck: how much better it is than the deck's middling card, over the turns still to come. */
function cardGain(s: RunState, id: string, level: number): number {
  const at = lookOf(s);
  const deck = s.deck.map((c) => tongue.cardWorth(c.id, c.level, at)).sort((a, b) => a - b);
  const mean = deck.reduce((a, b) => a + b, 0) / deck.length;
  return (tongue.cardWorth(id, level, at) - mean - s.deck.length * 0.06) * 3;
}

/** What taking the deck's worst card out gives: how far it is under the middling one. */
const removeGain = (s: RunState): number => Math.max(...s.deck.map((c) => -cardGain(s, c.id, c.level)));

/** The deck's card to say a verb on. */
function cardFor(s: RunState, ask: Extract<Ask, { ask: "pick" }>, uids: readonly string[]): string {
  const at = lookOf(s);
  const worth = (uid: string, up = 0): number => {
    const c = s.deck.find((x) => x.uid === uid) as RunState["deck"][number];
    return tongue.cardWorth(c.id, c.level + up, at);
  };
  if (ask.why === "remove") return best(uids, (u) => -worth(u));
  if (ask.why === "copy") return best(uids, (u) => worth(u));
  return best(uids, (u) => worth(u, 1) - worth(u) + 0.2 * worth(u));
}

const hurts = (uses: readonly Use[]): boolean => uses.some((u) => u.v === "hurt" || u.v === "fight" || u.v === "card" || (u.v === "hullMax" && (u["n"] as number) < 0));

export function choose(s: RunState, risk: Risk = "some"): string {
  const acts = run.legal(s);
  const at = lookOf(s);
  const [ask] = s.asks;
  if (ask?.ask === "offer") {
    if (ask.cards) {
      const card = best(ask.cards, (c) => cardGain(s, c.id, c.level));
      return cardGain(s, card.id, card.level) > (ask.pass ? ask.pass.gold * GOLD + Math.min(ask.pass.hull, s.hullMax - s.hull) : 0) ? `card:${card.id}` : "pass";
    }
    const id = best(ask.artifacts ?? [], (a) => tongue.artifactWorth(a, at));
    return tongue.artifactWorth(id, at) > 0 ? `artifact:${id}` : "decline";
  }
  if (ask) return `pick:${cardFor(s, ask, acts.flatMap((a) => (a.do === "pick" ? [a.uid] : [])))}`;

  const { place } = s;
  if (place.at === "chart") return `sail:${wayOn(s, risk).id}`;
  if (place.at === "seam") return "on";
  if (place.at === "fight") return `f:${fightAct(place.fight).key}`;

  // A shop, a dock or an event: what is worth more than it costs, the most of it first.
  const rules = rulesOf(book, s);
  // Gold is worth less the fewer shops are left to spend it in.
  const cost = (price: number): number => (asked(rules, price) * GOLD * (4 - s.act)) / 3;
  const gain = (a: Act): number => {
    if (a.do === "remove") return removeGain(s) - cost(place.at === "shop" ? (place.shelf.removal ?? 0) : 0);
    if (a.do === "buy" && place.at === "shop") {
      const ware = place.shelf[a.ware].find((w) => w.id === a.id) as { id: string; price: number; level?: number };
      const worth = a.ware === "cards" ? cardGain(s, ware.id, ware.level ?? 0) * 1.6 : a.ware === "artifacts" ? tongue.artifactWorth(ware.id, at) : tongue.worth(book.odd[ware.id]?.does ?? [], at);
      return worth - cost(ware.price);
    }
    if (a.do === "berth") return tongue.worth(berthsOf(book, s).find((b) => b.id === a.id)?.does ?? [], at);
    if (a.do === "choose" && place.at === "event") {
      const c = book.events[place.id]?.choices.find((x) => x.id === a.id);
      if (!c || (risk === "none" && hurts(c.price))) return -1;
      if (risk === "all" && hurts(c.price)) return 100 + tongue.worth(c.gain, at);
      return tongue.worth(c.price, at) + tongue.worth(c.gain, at);
    }
    return 0;
  };
  return best(acts, gain).key;
}

export type Played = {
  readonly end: RunState;
  readonly keys: readonly string[];
  /** Gold held on entering each shop, and what was spent there. */
  readonly shops: readonly { readonly gold: number; readonly spent: number }[];
  /** Hull lost and turns taken in each fight. */
  readonly fights: readonly { readonly rank: Rank; readonly act: number; readonly lost: number; readonly turns: number }[];
};

export function play(seed: number, difficulty: Difficulty, choice: (s: RunState) => string): Played {
  let s = run.newRun({ seed, difficulty });
  const keys: string[] = [];
  const shops: { gold: number; spent: number }[] = [];
  const fights: Played["fights"][number][] = [];
  while (run.ended(s) === null) {
    const key = choice(s);
    const r = run.step(s, key);
    if (!r.ok) throw new Error(`seed ${seed}, after ${keys.length} steps: ${r.why}`);
    if (r.state.place.at === "shop" && s.place.at !== "shop") shops.push({ gold: s.gold, spent: 0 });
    if (s.place.at === "shop") (shops.at(-1) as { spent: number }).spent += Math.max(0, s.gold - r.state.gold);
    if (s.place.at === "fight" && (r.state.place.at !== "fight" || run.ended(r.state))) {
      fights.push({ rank: s.place.rank, act: s.act, lost: r.state.tally.hullLost - s.tally.hullLost, turns: r.state.tally.turns - s.tally.turns });
    }
    s = r.state;
    keys.push(key);
    if (keys.length > 20_000) throw new Error(`seed ${seed}: a run that does not end`);
  }
  return { end: s, keys, shops, fights };
}

// ---------------------------------------------------------------------------
// The table.

export type Table = ReturnType<typeof tableOf>;

export function tableOf(played: readonly Played[]) {
  const mean = (xs: readonly number[]): number => (xs.length === 0 ? 0 : Math.round((10 * xs.reduce((a, b) => a + b, 0)) / xs.length) / 10);
  const each = <K extends string>(of: (t: Tally) => Record<K, number>, from: readonly Played[]): Record<K, number> => {
    const keys = Object.keys(of((from[0] as Played).end.tally)) as K[];
    return Object.fromEntries(keys.map((k) => [k, mean(from.map((p) => of(p.end.tally)[k]))])) as Record<K, number>;
  };
  // What a run pays is read from runs that saw all three acts: a run lost early pays less of everything.
  const full = played.filter((p) => p.end.act === numbers.acts && p.fights.at(-1)?.rank === "boss");
  const from = full.length > 0 ? full : played;
  const lost = played.filter((p) => run.ended(p.end) === "lost");
  const fights = played.flatMap((p) => p.fights);
  return {
    runs: played.length,
    won: `${Math.round((100 * (played.length - lost.length)) / played.length)}%`,
    lostInAct: [1, 2, 3].map((a) => lost.filter((p) => p.end.act === a).length),
    wholeRuns: full.length,
    stops: each<StopKind>((t) => t.stops, from),
    unknownsMet: each((t) => t.met, from),
    gold: { earned: mean(from.map((p) => p.end.tally.goldEarned)), left: mean(from.map((p) => p.end.gold)), ...each((t) => t.goldSpent, from) },
    shop: { goldOnEntering: mean(from.flatMap((p) => p.shops.map((x) => x.gold))), first: mean(from.flatMap((p) => p.shops.slice(0, 1).map((x) => x.gold))), spentInOne: mean(from.flatMap((p) => p.shops.map((x) => x.spent))) },
    cardsSeen: each<Sold>((t) => t.seen, from),
    cardsTaken: each<Sold>((t) => t.taken, from),
    deck: { cards: mean(from.map((p) => p.end.deck.length)), upgraded: mean(from.map((p) => p.end.deck.filter((c) => c.level > 0).length)), upgrades: mean(from.map((p) => p.end.tally.upgraded)), removed: mean(from.map((p) => p.end.tally.removed)), offersPassed: mean(from.map((p) => p.end.tally.passed)) },
    artifacts: mean(from.map((p) => p.end.artifacts.length)),
    fights: Object.fromEntries((["fight", "hard", "boss"] as const).map((rank) => [rank, [1, 2, 3].map((act) => {
      const xs = fights.filter((f) => f.rank === rank && f.act === act);
      return `${mean(xs.map((x) => x.lost))} hull in ${mean(xs.map((x) => x.turns))} turns`;
    })])),
  };
}

if (import.meta.main) {
  const flag = (name: string, or: string): string => {
    const i = process.argv.indexOf(`--${name}`);
    return i < 0 ? or : (process.argv[i + 1] ?? or);
  };
  const began = performance.now();
  const first = Number(flag("seed", "1"));
  const risk = flag("risk", "some") as Risk;
  const played = Array.from({ length: Number(flag("runs", "200")) }, (_, i) => play(first + i, flag("difficulty", "hard") as Difficulty, (s) => choose(s, risk)));
  const table = tableOf(played);
  console.log(table);
  console.log(`${Math.round((performance.now() - began) / 1000)} s`);
  if (flag("json", "") !== "") writeFileSync(flag("json", ""), JSON.stringify(table, null, 2));
}
