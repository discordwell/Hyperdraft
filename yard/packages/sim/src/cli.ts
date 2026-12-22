// Flags shared by bin/sim-runs.ts, bin/sim-ab.ts, bin/fights.ts and the other sim commands.
//
//   --game ID                   the game, by its manifest yard/games/ID/game.json (default four-dollars)
//   --skill expert|mid|newcomer|careless|greedy   a named skill from SKILLS below, spelled out in place (later flags win)
//   --bot random|greedy|t2|c3|p4|rs   the bot (default t2; p4 is T2 with the lookahead run policy; rs is T2 with the route by the route chain on trials)
//   --runs N                    runs (default 100)
//   --seeds dev|confirm|frozen  the seed pool (default dev); --from K starts K seeds in
//   --variant NAME              play the game under its variant (loose, extra-loose; BRIEF 5.11; core variant.ts), before any override
//   --tuning NAME               the same as --variant NAME (the variants' older name)
//   --tuning path=value         a tuning override, repeatable (draw=6, hunch.threshold=3, floor=null)
//   --content path=value        a content override, repeatable (cards.jab.base.cost=0)
//   --relic id                  hold the relic from the run's start, repeatable
//   --card id                   add the card to the starting deck, repeatable
//   --archetype boot|lens|lips|key|book   archetype-forced
//   --line LINE|even            a line arm: the line's cards first (run weights home, off; neutral for a card of no line;
//                               defaults in run-policy.ts LINE_WEIGHTS),
//                               or the deck's lines kept even (even); the game's lines (Her Mark: bruiser, legwork,
//                               grifter, fixer, scholar). Not with --archetype
//   --omit id / --prefer id     never / always take a card or relic, repeatable
//   --upgrade-first x           Study upgrades these first: a card id or a card type (attack), repeatable
//   --fallible EPS              pick among plans within EPS of the best (keyed roll)
//   --run-temp T                on card rewards and board days, take an option with probability proportional to exp(score / T) (keyed roll; 0 takes the best)
//   --route random              on a map (core run/map.ts), go on along a path at random, everything else as the bot would (route-gain.ts)
//   --route priced --route-numbers FILE   its way to the hard fights chosen by their price, on a map or a lead board
//                               (route-price.ts `ROUTES`; rests: it rests where the way on needs it, and only there;
//                               priced-rests: both); FILE holds the player's own numbers on the build (bin/route-numbers.ts)
//   --habits bold               a strong person's habits on top of the player the other flags name (habits.ts): at a rest it makes
//                               cards better, it takes a hard fight over an easier way, it takes every gift with a catch
//   --habits full               all of that person's habits, on a map or a board of leads: those three at a person's shares,
//                               some card rewards passed, and a foe's own rule not known in the first fight against it
//   --salt N                    the salt of the fallible, run-spread and full habits' rolls (default 17), so one seed plays many ways
//   --beam N --max-nodes N --samples N   T2's search numbers
//   --exact-scry 0|1            answer a scry by trying every answer of up to 7 cards (Fork 10's alternative)
//   --probes 0|1                where the module grows its rows: the kill probe and the loss plateau's ranking (HT-a; off by default)
//   --distinct 0|1              a depth's beam keeps one node of each outcome, not the same cards in other orders (T5-search-order; off by default)
//   --max-steps N               engine steps one decision's search may make before it returns its best plan so far (harness unit ID; unbounded by default)
//   --chance-shrink X           standard errors taken off a chance play's sampled mean (0: the mean)
//   --habit-samples N           samples a Habit in hand is tried on to value it in play (0: no value)
//   --rollouts N                C3's skill dial
//   --boss-c3 W,R,H             a boss's fight played by C3 with W candidates, R rollouts each, H turns on (bots.ts BossSearchBot)
//   --eval path=N               an EVAL_WEIGHTS override, repeatable (enemyHp=0.5, enemyStatus.grit=-2)
//   --run name=N                a run policy weight override, repeatable (study=4)
//   --policy PATH|NAME          play by this run policy table (one `pnpm sim:fit` wrote, or a name in policy/: prior) in place of policy/run-policy.json
//   --la-samples N --la-horizon N --la-boss 0|1 --la-beam N --la-nodes N --la-chance N   P4's lookahead numbers (and the fit's rollouts')
//   --la-kinds card,relic,board,fence,hub   the run decisions P4 makes by lookahead (default all; hub: a module's act between fights)
//   --rs-samples N --rs-gain-samples N --rs-relics N --rs-cache 0|1   the run search's numbers (run-search.ts RunSearchParams)
//   --hard                      Hard difficulty
//   --workers N                 threads (default: the fast cores less 4, pool.ts defaultWorkers; 0 runs on this thread)
//   --task-size N               seeds per task (default: about four tasks a worker, at most 100)
//   --out PATH                  where the JSON goes
//   --tier0 off|on|deep         Tier 0 checks on every step (default off; deep adds the event fold and JSON round trip)
//   --runlog DIR                write each run's log to DIR/<run id>.jsonl (BRIEF 5.13; read with pnpm sim:runlog)

