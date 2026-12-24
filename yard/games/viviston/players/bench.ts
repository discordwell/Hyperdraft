// A few parts, ways of parts, or people, on trial: the same fights fought without them and with them.
//
//   node players/bench.ts goodRiddance/own,goodRiddance/metal,hug,hug/own [--fights 90] [--who STRONG] [--acts 1]
//                         [--seed 1] [--workers 3] [--seconds 300] [--copies 1]
//                         [--rank boss] [--keep file.jsonl] [--first] [--turns 3]
//
// The fights are those of runs in which she takes parts and people by chance (worth.ts), so that a part is tried in the
// company of every other. Each is fought as it was, and again with the part added to her deck, from the same seed.
// `box3` stands for three more containers, `pool` for every part in each of its ways, `aboard` for everybody. `--keep` writes
// each fight on a line of its own, with what was in her deck, so that one can ask in whose company a part is good. `saves` is the blood that made; `beside` a part's way, what the way adds to the plain part.
// `--first`: the part on trial is in her hand as the fight begins, in place of a Palm she drew. A part is drawn in every other
// fight only, so this says with far fewer fights what it is worth from its first turn. Set it against `palm`, in the same place.
// `--turns 3`: what she has gained as the third turn ends, in one number: hull off the ships, less the blood she lost, her open wounds, and what her containers
// have lost. Beside `palm`, with `--first`, it says how large a step a part is from the moment it is taken (asked for so, 2026-12-24).
// Blood does not say what somebody is worth who cuts wrecks in two or brings containers home: those are the last two columns, what is there when a fight is won.

import { appendFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { PARTS } from "../content/cards.ts";
import { book } from "../content/index.ts";
import { loose } from "../rules/dice.ts";
import type { Door } from "../fight/door.ts";
import { Fight } from "../fight/engine.ts";
import type { Arm, Card, State } from "../fight/types.ts";
import type { FightSetup } from "../rules/fight-door.ts";
import type { CardInDeck, Way } from "../rules/types.ts";
import { HABITS } from "./captain.ts";
import { type Fighter, fighter } from "./fighter.ts";
import { pilot, play } from "./run.ts";
import { columns } from "./table.ts";
import { careless } from "./worth.ts";

type Job = { readonly tries: readonly string[]; readonly who: Fighter; readonly acts: number; readonly copies: number; readonly rank: string; readonly first: number; readonly step: number; readonly fights: number; readonly until: number; readonly opens: boolean; readonly turns: number; readonly along: readonly string[] };
type Fought = { readonly blood: number; readonly won: boolean; readonly turns: number; readonly wrecks: number; readonly boxes: number; readonly gains?: number };
/** One fight, without anything added and with each thing on trial. */
type Trial = { readonly group: string; readonly deck: readonly string[]; readonly people: readonly string[]; readonly from: number; readonly bare: Fought; readonly with: readonly Fought[] };

/** The fights of a run whose parts were taken by chance. */
export function setups(seed: number, acts: number): FightSetup[] {
  const door = book.door as { start: typeof book.door.start };
  const { start } = door;
  const seen: FightSetup[] = [];
  door.start = (x) => {
    seen.push(structuredClone(x));
    return start(x);
  };
  // Who fights on the way there does not matter much, so the fast one does.
  try {
    play(seed, "hard", careless(pilot({ ...HABITS, day: 9 }, "QUICK", seed), loose(seed * 7 + 3), []), acts);
  } finally {
    door.start = start;
  }
  return seen;
}

/** The part on trial is in her hand, and as many hands as it takes places are back in the deck, Palms first. */
function opened(s: State): State {
  const mine = s.deck.find((c) => c.uid === "try0");
  if (!mine) return s;
  const places = (c: { readonly card: string }): number => book.cards[c.card]?.places ?? 1;
  const out = s.arms.filter((a) => a.on === null && places(a) === 1).sort((a, b) => Number(b.card === "palm") - Number(a.card === "palm")).slice(0, places(mine));
  const [first] = out;
  if (!first) return s;
  const lies = ({ id, uid, card, way, plus, learned, ever }: Arm): Card => ({ id, uid, card, way, plus, learned, ever });
  const [back, ...rest] = out.map(lies);
  // It is drawn, and not only laid there: what a part does as it is drawn happens too, or a Throwing Iron would be a hand without a grip.
  const f = new Fight((book.door as Door).known, { ...structuredClone(s), arms: s.arms.filter((a) => !out.includes(a)), deck: [...rest, ...s.deck.map((c) => (c === mine ? (back as Card) : c)), mine] });
  f.draw(1);
  return f.s;
}

const ENDLESS = 1500;
/** What she has gained since `from`: `hull` is what the ships lost. */
const gained = (from: State, s: State, hull: number): number => {
  const boxes = (t: State): number => t.things.reduce((n, x) => n + (x.kind === "crate" && (x.home !== null || t.arms.some((a) => a.on === x.id)) ? x.n : 0), 0), wounds = (t: State): number => t.wounds.reduce((n, w) => n + w.n, 0);
  return hull - (from.blood - s.blood) - (wounds(s) - wounds(from)) - (boxes(from) - boxes(s));
};
/** `turns`: how many turns until what she has gained is counted; 0: it is not. `stops`: the fight ends with the count (fed.ts). */
export function fight(x: FightSetup, who: Fighter, opens = false, turns = 0, stops = false): Fought {
  const { door } = book;
  const next = fighter(who, x.seed);
  let f = door.start(x);
  if (opens) f = opened(f as State);
  const from = f as State, left = new Map(from.foes.map((g) => [g.id, g.hull]));
  let hull = 0, gains: number | undefined;
  for (let i = 0; door.over(f) === null; i++) {
    const act = door.read(f, next(f)) ?? door.read(f, "end");
    if (!act) throw new Error(`a fight that does not go on: ${x.group}, seed ${x.seed}`);
    // She will not come out of this one.
    if (i > ENDLESS) return { blood: 0, won: false, turns: 99, wrecks: 0, boxes: 0 };
    const { state, events } = door.step(f, act);
    f = state;
    if (turns === 0 || gains !== undefined) continue;
    for (const e of events as readonly { readonly t?: string; readonly id?: string; readonly left?: number }[]) if (e.t === "hurt" && e.id !== undefined && e.left !== undefined) { hull += Math.max(0, (left.get(e.id) ?? e.left) - e.left); left.set(e.id, e.left); }
    for (const g of (f as State).foes) left.set(g.id, g.hull);
    if ((f as State).turn > turns || door.over(f) !== null) gains = gained(from, f as State, hull);
    if (stops && gains !== undefined) return { blood: (f as State).blood, won: true, turns, wrecks: 0, boxes: 0, gains };
  }
  const r = door.result(f);
  const won = door.over(f) === "won";
  const paid = r.earned.reduce((n, u) => n + (typeof u["n"] !== "number" ? 0 : u.v === "containers" ? u["n"] : u.v === "pay" ? -u["n"] : 0), 0);
  // Who is lost brings nothing home.
  return { blood: r.blood, won, turns: r.turns, wrecks: won ? r.wrecks.length : 0, boxes: won ? r.containers + paid : 0, ...(gains === undefined ? {} : { gains }) };
}

const boxes = (what: string): number => (/^box\d+$/.test(what) ? Number(what.slice(3)) : 0);
/** Somebody aboard, so many containers, or a part in the deck. */
export const added = (x: FightSetup, what: string, copies: number): FightSetup => {
  if (boxes(what) > 0) return { ...x, containers: x.containers + boxes(what) };
  if (book.people[what]) return x.people.some((h) => h.id === what) ? x : { ...x, people: [...x.people, { id: what, counts: {} }] };
  const [id = "", way] = what.split("/");
  const more = Array.from({ length: copies }, (_, i): CardInDeck => ({ uid: `try${i}`, id, level: way ? 1 : 0, way: (way as Way | undefined) ?? null, from: "start" }));
  return { ...x, deck: [...x.deck, ...more] };
};

/** Its feeders are in the ship too, whatever is tried. */
const fed = (x: FightSetup, along: readonly string[]): FightSetup => ({ ...x, deck: [...x.deck, ...along.map((t, i): CardInDeck => { const [id = "", way] = t.split("/"); return { uid: `fed${i}`, id, level: way ? 1 : 0, way: (way as Way | undefined) ?? null, from: "start" }; })] });
function work(job: Job): void {
  let made = 0;
  for (let seed = job.first; made < job.fights && Date.now() < job.until; seed += job.step) {
    for (const x of setups(seed, job.acts).filter((y) => job.rank === "" || y.rank === job.rank).map((y) => fed(y, job.along))) {
      if (made >= job.fights || Date.now() > job.until) break;
      made++;
      parentPort?.postMessage({ group: x.group, deck: x.deck.map((c) => (c.way === null ? c.id : `${c.id}/${c.way}`)), people: x.people.map((p) => p.id), from: x.blood, bare: fight(x, job.who, false, job.turns), with: job.tries.map((t) => fight(added(x, t, job.copies), job.who, job.opens, job.turns)) } satisfies Trial);
    }
  }
  parentPort?.postMessage(null);
}

/** A fight that is lost took all she had, and this much more. */
const SUNK = 25;
const cost = (t: Trial, f: Fought): number => t.from - f.blood + (f.won ? 0 : SUNK);
const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;
const give = (xs: readonly number[]): string => {
  const m = mean(xs);
  return `${m.toFixed(1)} ±${Math.sqrt(xs.reduce((n, x) => n + (x - m) ** 2, 0) / xs.length / (xs.length - 1)).toFixed(1)}`;
};

export function sheet(tries: readonly string[], trials: readonly Trial[]): string {
  const counts = trials.some((t) => t.bare.gains !== undefined), palm = tries.indexOf("palm");
  const row = (name: string, of: (t: Trial) => Fought, plain: number): string[] => [
    name, `${Math.round(100 * mean(trials.map((t) => Number(of(t).won))))}%`, mean(trials.map((t) => cost(t, of(t)))).toFixed(1),
    of === bare ? "" : give(trials.map((t) => cost(t, t.bare) - cost(t, of(t)))), plain < 0 ? "" : give(trials.map((t) => cost(t, t.with[plain] as Fought) - cost(t, of(t)))),
    mean(trials.map((t) => of(t).turns)).toFixed(1), mean(trials.map((t) => of(t).wrecks)).toFixed(2), mean(trials.map((t) => of(t).boxes)).toFixed(2),
    ...(counts ? [mean(trials.map((t) => of(t).gains ?? 0)).toFixed(1), palm < 0 ? "" : give(trials.map((t) => (of(t).gains ?? 0) - ((t.with[palm] as Fought).gains ?? 0)))] : []),
  ];
  const bare = (t: Trial): Fought => t.bare;
  return columns([["", "won", "takes", "saves", "beside the plain part", "turns", "wrecks", "containers", ...(counts ? ["gains", "beside a Palm"] : [])], row("nothing added", bare, -1), ...tries.map((id, i) => row(id, (t) => t.with[i] as Fought, id.includes("/") ? tries.indexOf(id.split("/")[0] as string) : -1))]);
}

const flag = (name: string, or: string): string => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? or : (process.argv[i + 1] ?? or);
};

