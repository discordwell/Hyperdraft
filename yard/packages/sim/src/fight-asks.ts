// What a fight asks of the player (BRIEF 5.24, the owner: "The final boss just kind of sits around and does nothing";
// "if you don't get defense, that's in your first turn and they're attacking the first turn. That's really rough").
// Two measures over the boards a run met its fights on (case-bench.ts `CaseBoard`), each board played again on several
// shuffles by a player:
//
// - **Foe turns.** Every enemy turn of a fight, booked from the events `step` returns: the health it took, what of its
//   hits the player's Block took, what a module took before Block (standing defence: a wall), what came in, the status
//   stacks and cards it gave the player, the player's cards it put out of play, and the module's events in it. A turn
//   that took no health, met no Block, brought no one, gave nothing, put nothing out of play and moved nothing on the
//   module's board (an event naming no card, as a block frozen) asks nothing of the player (`asks`): what standing
//   defence takes without a choice is not an ask (a module's event naming the card that took a hit, a wall struck).
//   And every player turn's plays, by card, so the first third of a fight is read against its last (`flatness`).
// - **The first turn.** The hand each board deals as the fight opens, the health the first enemy turn takes, and what
//   its foes aimed at the player before any defence. Which cards in that hand answer the first turn is read by a probe
//   (`answerProbe`): the fight opened on the same board with the card alone in the deck, against the deck empty, on the
//   same shuffles; a card that takes health off what the first enemy turn costs (absorbing it, or preventing it: an
//   intent cancelled, a foe felled) is an answer to that fight. The probe reads every game's cards the same way, a
//   module's as well as the chassis's, by what they do when played.
//
// Every number is a measure, never a verdict: the checks that read them (harness/checks/fights/) hold the lines.

import type { Action, CardId, CardInstance, CardUid, CaseId, CaseTier, Difficulty, Game, GameState, LogEntry } from "@yard/core";
import { caseDef, legalAction, newRun, observe, seed, step } from "@yard/core";
import type { Bot } from "./bots.ts";
import type { CaseBoard } from "./case-bench.ts";
import { mix, publicModel } from "./model.ts";
import type { Overrides } from "./overrides.ts";
import { applyOverrides } from "./overrides.ts";
import type { BotSpec, GameRef } from "./task.ts";
import { loadGame, makeBot } from "./task.ts";

// ---- the records ----------------------------------------------------------------------------------------------------

/** One enemy turn, as the player meets it. */
export type FoeTurn = {
  readonly turn: number;
  /** Health the player lost in it, to hits and to anything else. */
  readonly hpLost: number;
  /** What its hits on the player came to before any defence. */
  readonly hit: number;
  /** Of that, what the player's Block took. */
  readonly blocked: number;
  /** Of that, what a module took before Block: standing defence (a wall). */
  readonly held: number;
  /** Foes that came in during it: called, or a wave. */
  readonly arrived: number;
  /** Status stacks put on the player. */
  readonly statuses: number;
  /** Status stacks a foe put on itself or another foe: its strength raised, the danger grown. */
  readonly raised: number;
  /** Cards put into the player's deck or piles. */
  readonly cards: number;
  /** The player's cards put out of play or out of the piles (a wall broken to the discard pile). */
  readonly lost: number;
  /** The run's money taken from the player in it (ask only-skating T1-threat-loot: a party whose want is his loot). */
  readonly gold: number;
  /** The module's events in it that name no card of the player's: its board moved (a block frozen), not a wall struck. */
  readonly moved: number;
  /** The module's events in it, by name. */
  readonly mech: Readonly<Record<string, number>>;
  /** The foes that acted, by name, in order. */
  readonly acts: readonly string[];
};

/** One player turn: the cards played or laid from the hand, by card id. */
export type PlayTurn = { readonly turn: number; readonly played: readonly string[] };

/** A card as dealt: its id and tier. */
export type Dealt = { readonly card: string; readonly tier: number };

