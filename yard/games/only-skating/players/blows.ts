// Where her health goes in an act, blow by blow: the act played from its door by the very players who came there, and every loss
// of health written down with what took it, how much of it, on which turn, and whether Block could have met it.
//
//   node games/only-skating/players/blows.ts --gather --act 3 --player ahead --runs 20 [--from 0] [--regular] --out doors.jsonl
//   node games/only-skating/players/blows.ts --play doors.jsonl [--player ahead] [--debts own,none] [--shuffles 1] --out rows.jsonl
//   node games/only-skating/players/blows.ts --rooms doors.jsonl --fights a3-review,a3-hook [--debts none] --out rows.jsonl
//   node games/only-skating/players/blows.ts --read rows.jsonl [more.jsonl] [--by fight]
//
// `--gather` plays whole runs once and keeps the state each comes to the act with; `--play` goes on from there to the act's end;
// `--rooms` fights each of the named fights once from each door, so that every room is met by the same decks. Both are paired: the
// same doors, the same shuffles, whatever the build. Players are last-park.ts's (`ahead` and `genre`, those whole runs are counted by).
// `--debts none` is the same run owing nobody: what the gods gave her stays, and nobody comes for it, now or later in the act.
//
// `--limit 300` gives an act or a fight up after so many seconds of its own thinking, and says which: a deck that goes round (No
// Brakes) can think for an hour. A door given up is out of the page for every arm, or it would be read as a fight that cost little.
//
// What took it is read off the engine as it does it (`sourceOf`), and no rule is told here a second time.

