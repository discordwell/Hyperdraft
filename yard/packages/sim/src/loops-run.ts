// The search for turns without end (loops.ts) on some threads, and what it prints: `pnpm sim:loops`, and above the table
// of `pnpm yard heads`. It advises, and holds nothing.

import { once } from "node:events";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { compareRiskWrites, dealsOf, namedTuningOf, withNamedTuning } from "@yard/core";
import type { Manifest } from "../../core/node/manifest.ts";
import { gameRefOf } from "./cli.ts";
import type { Told } from "./loops.ts";
import { LoopFinder, within } from "./loops.ts";
import type { GameRef } from "./task.ts";
import { loadGame } from "./task.ts";

type Given = { readonly endless: true; readonly ref: GameRef; readonly seed: number; readonly at: number; readonly of: number };
/** What pieces give back, by a thread's measure. */
type Feeds = readonly (readonly [string, number])[];
/** What one thread has to say as it goes: `tried` decks since it last spoke of `all` there are, `idled` of them that went on for nothing, and a turn it found. */
type Said = { readonly tried: number; readonly idled: number; readonly all: number; readonly limit: number; readonly moved: boolean; readonly found: Told | null };

async function work({ ref, seed, at, of }: Given): Promise<void> {
  // At each step what a second module writes is held to its place (L62), which takes longer than the step. Off for this
  // thread, which does nothing else: a finder that turned it off left it off for whoever came after it (2026-12-23).
  compareRiskWrites(false);
  const game = await loadGame(ref);
  const finder = new LoopFinder(game);
  // Each thread measures a part of the pieces, and then hears what all of them give back.
  finder.measure(seed, at, of);
  parentPort!.postMessage([...finder.feeds] satisfies Feeds);
  for (const [p, n] of (await once(parentPort!, "message"))[0] as Feeds) finder.feeds.set(p, Math.max(n, finder.feeds.get(p) ?? 0));
  const { all, decks } = finder.search(seed, at, of);
  const say = (tried: number, found: Told | null = null): void => {
    parentPort!.postMessage({ tried, idled: finder.idled, all, limit: game.content.economy.playsPerTurn.limit, moved: finder.moved, found } satisfies Said);
    finder.idled = 0;
  };
  say(0);
  if (!finder.moved) return;
  let tried = 0;
  for (const found of decks) {
    tried++;
    if (found === null && tried < 20) continue;
    say(tried, found === null ? null : finder.tell(found));
    tried = 0;
  }
  say(tried);
}

export type Asked = { readonly seconds: number; readonly workers: number; readonly seed: number; /** Under which of the game's variants or deals, by its name; a deal by its file's name too. */ readonly variant?: string };
/** The game a thread loads, and what the lines call it. Fails on a name the game does not have, with those it has. */
async function under(manifest: Manifest, variant: string | undefined): Promise<{ readonly ref: GameRef; readonly title: string }> {
  const ref = gameRefOf(manifest);
  if (variant === undefined) return { ref, title: "Turns without end: " };
  const game = await loadGame(ref);
  const tuning = dealsOf(game).find((d) => d.id === variant)?.tuning ?? variant;
  return { ref: { ...ref, tuning }, title: `Turns without end under ${namedTuningOf(withNamedTuning(game, tuning))!.title}: ` };
}
/** The lines for one game: every turn found, or that none was, among how many decks. The threads stop a little before the time is up, so that all is done within it. */
export async function endlessLines(manifest: Manifest, { seconds, workers, seed, variant }: Asked): Promise<readonly string[]> {
  if (manifest.rules === "own") return ["Turns without end: not looked for. This game has rules of its own, and the search knows only games on the shared rules (packages/core)."];
  const { ref, title } = await under(manifest, variant);
  const t0 = performance.now();
  const [said, feeds, threads]: [Said[], Feeds[], Worker[]] = [[], [], []];
  let broke = "";
  const over = await Promise.all(
    Array.from({ length: workers }, (_, at) => new Promise<boolean>((good) => {
      const w = new Worker(new URL(import.meta.url), { workerData: { endless: true, ref, seed, at, of: workers } satisfies Given });
      threads.push(w);
      const end = (all: boolean): void => (clearTimeout(late), good(all), void w.terminate());
      const late = setTimeout(() => end(false), seconds * 950);
      w.on("message", (m: Said | Feeds | "over") => {
        if (m === "over") end(true);
        else if ("tried" in m) said.push(m);
        else if (feeds.push(m) === workers) for (const t of threads) t.postMessage(feeds.flat());
      });
      w.once("error", (x: Error) => (broke = ` It broke on the way, so there may be more: ${x.message.split("\n")[0]}.`, end(false)));
    })),
  );
  const [head, ...rest] = linesOf(title, said, broke !== "" || over.every((x) => x), Math.round((performance.now() - t0) / 1000));
  return [`${head}${broke}`, ...rest];
}

