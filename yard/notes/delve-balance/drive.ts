// Whole runs of The Buried Sun (delve) with the engine's searching player (T2) in every fight and a draft and forge
// policy this script states, on a pool of seeds, two worker threads at most. The sim's own run policy scores a card by
// its face's operations, and delve's cards carry none (their words are `mech.course`), so `pnpm sim:runs` takes no card
// at all on delve: this driver is the lever for "what wins when a strong player drafts".
//
//   node notes/delve-balance/drive.ts --name NAME --take LIST --forge LIST [--forge-one] [--regular] [--from K] [--runs N]
//       [--set path=value ...] [--workers 1|2] [--out DIR]
//
// --take   card kinds in the order they are wanted, each with an optional copy cap ("pail:1,swing:2,drive,grain");
//          a reward takes the first offered kind under its cap, or is skipped. "none" skips every reward; "any" takes
//          the first card offered (the offer's order is the chassis's roll).
// --forge  card kinds in the order the forge raises them, the lowest tier of a kind first; a kind not named comes after,
//          in the module's own order. "module" takes the module's first offer (forge.ts FORGE_ORDER), as the sim does.
//          "none" never forges.
// --forge-one  at most one raise between two fights (ask T7-forge-one-piece's reading).
// --set    a content path set for the run (core applyTuning), e.g. tuning.mech.noise.mark=1000.
//
// Writes DIR/NAME.jsonl: one row a run (its seed, result, the fights with their health, Works and arrivals, the first
// hand of each fight, the deck at each fight's start, the cards taken and the raises), and prints a short summary.

import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Game, GameState, TuningValue } from "../../packages/core/src/index.ts";
import { applyTuning, legalAction, newRun, observe, seed, step, tuningFaults } from "../../packages/core/src/index.ts";
import { flat, hpAfterFight, makeBot, publicModel, seedsOf } from "../../packages/sim/src/index.ts";
import { game as pack } from "../../games/delve/content/index.ts";
import { arrivalsIn } from "../../games/delve/players/record.ts";
import { courseValue } from "../../games/delve/mechanics/course/value.ts";
import type { CourseState } from "../../games/delve/mechanics/types.ts";

/**
 * The searching player's own game with the ore it is paid priced at `share` of the course's value of it at the leaf (the
 * forks' `oreAt`, players/forks.ts): the player changes, the rules do not. The fight is stepped under the real game.
 */
function oreAt(game: Game, share: number): Game {
  if (share === 1) return game;
  const course = game.rules.mechanics.defining;
  const defining = { ...course, value: (es: Parameters<NonNullable<typeof course.value>>[0], st: unknown) => courseValue(es, st as CourseState, share) };
  return { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining } } };
}

export type Policy = {
  readonly name: string;
  /** A want list; "none"; "any" (the first offered); or { random: K }: K kinds drawn per run from the run's seed, cap 2 each. */
  readonly take: readonly { readonly kind: string; readonly cap: number }[] | "none" | "any" | { readonly random: number };
  readonly forge: readonly string[] | "module" | "none";
  readonly forgeOne: boolean;
  readonly difficulty: "hard" | "regular";
  readonly sets: Readonly<Record<string, TuningValue>>;
  /** T2's beam (its default 10 when absent). */
  readonly beam?: number;
  /** The searching player prices ore at this share of the course's own leaf price (1 when absent). */
  readonly oreShare?: number;
  /** Hard without its Rubble (the starting deck given whole, rule 135's card left out). */
  readonly noRubble?: boolean;
  /** Cards added to the starting deck, kind@tier. */
  readonly start?: readonly string[];
  /**
   * A probe of a rule not in the game: a card taken from a reward in act N arrives at this list's Nth tier, if higher than
   * its own (the starter's slate in every act as built). Absent: as built.
   */
  readonly foundTier?: readonly number[];
};

export type FightRow = {
  readonly c: string;
  readonly hp0: number;
  readonly hp1: number;
  readonly works: number;
  readonly arr: number;
  readonly won: boolean;
  /** The kinds in the first hand (Rubble included), sorted. */
  readonly hand: readonly string[];
  /** The deck at the fight's start: kind@tier, sorted. */
  readonly deck: readonly string[];
  readonly dug: number;
};

export type RunRow = {
  readonly seed: number;
  readonly result: string;
  readonly fights: readonly FightRow[];
  readonly taken: readonly string[];
  readonly raises: readonly string[];
  /** Raises made in each gap between two fights (one visit to the forge), in order. */
  readonly visits: readonly number[];
  /** The kinds a random-want run wanted. */
  readonly wants?: readonly string[];
};

const kindOf = (card: string): string => card.replace(/^delve_/, "");

