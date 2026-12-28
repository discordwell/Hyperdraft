// `pnpm yard count`: what is counted of a game by playing it some ten thousand times. Each question is one command, and
// each stands by itself.
//
//   learn  --game X [--rounds 3]     a player that knows nothing gets to know the game: about 4,000 fights a round. The
//                                    others play by what is known (packages/count/out/X.known.json)
//   decks  --game X [--runs 60]      do the cards matter: the same player with the deck a run starts with, with any card of
//                                    each offer, and with cards chosen by what they save
//   cards  --game X [--card a,b]     what each card saves, by act and kind of fight; with names, those alone are counted, on
//                                    fights of their own (--fights 2000), and of two it is said where the one is better;
//                                    --beside c,d gives those to every deck first: what a card is worth to a deck of that kind;
//                                    --again 1 deals other hands: what is found twice is so
//   levers --game X                  what harder hits, thicker foes and foes that come later cost each of those decks
//   tricks --game X [--runs 24] [--seconds 120] [--most 3] [--trick "a|b, c, *d"] [--thing "a, *b"] [--never "*c"] [--look strongest]   which tricks break it, what it takes to find
//                                    them, whether one of them wins by itself, and what is taken in every deck (bin/tricks.ts)
//   draws  --cards 20 [--pieces 2] [--draws 3 --each 2 --cost 1]   how soon a deck brings its pieces together
//
//   --threads N   five at most by default, at the lowest priority     --careful   the player thinks a turn further (six times the time)

import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { manifestOf } from "@yard/sim";
import type { Bend, Care, Plan, Ran, Said, Taste, Worths } from "../src/index.ts";
import type { Look } from "../src/turns.ts";
import { tricks } from "./tricks.ts";
import { CAREFUL, LENT, QUICK, Threads, came, fightsOf, keep, recall, round, runsOf, usual, worths } from "../src/index.ts";

export const about = "learn|decks|cards|levers|draws|tricks --game <id>: what each card saves, whether the deck matters and whom a change hurts, by a player that taught itself the game";

const mean = (xs: readonly number[]): number => (xs.length === 0 ? Number.NaN : xs.reduce((a, x) => a + x, 0) / xs.length);
/** Half the width of the 95% interval of a mean. */
const give = (xs: readonly number[]): number => {
  const m = mean(xs);
  return 1.96 * Math.sqrt(mean(xs.map((x) => (x - m) ** 2)) / Math.max(1, xs.length));
};
const seeds = (from: number, n: number): number[] => Array.from({ length: n }, (_, i) => from + i);
const whole = (x: number): string => (Number.isNaN(x) ? "-" : x.toFixed(0));

/** The same seeds for every count, and no run's that taught anything. */
const [RUNS, ON, FIGHTS] = [70_000_001, 71_000_001, 72_000_001];