/** One fight played from a board, booked. */
export type AskFight = {
  readonly case: string;
  readonly tier: CaseTier;
  readonly act: number;
  /** The board's run seed and day, and the shuffle: which replay this is. */
  readonly seed: number;
  readonly day: number;
  readonly shuffle: number;
  readonly maxHp: number;
  readonly hpStart: number;
  readonly hpEnd: number;
  readonly result: "won" | "lost" | "stopped";
  /** Player turns played. */
  readonly turns: number;
  readonly foe: readonly FoeTurn[];
  readonly plays: readonly PlayTurn[];
  /** The hand as the first turn opened. */
  readonly hand: readonly Dealt[];
};

/** Whether a foe turn asked anything of the player (see the header). */
export function asks(t: FoeTurn): boolean {
  return t.hpLost > 0 || t.blocked > 0 || t.arrived > 0 || t.statuses > 0 || t.cards > 0 || t.lost > 0 || t.gold > 0 || t.moved > 0;
}

// ---- booking ----------------------------------------------------------------------------------------------------------

const PILES = new Set(["hand", "discard", "window", "unseen", "exhausted", "habits", "resolving"]);
const OUT = new Set(["discard", "exhausted", "gone"]);

type Acc = { hpLost: number; hit: number; blocked: number; held: number; arrived: number; statuses: number; raised: number; cards: number; lost: number; gold: number; moved: number; mech: Record<string, number>; acts: string[] };

const empty = (): Acc => ({ hpLost: 0, hit: 0, blocked: 0, held: 0, arrived: 0, statuses: 0, raised: 0, cards: 0, lost: 0, gold: 0, moved: 0, mech: {}, acts: [] });

/** Every event of an enemy turn, depth first, into `acc`; the foes that acted are its `enemyAct` blocks. */
function foeEvents(entries: readonly LogEntry[], acc: Acc, end: (won: boolean) => void): void {
  for (const x of entries) {
    if ("block" in x) {
      if (x.block === "enemyAct") acc.acts.push(x.label);
      foeEvents(x.children, acc, end);
      continue;
    }
    switch (x.e) {
      case "hp":
        if (x.unit.unit === "player" && x.delta < 0) acc.hpLost -= x.delta;
        break;
      case "hit":
        if (x.target.unit === "player") {
          acc.hit += x.amount;
          acc.blocked += x.absorbed;
          acc.held += x.taken ?? 0;
        }
        break;
      case "arrived":
        acc.arrived++;
        break;
      case "status":
        if (x.unit.unit === "player" && x.delta > 0) acc.statuses += x.delta;
        else if (x.unit.unit === "enemy" && x.delta > 0) acc.raised += x.delta;
        break;
      case "cardGained":
        acc.cards++;
        break;
      case "cardMoved":
        if (PILES.has(x.from) && OUT.has(x.to)) acc.lost++;
        break;
      case "gold":
        if (x.delta < 0) acc.gold -= x.delta;
        break;
      case "mech":
        acc.mech[x.ev] = (acc.mech[x.ev] ?? 0) + 1;
        if (x.about?.card === undefined) acc.moved++;
        break;
      case "encounterEnded":
        end(x.result === "victory");
        break;
      default:
        break;
    }
  }
}

type Open = {
  readonly fight: Omit<AskFight, "hpEnd" | "result" | "turns" | "foe" | "plays">;
  turn: number;
  readonly foe: FoeTurn[];
  readonly plays: PlayTurn[];
  played: string[];
  ended: "won" | "lost" | null;
};

/**
 * Books the fights a run of steps passes through: one `AskFight` per encounter, opened on `encounterStarted` (or on a
 * state already in one, `openOn`) and closed on `encounterEnded`, as the fight log does.
 */
export class AskBook {
  private open: Open | null = null;
  readonly done: AskFight[] = [];
  private readonly game: Game;
  private readonly at: { readonly seed: number; readonly day: number; readonly shuffle: number };
  constructor(game: Game, at: { readonly seed: number; readonly day: number; readonly shuffle: number }) {
    this.game = game;
    this.at = at;
  }