import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Difficulty, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { compareRiskWrites, contentHash, encSim, legalAction, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { createLog } from "../../../packages/core/src/engine/log.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { mix, publicModel, seedsOf } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS } from "../content/keys.ts";
import { daemonsStanding } from "../mechanics/state.ts";
import type { DebtRun } from "../mechanics/types.ts";
import { landingUntold } from "../mechanics/line/landing.ts";
import { tricksOf } from "../mechanics/line/spot-verbs.ts";
import { playerBy } from "./last-park.ts";
import { lineOf } from "./record.ts";
import { startOn } from "./spots.ts";

/** A run as it comes to an act. */
export type Door = { readonly seed: number; readonly act: number; readonly difficulty: Difficulty; readonly player: string; readonly state: GameState };
/** One loss of health or one hit met: the turn, what did it, the health it took, what Block took of it, and whether it went past Block. */
export type Blow = { readonly t: number; readonly by: string; readonly n: number; readonly met: number; readonly past: boolean };
/** How a turn of hers ended: landed, ridden or left, the Block she had then, the tricks on her line, how much a landing was for, and how many stood there and how many of them were left after their turn. */
export type End = { readonly t: number; readonly by: "land" | "ride" | "stay"; readonly block: number; readonly tricks: number; readonly deals: number; readonly stood: number; readonly left: number };
export type Fought = { readonly fight: string; readonly tier: string; readonly hpIn: number; readonly hpOut: number; readonly maxHp: number; readonly turns: number; readonly won: boolean; readonly owed: number; readonly blows: readonly Blow[]; readonly ends: readonly End[] };
/** An act played from its door, or a room fought there (`room`). */
export type Played = { readonly seed: number; readonly act: number; readonly difficulty: Difficulty; readonly player: string; readonly debts: string; readonly shuffle: number; readonly room?: string; readonly came: number; readonly left: number; readonly maxHp: number; readonly alive: boolean; readonly fights: readonly Fought[]; readonly secs: number; /** Past the limit before it ended. */ readonly gaveUp?: true };

const keyOf = new Map(Object.keys(FIGHTS).map((k) => [k.replace(/-/g, "_"), k]));

// ---- what took it --------------------------------------------------------------------------------------------------------

/** The functions a loss goes through, the nearest first, and what each says took it. The first that is on its way names it. */
const SOURCES: readonly (readonly [fn: RegExp, by: string])[] = [
  [/\bpaysFor\b.*priced/, "price tag"],
  [/\bwipeOut\b/, "she falls"],
  [/\b(closeIn|payHeld|pitPays)\b/, "they close in"],
  [/\bjoined\b/, "the place, a trick"],
  [/\blandCost\b/, "the place, a landing"],
  [/\bspotCame\b/, "who steps in, the place"],
  [/\b(turnEnds|acted|gone|turnStarts|did|ended)\b.*(spots|deep-pool)/, "the place, a turn"],
  [/\b(deal|dealAll|dealThing)\b.*landing/, "her own, a blessing"],
  [/\bpay\b.*ride/, "her own, Blood Tape"],
  [/\b(charges)\b/, "a foe's price"],
  [/\b(rideTakes|lineTurnStart)\b/, "her own, a part"],
  [/\b(bringIn)\b/, "who steps in"],
];
const nearest = (stack: string): string | null => {
  const at = stack.split("\n");
  let best: readonly [number, string] | null = null;
  for (const [fn, by] of SOURCES) {
    const i = at.findIndex((l) => fn.test(l));
    if (i >= 0 && (best === null || i < best[0])) best = [i, by];
  }
  // By a card or a Style that says so, and not off a ride that their turn has hurt.
  return best?.[1] === "she falls" && /\bwipeOut\b[^\n]*\n[^\n]*effects\.ts/.test(stack) ? "her own, a card she falls by" : (best?.[1] ?? null);
};

/** Whether she is losing health under a real step, and the stacks of those losses in the order of the log. */
let watching: { readonly stacks: string[] } | null = null;
const push = Array.prototype.push;
function watched<T>(does: () => T): { readonly out: T; readonly stacks: readonly string[] } {
  const was = Error.stackTraceLimit;
  watching = { stacks: [] };
  Error.stackTraceLimit = 80;
  // The log is an array an event is pushed onto as it happens: the one place every loss of health goes through.
  Array.prototype.push = function (this: unknown[], ...xs: unknown[]): number {
    const e = xs[0] as { e?: string; unit?: { unit?: string }; delta?: number; target?: { unit?: string } } | undefined;
    if (e !== undefined && e !== null && typeof e === "object" && ((e.e === "hp" && e.unit?.unit === "player" && (e.delta ?? 0) < 0) || (e.e === "hit" && e.target?.unit === "player"))) watching!.stacks[watching!.stacks.length] = new Error().stack ?? "";
    return push.apply(this, xs);
  };
  try {
    return { out: does(), stacks: watching.stacks };
  } finally {
    Array.prototype.push = push;
    Error.stackTraceLimit = was;
    watching = null;
  }
}

/** The losses of one step, each with what took it. */
function blowsOf(before: GameState, entries: readonly LogEntry[], stacks: readonly string[]): Blow[] {
  if (before.screen.screen !== "encounter") return [];
  const turn = before.screen.enc.turn, out: Blow[] = [];
  const debts = new Set(daemonsStanding(encSim({ game, state: before, log: createLog(false) })).map((b) => b.uid as number));
  let i = 0;
  const walk = (xs: readonly LogEntry[], who: string | null): void => {
    let met = 0, hit = false;
    for (const x of xs) {
      if ("block" in x) {
        walk(x.children, x.block === "enemyAct" ? (x.actor !== undefined && debts.has(x.actor as number) ? "a daemon" : `${x.label}'s move`) : who);
        continue;
      }
      if (x.e === "hit" && x.target.unit === "player") {
        const stack = stacks[i++]!;
        (met = x.absorbed), (hit = true);
        if (x.amount - x.absorbed <= 0) out.push({ t: turn, by: nearest(stack) ?? who ?? "a hit", n: 0, met, past: false });
      } else if (x.e === "hp" && x.unit.unit === "player" && x.delta < 0) {
        const stack = stacks[i++]!, blow = x.cause !== "bleeding";
        const named = nearest(stack), own = !blow && x.by !== undefined && (x.by.src === "card" || x.by.src === "relic") ? "her own, a card or part" : null;
        out.push({ t: turn, by: own ?? named ?? who ?? "something else", n: -x.delta, met: blow && hit ? met : 0, past: !blow });
        hit = false;
      }
    }
  };
  walk(entries, null);
  return out;
}

// ---- playing ---------------------------------------------------------------------------------------------------------------

/** The run with nothing owed to anybody, between fights. */
function owingNobody(state: GameState): GameState {
  const debt = (state.run.mech as { readonly debt?: DebtRun } | undefined)?.debt;
  if (state.screen.screen === "encounter" || debt === undefined || debt.owed.length === 0) return state;
  return { ...state, run: { ...state.run, mech: { ...state.run.mech, debt: { ...debt, owed: [], letGo: [...debt.letGo, ...debt.owed.map((d) => d.id)] } } } } as GameState;
}

function endOf(state: GameState, payload: string | undefined, to: GameState): End | null {
  if (state.screen.screen !== "encounter") return null;
  const line = lineOf(state), es = encSim({ game, state, log: createLog(false) }), on = /^land:(\d+)$/.exec(payload ?? "")?.[1];
  const stood = state.screen.enc.enemies.map((e) => e.uid), after = to.screen.screen === "encounter" ? new Set(to.screen.enc.enemies.map((e) => e.uid)) : new Set();
  return { t: state.screen.enc.turn, by: payload?.startsWith("land") === true || payload === "thing" ? "land" : line !== null && line.cards.length > 0 ? "ride" : "stay", block: state.screen.enc.player.block, tricks: line === null ? 0 : tricksOf(line).length, deals: line === null || on === undefined ? 0 : landingUntold(es, line, Number(on)).deals, stood: stood.length, left: stood.filter((uid) => after.has(uid)).length };
}

function act(state: GameState, bot: Bot): readonly [to: GameState, blows: readonly Blow[], end: End | null] {
  const l = legalAction(game, state, bot.decide(observe(game, state), publicModel(game, state)).key);
  if (l === null) throw new Error("the player chose what is not legal");
  const { out: r, stacks } = watched(() => step(game, state, l.action, { events: true }));
  if (!r.ok) throw new Error("a legal action was rejected");
  return [r.state, blowsOf(state, r.events, stacks), l.action.t === "endTurn" ? endOf(state, l.action.payload, r.state) : null];
}

export function gather(runSeed: number, no: number, difficulty: Difficulty, player: string, bot: Bot): Door | null {
  let state: GameState = newRun(game, { seed: seed(runSeed), difficulty });
  bot.reset();
  for (let i = 0; i < 20_000 && state.screen.screen !== "over"; i++) {
    if (state.run.act === no) return { seed: runSeed, act: no, difficulty, player, state };
    const l = legalAction(game, state, bot.decide(observe(game, state), publicModel(game, state)).key)!;
    const r = step(game, state, l.action, { events: false });
    if (!r.ok) throw new Error("a legal action was rejected");
    state = r.state;
  }
  return null;
}

/** The seconds of a processor this thread has had. */
const spent = (): number => (({ user, system }) => (user + system) / 1e6)(process.threadCpuUsage());
const owedBy = (s: GameState): number => ((s.run.mech as { readonly debt?: DebtRun } | undefined)?.debt?.owed.length ?? 0);
const TURNS = 60;

/** From a door to the act's end, or through one room there. */
export function playFrom(door: Door, debts: string, shuffle: number, player: string, bot: Bot, room?: string, limit = Infinity): Played {
  const t0 = spent(), free = (s: GameState): GameState => (debts === "none" ? owingNobody(s) : s);
  let state = free({ ...structuredClone(door.state), contentHash: contentHash(game.content) as never });
  if (shuffle > 0 || room !== undefined) state = { ...state, run: { ...state.run, seed: seed(mix(door.seed, 77 + shuffle) >>> 0) } } as GameState;
  if (room !== undefined) state = startOn(game, room, state.run);
  bot.reset();
  const came = state.run.hp, fights: Fought[] = [];
  let now = null as { fight: string; tier: string; hpIn: number; maxHp: number; turns: number; owed: number; blows: Blow[]; ends: End[] } | null;
  const opens = (s: GameState): void => {
    if (s.screen.screen !== "encounter") return;
    const id = s.screen.enc.caseId as string;
    now = { fight: keyOf.get(id) ?? id, tier: game.content.cases[s.screen.enc.caseId]!.tier, hpIn: s.run.hp, maxHp: s.run.maxHp, turns: 1, owed: owedBy(s), blows: [], ends: [] };
  };
  opens(state);
  for (let i = 0; i < 20_000 && state.screen.screen !== "over" && state.run.act === door.act; i++) {
    if (now !== null && now.turns > TURNS) break;
    if (spent() - t0 > limit) return rowOf(true);
    const [to, blows, end] = act(state, bot);
    if (now !== null) {
      now.blows.push(...blows);
      if (end !== null) now.ends.push(end);
      if (to.screen.screen === "encounter") now.turns = to.screen.enc.turn;
      else {
        const won = to.screen.screen !== "over" || (to.screen as { readonly result?: string }).result === "won";
        fights.push({ ...now, hpOut: won ? to.run.hp : 0, won });
        now = null;
        if (room !== undefined) {
          state = to;
          break;
        }
      }
    } else if (to.screen.screen === "encounter") opens(to);
    state = free(to);
  }
  if (now !== null) fights.push({ ...now, hpOut: 0, won: false });
  return rowOf(false);

  function rowOf(gaveUp: boolean): Played {
    const alive = fights.every((f) => f.won);
    return { seed: door.seed, act: door.act, difficulty: door.difficulty, player, debts, shuffle, ...(room === undefined ? {} : { room }), came, left: alive ? state.run.hp : 0, maxHp: state.run.maxHp, alive, fights, secs: Math.round(10 * (spent() - t0)) / 10, ...(gaveUp ? { gaveUp: true as const } : {}) };
  }
}

// ---- the page --------------------------------------------------------------------------------------------------------------

const SIZES = [["1 to 3", 1, 3], ["4 to 8", 4, 8], ["9 to 20", 9, 20], ["over 20", 21, Infinity]] as const;
const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
const one = (n: number): string => n.toFixed(1);

export function pageOf(all: readonly Played[], by: string | undefined): string {
  const given = new Set(all.filter((r) => r.gaveUp === true).map((r) => `${r.seed} ${r.shuffle} ${r.room ?? ""}`)), rows = all.filter((r) => !given.has(`${r.seed} ${r.shuffle} ${r.room ?? ""}`));
  const out: string[] = given.size === 0 ? [] : [`given up, and out of the page: ${[...given].join("; ")}`];
  for (const arm of new Set(rows.map((r) => `${r.player} ${r.difficulty} debts ${r.debts}${r.room === undefined ? "" : ", each room from every door"}`))) {
    const rs = rows.filter((r) => `${r.player} ${r.difficulty} debts ${r.debts}${r.room === undefined ? "" : ", each room from every door"}` === arm);
    const fights = rs.flatMap((r) => r.fights), blows = fights.flatMap((f) => f.blows.filter((b) => b.n > 0)), all = sum(blows.map((b) => b.n)) || 1;
    out.push(`## ${arm}: ${rs.length} ${rs[0]!.room === undefined ? `acts, ${rs.filter((r) => r.alive).length} came through, in at ${one(sum(rs.map((r) => r.came)) / rs.length)}, out at ${one(sum(rs.filter((r) => r.alive).map((r) => r.left)) / Math.max(1, rs.filter((r) => r.alive).length))}` : `fights, ${rs.filter((r) => r.alive).length} won`}; ${fights.length} fights, ${one(all / fights.length)} health each, ${one(blows.length / fights.length)} losses each`);
    const ends = fights.flatMap((f) => f.ends), held = ends.map((e) => e.block).sort((a, b) => a - b), at10 = (q: number): number => held[Math.min(held.length - 1, Math.floor(held.length * q))] ?? 0;
    out.push(`  her turns: ${Math.round((100 * ends.filter((e) => e.by === "land").length) / Math.max(1, ends.length))}% landed; Block as they end: a tenth under ${at10(0.1)}, a quarter under ${at10(0.25)}, the middle ${at10(0.5)}, a quarter over ${at10(0.75)}, a tenth over ${at10(0.9)}; ${one(sum(ends.map((e) => e.tricks)) / Math.max(1, ends.length))} tricks on the line`);
    for (const [name, lo, hi] of SIZES) {
      const at = blows.filter((b) => b.n >= lo && b.n <= hi);
      out.push(`  ${name.padEnd(8)} ${String(at.length).padStart(5)} losses, ${one(at.length / fights.length)} a fight, ${one(at.length / rs.length)} a run here, ${Math.round((100 * sum(at.map((b) => b.n))) / all)}% of the health; past Block ${Math.round((100 * at.filter((b) => b.past).length) / Math.max(1, at.length))}%`);
    }
    out.push("  | taken by | health a fight | share | losses a fight | 1-3 | 4-8 | 9-20 | 21+ | past Block |", "  |---|---|---|---|---|---|---|---|---|");
    const names = [...new Set(blows.map((b) => b.by))].sort((a, b) => sum(blows.filter((x) => x.by === b).map((x) => x.n)) - sum(blows.filter((x) => x.by === a).map((x) => x.n)));
    for (const name of names) {
      const at = blows.filter((b) => b.by === name);
      out.push(`  | ${name} | ${(sum(at.map((b) => b.n)) / fights.length).toFixed(2)} | ${Math.round((100 * sum(at.map((b) => b.n))) / all)}% | ${(at.length / fights.length).toFixed(2)} | ${SIZES.map(([, lo, hi]) => at.filter((b) => b.n >= lo && b.n <= hi).length).join(" | ")} | ${at.filter((b) => b.past).length} |`);
    }
    if (by === "fight") {
      out.push("  | fight | met | lost | health | turns | losses of 1-3 | of 4-8 | small share | taken by |", "  |---|---|---|---|---|---|---|---|---|");
      for (const key of [...new Set(fights.map((f) => f.fight))].sort()) {
        const fs = fights.filter((f) => f.fight === key), bs = fs.flatMap((f) => f.blows.filter((b) => b.n > 0)), total = sum(bs.map((b) => b.n)) || 1;
        const from = [...new Set(bs.map((b) => b.by))].map((n) => [n, sum(bs.filter((b) => b.by === n).map((b) => b.n)) / fs.length] as const).sort((a, b) => b[1] - a[1]);
        const small = bs.filter((b) => b.n <= 3), mid = bs.filter((b) => b.n >= 4 && b.n <= 8);
        out.push(`  | ${key} | ${fs.length} | ${fs.filter((f) => !f.won).length} | ${one(total / fs.length)} | ${one(sum(fs.map((f) => f.turns)) / fs.length)} | ${one(small.length / fs.length)} | ${one(mid.length / fs.length)} | ${Math.round((100 * sum([...small, ...mid].map((b) => b.n))) / total)}% | ${from.slice(0, 6).map(([n, k]) => `${n} ${one(k)}`).join(", ")} |`);
      }
    }
  }
  return out.join("\n");
}

const linesOf = <T>(files: readonly string[]): T[] => files.flatMap((f) => (existsSync(f) ? readFileSync(f, "utf8").split("\n").filter((l) => l !== "").map((l) => JSON.parse(l) as T) : []));
type Job = { readonly gather: number } | { readonly door: number; readonly debts: string; readonly shuffle: number; readonly room?: string };

if (!isMainThread && (workerData as { readonly blows?: true } | null)?.blows === true) {
  compareRiskWrites(false);
  const { doors: file, player, no, difficulty, limit } = workerData as { readonly doors: string | null; readonly player: string; readonly no: number; readonly difficulty: Difficulty; readonly limit: number };
  const doors = file === null ? [] : linesOf<Door>([file]), bot = playerBy(player);
  parentPort!.on("message", (j: Job) => parentPort!.postMessage("gather" in j ? gather(j.gather, no, difficulty, player, bot) : playFrom(doors[j.door]!, j.debts, j.shuffle, player, bot, j.room, limit)));
} else if (isMainThread && process.argv[1]?.endsWith("players/blows.ts") === true) {
  const arg = (name: string): string | undefined => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
  const list = (name: string, or: string): readonly string[] => (arg(name) ?? or).split(",");
  if (process.argv.includes("--read")) {
    const files = process.argv.slice(process.argv.indexOf("--read") + 1).filter((f, i, all) => !f.startsWith("--") && !(all[i - 1] ?? "").startsWith("--"));
    console.log(pageOf(linesOf<Played>(files), arg("--by")));
  } else {
    const file = arg("--play") ?? arg("--rooms") ?? null, out = arg("--out")!, from = Number(arg("--from") ?? 0), runs = Number(arg("--runs") ?? 1000);
    const doors = file === null ? [] : linesOf<Door>([file]);
    if (file !== null && doors.length === 0) throw new Error(`no doors in ${file}`);
    const had = new Set(file === null ? linesOf<Door>([out]).map((d) => `${d.seed}`) : linesOf<Played>([out]).map((r) => `${r.seed} ${r.debts} ${r.shuffle} ${r.room ?? ""}`));
    const rooms: readonly (string | undefined)[] = process.argv.includes("--rooms") ? list("--fights", "") : [undefined];
    const jobs: Job[] = file === null
      ? seedsOf(arg("--seeds") === "confirm" ? "confirm" : "dev", runs, from).filter((s) => !had.has(`${s}`)).map((s) => ({ gather: s }))
      : doors.slice(from, from + runs).flatMap((d, i) => Array.from({ length: Number(arg("--shuffles") ?? 1) }, (_x, shuffle) => list("--debts", "own").flatMap((debts) => rooms.map((room) => ({ door: from + i, debts, shuffle, ...(room === undefined ? {} : { room }) })))).flat().filter((j) => !had.has(`${d.seed} ${j.debts} ${j.shuffle} ${j.room ?? ""}`)));
    await Promise.all(
      Array.from({ length: Math.min(Number(arg("--workers") ?? 4), jobs.length) }, () => new Promise<void>((done, fail) => {
        const w = new Worker(new URL(import.meta.url), { workerData: { blows: true, doors: file, player: arg("--player") ?? "ahead", no: Number(arg("--act") ?? 3), difficulty: process.argv.includes("--regular") ? "regular" : "hard", limit: Number(arg("--limit") ?? Infinity) } });
        const next = (): void => {
          const j = jobs.shift();
          if (j === undefined) void w.terminate().then(() => done());
          else w.postMessage(j);
        };
        w.on("message", (r: Door | Played | null) => {
          if (r !== null) appendFileSync(out, `${JSON.stringify(r)}\n`);
          next();
        });
        w.on("error", fail);
        next();
      })),
    );
    if (file !== null) console.log(pageOf(linesOf<Played>([out]), arg("--by")));
  }
}
