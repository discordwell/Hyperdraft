// A boss threatens (ledger LN74; with B5.24-boss-acts). The owner, 2026-12-10: "If you're kicking the rule that he must
// act, it does not mean that he can't die first turn. It means that he has to do things to threaten you, the player."
// And of the boss he played: "he basically pauses for two turns and then he doesn't do stuff."
//
// A threat is what reaches the player, read from what the fight's log shows it cost the player who was there (the
// strongest player's fights with each boss and elite, the boards its whole runs met them on, each played again on a few
// shuffles; and a person's own recorded fights, as they played them). Each foe turn is read for:
//
// - what it took: health (its hits, and health a status it gave takes before the next foe turn), Block the player
//   laid, and his cards put out of play (a wall broken). Standing defence that takes a hit whole is worn, not paid: a
//   wall laid turns before that holds costs him only when it breaks or lets the next hit through (the owner's own
//   fight with Aldous Stowe: his walls took the household's hit whole, he won the next turn and called the boss idle);
// - what it would have taken bare: the player's turn before it forked and ended at once (the defining module's payload
//   of a turn that does nothing), and that foe turn read for health and cards. A move the player spent cards to stop
//   (Block, a wall laid that turn, a foe felled, a move cancelled) threatened; one a piece he gathered earlier stopped
//   with no spend did not;
// - what it set up: a foe's strength raised, someone brought in, a status or a card given the player, a change on the
//   module's board, his standing defence worn. A set-up counts when it comes due: when a foe turn within
//   `boss.due-within` after it threatens.
//
// A turn that threatened or came due is the boss's; any other turn a foe stood in did nothing. A boss may take its first
// `boss.setup` turns to set up; after them, the share of its turns that did nothing is its idle share. A boss felled on
// the player's first turn is not idle: it never had a turn. How often that happens is read by route (the scalers the
// deck held), and is welcome while it is rare.

import type { CardDef, CardId, CaseDef, CaseId, Difficulty, FlagId, Game, GameState, LogEntry } from "@yard/core";
import { createLog, encSim, legalAction, newRun, observe, payloadsOf, seed as toSeed, step } from "@yard/core";
import type { Bot, BotSpec, CaseBoard, FoeTurn, GameRef, Overrides } from "@yard/sim";
import { AskBook, applyOverrides, chunk, encounterState, makeBot, mix, publicModel, runJob, seedsOf } from "@yard/sim";
import { loadGame } from "./game.ts";
import { startOf } from "./harvest.ts";
import type { Pool } from "./pool.ts";
import { fightStart } from "./lab.ts";
import { scalersOf } from "./scalers.ts";

/** How foe turns are booked: a result booked another way is read again (the check reads `reading`). */
export const BOSS_READING = 2;

/**
 * What a foe turn may set up that is not paid that turn: a foe's strength raised, someone brought in, a status or a card
 * given the player, a change on the module's board, and the player's standing defence worn (a hit it took whole: what
 * it costs him lands when it breaks or the next hit passes it).
 */
export type SetKind = "raised" | "arrived" | "status" | "card" | "board" | "worn";

/** What a foe turn took from the player, or would have taken bare. */
/**
 * What a foe turn took: health, Block the player laid, his cards put out of play, and the run's money (ask only-skating
 * T1-threat-loot; absent in a reading made before it was read, where it reads as none).
 */
export type Took = { readonly health: number; readonly block: number; readonly cards: number; readonly gold?: number };

/**
 * One foe turn, as the player who was there met it (see the header): what it took, what it would have taken had he
 * answered nothing on his turn before it (null where that turn could not be ended so), what it set up, and whether any
 * foe stood (above zero health) as his turn began. A turn no foe stood in (every foe down or held by the player,
 * waiting for the fight's rule to take it) is nobody's turn.
 */
export type BossTurn = { readonly turn: number; readonly took: Took; readonly bare: Took | null; readonly set: readonly SetKind[]; readonly standing: boolean };

