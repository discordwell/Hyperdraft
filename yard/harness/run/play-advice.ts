// What `pnpm yard playable` says of how a game plays, beside whether it can be played: five lines at most, each a hint
// and none a verdict (the owner, 2026-12-21: a gate is advice).
//
//   wins      a strong test player wins next to no run on Hard
//   boss      a boss or a hard fight most of whose turns, once it is set up, do nothing to the player
//   wait      a kind of fight in which holding back costs nothing: a safe place to wait
//   seen      a rarity, a kind of relic or an offer a player can count on seeing in a run
//   dud       a card that is offered again and again and never taken
//
// They are read on three threads beside the parts of the test, for SECONDS at most, from what fits in that. All play runs
// whose fights are closed as won when they start, many times quicker than a run played out: what such a run offers is
// read on one, and the hard fights it comes to, with the deck it brings, are played on the others. The wins are the
// players' reading of the hosted build (playtests/readings/), or, for a game that has none, a few whole runs. Each line
// says how much it was read on, none is said on too little, and the command it names reads more. A game with rules of its
// own (its manifest's `rules`) is not read: these read core's.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { YARD } from "../../loops/steps.ts";
import type { CaseDef, Game, GameState } from "../../packages/core/src/index.ts";
import type { BossFight, BossRead } from "../../packages/discover/src/boss.ts";
import type { PoolSeenMeasured, SeenRun } from "../../packages/discover/src/pool-seen.ts";
import type { Bot, GameRef, WaitReading } from "../../packages/sim/src/index.ts";
import type { Facts } from "../../packages/sim/src/reading.ts";
import type { Manifest } from "../../packages/core/node/manifest.ts";
import { LIMITS, POOL_REFERENCE, TARGETS } from "../targets.ts";

/** The longest a thread reads; of it, what the runs of offers have where whole runs follow them, and what the runs have that bring the hard fights. */
const SECONDS = { all: 25, offers: 13, boards: 6 } as const;
/** What a line is said on at least: whole runs, a boss's turns past its set-up, fights of a kind, runs of offers, times a card was offered. */
const LEAST = { runs: 5, turns: 6, fights: 4, offers: 20, shown: 12 } as const;
/** Runs of offers, and runs whose hard fights are played, at most. */
const MOST = { offers: 200, boards: 6 } as const;

export type Won = { readonly won: number; readonly runs: number; readonly by: string };
type Reading = "wins" | "boss" | "wait" | "seen" | "dud";
/** What a thread says of one reading: a line where something is worth a look, or null where nothing is; and how much it read. */
type Said = { readonly of: Reading; readonly line: string | null; readonly read: string };

const pct = (x: number): string => `${Math.round(100 * x)}%`;

/** The strongest test player's runs on Hard as the players' reading of the hosted build counts them, or null where there is none. */
export function hostedWins(id: string, yard: string = YARD): Won | null {
  const file = join(yard, "playtests/readings", `${id}.json`);
  if (!existsSync(file)) return null;
  const { players, built, commit } = JSON.parse(readFileSync(file, "utf8")) as Partial<Facts>;
  const p = players?.find((x) => x.who === "strongest");
  return p === undefined || p.runs === 0 ? null : { won: p.won, runs: p.runs, by: `the strongest test player, on the build of ${built} (${commit?.slice(0, 9)})` };
}

/** `measure.least-wins` is of a hundred runs: under it, whatever else is measured compares runs that all lose. */
export function winsLine(id: string, w: Won): string | null {
  if (w.runs < LEAST.runs || w.won * 100 >= LIMITS["measure.least-wins"].value * w.runs) return null;
  return `${w.by}, won ${w.won === 0 ? "none" : w.won} of ${w.runs} runs on Hard: how far one that knows the game gets now, pnpm yard heads --game ${id}`;
}

