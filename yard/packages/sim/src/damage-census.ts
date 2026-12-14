// The damage census (tune-damage-census, 2026-12-06; the owner, BRIEF 5.8: "even if I built a super-optimized deck,
// what would be my option for doing a big chunk of damage very quickly?"): what a build deals, turn by turn, and how it
// scales. `DamageLog` reads the same steps the fight log does (harness.ts onStep) and books, per fight: the turn's
// damage (every hit you landed on an enemy in your turn, Block and overkill included, and the enemy HP it took),
// Bleeding's ticks, the statuses you put on enemies, the hits that landed on an Exposed enemy, your Grit and the
// Bleeding on enemies as turns 3 and 6 started, the turn the case's largest enemy fell, and each card played and spent.
//
// Two jobs use it. `censusRuns` plays whole runs (a preset, or a forced build by --prefer and --upgrade-first) with the
// fight log beside it, and keeps each run's leaving build. `fightBuilds` plays builds into named cases from a fresh
// state at a given HP; with `fightOnly`, every symbol step asks 99, so no case can be cracked and a fight ends only by
// fighting: an ordinary case is passed when its room is cleared with no wave left (rule 181), and an elite or boss
// fight is stopped the moment its largest enemy falls (rule 182 never passes them), which is "how many turns to kill
// him when the bot is told to fight rather than crack".

import type { Action, CardId, CaseDef, CaseId, CaseTier, Difficulty, EncounterWay, EnemyId, EnemyUid, FlagId, Game, GameState, LogEntry, RelicId, RunState, StepGoals } from "@yard/core";
import { SCHEMA, caseDef, contentHash, createLog, finishEndedEncounters, initialRun, legalAction, observe, seed, startEncounter, step } from "@yard/core";
import type { Bot } from "./bots.ts";
import { FightLog } from "./fight-log.ts";
import type { FightRunRow } from "./fight-log.ts";
import type { StepSeen } from "./harness.ts";
import { playMeasuredRun } from "./harness.ts";
import { newStats } from "./metrics.ts";
import { mix, publicModel } from "./model.ts";
import type { Overrides } from "./overrides.ts";
import { NO_OVERRIDES, applyOverrides } from "./overrides.ts";
import type { BotSpec, GameRef } from "./task.ts";
import { loadGame, makeBot } from "./task.ts";

/** One fight as the damage census books it. Turn arrays are indexed from turn 1. */
export type DamageFight = {
  readonly case: string;
  readonly tier: CaseTier;
  readonly day: number;
  /** "killed": a fight-only elite or boss fight stopped as its largest enemy fell; "capped": the turn cap. */
  readonly result: "won" | "lost" | "killed" | "capped";
  readonly way: EncounterWay | null;
  readonly turns: number;
  readonly hpStart: number;
  readonly hpEnd: number;
  /** Each of your turns: your hits on enemies (Block and overkill included), and the enemy HP they took. */
  readonly hit: readonly number[];
  readonly hp: readonly number[];
  /** Enemy HP lost to Bleeding in the enemy turn after each of your turns. */
  readonly bleed: readonly number[];
  /** Stacks you put on enemies (cards, relics, Habits), by status. */
  readonly applied: { readonly exposed: number; readonly shaken: number; readonly bleeding: number };
  /** Your attack hits that landed on an Exposed enemy (rule 74 made each half again as large). */
  readonly onExposed: number;
  /** Your Grit, and the Bleeding on every enemy summed, as turns 3 and 6 started (null if the fight was over); your most Grit. */
  readonly gritAt: readonly [number | null, number | null];
  readonly bleedAt: readonly [number | null, number | null];
  readonly maxGrit: number;
  /** The case's largest enemy by HP, and the turn it was killed (null if it never was). */
  readonly main: string | null;
  readonly mainKill: number | null;
  /** Cards played and spent, by card id. */
  readonly played: Readonly<Record<string, number>>;
  readonly spent: Readonly<Record<string, number>>;
  /**
   * What the case's largest enemy and the Scene did (teeth, 2026-12-07: how often the boss's worst acts): each action
   * that ran, by id, the Scene's as `scene:<id>`; and the most Grit the largest enemy held.
   */
  readonly acts: Readonly<Record<string, number>>;
  readonly mainGrit: number;
};