/** What a turn was, read in its fight: it threatened, a set-up of it came due, it did nothing, or no foe stood. */
export type TurnRead = "threat" | "due" | "idle" | "none";

const tookAny = (t: Took | null): boolean => t !== null && (t.health > 0 || t.block > 0 || t.cards > 0 || (t.gold ?? 0) > 0);

/** Whether a foe turn threatened: it took something from the player, or would have taken it had he answered nothing. */
export const threatened = (t: BossTurn): boolean => tookAny(t.took) || tookAny(t.bare);

/** Each turn of a fight read: a set-up comes due when a turn within `within` after it threatens. */
export function turnReads(foe: readonly BossTurn[], within: number): TurnRead[] {
  return foe.map((t, i) => (!t.standing ? "none" : threatened(t) ? "threat" : t.set.length > 0 && foe.slice(i + 1, i + 1 + within).some(threatened) ? "due" : "idle"));
}

export type BossFight = {
  /** Player turns the fight lasted. */
  readonly turns: number;
  readonly result: "won" | "lost" | "stopped";
  /** The deck's route: the scalers it held, by name, or "no scaler". */
  readonly route: string;
  /** Who played it: the measuring player, or a person (a recorded run, as they played it). */
  readonly by: "player" | "person";
  readonly foe: readonly BossTurn[];
};

export type BossCase = {
  readonly case: string;
  readonly name: string;
  readonly tier: "elite" | "boss";
  readonly act: number;
  readonly fights: readonly BossFight[];
  /** Read in the lab, no run having reached it: the starter at ten times its health, so the boss's turns are seen. */
  readonly lab?: true;
};

/** Turns after the set-up a route needs before its own idle share can fail a boss. */
export const BOSS_ROUTE_TURNS = 20;

/** The starter's health in a lab fight with a boss no run reached: enough to see the boss's turns, not to beat it. */
export const BOSS_LAB_HEALTH = 10;

/** Whether any foe stood (above zero health) as the player's turn began. */
function standingOf(game: Game, state: GameState): boolean {
  const obs = observe(game, state);
  if (obs.screen.view !== "encounter") return false;
  return (obs.screen as unknown as { readonly enemies: readonly { readonly hp: number }[] }).enemies.some((e) => e.hp > 0);
}

const tookOf = (t: FoeTurn, bled = 0): Took => ({ health: t.hpLost + bled, block: t.blocked, cards: t.lost, gold: t.gold });

function setOf(t: FoeTurn): SetKind[] {
  const out: SetKind[] = [];
  if (t.raised > 0) out.push("raised");
  if (t.arrived > 0) out.push("arrived");
  if (t.statuses > 0) out.push("status");
  if (t.cards > 0) out.push("card");
  if (t.moved > 0) out.push("board");
  if (t.held > 0) out.push("worn");
  return out;
}

/**
 * What the next foe turn would take from a player who ends his turn now with nothing done (the defining module's
 * payload of a turn that does nothing): health and his cards; null where the turn cannot be ended so (a choice waits).
 * Block he laid earlier is standing defence here, so it is never counted.
 */
export function bareTurn(game: Game, state: GameState): Took | null {
  if (state.screen.screen !== "encounter" || state.screen.enc.phase !== "player") return null;
  let payload: string;
  try {
    payload = payloadsOf(game).none(encSim({ game, state, log: createLog(false) }));
  } catch {
    return null;
  }
  const r = step(game, state, { t: "endTurn", payload }, { events: true });
  if (!r.ok) return null;
  const book = new AskBook(game, { seed: 0, day: 0, shuffle: 0 });
  book.openOn(state);
  book.onStep(r.state, r.events);
  book.finish(r.state);
  const t = book.done[0]?.foe[0];
  return t === undefined ? { health: 0, block: 0, cards: 0, gold: 0 } : { health: t.hpLost, block: 0, cards: t.lost, gold: t.gold };
}

/**
 * What the book reads of a state as a player turn begins: whether a foe stands, and what the next foe turn takes bare.
 * This core's by default; a reader replaying a person's run of another build passes that build's.
 */
