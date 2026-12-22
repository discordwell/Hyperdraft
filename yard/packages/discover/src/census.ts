// Whole runs by arm: what the growth measure, the player-cause measure and the tiers a run reaches are read from.
//
// Every arm plays the same seeds on one difficulty, so two arms pair run by run. An arm is a deck (the starter with
// cards added at the tier a found card arrives at) and a way of taking cards between fights. A card's place is priced
// against a dead card: junk these runs add to the content, which no module names and nobody can play.
//
// A run's score is the fights it won and the health it ended with, as a share of its most: runs won where nearly
// every run is won or nearly every run lost would not show an arm's worth. Runs won are kept beside it.
//
// The names say "census" because the per-card census, removed on 2026-12-22, was their first reader.

import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, join, relative } from "node:path";
import type { Action, ActionKey, CardDef, CardId, CardUid, Difficulty, Game, GameState } from "@yard/core";
import { legalAction, newRun, observe, seed as toSeed, step } from "@yard/core";
import type { Bot, BotSpec, GameRef } from "@yard/sim";
import { makeBot, publicModel } from "@yard/sim";
import { flagsTakenUp } from "../../sim/src/strongest.ts";
import { loadGame } from "./game.ts";
import type { Est } from "./stats.ts";
import { paired, rng } from "./stats.ts";

// ---- the arms ---------------------------------------------------------------------------------------------------------

/** The card an arm puts in a card's place: junk, never played, named by no module. */
export const CENSUS_DEAD = "census_dead";

/**
 * How an arm takes cards between fights. `none` takes no card (a reward is skipped, the shop's cards are not bought);
 * `first` takes the first card of every reward; `random` one of every reward's cards, drawn from the run's seed;
 * `judged` the player's own choice at every reward; `own` leaves every choice to the player. Every drafter but `own`
 * buys no card at the shop and removes none: the deck changes only as the drafter says.
 */
export type Drafter = "none" | "first" | "random" | "judged" | "own";

export type CensusArm = {
  /** Unique in a measure: what the result and the cache name it by. */
  readonly id: string;
  /** The player's name in the measure's list of players. */
  readonly player: string;
  /** Cards put in the starter, at the tier a found card arrives at. */
  readonly added: readonly string[];
  readonly draft: Drafter;
};

export type CensusJob = {
  readonly game: GameRef;
  readonly bot: BotSpec;
  readonly difficulty: Difficulty;
  readonly arm: CensusArm;
  readonly seeds: readonly number[];
  /** The starter's engine: the cards that count or lift others; a turn whose hand and standing cards hold them all "meets". */
  readonly engine: readonly string[];
};

/** At an act's end: raises (tiers over the starting tier, summed over the deck), gold, health, and the fights won so far. */
export type ActEnd = { readonly act: number; readonly raises: number; readonly gold: number; readonly hp: number; readonly maxHp: number; readonly fights: number };

export type CensusRun = {
  readonly seed: number;
  readonly result: "won" | "lost" | "capped";
  /** The act the run ended in. */
  readonly act: number;
  /** Fights won. */
  readonly fights: number;
  /** Fights won and the health left at the run's end as a share of the most (0 for a lost run). */
  readonly score: number;
  readonly acts: readonly ActEnd[];
  /** The acts whose boss fight was won. */
  readonly bosses: readonly number[];
};

/** An arm's readings beside its runs, summed over its fights. */
export type ArmAgg = {
  readonly fights: number;
  /** Player turns, and those whose hand and standing cards held the whole engine, by act. */
  readonly meet: readonly { readonly act: number; readonly turns: number; readonly met: number }[];
};

export type CensusChunk = { readonly runs: readonly CensusRun[]; readonly agg: ArmAgg };

export const emptyAgg = (): ArmAgg => ({ fights: 0, meet: [] });

/** Two arms' readings summed. */
export function mergeAgg(a: ArmAgg, b: ArmAgg): ArmAgg {
  const meet = new Map<number, { act: number; turns: number; met: number }>();
  for (const m of [...a.meet, ...b.meet]) {
    const t = meet.get(m.act) ?? { act: m.act, turns: 0, met: 0 };
    t.turns += m.turns;
    t.met += m.met;
    meet.set(m.act, t);
  }
  return { fights: a.fights + b.fights, meet: [...meet.values()].sort((x, y) => x.act - y.act) };
}

// ---- the game an arm plays --------------------------------------------------------------------------------------------

/** The game with the dead card in its content. */
export function withDead(game: Game): Game {
  if ((game.content.cards as Record<string, CardDef>)[CENSUS_DEAD] !== undefined) return game;
  const dead: CardDef = { type: "junk", id: CENSUS_DEAD as CardId, name: "Nothing", rarity: "special", leaves: "never" };
  return { ...game, content: { ...game.content, cards: { ...game.content.cards, [CENSUS_DEAD]: dead } as Game["content"]["cards"] } };
}