  /** Enemy turns booked in the fight open now. */
  foeTurns(): number {
    return this.open?.foe.length ?? 0;
  }

  /** Opens the fight a state is already in (a cold open, which its new run starts). */
  openOn(state: GameState): void {
    if (state.screen.screen === "encounter") this.start(state, state.screen.enc.caseId);
  }

  onStep(after: GameState, events: readonly LogEntry[]): void {
    const cardOf = (uid: CardUid): string => after.run.deck[uid]?.card ?? "?";
    for (const x of events) this.visit(x, after, cardOf);
  }

  private visit(x: LogEntry, after: GameState, cardOf: (uid: CardUid) => string): void {
    const o = this.open;
    if ("block" in x) {
      if (x.block === "enemyTurn" && o !== null) {
        // The player's turn ends where the enemy turn begins: its plays are booked with it.
        o.plays.push({ turn: o.turn, played: o.played });
        o.played = [];
        const acc = empty();
        foeEvents(x.children, acc, (won) => void (o.ended = won ? "won" : "lost"));
        o.foe.push({ turn: o.turn, ...acc });
        return;
      }
      for (const c of x.children) this.visit(c, after, cardOf);
      if (x.block === "encounterEnd") this.close(after);
      return;
    }
    if (x.e === "encounterStarted") this.start(after, x.case);
    else if (o === null) return;
    else if (x.e === "turnStarted") o.turn = x.turn;
    else if (x.e === "encounterEnded") o.ended = x.result === "victory" ? "won" : "lost";
    else if (x.e === "cardMoved" && x.from === "hand" && x.to === "resolving") o.played.push(cardOf(x.card));
  }

  private start(state: GameState, caseId: CaseId): void {
    const def = caseDef(this.game.content, caseId);
    const hand = state.screen.screen === "encounter" ? state.screen.enc.piles.hand.map((h) => dealtOf(state.run.deck[h.uid])) : [];
    this.open = {
      fight: { case: caseId, tier: def.tier, act: def.act, seed: this.at.seed, day: this.at.day, shuffle: this.at.shuffle, maxHp: state.run.maxHp, hpStart: state.run.hp, hand },
      turn: 1,
      foe: [],
      plays: [],
      played: [],
      ended: null,
    };
  }

  private close(state: GameState): void {
    const o = this.open;
    if (o === null) return;
    if (o.played.length > 0) o.plays.push({ turn: o.turn, played: o.played });
    this.done.push({ ...o.fight, hpEnd: o.ended === "lost" ? 0 : state.run.hp, result: o.ended ?? "stopped", turns: o.turn, foe: o.foe, plays: o.plays });
    this.open = null;
  }

  /** Closes a fight left open (stopped early). */
  finish(state: GameState): void {
    this.close(state);
  }
}

function dealtOf(c: CardInstance | undefined): Dealt {
  return { card: c?.card ?? "?", tier: c?.tier ?? 0 };
}

// ---- playing boards again ------------------------------------------------------------------------------------------

/** The fight loop's cap on decisions, as the case bench caps a fight. */
const FIGHT_CAP = 5000;

function decide(game: Game, state: GameState, bot: Bot): Action {
  const d = bot.decide(observe(game, state), publicModel(game, state));
  const legal = legalAction(game, state, d.key);
  if (legal === null) throw new Error(`${bot.name} chose ${d.key}, which is not legal`);
  return legal.action;
}

/** The run's deck with only these cards in it, for the probe. */
function withDeck(state: GameState, cards: readonly Dealt[]): GameState {
  const deck: Record<number, CardInstance> = {};
  cards.forEach((c, i) => {
    const like = Object.values(state.run.deck).find((x) => x.card === c.card);
    deck[i + 1] = { uid: (i + 1) as CardUid, card: c.card as CardId, tier: c.tier, lifetime: "run", origin: like?.origin ?? (String(i + 1) as CardInstance["origin"]) };
  });
  return { ...state, run: { ...state.run, deck: deck as GameState["run"]["deck"] } };
}