export type BossLook = { readonly standing: (state: GameState) => boolean; readonly bare: (state: GameState) => Took | null };

export const coreLook = (game: Game): BossLook => ({ standing: (s) => standingOf(game, s), bare: (s) => bareTurn(game, s) });

/**
 * Books the fights a run of steps passes through for the boss reading: the sim's AskBook (fight-asks.ts) for each foe
 * turn, and beside it what stood and what the next foe turn would take bare as each player turn began, and the health
 * a status the foes gave takes between their turns. Call `at` with the state each step starts from, then `onStep`.
 */
export class BossBook {
  private readonly ask: AskBook;
  private readonly look: BossLook;
  /** Fights opened so far; the open one is `opened - 1`, as AskBook's `done` will hold it. */
  private opened = 0;
  private readonly before = new Map<string, { readonly standing: boolean; readonly bare: Took | null }>();
  private readonly bled = new Map<string, number>();
  constructor(game: Game, at: { readonly seed: number; readonly day: number; readonly shuffle: number }, look: BossLook = coreLook(game)) {
    this.look = look;
    this.ask = new AskBook(game, at);
  }

  openOn(state: GameState): void {
    if (state.screen.screen === "encounter") this.opened++;
    this.ask.openOn(state);
  }

  /** The state a step starts from: as a player turn begins, what stands and what the next foe turn would take bare. */
  at(state: GameState): void {
    if (state.screen.screen !== "encounter" || state.screen.enc.phase !== "player") return;
    const key = `${this.opened - 1}:${state.screen.enc.turn}`;
    if (this.before.has(key)) return;
    this.before.set(key, { standing: this.look.standing(state), bare: this.look.bare(state) });
  }

  onStep(before: GameState, after: GameState, events: readonly LogEntry[]): void {
    // Health a status the foes gave takes outside their turns is theirs: booked to the last foe turn before it.
    let turn = before.screen.screen === "encounter" ? before.screen.enc.turn : 1;
    let last = before.screen.screen === "encounter" ? (before.screen.enc.phase === "player" ? turn - 1 : turn) : 0;
    const walk = (xs: readonly LogEntry[]): void => {
      for (const x of xs) {
        if ("block" in x) {
          if (x.block === "enemyTurn") last = turn;
          else walk(x.children);
          continue;
        }
        if (x.e === "encounterStarted") {
          this.opened++;
          turn = 1;
          last = 0;
        } else if (x.e === "turnStarted") turn = x.turn;
        else if (x.e === "hp" && x.unit.unit === "player" && x.delta < 0 && x.cause !== "damage" && x.by?.src !== "card" && x.by?.src !== "habit" && last >= 1) {
          const key = `${this.opened - 1}:${last}`;
          this.bled.set(key, (this.bled.get(key) ?? 0) - x.delta);
        }
      }
    };
    walk(events);
    this.ask.onStep(after, events);
  }

  finish(state: GameState): void {
    this.ask.finish(state);
  }

  /** The booked fights, each foe turn read for the boss. */
  fights(by: BossFight["by"], route = ""): { readonly case: string; readonly fight: BossFight }[] {
    return this.ask.done.map((f, i) => ({
      case: f.case,
      fight: {
        turns: f.turns,
        result: f.result,
        route,
        by,
        foe: f.foe.map((t) => {
          const b = this.before.get(`${i}:${t.turn}`);
          return { turn: t.turn, took: tookOf(t, this.bled.get(`${i}:${t.turn}`) ?? 0), bare: b?.bare ?? null, set: setOf(t), standing: b?.standing ?? true };
        }),
      },
    }));
  }
}

/** Plays a fight from `state` to its end, booked turn by turn for the boss. */
function playRead(game: Game, state0: GameState, bot: Bot, book: BossBook, cap = 5_000): void {
  let state = state0;
  for (let i = 0; i < cap && state.screen.screen === "encounter" && state.screen.enc.turn <= 100; i++) {
    book.at(state);
    const legal = legalAction(game, state, bot.decide(observe(game, state), publicModel(game, state)).key);
    if (legal === null) break;
    const r = step(game, state, legal.action, { events: true });
    if (!r.ok) break;
    book.onStep(state, r.state, r.events);
    state = r.state;
  }
  book.finish(state);
}