import type { Difficulty, Game, Manifest } from "@yard/core";
import { DEFAULT_GAME, ManifestError, onCore, packUrl, readManifest } from "../../core/node/manifest.ts";
import type { BotKind, BotSpec, GameRef } from "./task.ts";
import { isArchetype } from "./task.ts";
import type { Override, Overrides } from "./overrides.ts";
import { parseNumber, parseOverride } from "./overrides.ts";
import type { PoolName } from "./seeds.ts";
import { isPoolName } from "./seeds.ts";
import { defaultWorkers } from "./pool.ts";
import { BENCH } from "./bench.ts";
import type { HabitsName } from "./habits.ts";
import { HABITS, isHabits } from "./habits.ts";
import type { RouteName, RouteNumbers } from "./route-price.ts";
import { ROUTES, isRoute, numbersName, readRouteNumbers } from "./route-price.ts";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { DraftSpec } from "./drafter.ts";
import type { RunKind } from "./lookahead.ts";
import { RUN_KINDS } from "./lookahead.ts";

export type Config = {
  readonly spec: BotSpec;
  readonly overrides: Overrides;
  readonly difficulty: Difficulty;
};

export type RunFlags = Config & {
  /** The game the tasks load, from its manifest (`--game`), and its id. */
  readonly game: GameRef;
  readonly gameId: string;
  readonly runs: number;
  readonly pool: PoolName;
  readonly from: number;
  readonly workers: number;
  readonly taskSize: number;
  readonly out: string | null;
  readonly tier0: "off" | "on" | "deep";
  /** Where each run's log goes (--runlog), or null. */
  readonly runlog: string | null;
  /** The last `--skill` named, or null. */
  readonly skill: SkillName | null;
};

const BOTS: readonly BotKind[] = ["random", "greedy", "t2", "c3", "p4", "first", "rs"];

/**
 * The named skills every sim command reads with `--skill`, so a new
 * calibration changes this table and nothing else. Each is fitted to what its
 * comment says; the measurements behind them are in
 * notes/bots-calibrate.notes.md (2026-12-04), with each preset's Act 1
 * baseline on dev[0..500) and confirm[0..200).
 */
