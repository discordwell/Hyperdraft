// `pnpm yard count tricks --game X`: which tricks break a game, what it takes to find them, and whether one of them wins by itself.
//
//   --runs 24        runs of the player who takes what is good, and as many of one who goes for each trick
//   --seconds 120    how long tricks are looked for; --most 3 how many of them are gone for
//   --trick "a|b, c, *d"   a trick of your own in place of what is found: places parted by commas, what fills one by |, a thing with a star
//   --thing "a, *b"  strong things of your own in place of the tricks: what a run wins that has it from the start, and one that meets it as the last act begins
//   --never "a, *b"  what everybody takes: what a run wins whose player never takes it
//   --free           without the game's stop on the cards of a turn
//   --look thin|plain|full|strongest   how hard the player thinks; strongest: whoever won most of all we tried (packages/sim/players/strongest.json),
//                    ten times as dear; --threads N; --again 1 other seeds and other bags
//
// The player is the sim's turn search with each game's own sense of a position, on Hard. What is told is told of him: Harrow's
// plain one wins no run of forty, the strongest four of ten, so say with every number whose it is.

import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Game } from "@yard/core";
import { manifestOf } from "@yard/sim";
import { endlessLines } from "../../sim/src/loops-run.ts";
import type { Trick } from "../src/goes.ts";
import type { Threads } from "../src/many.ts";
import type { Earned } from "../src/reads.ts";
import { earned, great, offered } from "../src/reads.ts";
import { gives, price } from "../src/takes.ts";
import type { TrailsJob } from "../src/trick-work.ts";
import { gameOf } from "../src/trick-work.ts";
import type { Found } from "../src/tricks.ts";
import { Search } from "../src/tricks.ts";
import type { Look, Trail } from "../src/turns.ts";

export type Asked = { readonly runs: number; readonly seconds: number; readonly most: number; readonly trick?: string | undefined; readonly thing?: string | undefined; readonly never?: string | undefined; readonly free: boolean; readonly look: Look | "strongest"; readonly again: number };

const bare = (x: string): string => x.replace(/\++$/, "");
const of100 = (x: number): string => String(Math.round(100 * x));

/** Names and rarities as a designer knows them. */
function speech(game: Game) {
  const thing = (x: string) => game.content.relics[x.slice(1) as never] as { readonly name: string; readonly rarity: string } | undefined;
  const card = (x: string) => game.content.cards[bare(x) as never] as { readonly name: string; readonly rarity: string } | undefined;
  const name = (x: string): string => (x.startsWith("*") ? (thing(x)?.name ?? x) : `${card(x)?.name ?? x}${/\++$/.exec(x)?.[0] ?? ""}`);
  const rare = (x: string): string => (x.startsWith("*") ? `${thing(x)?.rarity ?? "?"} thing` : (card(x)?.rarity ?? "?"));
  return { name, full: (x: string): string => `${name(x)} (${rare(x)})` };
}

/** Runs, a file for each kind of player: what was played once is not played again, and a stopped command goes on. */
async function trailsOf(threads: Threads, id: string, name: string, job: Omit<TrailsJob, "game" | "seeds">, seeds: readonly number[]): Promise<readonly Trail[]> {
  const file = fileURLToPath(new URL(`../out/tricks/${id}/${name}.jsonl`, import.meta.url));
  mkdirSync(fileURLToPath(new URL(`../out/tricks/${id}/`, import.meta.url)), { recursive: true });
  const had = new Map((existsSync(file) ? readFileSync(file, "utf8").split("\n") : []).filter(Boolean).map((l) => JSON.parse(l) as Trail).map((t) => [t.run, t]));
  await Promise.all(seeds.filter((k) => !had.has(k)).map(async (k) => {
    const [[t]] = (await threads.many("trails", [{ game: id, seeds: [k], ...job }])) as [readonly [Trail]];
    had.set(k, t);
    appendFileSync(file, `${JSON.stringify(t)}\n`);
  }));
  return seeds.map((k) => had.get(k)!);
}

const hash = (s: string): string => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36);