/**
 * Plays a case `n` times from the starter in the lab, every foe turn booked, holding `flags` (a run's pieces, which
 * may stop a foe's moves: the second game's last boss did nothing to a run that held them).
 */
function labFights(game: Game, spec: BotSpec, difficulty: Difficulty, caseId: string, n: number, flags: readonly string[], route: string): BossFight[] {
  const start = startOf(game, difficulty);
  const bot = makeBot(game, spec);
  const out: BossFight[] = [];
  for (let k = 0; k < n; k++) {
    const base = fightStart(game, start.build, { case: caseId, difficulty, hp: start.hp * BOSS_LAB_HEALTH }, 7_000_000 + k);
    const state = flags.length === 0 ? base : encounterState(game, { caseId: caseId as CaseId, difficulty, soured: false, deck: start.build.deck.map(([card, upgraded]) => ({ card: card as CardId, upgraded })), relics: [], flags: flags as FlagId[], hp: start.hp * BOSS_LAB_HEALTH }, 7_000_000 + k);
    out.push(...fightRead(game, state, bot, route, k).map((f) => f.fight));
  }
  return out;
}

/** A fight played on from `state`, as it stands, to its end, and read for the boss. */
export function fightRead(game: Game, state: GameState, bot: Bot, route = "", shuffle = 0): { readonly case: string; readonly fight: BossFight }[] {
  const book = new BossBook(game, { seed: state.run.seed, day: 0, shuffle });
  book.openOn(state);
  bot.reset();
  playRead(game, state, bot, book);
  return book.fights("player", route);
}

/** One board's fight read for the boss reading, the deck it was met with kept for its route. */
export type BoardRead = { readonly case: string; readonly deck: readonly string[]; readonly fight: BossFight };

export type BossJob = { readonly game: GameRef; readonly spec: BotSpec; readonly difficulty: Difficulty; readonly overrides: Overrides; readonly boards: readonly CaseBoard[]; readonly samples: number };

/**
 * Each board played again `samples` times by the player, as the sim's fight asks play a board (the run's seed changed
 * before the follow, so every shuffle differs and nothing else), every foe turn booked for the boss.
 */
export async function bossJob(job: BossJob): Promise<BoardRead[]> {
  const game = applyOverrides(await loadGame(job.game), job.overrides);
  const bot = makeBot(game, job.spec);
  const out: BoardRead[] = [];
  for (const b of job.boards)
    for (let k = 0; k < job.samples; k++) {
      bot.reset();
      const book = new BossBook(game, { seed: b.seed, day: b.day, shuffle: k });
      const s = toSeed(mix(b.seed, b.day, k + 1));
      let state: GameState;
      if (b.board === null || b.follow === null) {
        state = newRun(game, { seed: s, difficulty: job.difficulty, coldOpen: b.caseId as CaseId });
        book.openOn(state);
      } else {
        const board: GameState = { ...b.board, run: { ...b.board.run, seed: s } };
        const r = step(game, board, b.follow, { events: true });
        if (!r.ok) continue;
        book.onStep(board, r.state, r.events);
        state = r.state;
      }
      const deck = Object.values(state.run.deck).map((c) => c.card as string);
      playRead(game, state, bot, book);
      const f = book.fights("player").find((x) => x.case === b.caseId);
      if (f !== undefined) out.push({ case: b.caseId, deck, fight: f.fight });
    }
  return out;
}

export type BossMeasured = {
  readonly tool: "discover:boss";
  /** How foe turns were booked (`BOSS_READING`); a result booked another way is read again. */
  readonly reading: number;
  readonly game: string;
  readonly contentHash: string;
  readonly engineHash: string;
  readonly playerHash: string;
  readonly difficulty: string;
  readonly players: readonly { readonly name: string; readonly what: string }[];
  readonly seeds: { readonly pool: string; readonly from: number; readonly runs: number };
  readonly shuffles: number;
  readonly cases: readonly BossCase[];
  /** Elite and boss cases no run reached, the player's or a person's. */
  readonly unread: readonly { readonly name: string; readonly tier: "elite" | "boss" }[];
  readonly spent: { readonly fights: number; readonly threadHours: number };
};