export const SKILLS = {
  // The strongest bot: T2's turn search (EVAL_WEIGHTS tuned on fights) with the run policy `pnpm sim:fit` fitted
  // to lookahead labels (policy/run-policy.json). The bible's expert targets read off it. A boss's fight it plays by C3
  // (4 candidates, 6 rollouts each, 4 turns on): a one-turn leaf misses a boss's threat that comes after the next enemy
  // turn (the check of Her Mark 5, 2026-12-12: at Mayor Hale the rollout player paid 6.1 HP less a fight on 56 confirm
  // boards). These numbers kept most of that (-5.3 HP on 25 of them) at about three times T2's time a boss's fight.
  expert: { flags: "--bot t2 --boss-c3 4,6,4" },
  // The expert's run policy with the fight dial at 10: a near-best turn plan at random within 10 HP-equivalents.
  // Fitted to nothing; the dial's middle, which the forks use as their second policy. It drafts and spends its
  // days like the expert, so it plans well and fights loosely.
  mid: { flags: "--bot t2 --fallible 10" },
  // The model players of playtests/pilot-1 (14 counted runs, players/pilot-1.json): the run policy table and its
  // spread fitted by conditional logit to their own card rewards and board days (pnpm sim:calibrate --fit), and the
  // fight dial (fallible) and their rush at the case's named enemy (eval defeatTarget) fitted by playing their own
  // seeds with many salts against their survival, HP and turns at each fight (pnpm sim:calibrate).
  // UNCALIBRATED since encounter v2 (game2-players, 2026-12-04): the players played the old rules, and their dial and
  // rush were never read again against them; its table is refit to their screens by its own command whenever the
  // features change. A weaker player to read skill against, never a dial to tune to.
  newcomer: { flags: "--bot t2 --fallible 7 --eval defeatTarget=0.6 --policy newcomer --run-temp 4" },
  // The newcomer's draft and days with twice its fight dial: a player who fights worse than the model players.
  // Fitted to nothing; a floor below the newcomer.
  careless: { flags: "--bot t2 --fallible 14 --eval defeatTarget=0.6 --policy newcomer --run-temp 4" },
  // G1: one play at a time by the same leaf, with the expert's run policy. The old newcomer proxy.
  greedy: { flags: "--bot greedy" },
} as const satisfies Record<string, { readonly flags: string }>;

export type SkillName = keyof typeof SKILLS;

function isSkill(s: string): s is SkillName {
  return Object.hasOwn(SKILLS, s);
}

function int(flag: string, v: string | undefined): number {
  const n = Number(v);
  if (v === undefined || !Number.isInteger(n) || n < 0) throw new Error(`${flag} needs a whole number, got ${v}`);
  return n;
}

const manifests = new Map<string, Manifest>();

/** A game's manifest, read once a thread (parseFlags runs for every bot a trace or a digest builds). */
export function manifestOf(id: string): Manifest {
  let m = manifests.get(id);
  if (m === undefined) manifests.set(id, (m = readManifest(id)));
  return m;
}

/** Where a task's worker finds the game the manifest names. */
export const gameRefOf = (m: Manifest): GameRef => ({ module: packUrl(onCore(m)), export: m.pack.export });