// ---- one run ------------------------------------------------------------------------------------------------------------

/** Steps a run may take before it counts as capped. */
export const CENSUS_CAP = 40_000;

/**
 * Player turns a fight may last before the run counts as capped: a stall, not a loss (the second game's WHY ask 10: a
 * player waited 57 Works because its leaf priced the next wave lower while it waited). Fights the measures have read end
 * well under it; a run past it would otherwise spend the step cap one slow search at a time.
 */
export const CENSUS_FIGHT_TURNS = 100;

const starterTierOf = (game: Game): number => game.content.tuning.starterTier ?? 0;

/** The starting deck: the game's own (Hard's junk included) with `added` after it, every card at the starter's tier. */
export function censusDeck(game: Game, difficulty: Difficulty, added: readonly string[]): { card: CardId; upgraded: boolean; tier: number }[] {
  const t = starterTierOf(game);
  const c = game.content;
  return [...c.starterDeck.map((card) => ({ card, upgraded: false, tier: t })), ...(difficulty === "hard" ? [{ card: c.hardJunk, upgraded: false, tier: 0 }] : []), ...added.map((card) => ({ card: card as CardId, upgraded: false, tier: t }))];
}

/** The drafter's action on a card reward, or null to leave it to the player (`judged`, `own`). */
function drafted(legal: readonly { readonly key: ActionKey; readonly action: Action }[], draft: Drafter, pick: () => number): ActionKey | null {
  if (draft === "own" || draft === "judged") return null;
  const takes = legal.filter((l) => l.action.t === "takeCard");
  const skip = legal.find((l) => l.action.t === "skipCard")?.key ?? null;
  if (draft === "none") return skip;
  if (draft === "first") return takes[0]?.key ?? skip;
  return takes.length === 0 ? skip : takes[Math.floor(pick() * takes.length)]!.key;
}

type Tally = { fights: number; meet: Map<number, { act: number; turns: number; met: number }> };

/** Plays one run of an arm and adds what its fights showed to `t`. */
export function playCensusRun(game: Game, bot: Bot, job: Pick<CensusJob, "difficulty" | "arm" | "engine">, s: number, t: Tally): CensusRun {
  let state = newRun(game, { seed: toSeed(s), difficulty: job.difficulty, deck: censusDeck(game, job.difficulty, job.arm.added) });
  bot.reset();
  const pick = rng(s ^ 0x5eed);
  const base = starterTierOf(game);
  const acts: ActEnd[] = [];
  const bosses: number[] = [];
  const engine = new Set(job.engine);
  let fights = 0;
  let turn = 0;
  let result: CensusRun["result"] = "capped";
  // The cards the arm added are the deck's last uids: their own raises are not the run fed (LN81), so they are not counted.
  const uids = Object.values(state.run.deck).map((c) => c.uid as number).sort((a, b) => a - b);
  const added = new Set(job.arm.added.length === 0 ? [] : uids.slice(-job.arm.added.length));
  const actEnd = (st: GameState): ActEnd => ({
    act: st.run.act,
    raises: Object.values(st.run.deck).reduce((n, c) => n + (added.has(c.uid as number) ? 0 : Math.max(0, c.tier - base)), 0),
    gold: st.run.gold,
    hp: st.run.hp,
    maxHp: st.run.maxHp,
    fights,
  });
  let encKey: string | null = null;
  const opened = (st: GameState): void => {
    if (st.screen.screen !== "encounter") {
      encKey = null;
      return;
    }
    if (st.screen.enc.key === encKey) return;
    encKey = st.screen.enc.key;
    turn = 0;
  };
  const turnStart = (st: GameState): void => {
    if (st.screen.screen !== "encounter" || st.screen.enc.turn === turn) return;
    turn = st.screen.enc.turn;
    if (engine.size === 0) return;
    const deck = st.run.deck;
    const here = new Set<string>(st.screen.enc.piles.hand.map((h) => deck[h.uid]?.card ?? ""));
    const obs = observe(game, st);
    const standing = obs.screen.view === "encounter" ? ((obs.screen as { readonly standing?: readonly CardUid[] }).standing ?? []) : [];
    for (const u of standing) here.add(deck[u]?.card ?? "");
    const m = t.meet.get(st.run.act) ?? { act: st.run.act, turns: 0, met: 0 };
    m.turns++;
    if ([...engine].every((c) => here.has(c))) m.met++;
    t.meet.set(st.run.act, m);
  };
  opened(state);
  turnStart(state);
  for (let i = 0; i < CENSUS_CAP; i++) {
    if (state.screen.screen === "over") {
      result = state.screen.result === "won" ? "won" : "lost";
      break;
    }
    if (state.screen.screen === "encounter" && state.screen.enc.turn > CENSUS_FIGHT_TURNS) break;
    const obs = observe(game, state);
    let key = bot.decide(obs, publicModel(game, state)).key;
    const own = legalAction(game, state, key);
    if (own === null) throw new Error(`runs by arm: the player chose ${key}, which is not legal`);
    if (obs.screen.view === "reward" && obs.screen.choice.choice === "card" && (own.action.t === "takeCard" || own.action.t === "skipCard")) key = drafted(obs.legal, job.arm.draft, pick) ?? key;
    else if ((own.action.t === "buyCard" || own.action.t === "tradeCard" || own.action.t === "removeCard") && job.arm.draft !== "own") key = obs.legal.find((l) => l.action.t === "leaveFence")?.key ?? obs.legal.find((l) => l.action.t !== "buyCard" && l.action.t !== "tradeCard" && l.action.t !== "removeCard")?.key ?? key;
    const legal = legalAction(game, state, key);
    if (legal === null) throw new Error(`runs by arm: the drafter chose ${key}, which is not legal`);
    const r = step(game, state, legal.action, { events: false });
    if (!r.ok) throw new Error("runs by arm: a legal action was rejected");
    if (state.screen.screen === "encounter" && (r.state.screen.screen !== "encounter" || r.state.screen.enc.key !== state.screen.enc.key)) {
      const won = r.state.run.lastEncounter?.result === "victory";
      if (won) fights++;
      if (won && state.screen.enc.tier === "boss") bosses.push(state.run.act);
      t.fights++;
    }
    if (r.state.run.act > state.run.act) acts.push(actEnd(state));
    state = r.state;
    opened(state);
    turnStart(state);
  }
  acts.push(actEnd(state));
  const hpShare = result === "lost" ? 0 : state.run.hp / Math.max(1, state.run.maxHp);
  return { seed: s, result, act: state.run.act, fights, score: Math.round((fights + hpShare) * 1000) / 1000, acts, bosses };
}

