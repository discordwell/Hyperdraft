// Whole runs of delve (The Buried Sun) by one of the sim's players, measured for the balance read
// (notes/delve-balance/players.md). It plays each seed through the sim's own harness (`playMeasuredRun`, the loop
// `pnpm sim:runs` plays) and reads what delve's modules say on each step: each fight's Works, ore dug and heard, noise
// marks, tells and arrivals; each act's ore paid into the pack, ore spent at the forge and the tiers it raised; the
// deck at each boss. It changes no game file.
//
//   node notes/delve-balance/players-run.ts --label NAME --out FILE [--owner] [--salts N] [--forge-first k,k] [--ore-share K] <pnpm sim:runs flags>
//
// From yard/. `--game delve` is implied. The seeds are the sim flags' pool (`--seeds dev --runs 500 --from 0`), or with
// `--owner` the owner's five recorded runs' seeds (yard/playtests/runlogs, 2026-12-10), each played `--salts` times
// with salts 17, 18, ... (a deterministic player plays one). Threads: `--workers` (at most 2 on this machine), each
// holding a slot of the machine's worker lock. `--forge-first drive,mattock` is a probe: the forge raises those kinds
// first (forgeFirst below); `--ore-share K` is another: the bot's search prices ore dug at K times (withOreShare).

import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { CaseId, Game, GameEvent, GameState, Json } from "../../packages/core/src/index.ts";
import { RandomBot, applyOverrides, flat, loadGame, makeBot, newStats, parseFlags, playMeasuredRun, seedsOf } from "../../packages/sim/src/index.ts";
import type { Bot, RunFlags, StepSeen } from "../../packages/sim/src/index.ts";
import { withSlots } from "../../packages/lock/src/index.ts";
import { oreCount } from "../../games/delve/mechanics/course/forge.ts";
import { courseValue } from "../../games/delve/mechanics/course/value.ts";
import type { CourseState } from "../../games/delve/mechanics/types.ts";

/** The owner's delve runs on Hard (runlogs r-ff54ee30, r-533aafbe, r-dc17964d, r-23b58354, r-dec59f9b), in play order: lost at the Act 1 boss, in Act 2, in Act 3, won, won. */
export const OWNER_SEEDS: readonly number[] = [361977190, 545695726, 2443828041, 2131458393, 3594782583];

export type Fight = {
  readonly case: string;
  readonly act: number;
  readonly tier: string;
  readonly hpStart: number;
  /** Health as the fight ended, before any heal; 0 for a loss. */
  hpEnd: number;
  won: boolean;
  /** Works (end-turn actions) in the fight. */
  works: number;
  /** Seam ore dug and heard, ore dug or shaken loose and quiet. */
  dug: number;
  quiet: number;
  rang: number;
  marks: number;
  told: number;
  arrived: number;
  neverCame: number;
  /** Health lost in the fight (the start less the end). */
  lost: number;
};

export type Raise = { readonly act: number; readonly card: string; readonly to: number; readonly ore: number };

export type Run = {
  readonly seed: number;
  readonly salt: number;
  readonly result: "won" | "lost" | "capped";
  readonly act: number;
  readonly fights: Fight[];
  readonly raises: Raise[];
  /** Ore paid into the pack by act (index 0 is act 1). */
  readonly orePaid: number[];
  readonly oreSpent: number[];
  /** Ore left unspent as each act's boss started. */
  readonly oreAtBoss: (number | null)[];
  /** The deck at each act's boss start: its size, Rubble included, its tiers summed, and cards above the starter tier. */
  readonly deckAtBoss: ({ size: number; tiers: number; raised: number } | null)[];
  readonly hpAtBoss: (number | null)[];
  readonly taken: { act: number; card: string }[];
  readonly offered: number;
  readonly deckEnd: Record<string, number[]>;
  readonly seconds: number;
};

type Job = { readonly argv: readonly string[]; readonly seeds: readonly { seed: number; salt: number }[]; readonly forgeFirst: readonly string[]; readonly oreShare: number };

/**
 * A probe, not a shipped player: the game as the bot's search sees it, with the course's leaf value pricing ore dug at
 * `share` times its own price (value.ts courseValue's `oreShare`). The engine plays the real game; only the bot's
 * valuation changes.
 */
export function withOreShare(game: Game, share: number): Game {
  if (share === 1) return game;
  const course = game.rules.mechanics.defining;
  return { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining: { ...course, value: (es, s) => courseValue(es, s as unknown as CourseState, share) } } } };
}

/**
 * A probe, not a shipped player: the bot, except that at the forge it raises the first card of `order` it is offered
 * (card ids), before the forge's own order, which the run policy otherwise follows (run-policy.ts HUB_FIRST).
 */