type Open = {
  caseId: string;
  tier: CaseTier;
  day: number;
  hpStart: number;
  turn: number;
  hit: number[];
  hp: number[];
  bleed: number[];
  applied: { exposed: number; shaken: number; bleeding: number };
  onExposed: number;
  gritAt: [number | null, number | null];
  bleedAt: [number | null, number | null];
  grit: number;
  maxGrit: number;
  main: EnemyId | null;
  mainKill: number | null;
  units: Map<EnemyUid, { def: EnemyId; exposed: number }>;
  played: Record<string, number>;
  spent: Record<string, number>;
  acts: Record<string, number>;
  mainGrit: number;
  /** The intent each enemy (by uid) and the Scene (-1) shows now, null when it hesitates. */
  intents: Map<number, string | null>;
};

/** The case's largest enemy by base HP, over its first wave and every later one; null with none. */
export function mainEnemy(game: Game, caseId: string): EnemyId | null {
  const def = caseDef(game.content, caseId as CaseId);
  let best: EnemyId | null = null;
  let hp = -1;
  for (const slot of [...def.enemies, ...def.waves.flatMap((w) => w.enemies)]) {
    const e = game.content.enemies[slot.enemy];
    if (e !== undefined && e.hp > hp) {
      best = slot.enemy;
      hp = e.hp;
    }
  }
  return best;
}

const grow = (xs: number[], i: number): void => {
  while (xs.length <= i) xs.push(0);
};

export class DamageLog {
  private readonly game: Game;
  private open: Open | null = null;
  private fights: DamageFight[] = [];
  private hp = 0;
  private day = 0;

  constructor(game: Game) {
    this.game = game;
  }

  begin(): void {
    this.open = null;
    this.fights = [];
  }

  /** The fights booked since `begin`, an unfinished one closed as it stands with `result`. */
  finish(result: DamageFight["result"] = "capped", state: GameState | null = null): DamageFight[] {
    if (this.open !== null) this.close(result, null, state === null ? this.hp : state.run.hp);
    return this.fights;
  }

  /** The fight under way, if any: its largest enemy and the turn it fell. */
  current(): { readonly main: EnemyId | null; readonly mainKill: number | null; readonly turn: number } | null {
    return this.open === null ? null : { main: this.open.main, mainKill: this.open.mainKill, turn: this.open.turn };
  }

  /** Opens a fight already under way in `state` (a cold open, or a fight state built by fightState). */
  adopt(state: GameState): void {
    if (state.screen.screen !== "encounter") return;
    const enc = state.screen.enc;
    this.hp = state.run.hp;
    this.day = state.run.day;
    this.start(enc.caseId);
    const f = this.open!;
    f.turn = enc.turn;
    for (const e of enc.enemies) f.units.set(e.uid, { def: e.enemy, exposed: e.statuses.exposed });
    this.turnRead(state);
  }

  readonly onStep = (s: StepSeen): void => {
    const { before, action } = s;
    this.hp = before.run.hp;
    this.day = before.run.day;
    this.lastRun = before.run;
    if (this.open === null && before.screen.screen === "encounter") this.adopt(before);
    if (this.open !== null) this.booked(before, action);
    if (this.open !== null) this.intentsRead(before);
    this.walk(s.events, false);
    if (this.open !== null && s.after.screen.screen === "encounter") this.turnRead(s.after);
  };

  private start(caseId: string): void {
    const def = this.game.content.cases[caseId as CaseId];
    this.open = {
      caseId, tier: def?.tier ?? "normal", day: this.day, hpStart: this.hp, turn: 0,
      hit: [], hp: [], bleed: [], applied: { exposed: 0, shaken: 0, bleeding: 0 }, onExposed: 0,
      gritAt: [null, null], bleedAt: [null, null], grit: 0, maxGrit: 0,
      main: def === undefined ? null : mainEnemy(this.game, caseId), mainKill: null, units: new Map(), played: {}, spent: {},
      acts: {}, mainGrit: 0, intents: new Map(),
    };
  }

  private close(result: DamageFight["result"], way: EncounterWay | null, hpEnd: number): void {
    const f = this.open;
    if (f === null) return;
    this.fights.push({
      case: f.caseId, tier: f.tier, day: f.day, result, way, turns: f.turn, hpStart: f.hpStart, hpEnd,
      hit: f.hit, hp: f.hp, bleed: f.bleed, applied: f.applied, onExposed: f.onExposed, gritAt: f.gritAt, bleedAt: f.bleedAt,
      maxGrit: f.maxGrit, main: f.main, mainKill: f.mainKill, played: f.played, spent: f.spent, acts: f.acts, mainGrit: f.mainGrit,
    });
    this.open = null;
  }