const games = new Map<string, Game>();
const bots = new Map<string, Bot>();

/** An arm's chunk on a worker: the game with the dead card (made once a thread), the arm's player, and its runs. */
export async function censusJob(job: CensusJob): Promise<CensusChunk> {
  const gk = `${job.game.module}#${job.game.export}`;
  let game = games.get(gk);
  if (game === undefined) games.set(gk, (game = withDead(await loadGame(job.game))));
  // A drafter but `own` removes no card (playCensusRun), so its player prices a Fence visit with none: priced, a card
  // the Fence may remove and the dead card it stands beside (which never leaves) were met by different players, and a
  // card never playable no longer paid what a card never played pays (T5 r3).
  const spec = job.arm.draft === "own" ? job.bot : { ...job.bot, removesNone: true as const };
  const bk = `${gk}|${JSON.stringify(spec)}`;
  let bot = bots.get(bk);
  if (bot === undefined) bots.set(bk, (bot = makeBot(game, spec)));
  if (games.size > 32) games.clear();
  if (bots.size > 32) bots.clear();
  const t: Tally = { fights: 0, meet: new Map() };
  const runs = job.seeds.map((s) => playCensusRun(game!, bot!, job, s, t));
  return { runs, agg: { fights: t.fights, meet: [...t.meet.values()].sort((a, b) => a.act - b.act) } };
}

// ---- reading arms -------------------------------------------------------------------------------------------------------

/** An arm as a measure keeps it: its spec, its runs in seed order, its readings. */
export type ArmResult = { readonly arm: CensusArm; readonly runs: readonly CensusRun[]; readonly agg: ArmAgg };

/** Two arms' runs paired by seed, by a reading of a run. */
export function pairBy(a: ArmResult, b: ArmResult, f: (r: CensusRun) => number): Est {
  const bs = new Map(b.runs.map((r) => [r.seed, r] as const));
  const xs: number[] = [];
  const ys: number[] = [];
  for (const r of a.runs) {
    const o = bs.get(r.seed);
    if (o === undefined) continue;
    xs.push(f(r));
    ys.push(f(o));
  }
  return paired(xs, ys);
}

export const scoreOf = (r: CensusRun): number => r.score;
export const wonOf = (r: CensusRun): number => (r.result === "won" ? 100 : 0);

/** The run as it stood at act `a`'s end: fights won by then and the health left as a share of the most (the run's end for one that ended before). */
export const scoreBy = (a: number) => (r: CensusRun): number => {
  const x = r.acts.find((y) => y.act === a) ?? r.acts.at(-1);
  return x === undefined ? 0 : x.fights + x.hp / Math.max(1, x.maxHp);
};