export function forgeFirst(inner: Bot, order: readonly string[]): Bot {
  if (order.length === 0) return inner;
  return {
    name: inner.name,
    reset: () => inner.reset(),
    decide(obs, model) {
      let best: (typeof obs.legal)[number] | null = null;
      let rank = Infinity;
      for (const l of obs.legal) {
        if (l.action.t !== "mech") continue;
        const uid = Number(/^raise:(\d+)$/.exec(l.action.payload)?.[1]);
        const card = obs.run.deck.find((c) => c.uid === uid)?.card;
        const i = card === undefined ? -1 : order.indexOf(card);
        if (i >= 0 && i < rank) {
          rank = i;
          best = l;
        }
      }
      return best !== null ? { key: best.key, steps: 0, search: null } : inner.decide(obs, model);
    },
  };
}

function splitArgs(argv: readonly string[]): { own: Record<string, string | true>; sim: string[] } {
  const own: Record<string, string | true> = {};
  const sim: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === "--owner") own["owner"] = true;
    else if (a === "--label" || a === "--out" || a === "--salts" || a === "--forge-first" || a === "--ore-share") own[a.slice(2)] = argv[++i]!;
    else sim.push(a);
  }
  return { own, sim };
}

const caseTier = (game: Game, id: string): string => game.content.cases[id as CaseId]?.tier ?? "?";
const deckOf = (s: GameState) => Object.values(s.run.deck);
const courseRun = (s: GameState): Json | null => (s.run.mech?.["course"] as Json | undefined) ?? null;

function playOne(game: Game, flags: RunFlags, seed: number, salt: number, order: readonly string[], oreShare: number): Run {
  const spec = flags.spec.fallible === undefined && flags.spec.spread === undefined ? flags.spec : withSalt(flags.spec, salt);
  // The random player's rolls are keyed by its own salt (1 in makeBot); a salt past the first plays the seed another way.
  const bot = forgeFirst(spec.bot === "random" ? new RandomBot(salt === 17 ? 1 : salt) : makeBot(withOreShare(game, oreShare), spec), order);
  const fights: Fight[] = [];
  const raises: Raise[] = [];
  const orePaid = [0, 0, 0];
  const oreSpent = [0, 0, 0];
  const oreAtBoss: (number | null)[] = [null, null, null];
  const deckAtBoss: Run["deckAtBoss"] = [null, null, null];
  const hpAtBoss: (number | null)[] = [null, null, null];
  const taken: { act: number; card: string }[] = [];
  let offered = 0;
  let cur: Fight | null = null;
  let last: GameState | null = null;
  const starterTier = game.content.tuning.starterTier ?? 0;
  const onStep = ({ before, action, after, events }: StepSeen): void => {
    last = after;
    const act = before.run.act;
    // The run starts inside the cold open (core newRun), before any step: it is opened on the first step.
    if (fights.length === 0 && before.screen.screen === "encounter") {
      const id = before.screen.enc.caseId;
      cur = { case: id, act, tier: caseTier(game, id), hpStart: before.run.hp, hpEnd: 0, won: false, works: 0, dug: 0, quiet: 0, rang: 0, marks: 0, told: 0, arrived: 0, neverCame: 0, lost: 0 };
      fights.push(cur);
    }
    if (before.screen.screen === "reward" && action.t === "takeCard") taken.push({ act, card: action.card });
    if (before.screen.screen === "reward" && (action.t === "takeCard" || action.t === "skipCard")) offered++;
    const o0 = oreCount(courseRun(before));
    const o1 = oreCount(courseRun(after));
    if (action.t === "mech") {
      oreSpent[act - 1]! += o0 - o1;
      const uid = Number(/^raise:(\d+)$/.exec(action.payload)?.[1]);
      const inst = after.run.deck[uid as keyof typeof after.run.deck];
      if (inst !== undefined) raises.push({ act, card: inst.card, to: inst.tier, ore: o0 - o1 });
    } else if (o1 > o0) orePaid[act - 1]! += o1 - o0;
    if (action.t === "endTurn" && cur !== null) cur.works++;
    let hp = before.run.hp;
    for (const e of flat(events) as GameEvent[]) {
      switch (e.e) {
        case "hp":
          if (e.unit.unit === "player") hp = e.after;
          break;
        case "encounterStarted": {
          const tier = caseTier(game, e.case);
          const a = game.content.cases[e.case]?.act ?? after.run.act;
          cur = { case: e.case, act: a, tier, hpStart: hp, hpEnd: 0, won: false, works: 0, dug: 0, quiet: 0, rang: 0, marks: 0, told: 0, arrived: 0, neverCame: 0, lost: 0 };
          fights.push(cur);
          if (tier === "boss") {
            hpAtBoss[a - 1] = hp;
            oreAtBoss[a - 1] = oreCount(courseRun(after));
            const d = deckOf(after);
            deckAtBoss[a - 1] = { size: d.length, tiers: d.reduce((s, c) => s + c.tier, 0), raised: d.filter((c) => c.tier > starterTier).length };
          }
          break;
        }
        case "encounterEnded":
          if (cur !== null) {
            cur.won = e.result === "victory";
            cur.hpEnd = cur.won ? hp : 0;
            cur.lost = cur.hpStart - cur.hpEnd;
          }
          cur = null;
          break;
        case "mech":
          if (cur === null) break;
          if (e.by === "course") {
            if (e.ev === "dug") cur.dug += e.n;
            else if (e.ev === "quiet") cur.quiet += e.n;
            else if (e.ev === "rang") cur.rang += e.n;
          } else if (e.by === "noise") {
            if (e.ev === "marked") cur.marks++;
            else if (e.ev === "told") cur.told++;
            else if (e.ev === "arrived") cur.arrived++;
            else if (e.ev === "neverCame") cur.neverCame += e.n;
          }
          break;
        default:
          break;
      }
    }
  };
  const row = playMeasuredRun(game, seed, bot, newStats(), { difficulty: flags.difficulty, cap: 20_000, tier0: "off", onStep, relics: flags.overrides.relics ?? [], cards: flags.overrides.cards ?? [] });
  const end = last as GameState | null;
  const deckEnd: Record<string, number[]> = {};
  if (end !== null) for (const c of deckOf(end)) (deckEnd[c.card] ??= []).push(c.tier);
  return { seed, salt, result: row.result, act: row.act, fights, raises, orePaid, oreSpent, oreAtBoss, deckAtBoss, hpAtBoss, taken, offered, deckEnd, seconds: row.seconds };
}