  /** Your Grit and the enemies' Bleeding as a turn starts, read once a turn off the state. */
  private turnRead(state: GameState): void {
    const f = this.open;
    if (f === null || state.screen.screen !== "encounter") return;
    const enc = state.screen.enc;
    if (enc.phase !== "player") return;
    const at = enc.turn === 3 ? 0 : enc.turn === 6 ? 1 : null;
    if (at !== null && f.gritAt[at] === null) {
      f.gritAt[at] = enc.player.statuses.grit;
      f.bleedAt[at] = enc.enemies.reduce((a, e) => a + e.statuses.bleeding, 0);
    }
  }

  /** The intents shown as a step begins: each enemy's and the Scene's (-1), null when it hesitates. */
  private intentsRead(state: GameState): void {
    const f = this.open;
    if (f === null || state.screen.screen !== "encounter") return;
    const enc = state.screen.enc;
    const shown = (i: { readonly action: string; readonly hesitate: boolean } | null): string | null => (i === null || i.hesitate ? null : i.action);
    f.intents.clear();
    for (const e of enc.enemies) f.intents.set(e.uid, shown(e.intent));
    f.intents.set(-1, shown(enc.scene.intent));
  }

  /** An enemy's or the Scene's action ran: booked for the largest enemy and the Scene. */
  private acted(block: { readonly block: string; readonly label: string; readonly children: readonly LogEntry[] }): void {
    const f = this.open;
    if (f === null) return;
    if (block.block === "sceneAct") {
      const a = f.intents.get(-1);
      if (a !== null && a !== undefined) f.acts[`scene:${a}`] = (f.acts[`scene:${a}`] ?? 0) + 1;
      return;
    }
    if (f.main === null || block.label !== this.game.content.enemies[f.main]?.name) return;
    // The largest enemy is one of a kind on the board (the boss, an elite); Bleeding may drop it before it acts.
    const mains = [...f.units].filter(([, u]) => u.def === f.main).map(([id]) => id);
    const fell = block.children.some((c) => "e" in c && c.e === "defeated" && mains.includes(c.enemy));
    const id = mains.find((m) => f.intents.get(m) !== undefined);
    const a = id === undefined ? null : f.intents.get(id);
    if (!fell && a !== null && a !== undefined) f.acts[a] = (f.acts[a] ?? 0) + 1;
  }

  private booked(before: GameState, action: Action): void {
    const f = this.open!;
    const idOf = (uid: number): string => before.run.deck[uid as keyof typeof before.run.deck]?.card ?? "temporary";
    if (action.t === "play") f.played[idOf(action.card)] = (f.played[idOf(action.card)] ?? 0) + 1;
  }

  private walk(entries: readonly LogEntry[], enemyTurn: boolean): void {
    for (const entry of entries) {
      if ("block" in entry) {
        this.walk(entry.children, enemyTurn || entry.block === "enemyTurn");
        if (entry.block === "enemyAct" || entry.block === "sceneAct") this.acted(entry);
        continue;
      }
      const f = this.open;
      switch (entry.e) {
        case "encounterStarted":
          this.start(entry.case);
          break;
        case "encounterEnded":
          this.close(entry.result === "victory" ? "won" : "lost", entry.way, entry.result === "victory" ? this.hp : 0);
          break;
        case "turnStarted":
          if (f !== null) f.turn = entry.turn;
          break;
        case "intent":
          if (f !== null) f.intents.set(entry.actor ?? -1, entry.hesitate ? null : entry.action);
          break;
        case "day":
          this.day = entry.day;
          break;
        case "arrived":
          f?.units.set(entry.enemy, { def: entry.def, exposed: 0 });
          break;
        case "hp":
          if (entry.unit.unit === "player") this.hp = entry.after;
          else if (f !== null && entry.delta < 0) {
            const t = Math.max(0, f.turn - 1);
            if (entry.cause === "bleeding") {
              grow(f.bleed, t);
              f.bleed[t]! -= entry.delta;
            } else if (!enemyTurn) {
              grow(f.hp, t);
              f.hp[t]! -= entry.delta;
            }
          }
          break;
        case "hit":
          if (f !== null && entry.target.unit === "enemy" && !enemyTurn) {
            const t = Math.max(0, f.turn - 1);
            grow(f.hit, t);
            f.hit[t]! += entry.amount;
            if (entry.attack && (f.units.get(entry.target.uid)?.exposed ?? 0) > 0) f.onExposed += entry.amount;
          }
          break;
        case "status":
          if (f === null) break;
          if (entry.unit.unit === "player") {
            if (entry.status === "grit") {
              f.grit = entry.after;
              f.maxGrit = Math.max(f.maxGrit, entry.after);
            }
          } else {
            const u = f.units.get(entry.unit.uid);
            if (u !== undefined && entry.status === "exposed") u.exposed = entry.after;
            if (u !== undefined && u.def === f.main && entry.status === "grit") f.mainGrit = Math.max(f.mainGrit, entry.after);
            if (entry.delta > 0 && !enemyTurn && (entry.status === "exposed" || entry.status === "shaken" || entry.status === "bleeding")) f.applied[entry.status] += entry.delta;
          }
          break;
        case "defeated":
          if (f !== null && entry.how === "killed" && f.mainKill === null && f.units.get(entry.enemy)?.def === f.main) f.mainKill = f.turn;
          break;
        case "spent":
          if (f !== null) for (const c of entry.cards) f.spent[this.cardOf(c)] = (f.spent[this.cardOf(c)] ?? 0) + 1;
          break;
        default:
          break;
      }
    }
  }