// ---- the stamp ----------------------------------------------------------------------------------------------------------

/**
 * A hash of every source file under `paths` (a folder, or a file; tests left out), each named from the yard folder;
 * `skip` names files, from the yard folder, that no play reads.
 */
export function sourceHash(yardRoot: string, paths: readonly string[], ends: readonly string[] = [".ts"], skip: readonly string[] = []): string {
  const h = createHash("sha256");
  for (const p of paths) {
    if (!existsSync(p)) continue;
    const files = statSync(p).isFile()
      ? [p]
      : readdirSync(p, { withFileTypes: true, recursive: true })
          .filter((e) => e.isFile() && ends.some((x) => e.name.endsWith(x)) && !e.name.endsWith(".test.ts"))
          .map((e) => join(e.parentPath, e.name))
          .filter((f) => !skip.includes(relative(yardRoot, f)))
          .sort();
    for (const f of files) h.update(relative(yardRoot, f)).update("\0").update(readFileSync(f)).update("\0");
  }
  return h.digest("hex").slice(0, 16);
}

/**
 * Who played the runs: the sim's players and the run policy tables they read (packages/sim/policy: run-policy.json,
 * which they import, and prior.json and the others, which they read by name; named by no stamp before 2026-12-15, so a
 * refit there left every result standing), the runs by arm (this file, and what the lab reads of a game and of an
 * action), a game's own players (its fitted run policy, `games/<id>/players/`), and the flags its measuring player takes
 * up. Those flags alone, not the file they stand in (packages/sim/players): it is added to after every trial of any
 * game. A result read by other players is stale; a change to how a result is judged is not, since a check judges the
 * runs again.
 */
export function playerHash(yardRoot: string, gameDir: string | null): string {
  const code = sourceHash(yardRoot, [join(yardRoot, "packages/sim/src"), join(yardRoot, "packages/sim/policy"), ...["census.ts", "game.ts", "harvest.ts"].map((f) => join(yardRoot, "packages/discover/src", f)), ...(gameDir === null ? [] : [join(gameDir, "players")])], [".ts", ".json"], PLAY_SILENT);
  const flags = gameDir === null ? [] : flagsTakenUp(yardRoot, basename(gameDir));
  return flags.length === 0 ? code : createHash("sha256").update(`${code}\0${flags.join(" ")}`).digest("hex").slice(0, 16);
}

/**
 * The sim's files no play reads: a measure's progress and timing files (progress.ts). A change there leaves every
 * result standing; before 2026-12-14 each such change sent every game's measures, and their caches, cold.
 */
export const PLAY_SILENT: readonly string[] = ["packages/sim/src/progress.ts"];

// ---- on disk ------------------------------------------------------------------------------------------------------------

/**
 * An arm as a result file keeps it: each run a row of numbers, so a measure of ten thousand runs, which a run's record
 * commits whole, is a fraction of its objects' size. A row: seed, result (0 lost, 1 won, 2 capped), act, fights won,
 * score, the acts whose boss was won as bits, then each act's end as act, raises, gold, health, most health, fights won.
 */
export type PackedArm = { readonly arm: CensusArm; readonly agg: ArmAgg; readonly rows: readonly (readonly number[])[] };

const RESULTS = ["lost", "won", "capped"] as const;

export function packArms(arms: readonly ArmResult[]): PackedArm[] {
  return arms.map((a) => ({
    arm: a.arm,
    agg: a.agg,
    rows: a.runs.map((r) => [r.seed, RESULTS.indexOf(r.result), r.act, r.fights, r.score, r.bosses.reduce((m, b) => m | (1 << b), 0), ...r.acts.flatMap((x) => [x.act, x.raises, x.gold, x.hp, x.maxHp, x.fights])]),
  }));
}

/** Arms read from a result file: packed rows made runs again; arms kept as runs pass through. */
export function unpackArms(arms: readonly (ArmResult | PackedArm)[]): ArmResult[] {
  return arms.map((a) => {
    if (!("rows" in a)) return a;
    const runs = a.rows.map((row): CensusRun => {
      const [seed, result, act, fights, score, bits] = row as readonly number[];
      const acts: ActEnd[] = [];
      for (let i = 6; i + 5 < row.length; i += 6) acts.push({ act: row[i]!, raises: row[i + 1]!, gold: row[i + 2]!, hp: row[i + 3]!, maxHp: row[i + 4]!, fights: row[i + 5]! });
      const bosses = Array.from({ length: 30 }, (_, b) => b).filter((b) => (bits! & (1 << b)) !== 0);
      return { seed: seed!, result: RESULTS[result!]!, act: act!, fights: fights!, score: score!, acts, bosses };
    });
    return { arm: a.arm, agg: a.agg, runs };
  });
}