/**
 * Every boss and elite fight the player's whole runs met (confirm seeds) and people's recorded runs met, each board
 * played again `shuffles` times by the same player, booked turn by turn on the pool's threads; and people's own fights
 * as they played them (`people`, booked by the caller from their runs); a case no run reached is fought from the
 * starter in the lab. `overrides` change the game the threads load (a plant's changes).
 */
export async function measureBoss(x: { readonly game: Game; readonly ref: GameRef; readonly spec: BotSpec; readonly difficulty: Difficulty; readonly overrides: Overrides; readonly runs: number; readonly shuffles: number; readonly pool: Pool; readonly recorded?: readonly CaseBoard[]; readonly people?: readonly BoardRead[]; /** The boards already harvested (`harvestBoss`, which a command runs under its slot of the worker lock). */ readonly harvested?: readonly CaseBoard[] }): Promise<{ readonly cases: BossCase[]; readonly unread: BossMeasured["unread"]; readonly fights: number }> {
  const hard = Object.values(x.game.content.cases as Readonly<Record<string, CaseDef>>).filter((c) => c.tier === "elite" || c.tier === "boss");
  const hardIds = new Set(hard.map((c) => c.id as string));
  const harvest = x.harvested ?? (await harvestBoss(x));
  const boards = [...harvest, ...(x.recorded ?? [])].filter((b) => hardIds.has(b.caseId));
  const reads = [...(await x.pool.all("boss", chunk(boards, 6).map((bs): BossJob => ({ game: x.ref, spec: x.spec, difficulty: x.difficulty, overrides: x.overrides, boards: bs, samples: x.shuffles })))).flat(), ...(x.people ?? []).filter((p) => hardIds.has(p.case))];
  // A fight's route: the scalers its deck held, by name.
  const defs = x.game.content.cards as Readonly<Record<string, CardDef>>;
  const routeOf = (deck: readonly string[]): string => {
    const names = scalersOf(x.game, deck).scalers.filter((s) => s.kind === "card").map((s) => defs[s.id]?.name ?? s.id);
    return names.length === 0 ? "no scaler" : names.join(" + ");
  };
  const cases: BossCase[] = hard.flatMap((c) => {
    const fs = reads.filter((r) => r.case === c.id);
    if (fs.length > 0) return [{ case: c.id, name: c.name, tier: c.tier as "elite" | "boss", act: c.act, fights: fs.map((r) => ({ ...r.fight, route: routeOf(r.deck) })) }];
    // Read as dealt, and holding every flag the content keeps: a run that gathered the pieces that stop its moves.
    const n = Math.max(1, x.shuffles) * 4;
    const flags = Object.keys(x.game.content.flags);
    const lab = [...labFights(x.game, x.spec, x.difficulty, c.id, n, [], "the starter in the lab"), ...(flags.length === 0 ? [] : labFights(x.game, x.spec, x.difficulty, c.id, n, flags, "the starter in the lab, holding every flag a run keeps"))];
    return lab.length === 0 ? [] : [{ case: c.id, name: c.name, tier: c.tier as "elite" | "boss", act: c.act, fights: lab, lab: true as const }];
  });
  return { cases, unread: hard.filter((c) => !cases.some((y) => y.case === c.id)).map((c) => ({ name: c.name, tier: c.tier as "elite" | "boss" })), fights: reads.length };
}

/** The boards the player's whole runs met each elite and boss on (confirm seeds), played on this thread. */
export async function harvestBoss(x: { readonly ref: GameRef; readonly spec: BotSpec; readonly difficulty: Difficulty; readonly overrides: Overrides; readonly runs: number }): Promise<CaseBoard[]> {
  const out: CaseBoard[] = [];
  for (const seeds of chunk(seedsOf("confirm", x.runs), 4)) out.push(...((await runJob({ kind: "caseHarvest", input: { game: x.ref, spec: x.spec, seeds, difficulty: x.difficulty, overrides: x.overrides, tiers: ["elite", "boss"] } } as never)) as CaseBoard[]));
  return out;
}

