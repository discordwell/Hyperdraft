// Flags shared by bin/sim-runs.ts, bin/sim-ab.ts, bin/fights.ts and the other sim commands.
//
//   --skill expert|mid|newcomer|greedy   a named skill from SKILLS below, spelled out in place (later flags win)
//   --bot random|greedy|t2|c3|p4   the bot (default t2; p4 is T2 with the lookahead run policy)
//   --runs N                    runs (default 100)
//   --seeds dev|confirm|frozen  the seed pool (default dev); --from K starts K seeds in
//   --tuning path=value         a tuning override, repeatable (draw=6, hunch.threshold=3, floor=null)
//   --content path=value        a content override, repeatable (cards.jab.base.cost=0)
//   --relic id                  hold the relic from the run's start, repeatable
//   --card id                   add the card to the starting deck, repeatable
//   --archetype boot|lens|lips|key|book   archetype-forced
//   --omit id / --prefer id     never / always take a card or relic, repeatable
//   --fallible EPS              pick among plans within EPS of the best (keyed roll)
//   --beam N --max-nodes N --samples N   T2's search numbers
//   --exact-scry 0|1            place scries by expectimax over the unseen pile (Fork 10's alternative)
//   --chance-shrink X           standard errors taken off a chance play's sampled mean (0: the mean)
//   --habit-samples N           samples a Habit in hand is tried on to value it in play (0: no value)
//   --rollouts N                C3's skill dial
//   --eval path=N               an EVAL_WEIGHTS override, repeatable (enemyHp=0.5, enemyStatus.grit=-2)
//   --run name=N                a run policy weight override, repeatable (study=4)
//   --policy PATH|NAME          play by this run policy table (one `pnpm sim:fit` wrote, or a name in policy/: prior) in place of policy/run-policy.json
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
  /** The last `--skill` named, or null. */
  readonly skill: SkillName | null;
};

const BOTS: readonly BotKind[] = ["random", "greedy", "t2", "c3", "p4"];

/**
 * The named skills every sim command reads with `--skill`, so a new
 * calibration changes this table and nothing else. `provisional` marks a
 * skill whose flags are known to be stale.
 */
export const SKILLS = {
  expert: { flags: "--bot t2", provisional: false },
  mid: { flags: "--bot t2 --fallible 10", provisional: false },
  // The sim diagnosis's N4 (act1-diagnosis-sim.md section 1), calibrated before the plan cache made the
  // fallible dial stronger (fixes-check.md section 5) and missing the players' Big Sal turns and card picks.
  // It plays by the prior table (policy/prior.json, close to the scorer it was calibrated with), Study's term set
  // so it Studies about twice a run as before (dev[0..100): won 97 against 95, Study 1.86 against 2.06, but
  // Rest 0.02 and the Fence 0.05 against 0.45 and 0.95). On the refit table the same dial wins 100 of 100, so it
  // waits for its recalibration there (bots-scorer notes, 2026-12-04).
  newcomer: { flags: "--bot t2 --fallible 4 --policy prior --run study=0 --run rest=20", provisional: true },
  greedy: { flags: "--bot greedy", provisional: false },
} as const satisfies Record<string, { readonly flags: string; readonly provisional: boolean }>;

export type SkillName = keyof typeof SKILLS;

function isSkill(s: string): s is SkillName {
  return Object.hasOwn(SKILLS, s);
}

function int(flag: string, v: string | undefined): number {
  const n = Number(v);
  if (v === undefined || !Number.isInteger(n) || n < 0) throw new Error(`${flag} needs a whole number, got ${v}`);
  return n;
}

/** Parses the flags. Unknown flags are an error, so a typo never runs the default by accident. */
export function parseFlags(argv0: readonly string[]): RunFlags {
  const argv = [...argv0];
  let skill: SkillName | null = null;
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
  const relics: string[] = [];
  const cards: string[] = [];
  const omit: string[] = [];
  const prefer: string[] = [];
  let archetype: BotSpec["archetype"];
  let fallible: BotSpec["fallible"];
  const t2: { beam?: number; maxNodes?: number; chanceSamples?: number; exactScry?: boolean; chanceShrink?: number; habitSamples?: number } = {};
  let rollouts: number | undefined;
  const evalW: Record<string, number> = {};
  const runW: Record<string, number> = {};
  let policy: string | undefined;
  const la: { samples?: number; horizon?: number; boss?: boolean; rollout?: { beam?: number; maxNodes?: number } } = {};
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i]!;
    const next = (): string => {
      const v = argv[++i];
      if (v === undefined) throw new Error(`${flag} needs a value`);
      return v;
    };
    switch (flag) {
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
      case "--tuning":
        tuning.push(parseOverride(next()));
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
    ...(policy === undefined ? {} : { policy }),
    ...(Object.keys(la).length === 0 ? {} : { lookahead: la }),
  };
  return { spec, overrides: { tuning, content, ...(relics.length === 0 ? {} : { relics }), ...(cards.length === 0 ? {} : { cards }) }, difficulty, runs, pool, from, workers, taskSize, out, tier0, skill };
}

/** Splits a quoted flag string ("--bot t2 --tuning draw=6") into argv. */
export function splitFlags(s: string): string[] {
  return s.trim().split(/\s+/).filter((x) => x.length > 0);
}

export function describeSpec(c: Config & { readonly skill?: SkillName | null }): string {
  const s = c.spec;
  const parts: string[] = [];
  if (c.skill !== undefined && c.skill !== null) parts.push(`${c.skill}${SKILLS[c.skill].provisional ? " (provisional)" : ""}:`);
  parts.push(s.bot);
  if (s.archetype !== undefined) parts.push(`archetype=${s.archetype}`);
  if (s.omit !== undefined) parts.push(`omit=${s.omit.join(",")}`);
  if (s.prefer !== undefined) parts.push(`prefer=${s.prefer.join(",")}`);
  if (s.fallible !== undefined) parts.push(`fallible=${s.fallible.epsilon}`);
  if (s.t2 !== undefined) parts.push(Object.entries(s.t2).map(([k, v]) => `${k}=${v}`).join(","));
  if (s.rollouts !== undefined) parts.push(`rollouts=${s.rollouts}`);
  for (const [k, v] of Object.entries(s.eval ?? {})) parts.push(`eval.${k}=${v}`);
  for (const [k, v] of Object.entries(s.run ?? {})) parts.push(`run.${k}=${v}`);
  if (s.policy !== undefined) parts.push(`policy=${s.policy}`);
  if (s.lookahead !== undefined) parts.push(`lookahead=${JSON.stringify(s.lookahead)}`);
  for (const t of c.overrides.tuning) parts.push(`tuning.${t.path.join(".")}=${JSON.stringify(t.value)}`);
  for (const t of c.overrides.content) parts.push(`${t.path.join(".")}=${JSON.stringify(t.value)}`);
  for (const r of c.overrides.relics ?? []) parts.push(`relic=${r}`);
  for (const x of c.overrides.cards ?? []) parts.push(`card=${x}`);
  if (c.difficulty === "hard") parts.push("hard");
  return parts.join(" ");
}