  /** The run as the step being read began, and a spent card's id in it (a temporary card is booked as such). */
  private lastRun: GameState["run"] | null = null;
  private cardOf(uid: number): string {
    return this.lastRun?.deck[uid as keyof GameState["run"]["deck"]]?.card ?? "temporary";
  }
}

/** A build: the deck as cards and upgrades, and the relics. */
export type Build = {
  readonly deck: readonly { readonly card: string; readonly upgraded: boolean }[];
  readonly relics: readonly string[];
};

export function buildOfRun(run: GameState["run"]): Build {
  return {
    deck: Object.values(run.deck).filter((c) => c.lifetime === "run").map((c) => ({ card: c.card, upgraded: c.tier > 0 })),
    relics: [...run.relics],
  };
}

/** A whole run with the census: the fight log's row, the census's fights, the build it ended with, and the Study's upgrades. */
export type CensusRun = {
  readonly fightRun: FightRunRow;
  readonly fights: readonly DamageFight[];
  readonly build: Build;
  /** The cards Study upgraded, in order. */
  readonly studied: readonly string[];
};

export type CensusRunsJob = {
  readonly game: GameRef;
  readonly spec: BotSpec;
  readonly seeds: readonly number[];
  readonly difficulty: Difficulty;
  readonly overrides: Overrides;
};

export function playCensusRuns(game: Game, spec: BotSpec, seeds: readonly number[], difficulty: Difficulty, overrides: Overrides = NO_OVERRIDES): CensusRun[] {
  const bot = makeBot(game, spec);
  const fightLog = new FightLog(game);
  const dmg = new DamageLog(game);
  const out: CensusRun[] = [];
  for (const s of seeds) {
    fightLog.begin();
    dmg.begin();
    const studied: string[] = [];
    let last: GameState["run"] | null = null;
    const stats = newStats();
    const row = playMeasuredRun(game, s, bot, stats, {
      difficulty, cap: 20_000, tier0: "off", relics: overrides.relics ?? [], cards: overrides.cards ?? [],
      onStep: (seen) => {
        fightLog.onStep(seen);
        dmg.onStep(seen);
        if (seen.action.t === "upgrade") studied.push(seen.before.run.deck[seen.action.card]?.card ?? "?");
        last = seen.after.run;
      },
    });
    // A run cut inside a fight (harness.ts endAtCap: the first game's Graves ran 113 turns) ends with that fight open: the
    // fight log books only fights that ended, so the cut one is left out here too, counted apart as the run's result.
    const cut = row.result === "stalled" || row.result === "capped";
    const fights = dmg.finish();
    const fightRun = fightLog.finish(row, stats);
    out.push({ fightRun, fights: cut && fights.length > fightRun.fights.length ? fights.slice(0, fightRun.fights.length) : fights, build: last === null ? { deck: [], relics: [] } : buildOfRun(last), studied });
  }
  return out;
}

export async function censusRunsJob(job: CensusRunsJob): Promise<CensusRun[]> {
  const game = applyOverrides(await loadGame(job.game), job.overrides);
  return playCensusRuns(game, job.spec, job.seeds, job.difficulty, job.overrides);
}

/** The game with every symbol step and the optional step asking 99 (fight only): no case can be cracked. */
export function fightOnly(game: Game): Game {
  const goals = (g: StepGoals): StepGoals => g.map((x) => (x.goal === "symbols" ? { ...x, count: 99 } : x)) as unknown as StepGoals;
  const cases: Record<string, CaseDef> = {};
  for (const [id, c] of Object.entries(game.content.cases)) {
    cases[id] = {
      ...c,
      beats: c.beats.map((b) => ({ ...b, steps: b.steps.map((s) => ({ ...s, goals: goals(s.goals) })) })) as unknown as CaseDef["beats"],
      optional: c.optional === null ? null : { ...c.optional, goal: { ...c.optional.goal, count: 99 } },
    };
  }
  return { ...game, content: { ...game.content, cases: cases as Game["content"]["cases"] } };
}

