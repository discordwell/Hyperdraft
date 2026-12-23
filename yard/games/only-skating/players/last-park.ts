// How the Last Park stands: the runs that get there, fought from its gate by the same player that brought them, in a minute.
//
// A whole run by the strongest player takes a minute and one in three ends before the park, so the park is measured from
// its gate: `--gather` plays whole runs once and keeps the state each comes to Act 4 with, and `--play` goes on from
// there, from the pump room to the end, by the very player that brought it (`--player`, the same for both). Nothing is done for
// her at the gate that a run does not do: she chooses at the pump herself, and no move is made in her place. A measure that
// landed on Velvet at 1 for a player who never would said two runs in three were won, where whole runs won one in six: it
// stood before the arm until it died (`hung` counts those turns: 0, or the player does not know the fight).
//
//   node games/only-skating/players/last-park.ts --gather --runs 60 [--from 0] [--hard|--regular] --out gate.jsonl
//   node games/only-skating/players/last-park.ts --play gate.jsonl [--arms chosen,swapped,starter] [--shuffles 2] [--set '{"parts":[800,1200]}'] [--out rows.jsonl]
//   node games/only-skating/players/last-park.ts --read rows.jsonl [more.jsonl]
//
// Three arms of the same arrivals, on the same shuffles: her deck as she chose it; every card she took or bought changed
// for another of the same offer; and those cards gone, the starter she came from. What the first wins over the others is
// what the run she built is worth in the last fight.