/** So many turns are told in full, each with so many like it by their pieces alone. */
const [SHOWN, LIKE] = [12, 8];
const several = (ts: readonly Told[], most: number): string => `${ts.slice(0, most).map((t) => t.short).join("; ")}${ts.length > most ? `; and ${ts.length - most} more` : ""}`;
function linesOf(head: string, said: readonly Said[], all: boolean, seconds: number): readonly string[] {
  if (said.length > 0 && !said.some((s) => s.moved)) return [`${head}none can be. Nothing is played inside a turn here: all of it is laid as the turn ends.`];
  const [tried, idled] = said.reduce(([n, m], s) => [n + s.tried, m + s.idled], [0, 0]);
  if (tried === 0) return [`${head}not one deck was looked at in ${seconds} s; give it more time.`];
  const looked = `${tried} small decks looked at in ${seconds} s${all ? "" : `, of ${said[0]!.all}: the time ran out, and there may be more`}`;
  const idle = idled === 0 ? [] : [`In ${idled} of these decks the turn goes on and on but gives nothing more, or takes the last of the health before it has done enough for a boss: those are not told.`];
  // The threads do not hear of one another. Of two finds the smaller is kept, and none beside a piece that needs no other.
  const every = said.flatMap((s) => s.found ?? []).sort((a, b) => a.pieces.length - b.pieces.length || (a.short < b.short ? -1 : 1));
  const alone = every.filter((t, i) => t.own.length === 1 && every.findIndex((u) => u.own.length === 1 && u.own[0] === t.own[0]) === i);
  let left = every.filter((t, i) => t.own.length > 1 && !alone.some((u) => t.own.includes(u.own[0]!)) && !every.slice(0, i).some((u) => within(u.pieces, t.pieces)));
  const found = alone.length + left.length;
  if (found === 0) return [`${head}none found, ${looked}.`, ...idle];
  const out = alone.length === 0 ? [] : [`- ${lineOf(alone[0]!)}${alone.length === 1 ? "" : ` So do, each by itself: ${several(alone.slice(1), 2 * LIKE)}.`}`];
  while (left.length > 0 && out.length < SHOWN) {
    // The piece that is in the most of them is told once, with what else it goes on beside.
    const count = (p: string): number => left.filter((t) => t.own.includes(p)).length;
    const hub = left.flatMap((t) => t.own).reduce((a, b) => (count(b) > count(a) ? b : a));
    const [first, ...others] = left.filter((t) => t.own.includes(hub));
    left = left.filter((t) => !t.own.includes(hub));
    out.push(`- ${lineOf(first!)}${others.length === 0 ? "" : ` ${hub} also goes on in: ${several(others, LIKE)}.`}`);
  }
  return [
    `${head}${found} found, ${looked}. A turn here holds ${said[0]!.limit} cards at most, which the search leaves out. One may stay where its pieces are rare, or ask something.`,
    ...out,
    ...(left.length === 0 ? [] : [`- And others: ${several(left, LIKE)}.`]),
    ...idle,
  ];
}

function lineOf(t: Told): string {
  if (t.how === "chain") return `${t.names}: one play sets off the next and that one the next, and the turn does not end by itself. Seen ${t.beside}.`;
  if (t.how === "bought") return `${t.names}: ${t.round}, again and again, for ${t.adds[0]} each time: ${t.adds[1]} before the health is gone, enough for ${t.adds[2]}. Seen ${t.beside}.`;
  const adds = t.adds.length === 0 ? "nothing that is counted" : t.adds.join(", ");
  const round = t.round === null ? `the cards go on coming, in no fixed order; every 10 moves add ${adds}` : `${t.round}, again and again; each time adds ${adds}`;
  return `${t.names}: ${round}.${t.how === "stopped" ? ` The game stops it after ${t.times} times.` : ""} Seen ${t.beside}.`;
}

if (!isMainThread && (workerData as Given | null)?.endless === true) {
  await work(workerData as Given);
  parentPort!.postMessage("over");
}