/** Parses the flags. Unknown flags are an error, so a typo never runs the default by accident. */
export function parseFlags(argv0: readonly string[]): RunFlags {
  const argv = [...argv0];
  let gameId: string | null = null;
  let skill: SkillName | null = null;
  let bot: BotKind = "t2";
  let runs = 100;
  let pool: PoolName = "dev";
  let from = 0;
  let workers = defaultWorkers();
  let taskSize: number | null = null;
  let out: string | null = null;
  let tier0: RunFlags["tier0"] = "off";
  let runlog: string | null = null;
  let difficulty: Difficulty = "regular";
  let named: string | undefined;
  const tuning: Override[] = [];
  const content: Override[] = [];
  const relics: string[] = [];
  const cards: string[] = [];
  const omit: string[] = [];
  const prefer: string[] = [];
  const upgradeFirst: string[] = [];
  let archetype: BotSpec["archetype"];
  let line: string | undefined;
  let fallible: BotSpec["fallible"];
  let runTemp: number | undefined;
  let route: "random" | RouteName | undefined;
  let routeNumbers: RouteNumbers | undefined;
  let habits: HabitsName | undefined;
  let salt = 17;
  let draft: DraftSpec | undefined;
  const t2: { beam?: number; maxNodes?: number; chanceSamples?: number; exactScry?: boolean; chanceShrink?: number; habitSamples?: number; probes?: boolean; distinct?: boolean; maxSteps?: number } = {};
  let rollouts: number | undefined;
  let bossC3: { readonly width: number; readonly rollouts: number; readonly horizon: number } | undefined;
  const evalW: Record<string, number> = {};
  const runW: Record<string, number> = {};
  let policy: string | undefined;
  const la: { samples?: number; horizon?: number; boss?: boolean; rollout?: { beam?: number; maxNodes?: number; chanceSamples?: number }; kinds?: RunKind[] } = {};
  const rs: { samples?: number; gainSamples?: number; relics?: number; cache?: boolean } = {};
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i]!;
    const next = (): string => {
      const v = argv[++i];
      if (v === undefined) throw new Error(`${flag} needs a value`);
      return v;
    };
    switch (flag) {
      case "--game": {
        const v = next();
        // A second --game (in an arm of sim:ab, say) that names another game is an error, never the last one silently.
        if (gameId !== null && gameId !== v) throw new ManifestError(`--game is given twice: ${gameId}, ${v}`);
        gameId = v;
        break;
      }
      case "--skill": {
        const v = next();
        if (!isSkill(v)) throw new Error(`--skill must be one of ${Object.keys(SKILLS).join(", ")}`);
        skill = v;
        // Spelled out in place, so the flags after it win.
        argv.splice(i + 1, 0, ...splitFlags(SKILLS[v].flags));
        break;
      }
      case "--bot": {
        const v = next();
        if (!(BOTS as readonly string[]).includes(v)) throw new Error(`--bot must be one of ${BOTS.join(", ")}`);
        bot = v as BotKind;
        break;
      }
      case "--runs":
        runs = int(flag, next());
        break;
      case "--seeds": {
        const v = next();
        if (!isPoolName(v)) throw new Error("--seeds must be dev, confirm or frozen");
        pool = v;
        break;
      }
      case "--from":
        from = int(flag, next());
        break;
      case "--tuning": {
        // A bare name picks a named tuning (core tunings.ts); path=value overrides one of content.tuning's numbers.
        const v = next();
        if (v.includes("=")) tuning.push(parseOverride(v));
        else named = v;
        break;
      }
      case "--variant":
        // BUILD.md V1: the game's variant by name, as the client's ?variant= and `pnpm play --variant` take it.
        named = next();
        break;
      case "--content":
        content.push(parseOverride(next()));
        break;
      case "--relic":
        relics.push(next());
        break;
      case "--card":
        cards.push(next());
        break;
      case "--archetype": {
        const v = next();
        if (!isArchetype(v)) throw new Error("--archetype must be boot, lens, lips, key or book");
        archetype = v;
        break;
      }
      case "--line":
        line = next();
        break;
      case "--omit":
        omit.push(next());
        break;
      case "--prefer":
        prefer.push(next());
        break;
      case "--upgrade-first":
        upgradeFirst.push(next());
        break;
      case "--fallible":
        fallible = { epsilon: Number(next()), salt: 17 };
        break;
      case "--run-temp": {
        const v = Number(next());
        if (!Number.isFinite(v) || v < 0) throw new Error("--run-temp needs a number of 0 or more");
        runTemp = v;
        break;
      }
      case "--route": {
        const v = next();
        if (v !== "random" && !isRoute(v)) throw new Error(`--route takes random, ${Object.keys(ROUTES).join(", ")}`);
        route = v;
        break;
      }
      case "--route-numbers":
        routeNumbers = readRouteNumbers(readFileSync(resolve(next()), "utf8"));
        break;
      case "--habits": {
        const v = next();
        if (!isHabits(v)) throw new Error(`--habits takes ${Object.keys(HABITS).join(", ")}`);
        habits = v;
        break;
      }
      case "--salt":
        salt = int(flag, next());
        break;
      case "--draft":
        draft = parseDraft(next());
        break;
      case "--beam":
        t2.beam = int(flag, next());
        break;
      case "--max-nodes":
        t2.maxNodes = int(flag, next());
        break;
      case "--samples":
        t2.chanceSamples = int(flag, next());
        break;
      case "--exact-scry":
        t2.exactScry = int(flag, next()) !== 0;
        break;
      case "--probes":
        t2.probes = int(flag, next()) !== 0;
        break;
      case "--distinct":
        t2.distinct = int(flag, next()) !== 0;
        break;
      case "--max-steps":
        t2.maxSteps = int(flag, next());
        if (t2.maxSteps < 1) throw new Error("--max-steps needs a whole number of 1 or more");
        break;
      case "--chance-shrink": {
        const v = Number(next());
        if (!Number.isFinite(v) || v < 0) throw new Error("--chance-shrink needs a number of 0 or more");
        t2.chanceShrink = v;
        break;
      }
      case "--habit-samples":
        t2.habitSamples = int(flag, next());
        break;
      case "--rollouts":
        rollouts = int(flag, next());
        break;
      case "--boss-c3": {
        const v = next();
        const n = (v ?? "").split(",").map((x) => int(flag, x));
        if (n.length !== 3 || n.some((x) => x < 1)) throw new Error(`--boss-c3 needs W,R,H, each 1 or more, got ${v}`);
        bossC3 = { width: n[0]!, rollouts: n[1]!, horizon: n[2]! };
        break;
      }
      case "--eval": {
        const [k, v] = parseNumber(next());
        evalW[k] = v;
        break;
      }
      case "--run": {
        const [k, v] = parseNumber(next());
        runW[k] = v;
        break;
      }
      case "--policy":
        policy = next();
        break;
      case "--la-samples":
        la.samples = Math.max(1, int(flag, next()));
        break;
      case "--la-horizon":
        la.horizon = int(flag, next());
        break;
      case "--la-boss":
        la.boss = int(flag, next()) !== 0;
        break;
      case "--la-beam":
        la.rollout = { ...la.rollout, beam: Math.max(1, int(flag, next())) };
        break;
      case "--la-nodes":
        la.rollout = { ...la.rollout, maxNodes: Math.max(1, int(flag, next())) };
        break;
      case "--la-chance":
        la.rollout = { ...la.rollout, chanceSamples: Math.max(0, int(flag, next())) };
        break;
      case "--la-kinds": {
        const kinds = next().split(",").filter(Boolean);
        const bad = kinds.filter((k) => !(RUN_KINDS as readonly string[]).includes(k));
        if (bad.length > 0) throw new Error(`--la-kinds takes ${RUN_KINDS.join(", ")}; not ${bad.join(", ")}`);
        la.kinds = kinds as RunKind[];
        break;
      }
      case "--rs-samples":
        rs.samples = Math.max(1, int(flag, next()));
        break;
      case "--rs-gain-samples":
        rs.gainSamples = Math.max(1, int(flag, next()));
        break;
      case "--rs-relics":
        rs.relics = int(flag, next());
        break;
      case "--rs-cache":
        rs.cache = int(flag, next()) !== 0;
        break;
      case "--hard":
        difficulty = "hard";
        break;
      case "--workers":
        workers = int(flag, next());
        break;
      case "--task-size":
        taskSize = Math.max(1, int(flag, next()));
        break;
      case "--out":
        out = next();
        break;
      case "--runlog":
        runlog = next();
        break;
      case "--tier0": {
        const v = next();
        if (v !== "off" && v !== "on" && v !== "deep") throw new Error("--tier0 must be off, on or deep");
        tier0 = v;
        break;
      }
      default:
        throw new Error(`unknown flag ${flag}`);
    }
  }
  if (line !== undefined && archetype !== undefined) throw new Error("--line and --archetype each set the arm a run drafts by: give one");
  const priced = route === undefined || route === "random" || routeNumbers === undefined ? undefined : { route, numbers: routeNumbers };
  if (priced === undefined && (routeNumbers !== undefined || (route !== undefined && route !== "random"))) throw new Error(`--route ${Object.keys(ROUTES).join(" or ")} and --route-numbers FILE go together (bin/route-numbers.ts writes the file)`);
  const spec: BotSpec = {
    bot,
    ...(archetype === undefined ? {} : { archetype }),
    ...(line === undefined ? {} : { line }),
    ...(omit.length === 0 ? {} : { omit }),
    ...(prefer.length === 0 ? {} : { prefer }),
    ...(upgradeFirst.length === 0 ? {} : { upgradeFirst }),
    ...(fallible === undefined ? {} : { fallible: { ...fallible, salt } }),
    ...(runTemp === undefined || runTemp === 0 ? {} : { spread: { temp: runTemp, salt } }),
    ...(route === "random" ? { route: { salt } } : {}),
    ...(priced === undefined ? {} : { priced }),
    ...(habits === undefined ? {} : { habits, ...(habits === "full" && salt !== 17 ? { habitsSalt: salt } : {}) }),
    ...(Object.keys(t2).length === 0 ? {} : { t2 }),
    ...(rollouts === undefined ? {} : { rollouts }),
    ...(bossC3 === undefined ? {} : { bossC3 }),
    ...(Object.keys(evalW).length === 0 ? {} : { eval: evalW }),
    ...(Object.keys(runW).length === 0 ? {} : { run: runW }),
    ...(policy === undefined ? {} : { policy }),
    ...(Object.keys(la).length === 0 ? {} : { lookahead: la }),
    ...(Object.keys(rs).length === 0 ? {} : { runSearch: rs }),
    ...(draft === undefined ? {} : { draft: draft.kind === "random" ? { ...draft, salt } : draft }),
  };
  const game = manifestOf(gameId ?? DEFAULT_GAME);
  if (routeNumbers !== undefined && routeNumbers.game !== game.id) throw new Error(`the route's numbers are ${routeNumbers.game}'s, and the game is ${game.id}`);
  return { game: gameRefOf(game), gameId: game.id, spec, overrides: { ...(named === undefined ? {} : { named }), tuning, content, ...(relics.length === 0 ? {} : { relics }), ...(cards.length === 0 ? {} : { cards }) }, difficulty, runs, pool, from, workers, taskSize: taskSize ?? defaultTaskSize(runs, workers), out, tier0, runlog, skill };
}