export async function tricks(threads: Threads, id: string, o: Asked): Promise<unknown> {
  const game = await gameOf(id, o.free);
  const { name, full } = speech(game);
  const t0 = Date.now();
  const say = (line: string): void => console.log(line);
  const note = (line: string): void => console.error(`${String(Math.round((Date.now() - t0) / 1000)).padStart(4)} s  ${line}`);
  const seeds = Array.from({ length: o.runs }, (_, i) => 73_000_001 + 10_000 * o.again + i);
  const how = { free: o.free, on: false, ...(o.look === "strongest" ? { look: "plain" as const, own: "strongest" } : { look: o.look }) };
  const kind = `${o.look}${o.free ? ".free" : ""}`;

  const base = await trailsOf(threads, id, `good.${kind}`, how, seeds);
  note("runs of the player who takes what is good");
  const g = great(base);
  const acts = Object.keys(g.usual).map(Number);
  const stop = game.content.economy.playsPerTurn.limit;
  say(`${game.content.name}, Hard. The player who takes what is good (${o.look === "strongest" ? "the strongest we have" : `a ${o.look} one, not our strongest`}) won ${base.filter((t) => t.won).length} of ${o.runs}.`);
  say(`Great turns: a usual turn takes ${acts.map((a) => Math.round(g.usual[a]!)).join(" / ")} off the foes in Act ${acts.join(" / ")}; a run's best one is ${g.times[1].toFixed(0)} times its usual one (half of runs ${g.times[0].toFixed(0)} to ${g.times[2].toFixed(0)}). One of 4 times the act's usual had come by the end of Act ${acts.join(" / ")} in ${acts.map((a) => of100(g.by[a]!)).join(" / ")} of 100 runs.`);
  say(`One turn takes half of all the foes had in so many of 100 fights: ${Object.entries(g.half).map(([k, v]) => `${k} ${of100(v)}`).join(", ")}.`);
  say(`Cards in a turn: ${g.cards[0]} at the most in the middle run, ${g.cards[1]} in any; ${stop >= 1000 ? "no stop here" : `the stop is at ${stop}`}.`);

  const wins = (ts: readonly Trail[]): number => ts.filter((t) => t.won).length;
  const far = (ts: readonly Trail[]): number => ts.reduce((n, x) => n + x.fights.length - (x.won ? 0 : 1), 0) / Math.max(1, ts.length);
  if (o.never !== undefined) {
    for (const x of o.never.split(",").map((y) => y.trim()).filter(Boolean)) {
      const without = await trailsOf(threads, id, `never.${kind}.${hash(x)}`, { ...how, never: [x] }, seeds);
      const s = offered(base).get(x);
      say(` ${full(x)}: laid out in ${s?.runs ?? 0} of ${o.runs} runs and taken ${s?.took ?? 0} of ${s?.of ?? 0} times. Whoever never takes it wins ${wins(without)} of ${o.runs}, and ${far(without).toFixed(1)} fights a run; the other ${wins(base)}, and ${far(base).toFixed(1)}.`);
    }
    return { great: g, runs: o.runs };
  }
  if (o.thing !== undefined) {
    const last = Math.min(3, Math.max(...acts));
    for (const x of o.thing.split(",").map((y) => y.trim()).filter(Boolean)) {
      const early = await trailsOf(threads, id, `early.${kind}.${hash(x)}`, { ...how, extra: [x], extraAt: 1 }, seeds);
      const late = await trailsOf(threads, id, `late.${kind}.${hash(x)}`, { ...how, extra: [x], extraAt: last }, seeds);
      say(` ${full(x)}: from the start ${wins(early)} of ${o.runs} won, ${far(early).toFixed(1)} fights a run; as Act ${last} begins ${wins(late)} and ${far(late).toFixed(1)}; without ${wins(base)} and ${far(base).toFixed(1)}.`);
    }
    return { great: g, runs: o.runs };
  }

  let found: readonly Found[] = [];
  let going: { readonly what: string; readonly trick: Trick; readonly times: number | null }[] = [];
  if (o.trick !== undefined) {
    const places = o.trick.split(",").map((p) => p.split("|").map((x) => x.trim()).filter(Boolean));
    going = [{ what: places.map((p) => p.map(name).join(" or ")).join(" + "), trick: { places }, times: null }];
  } else {
    const search = new Search(game, id, threads, { look: "thin", free: o.free, seed: 1 + o.again, seconds: o.seconds, say: note });
    found = await search.find();
    for (const f of found.slice(0, o.most)) {
      const trick = await search.places(f, 24);
      going.push({ what: f.set.map((x, i) => `${full(x)}${trick.places[i]!.length > 1 ? ` or ${trick.places[i]!.length - 1} others` : ""}`).join(" + "), trick, times: f.times });
    }
    say(`Tricks, out of ${search.tried} decks tried (x: its best turn against an ordinary deck's):`);
  }
  const told: { readonly what: string; readonly earned: Earned; readonly places: Trick["places"] }[] = [];
  for (const [i, t] of going.entries()) {
    const ran = await trailsOf(threads, id, `goes.${kind}.${hash(JSON.stringify(t.trick))}`, { ...how, trick: t.trick }, seeds);
    const e = earned(t.trick, ran, base);
    told.push({ what: t.what, earned: e, places: t.trick.places });
    say(` ${i + 1}. ${t.what}${t.times === null ? "" : `: x${t.times.toFixed(1)}`}`);
    say(`    Whoever goes for it has it together by the end of Act ${acts.join(" / ")} in ${acts.map((a) => of100(e.by[a] ?? 0)).join(" / ")} of 100 runs; then one turn takes half of what the foes had in ${of100(e.off)} of 100 fights (${of100(e.without)} without it, ${e.fights} fights). He won ${e.won} of ${e.runs}, and ${e.far.toFixed(1)} fights a run (the other ${wins(base)}, and ${far(base).toFixed(1)}).`);
  }

  const free = [...gives(game)].filter(([, [a]]) => a >= 1).sort(([, a], [, b]) => b[0] - a[0]);
  const seen = offered(base);
  say(`Automatic takes, by what the turn gets back (energy and cards over what it costs, itself counted), its price, and how often it is offered a run and taken: ${free.length === 0 ? "none" : ""}`);
  for (const [c, [a]] of free.slice(0, 12)) {
    const s = seen.get(c);
    say(`  ${full(c)} +${a}${price(game, c) === "" ? ", no price" : `, ${price(game, c)}`}: ${((s?.of ?? 0) / o.runs).toFixed(1)} a run, taken ${s === undefined || s.of === 0 ? "never seen" : `${of100(s.took / s.of)} of 100`}`);
  }
  const m = manifestOf(id);
  for (const l of await endlessLines(m, { seconds: 30, workers: threads.size, seed: 1 + o.again })) say(l);
  return { great: g, tricks: told, found, free, runs: o.runs };
}