import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { CardId, Difficulty, Game, GameState } from "../../../packages/core/src/index.ts";
import { compareRiskWrites, contentHash, legalAction, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { makeBot, mix, parseFlags, publicModel, seedsOf } from "../../../packages/sim/src/index.ts";
import { game as shipped } from "../content/index.ts";
import { INTEREST, PARK_LEVEL, type ParkLevel, act4 } from "../content/park.ts";
import type { LineView } from "../mechanics/types.ts";
import { playerFlags } from "./forks.ts";
import { QUICK } from "./rows.ts";

/**
 * The players, by the names the readings call them (packages/sim/src/kit-play.ts): the `strongest` a build measures itself by, its
 * `quick` form without the playing ahead between fights, and rows.ts's `careful`, the narrowest search that plays as well.
 */
const PLAYERS: Readonly<Record<string, readonly string[]>> = {
  strongest: playerFlags("lookahead"),
  quick: [...playerFlags("lookahead"), "--bot", "t2"],
  careful: [...playerFlags("reference"), ...QUICK],
  habits: [...playerFlags("reference"), ...QUICK, "--habits", "full"],
};
export const playerBy = (name: string): Bot => makeBot(shipped, parseFlags(["--game", "only-skating", ...(PLAYERS[name] ?? name.split(" "))]).spec);

/** A card she took, by its own number in the deck, and what else the offer held. */
export type Pick = { readonly uid: string; readonly card: string; readonly others: readonly string[] };
/** A run as it comes to Act 4, before the pump room. */
export type Gate = { readonly seed: number; readonly difficulty: Difficulty; readonly state: GameState; readonly picks: readonly Pick[] };
export const PARK_ARMS = ["chosen", "swapped", "starter"] as const;
export type ParkArm = (typeof PARK_ARMS)[number];
export type ParkRow = {
  readonly arm: ParkArm;
  readonly difficulty: Difficulty;
  readonly seed: number;
  readonly shuffle: number;
  readonly set: string;
  readonly won: boolean;
  /** Her health at Act 4's start, at the park's gate, and at the end. */
  readonly came: number;
  readonly hpIn: number;
  readonly hpOut: number;
  readonly turns: number;
  /** The turn the Receiver stood up on, her health then, and what it had left. */
  readonly rose: number | null;
  readonly roseHp: number | null;
  readonly left: number | null;
  /** Turns that ended with Velvet held up and nothing landed on her. */
  readonly hung: number;
  /** What she told the crowd, and her biggest landing. */
  readonly called: string | null;
  readonly most: number;
  readonly cards: number;
  readonly secs: number;
};

/** What her line deals on a foe as it stands. */
const landsFor = (g: Game, s: GameState, foe: number): number => (observe(g, s).screen as unknown as { mech: { line: LineView } }).mech.line.lands.find((l) => l.foe === foe)?.landing.deals ?? 0;

/** One step of the run by its player. */
function on(g: Game, state: GameState, bot: Bot): readonly [state: GameState, key: string, took: CardId | null, others: readonly string[]] {
  const o = observe(g, state);
  const l = legalAction(g, state, bot.decide(o, publicModel(g, state)).key);
  if (l === null) throw new Error("the player chose what is not legal");
  const r = step(g, state, l.action, { events: false });
  if (!r.ok) throw new Error("a legal action was rejected");
  const a = l.action;
  const took = a.t === "takeCard" || a.t === "buyCard" ? a.card : null;
  const others = took === null ? [] : o.legal.flatMap((x) => (x.action.t === a.t && (x.action as { card: CardId }).card !== took ? [(x.action as { card: string }).card] : []));
  return [r.state, l.key as string, took, others];
}

export function gather(runSeed: number, difficulty: Difficulty, bot: Bot): Gate | null {
  let state: GameState = newRun(shipped, { seed: seed(runSeed), difficulty });
  bot.reset();
  const picks: Pick[] = [];
  for (let i = 0; i < 20_000 && state.screen.screen !== "over"; i++) {
    if (state.run.act === 4) return { seed: runSeed, difficulty, state, picks: picks.filter((p) => state.run.deck[p.uid as never] !== undefined) };
    const had = new Set(Object.keys(state.run.deck));
    const [next, , took, others] = on(shipped, state, bot);
    state = next;
    if (took !== null) for (const uid of Object.keys(state.run.deck)) if (!had.has(uid)) picks.push({ uid, card: took, others });
  }
  return null;
}

/** Other numbers for the park: any of its level's, and `n`, what its hits grow by a turn. */
type Level = Partial<ParkLevel> & { readonly n?: number };

/** The game with the park at other numbers on both settings, in this worker only. */
function levelled(set: Level | null): Game {
  if (set === null) return shipped;
  const { n, ...at } = set;
  Object.assign(PARK_LEVEL.regular, at);
  Object.assign(PARK_LEVEL.hard, at);
  if (n !== undefined) Object.assign(INTEREST, { n, hard: n });
  const enemies = { ...shipped.content.enemies } as Record<string, unknown>;
  for (const f of act4().foes) enemies[f.id as string] = f;
  return { ...shipped, content: { ...shipped.content, enemies: enemies as typeof shipped.content.enemies } };
}

export function fromGate(g: Game, gate: Gate, arm: ParkArm, shuffle: number, set: string, bot: Bot): ParkRow {
  const t0 = Date.now();
  let state = structuredClone(gate.state) as GameState & { contentHash: unknown; run: { seed: number; deck: Record<string, { card: CardId }> } };
  state.contentHash = contentHash(g.content) as never;
  state.run.seed = seed(mix(gate.seed, 77 + shuffle) >>> 0) as never;
  gate.picks.forEach((p, i) => {
    if (arm === "starter") delete state.run.deck[p.uid];
    else if (arm === "swapped" && p.others.length > 0) state.run.deck[p.uid]!.card = p.others[mix(gate.seed, 1000 * shuffle + i) % p.others.length] as CardId;
  });
  bot.reset();
  const out = { hpIn: 0, turns: 0, rose: null as number | null, roseHp: null as number | null, left: null as number | null, hung: 0, called: null as string | null, most: 0 };
  let s: GameState = state;
  for (let i = 0; i < 20_000 && s.screen.screen !== "over"; i++) {
    if (s.screen.screen === "encounter") {
      const e = s.screen.enc;
      if (out.hpIn === 0) out.hpIn = s.run.hp;
      out.turns = e.turn;
      const rec = e.enemies.find((x) => (x.enemy as string) === "receiver");
      if (rec !== undefined) {
        out.left = rec.hp;
        if (out.rose === null) [out.rose, out.roseHp] = [e.turn, s.run.hp];
      }
    }
    const was = s;
    const [next, key] = on(g, s, bot);
    if (key.startsWith("mech:line:call:")) out.called = key.slice(15);
    if (key.startsWith("endTurn:land:")) out.most = Math.max(out.most, was.screen.screen === "encounter" ? landsFor(g, was, Number(key.slice(13))) : 0);
    if (was.screen.screen === "encounter" && key.startsWith("endTurn") && was.screen.enc.enemies.some((x) => (x.enemy as string) === "velvet" && x.hp === 1) && next.screen.screen === "encounter" && next.screen.enc.enemies.some((x) => (x.enemy as string) === "velvet")) out.hung++;
    s = next;
  }
  const won = (s.screen as { readonly result?: string }).result === "won";
  return { arm, difficulty: gate.difficulty, seed: gate.seed, shuffle, set, won, came: gate.state.run.hp, ...out, left: won ? 0 : out.left, hpOut: Math.max(0, s.run.hp), cards: Object.keys(state.run.deck).length, secs: (Date.now() - t0) / 1000 };
}

// ---- the page ----------------------------------------------------------------------------------------------------------

const mid = (xs: readonly number[]): string => (xs.length === 0 ? "-" : String([...xs].sort((a, b) => a - b)[xs.length >> 1]));
const of = (rs: readonly ParkRow[]): string => `${rs.filter((r) => r.won).length} of ${rs.length} (${Math.round((100 * rs.filter((r) => r.won).length) / Math.max(1, rs.length))}%)`;

export function pageOf(rows: readonly ParkRow[]): string {
  const keys = [...new Set(rows.map((r) => `${r.difficulty}|${r.set}|${r.arm}`))];
  return keys
    .map((k) => {
      const rs = rows.filter((r) => `${r.difficulty}|${r.set}|${r.arm}` === k);
      const well = rs.filter((r) => r.hpIn >= 50);
      const nums = (f: (r: ParkRow) => number | null, xs = rs): string => mid(xs.flatMap((r) => (f(r) === null ? [] : [f(r)!])));
      return [
        `${k.replaceAll("|", " ")}: won ${of(rs)}; of those at 50 health or more ${of(well)}`,
        `    in at ${nums((r) => r.hpIn)}, takes ${nums((r) => r.hpIn - r.hpOut)}, ${nums((r) => r.turns)} turns; it stands up on turn ${nums((r) => r.rose)} (${rs.filter((r) => r.rose !== null).length} of ${rs.length}) with her at ${nums((r) => r.roseHp)}; turns hung at Velvet's 1: ${nums((r) => r.hung)}; won with ${nums((r) => r.hpOut, rs.filter((r) => r.won))} left, lost with ${nums((r) => r.left, rs.filter((r) => !r.won))} on it; biggest landing ${nums((r) => r.most)}; called ${["spin", "grind", "hands", "flip", null].map((k) => `${k ?? "nothing"} ${rs.filter((r) => (r.called ?? null) === k).length}`).join(", ")}; ${nums((r) => r.secs)} s each`,
      ].join("\n");
    })
    .join("\n");
}

const linesOf = <T>(files: readonly string[]): T[] => files.flatMap((f) => (existsSync(f) ? readFileSync(f, "utf8").split("\n").filter((l) => l !== "").map((l) => JSON.parse(l) as T) : []));

type Job = { readonly gather: number; readonly difficulty: Difficulty } | { readonly gate: number; readonly arm: ParkArm; readonly shuffle: number };

if (!isMainThread && (workerData as { readonly park?: true } | null)?.park === true) {
  compareRiskWrites(false);
  const { set, gates, player } = workerData as { readonly set: string; readonly gates: string | null; readonly player: string };
  const g = levelled(set === "" ? null : (JSON.parse(set) as Level));
  const states = gates === null ? [] : linesOf<Gate>([gates]);
  const bot = playerBy(player);
  parentPort!.on("message", (j: Job) => {
    parentPort!.postMessage("gather" in j ? gather(j.gather, j.difficulty, bot) : fromGate(g, states[j.gate]!, j.arm, j.shuffle, set, bot));
  });
} else if (isMainThread && process.argv[1]?.endsWith("players/last-park.ts") === true) {
  const arg = (name: string): string | undefined => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
  if (process.argv.includes("--read")) console.log(pageOf(linesOf<ParkRow>(process.argv.slice(process.argv.indexOf("--read") + 1))));
  else {
    const gates = arg("--play") ?? null;
    const out = arg("--out") ?? null;
    const set = arg("--set") ?? "";
    const from = Number(arg("--from") ?? 0);
    const jobs: Job[] =
      gates === null
        ? seedsOf(arg("--seeds") === "confirm" ? "confirm" : "dev", Number(arg("--runs") ?? 40), from).filter((s) => out === null || !linesOf<Gate>([out]).some((x) => x.seed === s)).map((s) => ({ gather: s, difficulty: process.argv.includes("--regular") ? "regular" : "hard" }))
        : linesOf<Gate>([gates]).slice(from, from + Number(arg("--runs") ?? 1000)).flatMap((_, i) => Array.from({ length: Number(arg("--shuffles") ?? 1) }, (_x, shuffle) => (arg("--arms") ?? "chosen").split(",").map((arm) => ({ gate: from + i, arm: arm as ParkArm, shuffle }))).flat());
    const rows: ParkRow[] = [];
    await Promise.all(
      Array.from({ length: Math.min(Number(arg("--workers") ?? 4), jobs.length) }, () => new Promise<void>((done, fail) => {
        const w = new Worker(new URL(import.meta.url), { workerData: { park: true, set, gates, player: arg("--player") ?? "careful" } });
        const next = (): void => {
          const j = jobs.shift();
          if (j === undefined) void w.terminate().then(() => done());
          else w.postMessage(j);
        };
        w.on("message", (r: Gate | ParkRow | null) => {
          if (r !== null) {
            if (out !== null) appendFileSync(out, `${JSON.stringify(r)}\n`);
            if ("arm" in r) rows.push(r);
          }
          next();
        });
        w.on("error", fail);
        next();
      })),
    );
    if (gates !== null) console.log(pageOf(rows));
  }
}