/**
 * `--draft`: who takes a card at a reward (drafter.ts). "none", "first", "random" (one in two) or "random:P" (P from 0
 * to 1), and "lift:PATH" (a census's lift table; "lift-any:PATH" reads one made on other content).
 */
export function parseDraft(v: string): DraftSpec {
  if (v === "none" || v === "first") return { kind: v };
  if (v === "random" || v.startsWith("random:")) {
    const take = v === "random" ? 0.5 : Number(v.slice("random:".length));
    if (!Number.isFinite(take) || take < 0 || take > 1) throw new Error(`--draft random:P needs P from 0 to 1, got ${v}`);
    return { kind: "random", take, salt: 17 };
  }
  if (v.startsWith("lift:")) return { kind: "lift", table: resolve(v.slice("lift:".length)) };
  if (v.startsWith("lift-any:")) return { kind: "lift", table: resolve(v.slice("lift-any:".length)), anyContent: true };
  throw new Error("--draft takes none, first, random, random:P, lift:PATH or lift-any:PATH");
}

/**
 * Seeds a task when `--task-size` is not given: about four tasks a worker, so every worker has work to the end (loops-
 * verify, 2026-12-05: at a fixed 100, 300 runs made 3 tasks and kept 3 of the default 8 workers busy, 153 s; at 10 a
 * task, 66 s, every table the same), and at most 100.
 */