export type PlayOptions = {
  /** Opens a cold open's new run; a board keeps its own run's. */
  readonly difficulty: Difficulty;
  /** Stop once this many enemy turns are booked (the first-turn measure: 1). */
  readonly stopAfter?: number;
  /** Plays the fight with only these cards in the deck (the answer probe). */
  readonly deck?: readonly Dealt[];
};

/**
 * The step a probe's deck takes in place of a follow that changes the run's deck (a Study's upgrade, a buy or a removal
 * at the Fence, a reward's card): the same screen's way out with the deck as it is, which ends the day as the follow
 * did. A boss's day can end on any of them, and the follow named a card of the run's own deck: on the probe's deck it
 * was rejected, or changed the probe's card (T5 r3: the scaffold's boss, met after an upgrade of the run's card 1).
 */
const DECK_FREE: Partial<Record<Action["t"], Action>> = { upgrade: { t: "finishStudy" }, buyCard: { t: "leaveFence" }, tradeCard: { t: "leaveFence" }, removeCard: { t: "leaveFence" }, takeCard: { t: "skipCard" } };

/**
 * One board played again on shuffle `k` by `bot`, booked: the run's seed changed before the follow (a cold open's new
 * run started on another seed), so every shuffle and roll of the fight differs and nothing else, as the case bench does.
 */
export function playBoard(game: Game, b: CaseBoard, k: number, bot: Bot, o: PlayOptions): AskFight | null {
  bot.reset();
  const book = new AskBook(game, { seed: b.seed, day: b.day, shuffle: k });
  const s = seed(mix(b.seed, b.day, k + 1));
  let state: GameState;
  if (b.board === null || b.follow === null) {
    const deck = o.deck?.map((c) => ({ card: c.card as CardId, upgraded: c.tier > 0, tier: c.tier }));
    state = newRun(game, { seed: s, difficulty: o.difficulty, coldOpen: b.caseId as CaseId, ...(deck === undefined ? {} : { deck }) });
    book.openOn(state);
  } else {
    const board: GameState = { ...b.board, run: { ...b.board.run, seed: s } };
    const before = o.deck === undefined ? board : withDeck(board, o.deck);
    const follow = o.deck === undefined ? b.follow : (DECK_FREE[b.follow.t] ?? b.follow);
    const r = step(game, before, follow, { events: true });
    if (!r.ok) throw new Error(`fight asks: the follow into ${b.caseId} was rejected`);
    book.onStep(r.state, r.events);
    state = r.state;
  }
  for (let i = 0; i < FIGHT_CAP && state.screen.screen === "encounter"; i++) {
    if (o.stopAfter !== undefined && book.foeTurns() >= o.stopAfter) break;
    const action = decide(game, state, bot);
    const r = step(game, state, action, { events: true });
    if (!r.ok) throw new Error("fight asks: a legal action was rejected");
    book.onStep(r.state, r.events);
    state = r.state;
  }
  book.finish(state);
  return book.done.find((f) => f.case === b.caseId) ?? book.done[0] ?? null;
}

// ---- the answer probe -------------------------------------------------------------------------------------------------

/** What a probe of one card in one fight read: the first enemy turn's health lost with the card alone, and with none. */
export type AnswerProbe = { readonly case: string; readonly card: string; readonly tier: number; readonly with: number; readonly without: number; readonly samples: number };

/** Health a card must take off the first enemy turn, on average over the probe's shuffles, to answer it. */
export const ANSWER_HP = 1;

export const isAnswer = (p: AnswerProbe): boolean => p.without - p.with >= ANSWER_HP;

/**
 * Each card, alone in the deck, against the fight's first enemy turn on `b`'s board, on `samples` shuffles, against
 * the deck empty on the same shuffles.
 */