function withSets(game: Game, sets: Readonly<Record<string, TuningValue>>): Game {
  if (Object.keys(sets).length === 0) return game;
  const t = { name: "drive", title: "drive", about: "drive", sets };
  const faults = tuningFaults(game.content, t);
  if (faults.length > 0) throw new Error(`the sets do not apply:\n  ${faults.join("\n  ")}`);
  return { ...game, content: applyTuning(game.content, t) };
}

function deckList(s: GameState): string[] {
  return Object.values(s.run.deck)
    .filter((c) => c.lifetime === "run")
    .map((c) => `${kindOf(c.card)}@${c.tier}`)
    .sort();
}

/** The forge offer a policy takes now, or null: `mech:course:raise:<uid>` keys, listed best first by the module. */
function forgeChoice(p: Policy, s: GameState, keys: readonly string[]): string | null {
  if (keys.length === 0 || p.forge === "none") return null;
  if (p.forge === "module") return keys[0]!;
  const rank = (k: string): [number, number, number] => {
    const uid = Number(k.split(":").pop());
    const inst = s.run.deck[uid as never] as { card: string; tier: number } | undefined;
    const kind = inst === undefined ? "?" : kindOf(inst.card);
    const i = (p.forge as readonly string[]).indexOf(kind);
    return [i === -1 ? 1000 + keys.indexOf(k) : i, inst?.tier ?? 0, uid];
  };
  return [...keys].sort((a, b) => {
    const x = rank(a);
    const y = rank(b);
    return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
  })[0]!;
}

/** Every kind a reward can offer (the starter's kinds included: T5 r4 gave each a rarity). */
const KINDS_ALL = ["pick", "mattock", "sledge", "chisel", "drive", "brace", "swing", "grain", "prop", "wall", "lamp", "cairn", "hone", "topple", "dazzle", "pail", "muffle", "burst", "temper", "fold", "lightroom", "lode"];

/** K kinds drawn from the seed (a small LCG; the run's own rolls are untouched), each wanted up to 2 more copies than the starter holds. */
export function randomWants(runSeed: number, k: number): { kind: string; cap: number }[] {
  let x = (runSeed * 2654435761) >>> 0;
  const next = () => ((x = (Math.imul(x, 1664525) + 1013904223) >>> 0), x / 2 ** 32);
  const pool = [...KINDS_ALL];
  const out: { kind: string; cap: number }[] = [];
  for (let i = 0; i < k && pool.length > 0; i++) {
    const kind = pool.splice(Math.floor(next() * pool.length), 1)[0]!;
    out.push({ kind, cap: 2 + (kind === "pick" ? 2 : ["mattock", "chisel", "drive", "swing", "grain", "cairn", "wall", "lamp"].includes(kind) ? 1 : 0) });
  }
  return out;
}

function takeChoice(p: Policy, s: GameState, keys: readonly string[], runSeed: number): string {
  const offered = keys.filter((k) => k.startsWith("takeCard:"));
  if (p.take === "none" || offered.length === 0) return "skipCard";
  if (p.take === "any") return offered[0]!;
  const wants = "random" in p.take ? randomWants(runSeed, p.take.random) : p.take;
  const have = new Map<string, number>();
  for (const c of Object.values(s.run.deck)) if (c.lifetime === "run") have.set(kindOf(c.card), (have.get(kindOf(c.card)) ?? 0) + 1);
  for (const want of wants) {
    const k = offered.find((o) => kindOf(o.slice("takeCard:".length)) === want.kind);
    if (k !== undefined && (have.get(want.kind) ?? 0) < want.cap) return k;
  }
  return "skipCard";
}