export function defaultTaskSize(runs: number, workers: number): number {
  return Math.max(1, Math.min(100, Math.ceil(runs / (Math.max(1, workers) * 4))));
}

/** The STAND-IN bench's cases (bench.ts BENCH) the game's content lacks. */
export const benchLacks = (game: Game): string[] => BENCH.map((f) => f.case).filter((c) => !Object.hasOwn(game.content.cases, c));

/** A command that plays the STAND-IN bench refuses a game whose content lacks any of its cases, naming them. */
export function needBench(game: Game, gameId: string, what: string): void {
  const lacks = benchLacks(game);
  if (lacks.length > 0) throw new ManifestError(`${gameId} has no STAND-IN bench: its content lacks the bench's cases ${lacks.join(", ")}, and ${what} plays them`);
}

/** The arms of a paired command play one game: a pair across two games compares nothing. */
export function oneGame(arms: readonly { readonly gameId: string }[]): void {
  const ids = [...new Set(arms.map((a) => a.gameId))];
  if (ids.length > 1) throw new ManifestError(`the arms play different games (${ids.join(", ")}): give --game once, outside --a and --b`);
}

/** Splits a quoted flag string ("--bot t2 --tuning draw=6") into argv. */
export function splitFlags(s: string): string[] {
  return s.trim().split(/\s+/).filter((x) => x.length > 0);
}