export function answerProbe(game: Game, b: CaseBoard, cards: readonly Dealt[], bot: Bot, samples: number, difficulty: Difficulty): AnswerProbe[] {
  const firstTurn = (deck: readonly Dealt[]): number => {
    let sum = 0;
    for (let k = 0; k < samples; k++) sum += playBoard(game, b, 1000 + k, bot, { difficulty, stopAfter: 1, deck })?.foe[0]?.hpLost ?? 0;
    return sum / Math.max(1, samples);
  };
  const without = firstTurn([]);
  return cards.map((c) => ({ case: b.caseId, card: c.card, tier: c.tier, with: firstTurn([c]), without, samples }));
}

// ---- readings -------------------------------------------------------------------------------------------------------

/** Fights a reading needs before its share is a reading. */
export const MIN_FIGHTS = 4;

/** One boss or elite fight's foe turns, by one player: the share that asked nothing, or null with too few fights. */
export type FoeReading = { readonly case: string; readonly act: number; readonly tier: CaseTier; readonly fights: number; readonly foeTurns: number; readonly quiet: number | null };

const r3 = (x: number): number => Math.round(x * 1000) / 1000;
const byCase = (fights: readonly AskFight[]): Map<string, AskFight[]> => {
  const by = new Map<string, AskFight[]>();
  for (const f of fights) by.set(f.case, [...(by.get(f.case) ?? []), f]);
  return by;
};

/** Quiet shares by fight. */
export function foeReadings(fights: readonly AskFight[]): FoeReading[] {
  return [...byCase(fights)].map(([id, fs]) => {
    const turns = fs.flatMap((f) => f.foe);
    const quiet = turns.filter((t) => !asks(t)).length;
    return { case: id, act: fs[0]!.act, tier: fs[0]!.tier, fights: fs.length, foeTurns: turns.length, quiet: fs.length < MIN_FIGHTS || turns.length === 0 ? null : r3(quiet / turns.length) };
  });
}

export type Flatness = { readonly fights: number; readonly change: number; readonly spread: number; readonly flat: boolean };

const tvd = (a: readonly string[], b: readonly string[]): number => {
  const ca = new Map<string, number>();
  const cb = new Map<string, number>();
  for (const x of a) ca.set(x, (ca.get(x) ?? 0) + 1);
  for (const x of b) cb.set(x, (cb.get(x) ?? 0) + 1);
  let d = 0;
  for (const k of new Set([...ca.keys(), ...cb.keys()])) d += Math.abs((ca.get(k) ?? 0) / Math.max(1, a.length) - (cb.get(k) ?? 0) / Math.max(1, b.length));
  return d / 2;
};

/** A small fixed generator, so the reshuffled spread is the same on every run. */
function rand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0;
    return s / 2 ** 32;
  };
}

/**
 * The row change of one fight's replays: the cards played in each fight's first third of turns against its last,
 * pooled, as a total variation distance, less the same with each fight's turns reshuffled (40 times, the mean); and the
 * reshuffled spread. Flat: the change is within two spreads. Null under MIN_FIGHTS fights of three turns or more.
 */
export function flatness(fights: readonly AskFight[]): Flatness | null {
  const seqs = fights.map((f) => f.plays.map((p) => p.played)).filter((s) => s.length >= 3);
  if (seqs.length < MIN_FIGHTS) return null;
  const split = (ss: readonly (readonly (readonly string[])[])[]): number => {
    const first: string[] = [];
    const last: string[] = [];
    for (const s of ss) {
      const k = Math.max(1, Math.floor(s.length / 3));
      for (const t of s.slice(0, k)) first.push(...t);
      for (const t of s.slice(s.length - k)) last.push(...t);
    }
    return tvd(first, last);
  };
  const change = split(seqs);
  const r = rand(seqs.length * 7919 + seqs.flat().length);
  const shuffled: number[] = [];
  for (let i = 0; i < 40; i++)
    shuffled.push(
      split(
        seqs.map((s) => {
          const c = [...s];
          for (let j = c.length - 1; j > 0; j--) {
            const k = Math.floor(r() * (j + 1));
            [c[j], c[k]] = [c[k]!, c[j]!];
          }
          return c;
        }),
      ),
    );
  const mean = shuffled.reduce((a, x) => a + x, 0) / shuffled.length;
  const sd = Math.sqrt(shuffled.reduce((a, x) => a + (x - mean) ** 2, 0) / (shuffled.length - 1));
  return { fights: seqs.length, change: r3(change - mean), spread: r3(sd), flat: change - mean <= 2 * sd };
}