export type BossLine = { readonly setup: number; readonly idle: number; readonly firstTurn: number; readonly dueWithin: number };

/** Turns after the set-up, of one player's fights or people's, and what they were. */
export type TurnCount = { readonly fights: number; readonly turns: number; readonly idle: number; readonly share: number | null };

export type BossRead = {
  readonly case: string;
  readonly name: string;
  readonly tier: "elite" | "boss";
  readonly act: number;
  readonly fights: number;
  /** The measuring player's fights: foe turns after the set-up, and those that did nothing. */
  readonly turns: number;
  readonly idle: number;
  readonly share: number | null;
  /** People's own fights, as they played them: the same count, judged apart. */
  readonly people: TurnCount;
  /** Of all its turns after the set-up, what they were (`kindsSaid`); and turns before the first that was the boss's, on average. */
  readonly kinds: Readonly<Record<string, number>>;
  readonly waits: number;
  /** By route: turns after the set-up and those that did nothing (a route of at least BOSS_ROUTE_TURNS is judged too). */
  readonly routes: readonly { readonly route: string; readonly turns: number; readonly idle: number; readonly share: number }[];
  /** Fights felled on the player's first turn, by route. */
  readonly firstTurn: readonly { readonly route: string; readonly fights: number; readonly felled: number; readonly share: number; readonly common: boolean }[];
  readonly fails: boolean;
  /** Read in the lab from the starter, no run having reached it. */
  readonly lab: boolean;
};

const r3 = (x: number): number => Math.round(x * 1000) / 1000;

/** What a turn after the set-up was, for the report: what it took, what it would have taken bare, or what came due. */
function kindOf(t: BossTurn, read: TurnRead): string {
  if (read === "idle") return t.set.length > 0 ? "set-up that never came due" : "nothing";
  if (read === "due") return "set-up that came due";
  if (t.took.health > 0) return "health taken";
  if (t.took.block > 0) return "Block spent";
  if (t.took.cards > 0) return "a card lost";
  if ((t.took.gold ?? 0) > 0) return "money taken";
  return "answered (bare it took health, a card or money)";
}

export function judgeBoss(m: Pick<BossMeasured, "cases">, line: BossLine): readonly BossRead[] {
  return m.cases.map((c) => {
    const read = (fs: readonly BossFight[]) => fs.map((f) => ({ f, reads: turnReads(f.foe, line.dueWithin) }));
    const after = (rs: ReturnType<typeof read>) => rs.flatMap((r) => r.f.foe.map((t, i) => ({ t, read: r.reads[i]! })).filter((x) => x.t.turn > line.setup && x.read !== "none"));
    const count = (fs: readonly BossFight[]): TurnCount => {
      const a = after(read(fs));
      const idle = a.filter((x) => x.read === "idle").length;
      return { fights: fs.length, turns: a.length, idle, share: a.length === 0 ? null : r3(idle / a.length) };
    };
    const player = c.fights.filter((f) => f.by !== "person");
    const people = count(c.fights.filter((f) => f.by === "person"));
    const mine = read(player);
    const a = after(mine);
    const idle = a.filter((x) => x.read === "idle").length;
    const kinds: Record<string, number> = {};
    for (const x of a) kinds[kindOf(x.t, x.read)] = (kinds[kindOf(x.t, x.read)] ?? 0) + 1;
    const waited = mine.map((r) => {
      const own = r.reads.filter((x) => x !== "none");
      const i = own.findIndex((x) => x === "threat" || x === "due");
      return i < 0 ? own.length : i;
    });
    const routes = [...new Set(player.map((f) => f.route))].sort();
    const firstTurn = routes.map((route) => {
      const fs = player.filter((f) => f.route === route);
      const felled = fs.filter((f) => f.result === "won" && f.turns <= 1).length;
      const share = fs.length === 0 ? 0 : felled / fs.length;
      return { route, fights: fs.length, felled, share: r3(share), common: share > line.firstTurn };
    });
    const share = a.length === 0 ? null : idle / a.length;
    const byRoute = routes.map((route) => {
      const n = count(player.filter((f) => f.route === route));
      return { route, turns: n.turns, idle: n.idle, share: n.share ?? 0 };
    });
    return {
      case: c.case,
      name: c.name,
      tier: c.tier,
      act: c.act,
      fights: player.length,
      turns: a.length,
      idle,
      share: share === null ? null : r3(share),
      people,
      kinds,
      waits: waited.length === 0 ? 0 : Math.round((waited.reduce((x, y) => x + y, 0) / waited.length) * 10) / 10,
      firstTurn,
      routes: byRoute,
      fails: (share !== null && share > line.idle) || byRoute.some((r) => r.turns >= BOSS_ROUTE_TURNS && r.share > line.idle) || (people.share !== null && people.share > line.idle),
      lab: c.lab === true,
    };
  });
}