if (!isMainThread && workerData && "tries" in (workerData as object)) work(workerData as Job);
else if (import.meta.main && isMainThread) {
  const every = (id: string): string[] => [id, ...(book.cards[id]?.ways ? [`${id}/own`, `${id}/metal`] : [])];
  const tries = (process.argv[2] ?? "").split(",").filter(Boolean).flatMap((t) => (t === "pool" ? Object.values(PARTS).filter((p) => !p.brief).flatMap((p) => every(p.id)) : t === "aboard" ? Object.keys(book.people) : [t]));
  const keep = flag("keep", "");
  for (const t of tries) if (!book.cards[t.split("/")[0] as string] && !book.people[t] && boxes(t) === 0) throw new Error(`there is no part and nobody "${t}"`);
  const workers = Number(flag("workers", "3"));
  const trials: Trial[] = [];
  await Promise.all(Array.from({ length: workers }, (_, i) => new Promise<void>((good, bad) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { tries, who: flag("who", "STRONG") as Fighter, acts: Number(flag("acts", "1")), copies: Number(flag("copies", "1")), rank: flag("rank", ""), first: Number(flag("seed", "1")) + i, step: workers, fights: Math.ceil(Number(flag("fights", "90")) / workers), until: Date.now() + Number(flag("seconds", "300")) * 1000, opens: process.argv.includes("--first"), turns: Number(flag("turns", "0")), along: flag("with", "").split(",").filter(Boolean) } satisfies Job });
    w.on("message", (t: Trial | null) => {
      if (t === null) return good();
      trials.push(t);
      if (keep !== "") appendFileSync(keep, `${JSON.stringify(t)}\n`);
    });
    w.once("error", bad);
  })));
  console.log(`${trials.length} fights, each fought once as it was and once with each of these\n\n${sheet(tries, trials)}`);
}