export async function main(argv: readonly string[]): Promise<number> {
  const { values: v, positionals: [what] } = parseArgs({
    args: [...argv], allowPositionals: true,
    options: {
      game: { type: "string" }, rounds: { type: "string", default: "3" }, runs: { type: "string" }, card: { type: "string" }, fights: { type: "string", default: "2000" }, beside: { type: "string" }, again: { type: "string", default: "0" }, threads: { type: "string" }, careful: { type: "boolean", default: false },
      cards: { type: "string" }, pieces: { type: "string", default: "2" }, draws: { type: "string", default: "0" }, each: { type: "string", default: "2" }, cost: { type: "string", default: "1" }, out: { type: "string" },
      seconds: { type: "string", default: "120" }, most: { type: "string", default: "3" }, trick: { type: "string" }, thing: { type: "string" }, never: { type: "string" }, free: { type: "boolean", default: false }, look: { type: "string", default: "plain" },
    },
  });
  if (what === "draws" && v.cards !== undefined) {
    draws({ cards: Number(v.cards), pieces: Number(v.pieces), draws: Number(v.draws), each: Number(v.each), cost: Number(v.cost) });
    return 0;
  }
  if (v.game === undefined || !["learn", "decks", "cards", "levers", "tricks"].includes(what ?? "")) {
    console.error(`usage: pnpm yard count ${about}`);
    return 2;
  }
  const { game } = v;
  if (what === "tricks") {
    if (manifestOf(game).rules === "own") {
      console.error(`yard count tricks: ${game} has rules of its own, and the search knows only games on the shared ones`);
      return 2;
    }
    // At most three threads by default: a few minutes of a machine that others use too.
    const threads = new Threads(v.threads === undefined ? Math.min(3, usual()) : Number(v.threads));
    try {
      const told = await tricks(threads, game, { runs: Number(v.runs ?? 24), seconds: Number(v.seconds), most: Number(v.most), trick: v.trick, thing: v.thing, never: v.never, free: v.free, look: v.look as Look | "strongest", again: Number(v.again) });
      if (v.out !== undefined) writeFileSync(v.out, JSON.stringify(told));
    } finally {
      await threads.end();
    }
    return 0;
  }
  if (what !== "learn" && recall(game).plan === null) {
    console.error(`yard count: nobody knows ${game} yet; first: pnpm yard count learn --game ${game}`);
    return 2;
  }
  if (what === "cards" && v.card === undefined) {
    cards(game, known(game).plan.worths);
    return 0;
  }
  const threads = new Threads(v.threads === undefined ? usual() : Number(v.threads));
  const care = v.careful ? CAREFUL : QUICK;
  try {
    const told = what === "learn" ? await learn(threads, game, Number(v.rounds)) : what === "decks" ? await decks(threads, game, Number(v.runs ?? 60), care) : what === "cards" ? await these(threads, game, v.card!.split(","), Number(v.fights), care, v.beside?.split(","), Number(v.again)) : await levers(threads, game, care);
    if (v.out !== undefined) writeFileSync(v.out, JSON.stringify(told));
  } finally {
    await threads.end();
  }
  return 0;
}

// ---------------------------------------------------------------------------
// Getting to know a game

async function learn(threads: Threads, game: string, rounds: number): Promise<unknown> {
  const t0 = performance.now();
  let k = recall(game);
  const says = async (): Promise<Far> => {
    const f = far(await runsOf(threads, game, k.worth, QUICK, seeds(RUNS, 24), k.plan === null ? {} : { by: k.plan }));
    console.log(`${String(Math.round((performance.now() - t0) / 1000)).padStart(5)} s  after ${k.fights} fights: ${farSaid(f)}`);
    return f;
  };
  const curve = [{ after: k.fights, ...(await says()) }];
  for (let i = 0; i < rounds; i++) {
    k = await round(threads, game, k);
    keep(game, k);
    curve.push({ after: k.fights, ...(await says()) });
  }
  return curve;
}

type Far = { readonly runs: number; readonly won: number; readonly out: readonly number[]; readonly fights: number; readonly give: number };
/** How far runs came: won, how many left each act behind, fights won a run. */
function far(ran: readonly Ran[]): Far {
  const won = ran.map((r) => r.met.length - (r.won ? 0 : 1));
  return { runs: ran.length, won: ran.filter((r) => r.won).length, out: [1, 2, 3].map((a) => ran.filter((r) => r.won || r.act > a).length), fights: mean(won), give: give(won) };
}
const farSaid = (f: Far): string => `won ${f.won} of ${f.runs}, out of Act 1 ${f.out[0]}, of Act 2 ${f.out[1]}; ${f.fights.toFixed(1)} (±${f.give.toFixed(1)}) fights won a run`;

// ---------------------------------------------------------------------------
// Do the cards matter?

const DECKS: readonly (readonly [string, Taste | "chosen"])[] = [["the starting deck alone", "first"], ["any card of each offer", "any"], ["the rarest of each offer", "rare"], ["chosen by what they save", "chosen"]];