export function bossLine(id: string, reads: readonly BossRead[]): string | null {
  const idle = reads.filter((r) => r.turns >= LEAST.turns && r.share !== null && r.share > LIMITS["boss.idle-line"].value).sort((a, b) => b.share! - a.share!);
  if (idle.length === 0) return null;
  return `${idle.map((r) => `${r.name} does nothing to the player on ${r.idle} of its ${r.turns} turns after its first ${LIMITS["boss.setup"].value} (${r.fights} fights)`).join("; ")}: more fights, pnpm discover:boss --game ${id}`;
}

export function waitLine(r: WaitReading): string | null {
  const need = TARGETS["wait.cost"].value * r.turns;
  const safe = r.tiers.filter((t) => t.fights >= LEAST.fights && t.median < need && t.cost - t.se < need);
  if (safe.length === 0) return null;
  return safe.map((t) => `a safe place to wait in ${t.tier} fights: holding back for ${r.turns} turns cost ${t.median.toFixed(0)} health in the middle one of ${t.fights}, playing ${t.line.slice(0, 3).map(([k]) => k).join(", ")}`).join("; ");
}

export function dudLine(game: Game, runs: readonly SeenRun[]): string | null {
  const shown = new Map<string, number>();
  for (const r of runs) for (const o of r.cards) for (const id of o.ids) shown.set(id, (shown.get(id) ?? 0) + 1);
  const took = new Set(runs.flatMap((r) => r.took));
  const cards = game.content.cards as Readonly<Record<string, { readonly name: string }>>;
  const duds = [...shown].filter(([id, n]) => n >= LEAST.shown && !took.has(id)).sort((a, b) => b[1] - a[1]);
  if (duds.length === 0) return null;
  const often = [...shown.values()].filter((n) => n >= LEAST.shown).length;
  return `the plain test player never takes ${duds.length} of the ${often} cards it was offered ${LEAST.shown} times or more, so nobody wants them or it cannot judge them: ${duds.slice(0, 6).map(([id, n]) => `${cards[id]?.name ?? id} (${n})`).join(", ")}${duds.length > 6 ? ", ..." : ""}`;
}

export function seenLine(id: string, m: PoolSeenMeasured, judge: Pick<typeof import("../../packages/discover/src/pool-seen-report.ts"), "countedOn" | "sameAgain">): string | null {
  if (m.whole < LEAST.offers) return null;
  const line = LIMITS["pool.count-on-line"].value;
  const what = (kind: "card" | "relic", group: string): string => (kind === "card" ? `${group} card` : group === "boss" ? "boss relic" : "relic");
  const counted = judge.countedOn(m, line).map((c) =>
    c.what === "slot" ? `the ${c.slot.source} shows the same ${c.slot.names.join(", ")} in ${pct(c.slot.runs)} of runs` : `a given ${what(c.kind, c.group)} is shown in ${pct(c.reading.chance)} of runs (${c.reading.offers} a run from a pool of ${c.reading.pool}${c.reading.poolForLine === null || c.reading.poolForLine <= c.reading.pool ? "" : `; ${c.reading.poolForLine} would do`})`,
  );
  const again = judge.sameAgain(m, LIMITS["pool.same-again-share"].value).map((x) => `a run is shown the same ${what(x.kind, x.group)}s again and again: ${x.reading.distinct.toFixed(1)} different where an even draw shows ${x.even.toFixed(1)}`);
  const said = [...counted, ...again];
  return said.length === 0 ? null : `a player can count on what a run shows: ${said.join("; ")}. The whole table: pnpm discover:pool-seen --game ${id}`;
}

type Given = { readonly playsOf: { readonly id: string; readonly ref: GameRef; readonly thread: "offers" | "boss" | "wait" } };
/** The player, but on a map it goes on along any way, unweighed: weighing them is most of what a run without its fights costs. */
function onAnyWay(player: Bot): Bot {
  let n = 0;
  return {
    name: player.name,
    reset: () => player.reset(),
    decide: (obs, model) => {
      const ways = obs.legal.filter((l) => l.action.t === "travel");
      return ways.length === 0 ? player.decide(obs, model) : { key: ways[(7 * n++) % ways.length]!.key, steps: 0, search: null };
    },
  };
}