/** One fight's first turns: its opening hands, read against the probe's answers. */
export type FirstTurn = {
  readonly case: string;
  readonly act: number;
  readonly tier: CaseTier;
  readonly hands: number;
  /** Hands whose fight's foes aimed a hit at the player in the first enemy turn. */
  readonly hit: number;
  /** Hands that hold no answer. */
  readonly bare: number;
  /** The first enemy turn's health lost, as a share of the hero's health: with no answer in hand, with one. */
  readonly costBare: number | null;
  readonly costAnswered: number | null;
  /** Hands that hold no answer and lose at least `health` of the hero's health in that turn. */
  readonly unlucky: number;
};

const mean = (xs: readonly number[]): number | null => (xs.length === 0 ? null : r3(xs.reduce((a, x) => a + x, 0) / xs.length));

export function firstTurns(first: readonly AskFight[], probes: readonly AnswerProbe[], health: number): FirstTurn[] {
  const answers = new Set(probes.filter(isAnswer).map((p) => `${p.case}|${p.card}@${p.tier}`));
  return [...byCase(first)]
    .map(([id, fs]) => {
      const answered = (f: AskFight) => f.hand.some((c) => answers.has(`${id}|${c.card}@${c.tier}`));
      const lost = (f: AskFight) => (f.foe[0]?.hpLost ?? 0) / Math.max(1, f.maxHp);
      const bare = fs.filter((f) => !answered(f));
      return {
        case: id, act: fs[0]!.act, tier: fs[0]!.tier,
        hands: fs.length,
        hit: fs.filter((f) => (f.foe[0]?.hit ?? 0) > 0).length,
        bare: bare.length,
        costBare: mean(bare.map(lost)),
        costAnswered: mean(fs.filter(answered).map(lost)),
        unlucky: bare.filter((f) => lost(f) >= health).length,
      };
    })
    .sort((a, b) => a.act - b.act || a.case.localeCompare(b.case));
}

// ---- jobs ----------------------------------------------------------------------------------------------------------

export type AskJob = {
  readonly game: GameRef;
  readonly spec: BotSpec;
  readonly difficulty: Difficulty;
  readonly overrides: Overrides;
  readonly boards: readonly CaseBoard[];
  readonly samples: number;
  /** Stop each fight after this many enemy turns (the first-turn measure: 1); absent plays each to its end. */
  readonly stopAfter?: number;
};

export async function askJob(job: AskJob): Promise<AskFight[]> {
  const game = applyOverrides(await loadGame(job.game), job.overrides);
  const bot = makeBot(game, job.spec);
  const out: AskFight[] = [];
  for (const b of job.boards)
    for (let k = 0; k < job.samples; k++) {
      const f = playBoard(game, b, k, bot, { difficulty: job.difficulty, ...(job.stopAfter === undefined ? {} : { stopAfter: job.stopAfter }) });
      if (f !== null) out.push(f);
    }
  return out;
}

export type AnswerJob = {
  readonly game: GameRef;
  readonly spec: BotSpec;
  readonly difficulty: Difficulty;
  readonly overrides: Overrides;
  /** One board a fight, and the cards to probe in it. */
  readonly fights: readonly { readonly board: CaseBoard; readonly cards: readonly Dealt[] }[];
  readonly samples: number;
};

export async function answerJob(job: AnswerJob): Promise<AnswerProbe[]> {
  const game = applyOverrides(await loadGame(job.game), job.overrides);
  const bot = makeBot(game, job.spec);
  return job.fights.flatMap((f) => answerProbe(game, f.board, f.cards, bot, job.samples, job.difficulty));
}