async function decks(threads: Threads, game: string, runs: number, care: Care): Promise<unknown> {
  const { worth, plan } = known(game);
  const told: Record<string, unknown> = {};
  console.log(`${game}, Hard, the same roads and the same player with four decks`);
  for (const [name, by] of DECKS) {
    const who = { by: by === "chosen" ? plan : by } as const;
    const f = far(await runsOf(threads, game, worth, care, seeds(RUNS, runs), who));
    // A game with rules of its own cannot be gone on with past a loss: there the runs as they are must tell.
    const own = manifestOf(game).rules === "own";
    const on = own ? [] : (await runsOf(threads, game, worth, care, seeds(ON, Math.ceil(runs / 3)), { on: true, ...who })).map((r) => r.met);
    const costs = [1, 2, 3, 4].map((a) => mean(on.flat().flatMap((m) => (m.act === a ? [m.cost] : []))));
    const [lucky, unlucky] = quarters(on);
    told[by] = { ...f, costs, lucky, unlucky, runs: on };
    console.log(`  ${name.padEnd(26)} ${farSaid(f)}${own ? "" : `; health a fight, going on past every loss, by act ${costs.filter((c) => !Number.isNaN(c)).map(whole).join(" / ")}; in Act 3 the luckiest quarter of runs ${whole(lucky)}, the unluckiest ${whole(unlucky)}`}`);
  }
  return told;
}

/** What an ordinary fight of Act 3 cost the luckiest quarter of runs and the unluckiest: how far those in which the deck came together stand from the others. */
function quarters(runs: readonly Ran["met"][]): readonly [number, number] {
  const costs = runs.map((met) => mean(met.flatMap((m) => (m.act === 3 && m.tier !== "boss" ? [m.cost] : [])))).filter((c) => !Number.isNaN(c)).sort((a, b) => a - b);
  const n = Math.max(1, Math.round(costs.length / 4));
  return [mean(costs.slice(0, n)), mean(costs.slice(-n))];
}

const known = (game: string): { readonly worth: ReturnType<typeof recall>["worth"]; readonly plan: Plan } => {
  const { worth, plan } = recall(game);
  return { worth, plan: plan! };
};

// ---------------------------------------------------------------------------
// What each card saves

const share = (s: Said | undefined): string => (s === undefined ? "".padStart(9) : `${(s.saves * 100).toFixed(0).padStart(5)} ±${(s.give * 100).toFixed(0).padEnd(2)}`);

/** Some cards alone, counted on fights of their own: every card in one fight of so many that a few minutes tell them apart. */
async function these(threads: Threads, game: string, names: readonly string[], fights: number, care: Care, beside?: readonly string[], again = 0): Promise<unknown> {
  const { worth, boards: all } = recall(game);
  const boards = all.filter((b) => b.state !== null);
  const each = Math.max(1, Math.round(fights / boards.length));
  const parts = await threads.many("tries", boards.map((board, at) => ({ game, worth, care, board, at, from: FIGHTS + 500_000 * (again + 1), fights: each, only: names, beside })));
  const trials = parts.flatMap((p) => p.trials);
  const w = worths(trials, boards);
  cards(game, w);
  if (names.length === 2) apart(w, names as readonly [string, string]);
  return { worths: w, trials, boards: boards.map(({ act, tier, fight, deck }) => ({ act, tier, fight, deck })) };
}

/** Where the one card is better than the other. */
function apart(w: Worths, [one, other]: readonly [string, string]): void {
  const [a, b] = [w.by[one]!, w.by[other]!];
  const line = (at: string, x: Said, y: Said): void => {
    const [d, g] = [(x.saves - y.saves) * 100, 100 * Math.hypot(x.give, y.give)];
    console.log(`  ${at.padEnd(12)} ${Math.abs(d) < g ? "not to be told apart" : `${d > 0 ? one : other} by ${Math.abs(d).toFixed(0)} (±${g.toFixed(0)})`}`);
  };
  line("everywhere", a.all, b.all);
  for (const act in a.acts) line(`Act ${act}`, a.acts[act]!, b.acts[act]!);
  for (const t in a.tiers) line(t, a.tiers[t]!, b.tiers[t]!);
}