export function describeSpec(c: Config & { readonly skill?: SkillName | null; readonly gameId?: string }): string {
  const s = c.spec;
  const parts: string[] = [];
  // The first game is the default and goes unnamed, so its labels read as they always did.
  if (c.gameId !== undefined && c.gameId !== DEFAULT_GAME) parts.push(`game=${c.gameId}`);
  if (c.skill !== undefined && c.skill !== null) parts.push(`${c.skill}:`);
  parts.push(s.bot);
  if (s.archetype !== undefined) parts.push(`archetype=${s.archetype}`);
  if (s.line !== undefined) parts.push(`line=${s.line}`);
  if (s.omit !== undefined) parts.push(`omit=${s.omit.join(",")}`);
  if (s.prefer !== undefined) parts.push(`prefer=${s.prefer.join(",")}`);
  if (s.upgradeFirst !== undefined) parts.push(`upgrade-first=${s.upgradeFirst.join(",")}`);
  if (s.fallible !== undefined) parts.push(`fallible=${s.fallible.epsilon}`);
  if (s.spread !== undefined) parts.push(`run-temp=${s.spread.temp}`);
  if (s.route !== undefined) parts.push("route=random");
  if (s.priced !== undefined) parts.push(`route=${s.priced.route}:${numbersName(s.priced.numbers)}`);
  if (s.habits !== undefined) parts.push(`habits=${s.habits}`);
  if (s.draft !== undefined) parts.push(`draft=${s.draft.kind === "random" ? `random:${s.draft.take}` : s.draft.kind}`);
  const salt = s.fallible?.salt ?? s.spread?.salt ?? s.habitsSalt;
  if (salt !== undefined && salt !== 17) parts.push(`salt=${salt}`);
  if (s.t2 !== undefined) parts.push(Object.entries(s.t2).map(([k, v]) => `${k}=${v}`).join(","));
  if (s.rollouts !== undefined) parts.push(`rollouts=${s.rollouts}`);
  if (s.bossC3 !== undefined) parts.push(`boss-c3=${s.bossC3.width},${s.bossC3.rollouts},${s.bossC3.horizon}`);
  for (const [k, v] of Object.entries(s.eval ?? {})) parts.push(`eval.${k}=${v}`);
  for (const [k, v] of Object.entries(s.run ?? {})) parts.push(`run.${k}=${v}`);
  if (s.policy !== undefined) parts.push(`policy=${s.policy}`);
  if (s.lookahead !== undefined) parts.push(`lookahead=${JSON.stringify(s.lookahead)}`);
  if (s.runSearch !== undefined) parts.push(`rs=${JSON.stringify(s.runSearch)}`);
  if (c.overrides.named !== undefined) parts.push(`tuning=${c.overrides.named}`);
  for (const t of c.overrides.tuning) parts.push(`tuning.${t.path.join(".")}=${JSON.stringify(t.value)}`);
  for (const t of c.overrides.content) parts.push(`${t.path.join(".")}=${JSON.stringify(t.value)}`);
  for (const r of c.overrides.relics ?? []) parts.push(`relic=${r}`);
  for (const x of c.overrides.cards ?? []) parts.push(`card=${x}`);
  if (c.difficulty === "hard") parts.push("hard");
  return parts.join(" ");
}