export function playRun(base: Game, p: Policy, runSeed: number): RunRow {
  const game = withSets(base, p.sets);
  const bot = makeBot(oreAt(game, p.oreShare ?? 1), { bot: "t2", ...(p.beam === undefined ? {} : { t2: { beam: p.beam } }) } as never);
  bot.reset();
  const starter = game.content.starterDeck.map((card) => ({ card, upgraded: false, tier: game.content.tuning.starterTier ?? 0 }));
  const extra = (p.start ?? []).map((x) => {
    const [k, t] = x.split("@");
    return { card: `delve_${k}`, upgraded: false, tier: Number(t ?? 1) };
  });
  const junk = p.difficulty === "hard" && p.noRubble !== true ? [{ card: game.content.hardJunk, upgraded: false }] : [];
  const deck = p.noRubble === true || extra.length > 0 ? [...starter, ...extra, ...junk] : undefined;
  let state = newRun(game, { seed: seed(runSeed), difficulty: p.difficulty, ...(deck === undefined ? {} : { deck }) } as never);
  const fights: FightRow[] = [];
  const taken: string[] = [];
  const raises: string[] = [];
  const visits: number[] = [];
  let visit = 0;
  let cur: { c: string; hp0: number; works: number; arr: Set<number>; hand: string[]; deck: string[]; dug: number } | null = null;
  const open = (s: GameState) => {
    if (s.screen.screen !== "encounter") return;
    const enc = s.screen.enc;
    const hand = enc.piles.hand.map((h) => kindOf(s.run.deck[h.uid]?.card ?? "?")).sort();
    cur = { c: kindOf(enc.caseId), hp0: s.run.hp, works: 0, arr: new Set(), hand, deck: deckList(s), dug: 0 };
  };
  open(state);
  /** A fight still going at this many Works is called a stall and ends the run, its result "stalled" (TURN_CAP's role, record.ts). */
  const STALL = 60;
  let stalled = false;
  for (let i = 0; i < 20000; i++) {
    if (state.screen.screen === "over") break;
    if (cur !== null && (cur as { works: number }).works >= STALL) {
      stalled = true;
      const c = cur as NonNullable<typeof cur>;
      fights.push({ c: c.c, hp0: c.hp0, hp1: state.run.hp, works: c.works, arr: c.arr.size, won: false, hand: c.hand, deck: c.deck, dug: c.dug });
      break;
    }
    let key: string;
    const inFight = state.screen.screen === "encounter";
    if (inFight) {
      key = bot.decide(observe(game, state), publicModel(game, state)).key;
    } else {
      const obs = observe(game, state);
      const keys = obs.legal.map((l) => l.key);
      const forgeKeys = keys.filter((k) => k.startsWith("mech:course:raise:"));
      const f = p.forgeOne && visit >= 1 ? null : forgeChoice(p, state, forgeKeys);
      if (f !== null) {
        key = f;
        visit++;
        const uid = Number(f.split(":").pop());
        const inst = state.run.deck[uid as never] as { card: string; tier: number };
        raises.push(`${kindOf(inst.card)}@${inst.tier + 1}`);
      } else if (obs.screen.view === "reward") {
        key = takeChoice(p, state, keys, runSeed);
        taken.push(key === "skipCard" ? "-" : kindOf(key.slice("takeCard:".length)));
      } else {
        key = bot.decide(obs, publicModel(game, state)).key;
      }
    }
    const legal = legalAction(game, state, key);
    if (legal === null) throw new Error(`seed ${runSeed}: ${key} is not legal on ${state.screen.screen}`);
    const before = state;
    const r = step(game, state, legal.action, { events: true });
    if (!r.ok) throw new Error(`seed ${runSeed}: ${key} was refused`);
    if (p.foundTier !== undefined && legal.action.t === "takeCard") {
      // The card just taken is the deck's newest; it arrives at the act's tier (the probe's rule).
      const want = p.foundTier[r.state.run.act - 1] ?? 0;
      const newest = Object.values(r.state.run.deck).reduce((a, c) => (c.uid > a.uid ? c : a));
      if (newest.tier < want) (newest as { tier: number }).tier = want;
    }
    if (inFight && cur !== null) {
      const c = cur as NonNullable<typeof cur>;
      if (legal.action.t === "endTurn") c.works++;
      for (const uid of arrivalsIn(r.events)) c.arr.add(uid);
      const ev = flat(r.events);
      for (const e of ev) if (e.e === "mech" && (e as { by?: string }).by === "course" && (e as { ev?: string }).ev === "dug") c.dug += (e as { n: number }).n;
      const ended = ev.find((e) => e.e === "encounterEnded") as { result?: string } | undefined;
      if (ended !== undefined) {
        const won = ended.result === "victory";
        fights.push({ c: c.c, hp0: c.hp0, hp1: won ? hpAfterFight(ev, before.run.hp) : 0, works: c.works, arr: c.arr.size, won, hand: c.hand, deck: c.deck, dug: c.dug });
        cur = null;
        visit = 0;
      }
    }
    state = r.state;
    if (cur === null && state.screen.screen === "encounter") {
      // The raises made in the gap before this fight: one visit to the forge.
      visits.push(visit);
      open(state);
      visit = 0;
    }
  }
  const result = stalled ? "stalled" : state.screen.screen === "over" ? (state.screen as { result: string }).result : "capped";
  const wants = typeof p.take === "object" && "random" in p.take ? randomWants(runSeed, p.take.random).map((w) => w.kind) : undefined;
  return { seed: runSeed, result, fights, taken, raises, visits, ...(wants === undefined ? {} : { wants }) };
}

// ---- the command --------------------------------------------------------------------------------------------------