function cards(game: string, worths: Worths): void {
  const rows = Object.entries(worths.by).sort(([, a], [, b]) => b.all.saves - a.all.saves);
  const [acts, tiers] = [Object.keys(rows[0]![1].acts).map(Number), Object.keys(rows[0]![1].tiers)];
  console.log(`${game}: of every 100 health a fight would cost, one of these in the deck saves so many (${worths.fights} fights). * is an artifact, + the better side; a starter's line says what one more is worth, so one less is the same turned round. How far its cards differ from each other: about ${(worths.differ * 100).toFixed(0)}.`);
  console.log(`  a fight costs: ${Object.entries(worths.cost).map(([k, c]) => `${k} ${whole(c)}`).join(", ")}`);
  console.log(`  ${"".padEnd(26)}${"all".padStart(5)}      ${acts.map((a) => `Act ${a}`.padEnd(10)).join("")}${tiers.map((t) => t.padEnd(10)).join("")}`);
  for (const [n, x] of rows) console.log(`  ${n.padEnd(24)}${share(x.all)} ${acts.map((a) => share(x.acts[a])).join(" ")} ${tiers.map((t) => share(x.tiers[t])).join(" ")}`);
}

// ---------------------------------------------------------------------------
// Whom a change hurts

const LEVERS: readonly (readonly [string, Bend])[] = [["hits a quarter harder", { hits: 1.25 }], ["foes a quarter thicker", { health: 1.25 }], ["foes that let turn 1 pass", { late: true }]];

async function levers(threads: Threads, game: string, care: Care): Promise<unknown> {
  const { worth, plan } = known(game);
  const told: Record<string, unknown> = {};
  console.log(`${game}: what a fight costs each deck, and what a change adds to that, in the fights each met`);
  for (const [name, by] of DECKS) {
    if (by === "rare") continue;
    const boards = (await runsOf(threads, game, worth, care, seeds(ON, 10), { on: true, by: by === "chosen" ? plan : by })).flatMap((r) => r.boards);
    const cost = async (bend?: Bend): Promise<number[]> => (await fightsOf(threads, game, worth, care, boards, seeds(FIGHTS, 3), { lent: LENT, bend })).fought.map((f) => mean(f.flatMap((x) => (x === null ? [] : [x.cost]))));
    const base = await cost();
    const by_: Record<string, readonly number[]> = { "as it is": base };
    const said: string[] = [];
    for (const [lever, bend] of LEVERS) {
      const c = await cost(bend);
      by_[lever] = c;
      const d = c.flatMap((x, i) => (Number.isNaN(x) || Number.isNaN(base[i]!) ? [] : [x - base[i]!]));
      said.push(`${lever} ${mean(d) > 0 ? "+" : ""}${mean(d).toFixed(1)} (±${give(d).toFixed(1)})`);
    }
    told[by] = by_;
    console.log(`  ${name.padEnd(26)} ${whole(mean(base.filter((x) => !Number.isNaN(x)))).padStart(3)}; ${said.join("; ")}`);
  }
  return told;
}

// ---------------------------------------------------------------------------
// A million draws

function draws(d: Parameters<typeof came>[0]): void {
  const r = came(d, 1_000_000);
  console.log(`${d.cards} cards, ${d.pieces} pieces${(d.draws ?? 0) > 0 ? `, ${d.draws} that draw ${d.each} for ${d.cost} energy` : ""}: all in hand together by turn ${r.by.slice(0, 6).map((x, i) => `${i + 1}: ${(x * 100).toFixed(0)}%`).join("  ")}`);
  console.log(`  ${r.seen.toFixed(1)} cards seen a turn; the whole deck on ${(r.whole * 100).toFixed(0)}% of turns`);
}

if (import.meta.main) process.exitCode = await main(process.argv.slice(2));