/**
 * A run holding `build` at `hp` on `day` of Act 1 (or `act`) with `flags` (and the last act's `kit`, rule 189), inside
 * `caseId`'s encounter as it opens.
 */
export function fightState(game: Game, o: { readonly seed: number; readonly difficulty: Difficulty; readonly build: Build; readonly hp: number; readonly day: number; readonly flags: readonly string[]; readonly caseId: string; readonly act?: number; readonly kit?: RunState["kit"] }): GameState {
  const run = initialRun(game, {
    seed: seed(o.seed), difficulty: o.difficulty,
    deck: o.build.deck.map((d) => ({ card: d.card as CardId, upgraded: d.upgraded })),
    hp: o.hp, relics: o.build.relics as RelicId[], flags: o.flags as FlagId[],
  });
  run.day = o.day;
  if (o.act !== undefined) run.act = o.act as RunState["act"];
  if (o.kit !== undefined) run.kit = o.kit;
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  const def = caseDef(game.content, o.caseId as CaseId);
  const sim = { game, state, log: createLog(false) };
  startEncounter(sim, { caseId: def.id, soured: false, street: def.street ? { act: 1, day: o.day } : null });
  finishEndedEncounters(sim);
  return state;
}

export type FightBuildsJob = {
  readonly game: GameRef;
  readonly spec: BotSpec;
  readonly difficulty: Difficulty;
  readonly overrides: Overrides;
  readonly builds: readonly { readonly id: number; readonly build: Build }[];
  readonly cases: readonly string[];
  readonly samples: number;
  readonly hp: number;
  readonly day: number;
  /** Flags every fight starts with, and per case more (a boss form's own). */
  readonly flags: readonly string[];
  readonly caseFlags?: Readonly<Record<string, readonly string[]>>;
  /** Every symbol step asks 99 (fightOnly); elite and boss fights stop as their largest enemy falls. */
  readonly only: boolean;
  /** The turn a fight is stopped at, unfinished. */
  readonly turnCap: number;
};

export type BuildFight = DamageFight & { readonly build: number; readonly sample: number };

/** The fight loop's cap on decisions. */
const DECISIONS = 6000;

export function fightBuilds(game0: Game, job: Omit<FightBuildsJob, "game" | "overrides">): BuildFight[] {
  const game = job.only ? fightOnly(game0) : game0;
  const bot: Bot = makeBot(game, job.spec);
  const log = new DamageLog(game);
  const out: BuildFight[] = [];
  for (const b of job.builds) {
    for (const caseId of job.cases) {
      for (let k = 0; k < job.samples; k++) {
        bot.reset();
        log.begin();
        let state = fightState(game, {
          seed: mix(b.id, k + 1, caseId.length), difficulty: job.difficulty, build: b.build, hp: job.hp, day: job.day,
          flags: [...job.flags, ...(job.caseFlags?.[caseId] ?? [])], caseId,
        });
        log.adopt(state);
        const tier = game.content.cases[caseId as CaseId]!.tier;
        let stopped: DamageFight["result"] | null = null;
        for (let i = 0; i < DECISIONS && state.screen.screen === "encounter"; i++) {
          const cur = log.current();
          if (job.only && tier !== "normal" && cur?.mainKill !== null && cur?.mainKill !== undefined) {
            stopped = "killed";
            break;
          }
          if ((cur?.turn ?? 0) > job.turnCap) {
            stopped = "capped";
            break;
          }
          const obs = observe(game, state);
          const d = bot.decide(obs, publicModel(game, state));
          const legal = legalAction(game, state, d.key);
          if (legal === null) throw new Error(`${bot.name} chose ${d.key}, which is not legal`);
          const r = step(game, state, legal.action, { events: true });
          if (!r.ok) throw new Error("damage census: a legal action was rejected");
          const seen = { before: state, action: legal.action, after: r.state, events: r.events, decision: null } as unknown as StepSeen;
          log.onStep(seen);
          state = r.state;
        }
        for (const f of log.finish(stopped ?? "capped", state)) out.push({ ...f, build: b.id, sample: k });
      }
    }
  }
  return out;
}

export async function fightBuildsJob(job: FightBuildsJob): Promise<BuildFight[]> {
  const game = applyOverrides(await loadGame(job.game), job.overrides);
  return fightBuilds(game, job);
}