const say = (s: Said): void => parentPort!.postMessage(s);

async function readOffers({ id, ref }: Given["playsOf"]): Promise<void> {
  const t0 = performance.now();
  const { loadGame, makeBot, newStats, playMeasuredRun, seedsOf } = await import("../../packages/sim/src/index.ts");
  const { playSeenRun, readSeen } = await import("../../packages/discover/src/pool-seen.ts");
  const judge = await import("../../packages/discover/src/pool-seen-report.ts");
  const game = await loadGame(ref);
  const player = makeBot(game, { bot: "greedy" });
  const wanders = onAnyWay(player);
  const hosted = hostedWins(id);
  if (hosted !== null) say({ of: "wins", line: winsLine(id, hosted), read: `${hosted.runs} runs of its hosted build` });

  const floor = LIMITS["pool-seen.floor"].value;
  const runs: SeenRun[] = [];
  const until = t0 + 1000 * (hosted === null ? SECONDS.offers : SECONDS.all);
  for (const seed of seedsOf("dev", MOST.offers)) {
    if (performance.now() >= until) break;
    runs.push(playSeenRun(game, wanders, { difficulty: "hard", floor, fightTurns: 0 }, seed));
  }
  const top = (x: { readonly chance: readonly number[] }): number => x.chance[1]!;
  const { cards, relics } = POOL_REFERENCE;
  const m = readSeen(
    game,
    runs,
    { tool: "discover:pool-seen", game: id, contentHash: "", engineHash: "", playerHash: "", difficulty: "hard", players: [], seeds: { pool: "dev", from: 0, runs: runs.length }, floor, fightTurns: 0, threadHours: 0 },
    LIMITS["pool.count-on-line"].value,
    { cards: { common: top(cards.common), uncommon: top(cards.uncommon), rare: top(cards.rare) }, relics: { other: top(relics.other), boss: top(relics.boss) } },
  );
  say({ of: "seen", line: seenLine(id, m, judge), read: `the offers of ${m.whole} runs` });
  say({ of: "dud", line: dudLine(game, runs), read: `the cards taken in them` });
  if (hosted !== null) return;

  let [won, played] = [0, 0];
  for (const seed of seedsOf("dev", MOST.offers)) {
    if (performance.now() >= t0 + 1000 * SECONDS.all) break;
    if (playMeasuredRun(game, seed, player, newStats(), { difficulty: "hard", cap: 20_000, tier0: "off" }).result === "won") won++;
    played++;
  }
  say({ of: "wins", line: winsLine(id, { won, runs: played, by: "the plain test player" }), read: `${played} whole runs` });
}

