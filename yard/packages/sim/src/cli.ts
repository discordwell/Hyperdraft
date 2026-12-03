// Flags shared by bin/sim-runs.ts and bin/sim-ab.ts.
//
//   --bot random|greedy|t2|c3|p4   the bot (default t2; p4 is T2 with the lookahead run policy)
//   --runs N                    runs (default 100)
//   --seeds dev|confirm|frozen  the seed pool (default dev); --from K starts K seeds in
//   --tuning path=value         a tuning override, repeatable (draw=6, hunch.threshold=3, floor=null)
//   --content path=value        a content override, repeatable (cards.jab.base.cost=0)
//   --archetype boot|lens|lips|key|book   archetype-forced
//   --omit id / --prefer id     never / always take a card or relic, repeatable
//   --fallible EPS              pick among plans within EPS of the best (keyed roll)
//   --beam N --max-nodes N --samples N   T2's search numbers
//   --exact-scry 0|1            place scries by expectimax over the unseen pile (Fork 10's alternative)
//   --rollouts N                C3's skill dial
//   --eval path=N               an EVAL_WEIGHTS override, repeatable (enemyHp=0.5, enemyStatus.grit=-2)
//   --run name=N                a RUN_WEIGHTS override, repeatable (skipBelow=3)
//   --la-samples N --la-horizon N --la-boss 0|1 --la-beam N --la-nodes N   P4's lookahead numbers
//   --hard                      Hard difficulty
//   --workers N                 threads (default: cores - 1; 0 runs on this thread)
//   --task-size N               seeds per task (default 100)
//   --out PATH                  where the JSON goes
//   --tier0 off|on|deep         Tier 0 checks on every step (default off; deep adds the event fold and JSON round trip)

import type { Difficulty } from "@yard/core";
import type { BotKind, BotSpec } from "./task.ts";
import { isArchetype } from "./task.ts";
import type { Override, Overrides } from "./overrides.ts";
import { parseNumber, parseOverride } from "./overrides.ts";
import type { PoolName } from "./seeds.ts";
import { isPoolName } from "./seeds.ts";
import { defaultWorkers } from "./pool.ts";

export type Config = {
  readonly spec: BotSpec;
  readonly overrides: Overrides;
  readonly difficulty: Difficulty;
};

export type RunFlags = Config & {
  readonly runs: number;
  readonly pool: PoolName;
  readonly from: number;
  readonly workers: number;
  readonly taskSize: number;
  readonly out: string | null;
  readonly tier0: "off" | "on" | "deep";
};

const BOTS: readonly BotKind[] = ["random", "greedy", "t2", "c3", "p4"];

function int(flag: string, v: string | undefined): number {
  const n = Number(v);
  if (v === undefined || !Number.isInteger(n) || n < 0) throw new Error(`${flag} needs a whole number, got ${v}`);
  return n;
}

/** Parses the flags. Unknown flags are an error, so a typo never runs the default by accident. */
export function parseFlags(argv: readonly string[]): RunFlags {
  let bot: BotKind = "t2";
  let runs = 100;
  let pool: PoolName = "dev";
  let from = 0;
  let workers = defaultWorkers();
  let taskSize = 100;
  let out: string | null = null;
  let tier0: RunFlags["tier0"] = "off";
  let difficulty: Difficulty = "regular";
  const tuning: Override[] = [];
  const content: Override[] = [];
  const omit: string[] = [];
  const prefer: string[] = [];
  let archetype: BotSpec["archetype"];
  let fallible: BotSpec["fallible"];
  const t2: { beam?: number; maxNodes?: number; chanceSamples?: number; exactScry?: boolean } = {};
  let rollouts: number | undefined;
  const evalW: Record<string, number> = {};
  const runW: Record<string, number> = {};
  const la: { samples?: number; horizon?: number; boss?: boolean; rollout?: { beam?: number; maxNodes?: number } } = {};
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i]!;
    const next = (): string => {
      const v = argv[++i];
      if (v === undefined) throw new Error(`${flag} needs a value`);
      return v;
    };
    switch (flag) {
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
      case "--tuning":
        tuning.push(parseOverride(next()));
        break;
      case "--content":
        content.push(parseOverride(next()));
        break;
      case "--archetype": {
        const v = next();
        if (!isArchetype(v)) throw new Error("--archetype must be boot, lens, lips, key or book");
        archetype = v;
        break;
      }
      case "--omit":
        omit.push(next());
        break;
      case "--prefer":
        prefer.push(next());
        break;
      case "--fallible":
        fallible = { epsilon: Number(next()), salt: 17 };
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
      case "--rollouts":
        rollouts = int(flag, next());
        break;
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
  const spec: BotSpec = {
    bot,
    ...(archetype === undefined ? {} : { archetype }),
    ...(omit.length === 0 ? {} : { omit }),
    ...(prefer.length === 0 ? {} : { prefer }),
    ...(fallible === undefined ? {} : { fallible }),
    ...(Object.keys(t2).length === 0 ? {} : { t2 }),
    ...(rollouts === undefined ? {} : { rollouts }),
    ...(Object.keys(evalW).length === 0 ? {} : { eval: evalW }),
    ...(Object.keys(runW).length === 0 ? {} : { run: runW }),
    ...(Object.keys(la).length === 0 ? {} : { lookahead: la }),
  };
  return { spec, overrides: { tuning, content }, difficulty, runs, pool, from, workers, taskSize, out, tier0 };
}

/** Splits a quoted flag string ("--bot t2 --tuning draw=6") into argv. */
export function splitFlags(s: string): string[] {
  return s.trim().split(/\s+/).filter((x) => x.length > 0);
}

export function describeSpec(c: Config): string {
  const s = c.spec;
  const parts: string[] = [s.bot];
  if (s.archetype !== undefined) parts.push(`archetype=${s.archetype}`);
  if (s.omit !== undefined) parts.push(`omit=${s.omit.join(",")}`);
  if (s.prefer !== undefined) parts.push(`prefer=${s.prefer.join(",")}`);
  if (s.fallible !== undefined) parts.push(`fallible=${s.fallible.epsilon}`);
  if (s.t2 !== undefined) parts.push(Object.entries(s.t2).map(([k, v]) => `${k}=${v}`).join(","));
  if (s.rollouts !== undefined) parts.push(`rollouts=${s.rollouts}`);
  for (const [k, v] of Object.entries(s.eval ?? {})) parts.push(`eval.${k}=${v}`);
  for (const [k, v] of Object.entries(s.run ?? {})) parts.push(`run.${k}=${v}`);
  if (s.lookahead !== undefined) parts.push(`lookahead=${JSON.stringify(s.lookahead)}`);
  for (const t of c.overrides.tuning) parts.push(`tuning.${t.path.join(".")}=${JSON.stringify(t.value)}`);
  for (const t of c.overrides.content) parts.push(`${t.path.join(".")}=${JSON.stringify(t.value)}`);
  if (c.difficulty === "hard") parts.push("hard");
  return parts.join(" ");
}
