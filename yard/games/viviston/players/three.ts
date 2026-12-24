// How much choosing matters: the same starts played by players that differ only in which parts they add.
//
//   node players/three.ts [--runs 24] [--seed 1] [--difficulty hard] [--who TWO] [--only none,palms,chance,looks,known]
//                         [--lever name,name] [--try '{"NUMBERS.hulls":[1,1.5,1.7]}'] [--workers 2] [--seconds 1200] [--keep file.jsonl]
//
// `none` never adds a part: it eats or strips every wreck, buys none, and passes by what would give one. `palms` is
// the same, and all that grows is a Palm. `chance` weighs parts as the one
// who knows does, but by worths dealt out among them anew for each run, so that it adds as many and knows nothing. `looks` and `known` are
// those of run.ts. All fight with the same head (`--who`), take people alike, and let parts grow further by their own lights.
// Beside who comes through, it says what broke the ships: the squeeze of the hands she set out with, that of parts added, containers,
// wrecks and ships (thrown, or their own blows turned), people, and the rest (bleeding, the city). A lever is a rule tried without being written down (LEVERS); it holds for this process only.

import { appendFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { CARDS } from "../content/cards.ts";
import { book, run } from "../content/index.ts";
import { SAVES } from "../content/worths.ts";
import { loose } from "../rules/dice.ts";
import type { FightSetup } from "../rules/fight-door.ts";
import type { CardInDeck, CardOffer, Difficulty, RunState } from "../rules/types.ts";
import type { State } from "../fight/types.ts";
import type { Door } from "../fight/door.ts";
import { choose, HABITS } from "./captain.ts";
import type { Fighter } from "./fighter.ts";
import { pilot, play } from "./run.ts";
import { columns } from "./table.ts";
import { tryOut } from "./try.ts";

const WHO = ["none", "palms", "chance", "looks", "known"] as const;
type Who = (typeof WHO)[number];
const starter = (id: string): boolean => CARDS[id]?.rarity === "starter";

/** Rules on trial, by name. */
const LEVERS: Readonly<Record<string, () => void>> = {
  /** The hands she set out with never grow further. */
  firstStay: () => { const t = book.tongue as { more: (id: string) => boolean }; const was = t.more; t.more = (id) => !starter(id) && was(id); },
  /** Two Palms fewer after each boss. */
  palmsLeave: () => begins((x) => ({ ...x, deck: fewer(x.deck, 2 * (x.act - 1)) })),
  /** For every two parts that have joined, a Palm stays out of it. */
  palmsRest: () => begins((x) => ({ ...x, deck: fewer(x.deck, Math.floor(x.deck.filter((c) => !starter(c.id)).length / 2)) })),
  /** Every part that joins has one grip more, or two, in each of its ways. */
  strongParts: () => stronger(1),
  strongerParts: () => stronger(2),
  // Two that are no proposals: they say what carries a run without parts.
  noPeople: () => begins((x) => ({ ...x, people: [] })),
  fivePlaces: () => begins((x) => ({ ...x, arms: x.arms.slice(0, 5) })),
};
function begins(change: (x: FightSetup) => FightSetup): void {
  const door = book.door as { start: typeof book.door.start }, was = door.start;
  door.start = (x) => was(change(x));
}
function stronger(by: number): void {
  for (const [id, kit] of (book.door as Door).known.parts) if (!starter(id) && CARDS[id]?.rarity !== "burden") for (const d of new Set([kit.base, kit.own, kit.metal, kit.both])) (d as { grip: number }).grip += by;
}
/** Without so many Palms, plain ones first; one always stays. */
function fewer(deck: readonly CardInDeck[], n: number): readonly CardInDeck[] {
  const palms = deck.filter((c) => c.id === "palm").sort((a, b) => a.level - b.level), out = new Set(palms.slice(0, Math.min(n, palms.length - 1)));
  return deck.filter((c) => !out.has(c));
}

const SOURCES = ["first hands", "added parts", "containers", "wrecks", "ships", "people", "rest"] as const;
type Source = (typeof SOURCES)[number];
type Row = { readonly who: Who; readonly seed: number; readonly won: boolean; readonly act: number; readonly fights: number; readonly blood: number; readonly added: number; readonly deck: number; readonly people: number; readonly grownFirst: number; readonly grownAdded: number; readonly did: Readonly<Record<Source, readonly [number, number, number]>>; /** The fight it was lost in, and what each group took, as often as it was met. */ readonly lostTo: string | null; readonly took: readonly (readonly [string, number, number, boolean])[]; readonly turns: readonly [number, number, number]; readonly holding: Readonly<Record<"first" | "added", readonly [number, number, number]>> };

/** A fight that is lost took all she had, and this much more. */
const SUNK = 25;
/** Without the parts in it: what a player that adds none sees. */
function bare(s: RunState): RunState {
  const [ask, ...rest] = s.asks;
  const plain = <T extends { readonly parts: readonly CardOffer[] }>(w: T): T => ({ ...w, parts: [] });
  const asks = ask?.ask === "wrecks" ? [{ ...ask, wrecks: ask.wrecks.map(plain) }, ...rest] : ask?.ask === "parts" ? [{ ...ask, cards: [] }, ...rest] : s.asks;
  const place = s.place.at === "graveyard" ? { ...s.place, things: s.place.things.map((t) => ({ ...t, card: null })) } : s.place;
  return { ...s, asks, place } as RunState;
}
/** The keys that would add one. */
function adds(s: RunState, key: string): boolean {
  const [act, which] = key.split(":");
  if (act === "graft" || act === "take" || key === "grow") return true;
  if (act === "deal" && s.place.at === "port") return s.place.deals[Number(which)]?.goods.kind === "part";
  if (act === "choose" && s.place.at === "signal") return (book.signals[s.place.id]?.choices.find((c) => c.id === which)?.gain ?? []).some((g) => ["card", "parts", "twin"].includes(g.v));
  return false;
}

function one(who: Who, seed: number, difficulty: Difficulty, head: Fighter): Row {
  const habits = { ...HABITS, taste: who === "looks" ? "looks" : "known" } as const;
  const saves = SAVES as Record<string, readonly [number, number, number]>;
  const was = { ...saves };
  if (who === "chance") {
    const d = loose(seed * 13 + 5), ids = Object.keys(was).filter((id) => !starter(id)), dealt = ids.map((id) => ({ id, at: d() })).sort((a, b) => a.at - b.at).map((x) => x.id);
    ids.forEach((id, i) => { const [plain, own, metal] = was[dealt[i] as string] as readonly [number, number, number]; saves[id] = d() < 0.5 ? [plain, own, metal] : [plain, metal, own]; });
  }
  const three = (): [number, number, number] => [0, 0, 0];
  const did = Object.fromEntries(SOURCES.map((x) => [x, three()])) as Record<Source, [number, number, number]>;
  const turns = three(), holding = { first: three(), added: three() };
  let act = 0;
  const door = book.door as { step: typeof book.door.step };
  const { step } = door;
  door.step = (s, a) => {
    const r = step(s, a), before = s as State, after = r.state as State;
    const of = (id: string): Source => {
      if (book.people[id] !== undefined) return "people";
      const arm = before.arms.find((x) => x.id === id) ?? after.arms.find((x) => x.id === id);
      const card = arm?.card ?? [...before.gone, ...after.gone].find((x) => x.id === id)?.card;
      return card !== undefined ? (starter(card) ? "first hands" : "added parts") : id[0] === "c" ? "containers" : id[0] === "k" ? "wrecks" : id[0] === "f" ? "ships" : id[0] === "q" ? "people" : "rest";
    };
    if ((a as { kind?: string }).kind === "end") {
      turns[act as 0]++;
      for (const x of before.arms) if (x.on !== null) holding[starter(x.card) ? "first" : "added"][act as 0]++;
    }
    let last: readonly (readonly [string | null, number])[] | null = null;
    for (const e of r.events as readonly Record<string, unknown>[]) {
      if (e["t"] === "squeeze") last = e["hands"] as readonly (readonly [string | null, number])[];
      if (e["t"] !== "hurt") continue;
      const n = e["n"] as number, by = String(e["by"]);
      if (by !== "hands" || !last) did[of(by)][act as 0] += n;
      else for (const [id, x] of last) did[of(id ?? "")][act as 0] += (n * x) / Math.max(1, last.reduce((sum, h) => sum + h[1], 0));
    }
    return r;
  };
  try {
    const go = pilot(habits, head, seed);
    const p = play(seed, difficulty, (s) => {
      act = s.act - 1;
      if ((who !== "none" && who !== "palms") || (s.asks.length === 0 && (s.place.at === "fight" || s.place.at === "chart"))) return go(s);
      // Whatever grows is a Palm, while one can.
      const palms = s.deck.filter((c) => c.id === "palm");
      if (who === "palms" && s.asks[0]?.ask === "further" && palms.some((c) => c.level === 0)) return choose({ ...s, deck: palms }, run.legal(s), habits);
      const legal = run.legal(s), may = legal.filter((a) => !adds(s, a.key));
      if (s.asks[0]?.ask === "parts") return may[0]?.key ?? (legal[0] as { key: string }).key;
      return choose(bare(s), may.length > 0 ? may : legal, habits);
    });
    const { deck, people } = p.end;
    const more = (first: boolean): number => deck.filter((c) => c.level > 0 && starter(c.id) === first).length;
    return { who, seed, won: p.won, act: p.act, fights: p.fights.filter((f) => f.won).length, blood: p.fights.reduce((n, f) => n + f.from - f.to, 0), added: deck.filter((c) => !starter(c.id)).length, deck: deck.length, people: people.length, grownFirst: more(true), grownAdded: more(false), did, lostTo: p.fights.find((f) => !f.won)?.group ?? null, took: p.fights.map((f) => [f.group, f.act, f.won ? f.from - f.to : f.from + SUNK, f.won] as const), turns, holding };
  } finally {
    door.step = step;
    Object.assign(saves, was);
  }
}

const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
export function sheet(rows: readonly Row[]): string {
  const of = WHO.map((who) => ({ who, rows: rows.filter((r) => r.who === who) })).filter((x) => x.rows.length > 0);
  const through = columns([["", "runs", "won", "", "lost in act 1", "2", "3", "blood a fight", "parts added", "cards", "people", "grown: first", "added"], ...of.map(({ who, rows: r }) => {
    const won = mean(r.map((x) => Number(x.won))), lost = (act: number): string => `${r.filter((x) => !x.won && x.act === act).length}`;
    return [who, `${r.length}`, `${r.filter((x) => x.won).length}`, `${Math.round(100 * won)}% ±${Math.round(100 * Math.sqrt((won * (1 - won)) / r.length))}`, lost(1), lost(2), lost(3), (r.reduce((n, x) => n + x.blood, 0) / Math.max(1, r.reduce((n, x) => n + x.fights, 0))).toFixed(1), ...[r.map((x) => x.added), r.map((x) => x.deck), r.map((x) => x.people), r.map((x) => x.grownFirst), r.map((x) => x.grownAdded)].map((xs) => mean(xs).toFixed(1))];
  })]);
  const what = columns([["what broke the ships", "act", ...SOURCES, "hull a turn", "hands holding: first", "added"], ...of.flatMap(({ who, rows: r }) => [0, 1, 2].map((act) => {
    const sum = (get: (x: Row) => number): number => r.reduce((n, x) => n + get(x), 0);
    const each = SOURCES.map((k) => sum((x) => x.did[k][act] as number)), all = each.reduce((a, b) => a + b, 0), turns = Math.max(1, sum((x) => x.turns[act] as number));
    return [act === 0 ? who : "", `${act + 1}`, ...each.map((n) => `${Math.round((100 * n) / Math.max(1, all))}%`), (all / turns).toFixed(1), (sum((x) => x.holding.first[act] as number) / turns).toFixed(1), (sum((x) => x.holding.added[act] as number) / turns).toFixed(1)];
  }))]);
  const groups = [...new Set(rows.flatMap((r) => r.took.map((t) => t[0])))], meets = (r: readonly Row[], g: string): (readonly [string, number, number, boolean])[] => r.flatMap((x) => x.took.filter((t) => t[0] === g));
  const order = groups.map((g) => ({ g, act: meets(rows, g)[0]?.[1] ?? 0, first: mean(meets(of[0]?.rows ?? [], g).map((t) => t[2])) })).sort((a, b) => a.act - b.act || b.first - a.first);
  const where = columns([["what each fight takes (met, lost)", "act", ...of.map((x) => x.who)], ...order.map(({ g, act }) => [g, `${act}`, ...of.map(({ rows: r }) => { const m = meets(r, g), lost = m.filter((t) => !t[3]).length; return m.length === 0 ? "-" : `${mean(m.map((t) => t[2])).toFixed(0)} (${m.length}${lost > 0 ? `, ${lost}` : ""})`; })])]);
  return `${through}\n\n${what}\n\n${where}`;
}

type Job = { readonly three: true; readonly todo: readonly (readonly [Who, number])[]; readonly difficulty: Difficulty; readonly head: Fighter; readonly levers: readonly string[]; readonly tried: string; readonly until: number };
function work(job: Job): void {
  tryOut(job.tried);
  for (const l of job.levers) { const pull = LEVERS[l]; if (!pull) throw new Error(`there is no lever "${l}"`); pull(); }
  for (const [who, seed] of job.todo) {
    if (Date.now() > job.until) break;
    parentPort?.postMessage(one(who, seed, job.difficulty, job.head));
  }
  parentPort?.postMessage(null);
}

const flag = (name: string, or: string): string => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? or : (process.argv[i + 1] ?? or);
};
if (!isMainThread && workerData && "three" in (workerData as object)) work(workerData as Job);
else if (import.meta.main && isMainThread) {
  const [runs, seed, workers] = [Number(flag("runs", "24")), Number(flag("seed", "1")), Number(flag("workers", "2"))];
  const only = flag("only", WHO.join(",")).split(",") as Who[], keep = flag("keep", "");
  // By start, not by player: if time runs out, all have played the same ones but the last.
  const todo = Array.from({ length: runs }, (_, i) => only.map((who) => [who, seed + i] as const)).flat();
  const job = { three: true, difficulty: flag("difficulty", "hard") as Difficulty, head: flag("who", "TWO") as Fighter, levers: flag("lever", "").split(",").filter(Boolean), tried: flag("try", ""), until: Date.now() + Number(flag("seconds", "1200")) * 1000 } as const;
  const rows: Row[] = [];
  await Promise.all(Array.from({ length: workers }, (_, i) => new Promise<void>((good, bad) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { ...job, todo: todo.filter((__, j) => j % workers === i) } satisfies Job });
    w.on("message", (r: Row | null) => {
      if (r === null) return good();
      rows.push(r);
      if (keep !== "") appendFileSync(keep, `${JSON.stringify(r)}\n`);
    });
    w.once("error", bad);
  })));
  console.log(`${job.difficulty}, ${job.head}${job.levers.length > 0 ? `, ${job.levers.join(" and ")}` : ""}${job.tried === "" ? "" : `, ${job.tried}`}\n\n${sheet(rows)}`);
}