function parseTake(s: string): Policy["take"] {
  if (s === "none" || s === "any") return s;
  if (s.startsWith("random:")) return { random: Number(s.slice("random:".length)) };
  return s.split(",").filter(Boolean).map((x) => {
    const [kind, cap] = x.split(":");
    return { kind: kind!, cap: cap === undefined ? 99 : Number(cap) };
  });
}

function parseValue(v: string): TuningValue {
  if (v === "true" || v === "false") return v === "true";
  if (v.startsWith("[")) return JSON.parse(v) as TuningValue;
  const n = Number(v);
  return Number.isNaN(n) ? v : n;
}

type Job = { readonly policy: Policy; readonly seeds: readonly number[] };

if (!isMainThread && (workerData as { driveJob?: Job } | null)?.driveJob !== undefined) {
  const job = (workerData as { driveJob: Job }).driveJob;
  for (const s of job.seeds) parentPort!.postMessage(playRun(pack, job.policy, s));
  parentPort!.postMessage(null);
} else if (isMainThread && import.meta.main) {
  const { values } = parseArgs({
    options: {
      name: { type: "string" },
      take: { type: "string", default: "none" },
      forge: { type: "string", default: "module" },
      "forge-one": { type: "boolean", default: false },
      regular: { type: "boolean", default: false },
      from: { type: "string", default: "0" },
      runs: { type: "string", default: "100" },
      seeds: { type: "string", default: "dev" },
      set: { type: "string", multiple: true, default: [] },
      workers: { type: "string", default: "2" },
      beam: { type: "string" },
      "no-rubble": { type: "boolean", default: false },
      "ore-share": { type: "string", default: "1" },
      "found-tier": { type: "string", default: "" },
      start: { type: "string", default: "" },
      out: { type: "string", default: "notes/delve-balance/runs" },
    },
  });
  const sets: Record<string, TuningValue> = {};
  for (const s of values.set ?? []) {
    const i = s.indexOf("=");
    sets[s.slice(0, i)] = parseValue(s.slice(i + 1));
  }
  const policy: Policy = {
    name: values.name ?? "unnamed",
    take: parseTake(values.take!),
    forge: values.forge === "module" || values.forge === "none" ? values.forge : values.forge!.split(",").filter(Boolean),
    forgeOne: values["forge-one"]!,
    difficulty: values.regular ? "regular" : "hard",
    sets,
    ...(values.beam === undefined ? {} : { beam: Number(values.beam) }),
    noRubble: values["no-rubble"]!,
    oreShare: Number(values["ore-share"]),
    ...(values["found-tier"] === "" ? {} : { foundTier: values["found-tier"]!.split(",").map(Number) }),
    start: values.start!.split(",").filter(Boolean),
  };
  const seeds = seedsOf(values.seeds as never, Number(values.runs), Number(values.from));
  const workers = Math.min(2, Math.max(1, Number(values.workers)));
  const t0 = performance.now();
  const rows: RunRow[] = [];
  const parts = Array.from({ length: workers }, (_, w) => seeds.filter((_, i) => i % workers === w));
  await Promise.all(
    parts.map(
      (part) =>
        new Promise<void>((res, rej) => {
          const w = new Worker(new URL(import.meta.url), { workerData: { driveJob: { policy, seeds: part } satisfies Job } });
          w.on("message", (m: RunRow | null) => (m === null ? (void w.terminate(), res()) : rows.push(m)));
          w.on("error", rej);
        }),
    ),
  );
  const wall = (performance.now() - t0) / 1000;
  const out = resolve(values.out!);
  mkdirSync(out, { recursive: true });
  rows.sort((a, b) => seeds.indexOf(a.seed) - seeds.indexOf(b.seed));
  writeFileSync(resolve(out, `${policy.name}.jsonl`), rows.map((r) => JSON.stringify(r)).join("\n") + "\n");
  const won = rows.filter((r) => r.result === "won").length;
  const lastAct = (r: RunRow) => r.fights.at(-1)?.c ?? "?";
  const deaths = new Map<string, number>();
  for (const r of rows) if (r.result !== "won") deaths.set(lastAct(r), (deaths.get(lastAct(r)) ?? 0) + 1);
  console.log(`${policy.name}: ${policy.difficulty}, ${rows.length} runs (${values.seeds}[${values.from}..${Number(values.from) + rows.length})), won ${won} (${((100 * won) / rows.length).toFixed(1)}%); ${wall.toFixed(1)} s on ${workers} threads`);
  console.log(`  ended at: ${[...deaths].sort((a, b) => b[1] - a[1]).map(([c, n]) => `${c} ${n}`).join(", ")}`);
  writeFileSync(resolve(out, `${policy.name}.meta.json`), JSON.stringify({ policy, seeds: { pool: values.seeds, from: Number(values.from), runs: rows.length }, wallSeconds: wall, won }, null, 1));
}