async function readFights({ id, ref, thread }: Given["playsOf"]): Promise<void> {
  const t0 = performance.now();
  const until = t0 + 1000 * SECONDS.all;
  const { loadGame, makeBot, readWaits, seedsOf } = await import("../../packages/sim/src/index.ts");
  const { playSeenRun } = await import("../../packages/discover/src/pool-seen.ts");
  const game = await loadGame(ref);
  const player = makeBot(game, { bot: "greedy" });
  const wanders = onAnyWay(player);
  // Each kind of fight in turn, and each fight once before any twice.
  const starts: { readonly at: CaseDef; readonly start: GameState; readonly turn: number }[] = [];
  const onFight = (start: GameState): void => {
    if (start.screen.screen !== "encounter") return;
    const at = game.content.cases[start.screen.enc.caseId] as CaseDef;
    if (thread === "wait" || at.tier !== "normal") starts.push({ at, start: structuredClone(start), turn: starts.filter((s) => (thread === "wait" ? s.at.tier === at.tier : s.at === at)).length });
  };
  for (const seed of seedsOf("dev", MOST.boards)) {
    if (performance.now() >= t0 + 1000 * SECONDS.boards) break;
    playSeenRun(game, wanders, { difficulty: "hard", floor: LIMITS["pool-seen.floor"].value, fightTurns: 0, onFight }, seed);
  }
  starts.sort((a, b) => a.turn - b.turn);

  if (thread === "wait") {
    const waits = readWaits(game, starts.map((s) => s.start), () => makeBot(game, { bot: "greedy" }), "greedy", { turns: LIMITS["wait.turns"].value, cap: 60, contentHash: "", runs: starts.length, until, modes: ["safe"] });
    say({ of: "wait", line: waitLine(waits), read: `waiting in ${waits.tiers.reduce((n, t) => n + t.fights, 0)} fights` });
    return;
  }
  const hard = (Object.values(game.content.cases) as readonly CaseDef[]).filter((c) => c.tier !== "normal");
  const { fightRead, judgeBoss } = await import("../../packages/discover/src/boss.ts");
  const met = new Map<string, BossFight[]>();
  for (const { at, start } of starts) {
    if (performance.now() >= until) break;
    for (const f of fightRead(game, start, player)) if (f.case === at.id) met.set(at.id, [...(met.get(at.id) ?? []), f.fight]);
  }
  const cases = hard.flatMap((c) => (met.has(c.id) ? [{ case: c.id as string, name: c.name, tier: c.tier as "elite" | "boss", act: c.act, fights: met.get(c.id)! }] : []));
  const line = { setup: LIMITS["boss.setup"].value, idle: LIMITS["boss.idle-line"].value, firstTurn: LIMITS["boss.first-turn-line"].value, dueWithin: LIMITS["boss.due-within"].value };
  say({ of: "boss", line: bossLine(id, judgeBoss({ cases }, line)), read: `${cases.reduce((n, c) => n + c.fights.length, 0)} fights with ${cases.length} of its ${hard.length} bosses and hard rooms` });
}

/** What the readings said: the lines worth a look, and in one line what was read. */
export type PlayAdvice = { readonly lines: readonly string[]; readonly read: string };

/** Begins to read; what is given back waits no longer than `patience` ms from when it is asked, and is null for a game whose rules are its own. */
export function playAdvice(m: Manifest, ref: () => GameRef): (patience: number) => Promise<PlayAdvice | null> {
  if (m.rules === "own") return () => Promise.resolve(null);
  const got: Said[] = [];
  const broke: string[] = [];
  const threads = (["offers", "boss", "wait"] as const).map((thread) => {
    const data: Given = { playsOf: { id: m.id, ref: ref(), thread } };
    const w = new Worker(new URL(import.meta.url), { workerData: data });
    w.on("message", (s: Said) => void got.push(s));
    return { w, done: new Promise<void>((good) => w.once("error", (e) => (broke.push(String((e as Error).message ?? e).split("\n")[0]!), good())).once("exit", () => good())) };
  });
  return async (patience) => {
    let timer: NodeJS.Timeout | undefined;
    await Promise.race([Promise.all(threads.map((t) => t.done)), new Promise<void>((good) => (timer = setTimeout(good, patience)))]);
    clearTimeout(timer);
    await Promise.all(threads.map((t) => t.w.terminate()));
    const unread = (["wins", "boss", "wait", "seen", "dud"] as const).filter((r) => !got.some((s) => s.of === r));
    const lacks = unread.length === 0 ? [] : [`${broke.length === 0 ? "not read in time" : `not read (${broke.join("; ")})`}: ${unread.join(", ")}`];
    return { lines: got.flatMap((s) => (s.line === null ? [] : [s.line])), read: [...(got.length === 0 ? [] : [got.map((s) => s.read).join(", ")]), ...lacks].join("; ") };
  };
}

// Last, where all it uses stands.
const given = workerData as Partial<Given> | null;
if (!isMainThread && given?.playsOf !== undefined) await (given.playsOf.thread === "offers" ? readOffers : readFights)(given.playsOf);