const pct = (x: number | null): string => (x === null ? "not read" : `${Math.round(100 * x)}%`);

/** What a boss's turns after its set-up were, in words: "health taken 31, set-up that never came due 4". */
export function kindsSaid(kinds: Readonly<Record<string, number>>): string {
  const out = Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`);
  return out.length === 0 ? "nothing" : out.join(", ");
}

export function renderBoss(m: BossMeasured, reads: readonly BossRead[], line: BossLine): string {
  const L: string[] = [`# What each boss does on its turns: ${m.game}`, ""];
  L.push(`${m.difficulty}, the boards ${m.seeds.runs} runs of ${m.players.map((p) => `${p.name} (${p.what})`).join(", ")} met each boss and elite on (${m.seeds.pool} seeds), each played ${m.shuffles} times, and people's own recorded fights as they played them; content ${m.contentHash}, engine ${m.engineHash}, players ${m.playerHash}. A foe turn threatened when it took something from the player who was there (health, Block he laid, a card of his put out of play) or would have taken health or a card had he answered nothing on his turn before it. A turn that only set something up (a foe's strength raised, someone brought in, a status or a card given, a change on the board, his standing defence worn by a hit it took whole) counts when a turn within ${line.dueWithin} after it threatens (boss.due-within); a turn no foe stood in is nobody's and not read. The first ${line.setup} turns are set-up (boss.setup); a boss fails when more than ${pct(line.idle)} of its turns after them do nothing (boss.idle-line), by the player's fights or by people's.`, "");
  L.push("| Boss or elite | Act | Fights | Turns after set-up | Did nothing | People's fights: turns, did nothing | Waits before its first threat | What its turns were | Felled on the first turn |", "|---|---|---|---|---|---|---|---|---|");
  for (const r of reads)
    L.push(`| ${r.name} (${r.tier})${r.lab ? ", read in the lab" : ""}${r.fails ? " **idles**" : ""} | ${r.act} | ${r.fights} | ${r.turns} | ${pct(r.share)} | ${r.people.fights === 0 ? "none" : `${r.people.fights} fights: ${r.people.turns}, ${pct(r.people.share)}`} | ${r.waits} | ${kindsSaid(r.kinds)} | ${r.firstTurn.map((x) => `${x.route}: ${x.felled} of ${x.fights}${x.common ? " (common)" : ""}`).join("; ")} |`);
  if (reads.some((r) => r.lab)) L.push("", `Read in the lab: no run reached ${reads.filter((r) => r.lab).map((r) => r.name).join(", ")}, so each was fought from the starter at ${BOSS_LAB_HEALTH} times its health, to see what its turns do.`);
  if (m.unread.length > 0) L.push("", `Not reached by any run, the player's or a person's, nor read in the lab: ${m.unread.map((u) => `${u.name} (${u.tier})`).join(", ")}.`);
  return `${L.join("\n")}\n`;
}