function withSalt(spec: RunFlags["spec"], salt: number): RunFlags["spec"] {
  return {
    ...spec,
    ...(spec.fallible === undefined ? {} : { fallible: { ...spec.fallible, salt } }),
    ...(spec.spread === undefined ? {} : { spread: { ...spec.spread, salt } }),
  };
}

async function work(job: Job): Promise<Run[]> {
  const flags = parseFlags([...job.argv, "--game", "delve"]);
  const game = applyOverrides(await loadGame(flags.game), flags.overrides);
  return job.seeds.map(({ seed, salt }) => playOne(game, flags, seed, salt, job.forgeFirst, job.oreShare));
}

if (!isMainThread) {
  const runs = await work(workerData as Job);
  parentPort!.postMessage(runs);
} else if (import.meta.main) {
  const { own, sim } = splitArgs(process.argv.slice(2));
  const flags = parseFlags([...sim, "--game", "delve"]);
  const salts = own["salts"] === undefined ? 1 : Number(own["salts"]);
  const base = own["owner"] === true ? [...OWNER_SEEDS] : seedsOf(flags.pool, flags.runs, flags.from);
  const seeds = base.flatMap((seed) => Array.from({ length: salts }, (_, k) => ({ seed, salt: 17 + k })));
  const label = typeof own["label"] === "string" ? own["label"] : "run";
  const out = resolve(typeof own["out"] === "string" ? own["out"] : `${label}.json`);
  const order = typeof own["forge-first"] === "string" ? own["forge-first"].split(",").map((k) => `delve_${k}`) : [];
  const oreShare = typeof own["ore-share"] === "string" ? Number(own["ore-share"]) : 1;
  const want = Math.max(1, Math.min(2, flags.workers));
  const t0 = performance.now();
  const runs: Run[] = await withSlots(want, async ({ slots }) => {
    // Chunks of 10 seeds handed out in order; the rows are put back in seed order.
    const chunks: { i: number; seeds: Job["seeds"] }[] = [];
    for (let i = 0; i < seeds.length; i += 10) chunks.push({ i, seeds: seeds.slice(i, i + 10) });
    const results: Run[][] = new Array(chunks.length);
    let next = 0;
    const lane = async (): Promise<void> => {
      while (next < chunks.length) {
        const k = next++;
        const c = chunks[k]!;
        results[k] = await new Promise<Run[]>((ok, fail) => {
          const w = new Worker(new URL(import.meta.url), { workerData: { argv: sim, seeds: c.seeds, forgeFirst: order, oreShare } satisfies Job });
          w.once("message", ok);
          w.once("error", fail);
        });
        process.stderr.write(`\r${label}: ${Math.min(seeds.length, (k + 1) * 10)}/${seeds.length}`);
      }
    };
    await Promise.all(Array.from({ length: Math.min(slots, want) }, lane));
    return results.flat();
  }, { what: `delve-balance ${label}` });
  const wall = (performance.now() - t0) / 1000;
  process.stderr.write("\n");
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify({ label, argv: sim, forgeFirst: order, oreShare, difficulty: flags.difficulty, pool: own["owner"] === true ? "owner" : flags.pool, from: flags.from, n: runs.length, salts, wallSeconds: wall, threads: want, runs }));
  const won = runs.filter((r) => r.result === "won").length;
  console.log(`${label}: ${runs.length} runs, ${won} won, wall ${wall.toFixed(1)} s on ${want} threads -> ${out}`);
}
