// The fight-by-fight log behind `pnpm sim:fights` (bin/fights.ts): one row per
// run with one row per fight in it, read by a step observer (harness.ts
// `onStep`) from the events `step` returns, as the harness books its own
// tables. Encounters open and close on `encounterStarted` and
// `encounterEnded`, never on the screen, so a step that ends one case and
// starts the next is booked right. fight-table.ts sums the rows per case and
// per kind and pairs two arms by seed.
//
// What each fight records:
// - HP as it started and as it ended (before the case's heal, rule 96; 0 on a
//   loss), the turn it ended on, and the turn each step filled.
// - The HP you lost to each source: each enemy's intent by name ("Big Sal:
//   Shakedown"), the Scene's ("Scene: Fire"), Bleeding, your own cards
//   ("self: Bathtub Gin") and triggers ("relic: ...", "Goon: trigger"), so the
//   sources sum to the damage taken.
// - Turns with no progress (nothing placed, no step filled, no enemy
//   defeated), counted as harness.ts counts them; turns that put nothing on
//   the case (nothing placed on a step, the optional one aside, and no step
//   filled); turns that ended with a card spent (the play-or-spend choice);
//   turns that started with a Defeat step open (a step with a Defeat way and
//   no symbol way); and turns that started with no open step that takes
//   symbols (an open beat of Defeat steps alone, where spends are lost: rules
//   28, 33, 183).
// - Waves (rules 176-182, encounter v2's A2): whether a won fight was cracked
//   or passed by fighting; the turns that ended with exactly one enemy
//   standing as the enemy turn began (ruling 8's gate on the keep-one habit),
//   and of those the ones with a wave still to come; the HP lost to enemies a
//   wave brought; and the turn the last wave first came in, and why.
// - Drinking (rules 165-172, the owner's third design of 2026-12-04), each by
//   the Drunk read as the turn started (read off the state at the turn's
//   first decision): turns, cards with dead symbols and their symbols as the
//   turn started, Attack cards that missed and the enemy HP those misses cost
//   (the same play on a copy whose card is not marked to miss), the symbols
//   placed and the enemy HP dealt in the turn; turns whose plays took Drunk
//   above the free line; whether the fight was won with Drunk above it (never
//   paid, rule 83); and the Drunk the last turn read.
// - What the plays were (players.ts PlayCounts): cards played and spent,
//   Habits and drink cards played, and the turn each enemy type was first
//   killed.
// Per run: HP as the boss started and as its fight ended, off-duty days, each
// card reward with its offer and the pick, and each Fence visit, in the
// players' record's shapes (players.ts), so a bot's runs and the model
// players' read alike; and the run's wall time and, for each Habit drawn, how
// often it was drawn and played (from the run's own stats, harness.ts).

import type { Action, CardUid, CaseTier, EncounterWay, EnemyId, EnemyUid, EventBlock, Game, GameEvent, GameState, LogEntry, StepDef, StepKey, TriggerSource, WaveWhy } from "@yard/core";
import { cloneState, createLog, drunkFree, encSim, everyBeat, faceSymbols, gainedOnTheWay, passPay, payloadsOf, progressSteps, staysAtZero, step, willMiss } from "@yard/core";
import type { RunRow, Stats } from "./metrics.ts";
import { newStats } from "./metrics.ts";
import type { StepSeen } from "./harness.ts";
import { playMeasuredRun } from "./harness.ts";
import { flat } from "./bot.ts";
import { simIn } from "./model.ts";
import { listsMoves, turnMoves } from "./moves.ts";
import { restKey } from "./rest-key.ts";
import type { Task } from "./task.ts";
import type { CardPick, FenceVisit, PlayCounts } from "./players.ts";
import { visitCards } from "./players.ts";
import type { PickOption } from "./policy.ts";
import { loadGame, makeBot } from "./task.ts";
import { NO_OVERRIDES, applyOverrides } from "./overrides.ts";

/** Per Drunk read as a turn started (rule 165), index 0 to the cap. */
export type ByDrunk = readonly number[];

export type DrinkCounts = {
  /** Turns played, by the Drunk read as each started. */
  readonly turns: ByDrunk;
  /** Cards with dead symbols as the turn started (rule 168), and the symbols on them. */
  readonly deadCards: ByDrunk;
  readonly deadSymbols: ByDrunk;
  /** Attack cards played that missed (rule 167), and the enemy HP those misses cost. */
  readonly misses: ByDrunk;
  readonly missLost: ByDrunk;
  /** Symbols placed on steps, and enemy HP lost, in the turn. */
  readonly placed: ByDrunk;
  readonly dealt: ByDrunk;
  /** Turns whose plays took Drunk above the free line. */
  readonly drankPast: number;
  /** Won with Drunk above the free line as it ended, so never paid (rule 83). */
  readonly burstWin: boolean;
  /** The Drunk the fight's last turn read. */
  readonly lastRead: number;
};

export type FightRow = {
  readonly case: string;
  readonly tier: CaseTier;
  readonly act: number;
  readonly day: number;
  readonly hpStart: number;
  /** HP the moment the fight ended, before the case's heal (rule 96); 0 on a loss. */
  readonly hpEnd: number;
  readonly result: "won" | "lost";
  /** The turn the fight ended on. */
  readonly turns: number;
  /** The case's steps in order, beat after beat, and the turn each filled (0 before turn 1); a step never filled is absent. */
  readonly steps: readonly string[];
  readonly filled: Readonly<Record<string, number>>;
  /** HP lost to each source (see the header); they sum to the damage taken. */
  readonly dmg: Readonly<Record<string, number>>;
  /** HP healed during the fight. */
  readonly healed: number;
  /** Turns with no progress, as harness.ts counts them. */
  readonly zeroTurns: number;
  /** Turns that put nothing on the case: nothing placed on a step (the optional step aside) and no step filled. */
  readonly idleCaseTurns: number;
  /** Turns that ended with at least one card spent (rule 22). */
  readonly spendTurns: number;
  /** Turns that started with a Defeat step open: one with a Defeat way and no symbol way. */
  readonly defeatTurns: number;
  /** Turns that started with no open step that takes symbols, where spends are lost (rules 28, 33, 183). */
  readonly noSymbolTurns: number;
  /** Turns in which symbols you spent or placed were lost (rule 28): a spend, a Fill or the Floor that the case could not use. */
  readonly lostTurns: number;
  readonly drink: DrinkCounts;
  readonly waves: WaveCounts;
  readonly play: PlayCounts;
  /** The build the fight was met with (act1-rulings: ordinary cases split by how much the deck has grown by that day). */
  readonly build: FightBuild;
  /** The maintainer's ruling 17: what a last enemy left standing costs (Lingering). */
  readonly lingering: Lingering;
  /** The maintainer's ruling 28 (2026-12-04): turns whose spend earned a Hunch (rule 26). */
  readonly hunches: number;
};

/**
 * The maintainer's ruling 17 (2026-12-04: "Leaving the last enemy standing is a decision, and it must cost something
 * ... The retuning reports, for turns after a kill was left, the HP they cost."): the enemy turns that followed a turn
 * ended with a last enemy the hand could have killed (FightLog's lethalLeft), the HP lost in them, and the part that
 * enemy took; and, per enemy type, the HP its actions cost by the turn of its life it acted on (index 0 its first act,
 * the last index its sixth and later), with how many acts of that turn of life there were.
 */
export type Lingering = {
  readonly afterLethal: { readonly turns: number; readonly hp: number; readonly fromIt: number };
  readonly byAct: Readonly<Record<string, { readonly acts: readonly number[]; readonly hp: readonly number[] }>>;
};

/** Lingering's turns of an enemy's life: its 1st to 5th acts, and the 6th and later together. */
export const LIFE_TURNS = 6;

/**
 * A build as a fight meets it: the run's own cards, the upgraded ones among them, its relics, and its home symbol (the
 * one most of its cards' printed symbols are, wilds aside; null on a tie): what the deck has grown by that day.
 */
export type FightBuild = {
  readonly cards: number;
  readonly upgraded: number;
  readonly relics: number;
  readonly home: string | null;
  /** Cards gained since the run started (rewards, the Fence), and starting cards no longer in the deck (removed at the Fence); absent in rows written before 2026-12-05. */
  readonly added?: number;
  readonly removed?: number;
};

/** The build `run` holds (FightBuild). A starting card's origin is its place in the starting deck, a number (rule 129). */
export function fightBuild(game: Game, run: GameState["run"]): FightBuild {
  const counts = new Map<string, number>();
  let cards = 0;
  let upgraded = 0;
  let added = 0;
  let starting = 0;
  for (const c of Object.values(run.deck)) {
    const def = game.content.cards[c.card];
    if (c.lifetime !== "run" || def === undefined || def.type === "junk") continue;
    cards++;
    if (gainedOnTheWay(c)) added++;
    else starting++;
    if (c.tier > 0) upgraded++;
    for (const s of faceSymbols(def, c.tier)) if (s !== "wild") counts.set(s, (counts.get(s) ?? 0) + 1);
  }
  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const home = ranked.length === 0 || (ranked.length > 1 && ranked[0]![1] === ranked[1]![1]) ? null : ranked[0]![0];
  const starter = game.content.starterDeck.filter((id) => game.content.cards[id]?.type !== "junk").length;
  return { cards, upgraded, relics: run.relics.length, home, added, removed: Math.max(0, starter - starting) };
}

/** Rules 176-182 in one fight. */
export type WaveCounts = {
  /** A won fight cracked (rule 39) or passed by fighting (rule 181); null for a loss. */
  readonly way: EncounterWay | null;
  /** Turns that reached an enemy turn, those that began it with exactly one enemy standing, and of those the ones with a later wave still to come. */
  readonly turnEnds: number;
  readonly oneLeft: number;
  readonly oneLeftWaveToCome: number;
  /**
   * The maintainer's ruling 9 (2026-12-04): turns ended with exactly one enemy standing that the hand could have
   * killed, by playing cards it held as the turn ended within the energy left, without the cards those plays draw.
   */
  readonly lethalLeft: number;
  /** HP lost to the intents of enemies a later wave brought. */
  readonly waveDmg: number;
  /** The turn the case's last wave first came in, and why; null if it never came. */
  readonly lastWave: { readonly turn: number; readonly why: WaveWhy } | null;
};

export type FightRunRow = {
  readonly seed: number;
  readonly result: RunRow["result"];
  readonly act: number;
  readonly day: number;
  /** HP as the first boss fight started, and as it ended (before the boss's heal; 0 on a loss); null if never reached. */
  readonly bossHp: number | null;
  readonly bossEndHp: number | null;
  /** Off-duty days taken (rule 109), and leads followed. */
  readonly offDuty: { readonly rest: number; readonly study: number; readonly fence: number };
  /** Each off-duty day: what it was, its day and the HP the run had (act1-rulings: Rest on the day it is needed). */
  readonly offDutyDays: readonly { readonly what: string; readonly day: number; readonly hp: number }[];
  readonly follows: number;
  readonly fights: readonly FightRow[];
  /** Card rewards (the offer, the deck it would join, the pick) and Fence visits, as the players' record keeps them. */
  readonly picks: readonly CardPick[];
  readonly fence: readonly FenceVisit[];
  /** The run's wall time (harness.ts RunRow.seconds), for the time a run takes at a skill. */
  readonly seconds: number;
  /** For each Habit drawn in the run: times drawn and times played (the run's stats), for Habit play rates. */
  readonly habits: Readonly<Record<string, { readonly drawn: number; readonly played: number }>>;
  /** Every lead that was on the board at some point in the run, in the order each first showed (act1-rulings item 18: which cases a run meets). */
  readonly leadsSeen: readonly string[];
};

export type FightLogResult = { readonly rows: FightRunRow[] };

type Unit = { readonly uid: EnemyUid; readonly def: EnemyId; intent: string | null; readonly fromWave: boolean; acts: number };

type Fight = {
  readonly caseId: string;
  readonly tier: CaseTier;
  readonly build: FightBuild;
  readonly act: number;
  readonly day: number;
  readonly hpStart: number;
  /** In the case's order, each with its beat (rule 183). */
  readonly steps: { readonly key: string; readonly beat: number; def: StepDef; filled: boolean }[];
  readonly filled: Record<string, number>;
  readonly dmg: Record<string, number>;
  healed: number;
  turn: number;
  zero: number;
  /** The case moved this turn: a symbol placed on a step or a step filled. */
  caseMoved: boolean;
  idleCase: number;
  spendTurns: number;
  defeatTurns: number;
  noSymbolTurns: number;
  lostTurns: number;
  /** Symbols were lost this turn (rule 28), so the turn is counted once. */
  lostThisTurn: boolean;
  progress: boolean;
  /** The turn whose start the drinking marks were read for. */
  marked: number;
  readonly units: Map<EnemyUid, Unit>;
  /** The board in order, for matching an `enemyAct` block to its enemy. */
  order: EnemyUid[];
  sceneIntent: string | null;
  drunk: number;
  /** The Drunk this turn read as it started, and whether its plays took Drunk past the free line. */
  read: number;
  pastThisTurn: boolean;
  /** Symbols placed and enemy HP lost so far this turn. */
  turnPlaced: number;
  turnDealt: number;
  readonly drink: { turns: number[]; deadCards: number[]; deadSymbols: number[]; misses: number[]; missLost: number[]; placed: number[]; dealt: number[]; drankPast: number };
  /** The case's later waves (CaseDef.waves), the ones that have come in, and the wave whose `arrived` events follow now. */
  readonly waveCount: number;
  readonly wavesCame: Set<number>;
  waveMark: number | null;
  turnEnds: number;
  oneLeft: number;
  oneLeftWaveToCome: number;
  lethalLeft: number;
  waveDmg: number;
  lastWave: { turn: number; why: WaveWhy } | null;
  readonly play: { plays: number; spent: number; habits: number; drinks: number; readonly kills: Record<string, number> };
  /** Ruling 17: the last enemy left standing with the kill in hand, until the next turn starts; and Lingering's sums. */
  armed: EnemyUid | null;
  readonly afterLethal: { turns: number; hp: number; fromIt: number };
  readonly byAct: Record<string, { acts: number[]; hp: number[] }>;
  hunches: number;
};

/** What the walker is inside: the acting enemy or Scene, a play, a trigger's owner. */
type Ctx = { readonly source: string | null; readonly actor: Unit | null; readonly acting: boolean };

export class FightLog {
  private readonly game: Game;
  private fight: Fight | null = null;
  private fights: FightRow[] = [];
  private hp = 0;
  private act = 1;
  private day = 0;
  /** The run as the step being read began: the build a fight opened by it is met with. */
  private run: GameState["run"] | null = null;
  private bossHp: number | null = null;
  private bossEndHp: number | null = null;
  private offDuty = { rest: 0, study: 0, fence: 0 };
  private offDutyDays: { what: string; day: number; hp: number }[] = [];
  private follows = 0;
  private leadsSeen: string[] = [];
  private picks: CardPick[] = [];
  private fence: FenceVisit[] = [];
  /** The Fence visit under way, or null off the Fence screen. */
  private visit: FenceVisit | null = null;
  /** The tier of the last fight closed: what paid the next card reward. */
  private lastTier: string | null = null;
  /** The enemies on the board as the enemy turn began, and how far `enemyAct` blocks have matched into it. */
  private actQueue: EnemyUid[] = [];

  constructor(game: Game) {
    this.game = game;
  }

  /** Starts a run's row. */
  begin(): void {
    this.fight = null;
    this.fights = [];
    this.hp = 0;
    this.act = 1;
    this.day = 0;
    this.bossHp = null;
    this.bossEndHp = null;
    this.offDuty = { rest: 0, study: 0, fence: 0 };
    this.offDutyDays = [];
    this.follows = 0;
    this.leadsSeen = [];
    this.picks = [];
    this.fence = [];
    this.visit = null;
    this.lastTier = null;
    this.actQueue = [];
  }

  /** The finished run's row. */
  /** The run's row; `stats`, the stats the run was played into alone, gives its Habits' draws and plays. */
  finish(row: RunRow, stats: Stats | null = null): FightRunRow {
    const habits: Record<string, { drawn: number; played: number }> = {};
    for (const [id, c] of Object.entries(stats?.cards ?? {})) {
      if (this.game.content.cards[id as keyof typeof this.game.content.cards]?.type === "habit" && c.drawn > 0) habits[id] = { drawn: c.drawn, played: c.played };
    }
    return {
      seed: row.seed, result: row.result, act: row.act, day: row.day, bossHp: this.bossHp, bossEndHp: this.bossEndHp, offDuty: { ...this.offDuty }, offDutyDays: [...this.offDutyDays], follows: this.follows,
      fights: this.fights, picks: this.picks, fence: this.fence, seconds: row.seconds, habits, leadsSeen: [...this.leadsSeen],
    };
  }

  readonly onStep = (s: StepSeen): void => {
    const { before, action } = s;
    this.hp = before.run.hp;
    this.act = before.run.act;
    this.day = before.run.day;
    this.run = before.run;
    if (action.t === "offDuty") {
      this.offDuty[action.what]++;
      this.offDutyDays.push({ what: action.what, day: before.run.day, hp: before.run.hp });
    }
    if (action.t === "follow") this.follows++;
    // The run's first encounter starts in newRun, with no step to carry its events: it is read off the state, as harness.ts opens it.
    if (this.fight === null && before.screen.screen === "encounter") this.adopt(before);
    this.decision(before, action);
    if (action.t === "play" && this.fight !== null) {
      this.missed(s, action);
      this.played(before, action.card);
    }
    if (action.t === "endTurn" && payloadsOf(this.game).cards(action.payload).length > 0 && this.fight !== null) this.fight.spendTurns++;
    if (action.t === "endTurn" && this.fight !== null && lethalOnTheLast(this.game, before)) {
      this.fight.lethalLeft++;
      // Ruling 17: the enemy turn after it is booked as a turn after a kill was left.
      this.fight.armed = before.screen.screen === "encounter" ? (before.screen.enc.enemies[0]?.uid ?? null) : null;
      this.fight.afterLethal.turns++;
    }
    this.walk(s.events, { source: null, actor: null, acting: false });
    this.markDrinking(s.after);
    for (const l of s.after.run.leads) if (!this.leadsSeen.includes(l.lead)) this.leadsSeen.push(l.lead);
  };

  private walk(entries: readonly LogEntry[], ctx0: Ctx): void {
    let ctx = ctx0;
    for (const entry of entries) {
      if (!("block" in entry)) {
        // Outside an enemy's or the Scene's act, damage after a trigger fires is its owner's, to the end of the block.
        if (entry.e === "triggered" && !ctx0.acting) ctx = this.triggerCtx(entry.by);
        this.event(entry, ctx);
        continue;
      }
      let inner = ctx;
      switch (entry.block) {
        case "enemyTurn":
          this.actQueue = this.fight === null ? [] : [...this.fight.order];
          if (this.fight !== null) this.turnEnded(this.fight);
          break;
        case "enemyAct": {
          const actor = this.actorOf(entry);
          if (actor !== null && this.fight !== null) {
            // Ruling 17: the turn of its life this act is.
            const i = Math.min(actor.acts, LIFE_TURNS - 1);
            actor.acts++;
            const b = (this.fight.byAct[actor.def] ??= { acts: Array<number>(LIFE_TURNS).fill(0), hp: Array<number>(LIFE_TURNS).fill(0) });
            b.acts[i]!++;
          }
          const name = actor === null ? entry.label : this.enemyName(actor.def);
          inner = { source: `${name}: ${actor === null ? "?" : this.actionName(actor.def, actor.intent)}`, actor, acting: true };
          break;
        }
        case "sceneAct":
          inner = { source: `Scene: ${this.sceneActionName()}`, actor: null, acting: true };
          break;
        case "play":
          inner = { source: `self: ${entry.label}`, actor: null, acting: false };
          break;
        default:
          break;
      }
      this.walk(entry.children, inner);
      if (entry.block === "turnStart") this.classifyTurn();
    }
  }

  private triggerCtx(by: TriggerSource): Ctx {
    if (by.src === "relic") return { source: `relic: ${by.relic}`, actor: null, acting: false };
    if (by.src === "habit") return { source: "habit", actor: null, acting: false };
    const u = this.fight?.units.get(by.enemy);
    return { source: `${u === undefined ? "enemy" : this.enemyName(u.def)}: trigger`, actor: null, acting: false };
  }

  private event(e: GameEvent, ctx: Ctx): void {
    const f = this.fight;
    switch (e.e) {
      case "encounterStarted":
        this.open(e.case, e.beats.flatMap((b) => b.steps.map((s) => s.key)));
        return;
      case "encounterEnded":
        this.close(e.result, e.turn, e.way);
        return;
      case "day":
        this.act = e.act;
        this.day = e.day;
        return;
      case "hp":
        if (e.unit.unit !== "player") {
          if (f !== null && e.delta < 0 && !ctx.acting) f.turnDealt -= e.delta;
          return;
        }
        if (f !== null) {
          if (e.delta > 0) f.healed += e.delta;
          else if (e.delta < 0) this.damage(f, -e.delta, e.cause === "late" ? "damage" : e.cause, ctx);
        }
        this.hp = e.after;
        return;
      default:
        break;
    }
    if (f === null) return;
    // A later wave's enemies are the `arrived` events after its `waveIn`; an arrival during your turn shows its intent between them.
    if (e.e !== "arrived" && e.e !== "intent" && e.e !== "waveIn") f.waveMark = null;
    switch (e.e) {
      case "waveIn":
        f.waveMark = e.wave;
        f.wavesCame.add(e.wave);
        if (e.wave === f.waveCount - 1 && f.lastWave === null) f.lastWave = { turn: f.turn, why: e.why };
        return;
      case "turnStarted":
        f.armed = null;
        if (e.turn > 1 && !f.progress) f.zero++;
        if (e.turn > 1 && !f.caseMoved) f.idleCase++;
        f.progress = false;
        f.caseMoved = false;
        f.lostThisTurn = false;
        f.turn = e.turn;
        f.pastThisTurn = false;
        return;
      case "drunk":
        f.drunk = e.after;
        // A drink past the free line: a rise above it from a play or a choice of your own turn.
        if (e.delta > 0 && !ctx.acting && e.after > drunkFree(this.game.content.tuning) && !f.pastThisTurn) {
          f.pastThisTurn = true;
          f.drink.drankPast++;
        }
        return;
      case "symbolsLost":
        if (!f.lostThisTurn) f.lostTurns++;
        f.lostThisTurn = true;
        return;
      case "placed":
      case "defeated":
        f.progress = true;
        if (e.e === "placed" && !e.optional) f.caseMoved = true;
        if (e.e === "placed") f.turnPlaced += e.n;
        if (e.e === "defeated") {
          const u = f.units.get(e.enemy);
          if (e.how === "killed" && u !== undefined && f.play.kills[u.def] === undefined) f.play.kills[u.def] = f.turn;
          this.remove(f, e.enemy);
        }
        return;
      case "spent":
        f.play.spent += e.cards.length;
        return;
      case "hunch":
        f.hunches++;
        return;
      case "stepFilled": {
        if (e.optional) return;
        f.progress = true;
        f.caseMoved = true;
        const st = f.steps.find((x) => x.key === e.step);
        if (st !== undefined) st.filled = true;
        if (f.filled[e.step] === undefined) f.filled[e.step] = f.turn;
        return;
      }
      case "rewritten": {
        const st = f.steps.find((x) => x.key === e.step);
        if (st !== undefined) st.def = e.to;
        return;
      }
      case "arrived":
        f.units.set(e.enemy, { uid: e.enemy, def: e.def, intent: null, fromWave: f.waveMark !== null, acts: 0 });
        f.order.push(e.enemy);
        return;
      case "intent":
        if (e.actor === null) f.sceneIntent = e.action;
        else {
          const u = f.units.get(e.actor);
          if (u !== undefined) u.intent = e.hesitate ? null : e.action;
        }
        return;
      default:
        return;
    }
  }

  private damage(f: Fight, n: number, cause: "damage" | "bleeding" | "heal", ctx: Ctx): void {
    if (n <= 0) return;
    const k = cause === "bleeding" ? "Bleeding" : (ctx.source ?? "other");
    f.dmg[k] = (f.dmg[k] ?? 0) + n;
    if (cause === "damage" && ctx.acting && ctx.actor?.fromWave === true) f.waveDmg += n;
    // Ruling 17: an enemy's act by the turn of its life, and the turn after a kill was left.
    if (ctx.acting && ctx.actor !== null && ctx.actor.acts > 0) f.byAct[ctx.actor.def]!.hp[Math.min(ctx.actor.acts - 1, LIFE_TURNS - 1)]! += n;
    if (f.armed !== null) {
      f.afterLethal.hp += n;
      if (ctx.actor?.uid === f.armed) f.afterLethal.fromIt += n;
    }
  }

  /** Rule 180 and ruling 8's gate: a turn reached its enemy turn, with this many enemies standing as it began. */
  private turnEnded(f: Fight): void {
    if (f.waveCount === 0 && f.order.length === 0) return;
    f.turnEnds++;
    if (f.order.length !== 1) return;
    f.oneLeft++;
    if (f.wavesCame.size < f.waveCount) f.oneLeftWaveToCome++;
  }

  /** The fight in progress as a row, as if it ended now (won, at the HP now); null between fights. */
  openFight(): FightRow | null {
    const f = this.fight;
    return f === null ? null : this.rowOf(f, "won", f.turn, this.hp, null);
  }

  /** `keys`: the steps it has in this run, which on Hard may be more than the case's own. */
  private open(caseId: string, keys: readonly StepKey[]): void {
    const def = this.game.content.cases[caseId as keyof typeof this.game.content.cases];
    const tier: CaseTier = def?.tier ?? "normal";
    const steps = (def === undefined ? [] : everyBeat(def)).flatMap((b, beat) => b.steps.filter((s) => keys.includes(s.key)).map((s) => ({ key: s.key as string, beat, def: s as StepDef, filled: false })));
    this.fight = {
      caseId, tier, act: this.act, day: this.day, hpStart: this.hp, steps, filled: {}, dmg: {}, healed: 0,
      turn: 0, zero: 0, caseMoved: false, idleCase: 0, spendTurns: 0, defeatTurns: 0, noSymbolTurns: 0, lostTurns: 0, lostThisTurn: false, progress: false, marked: 0,
      units: new Map(), order: [], sceneIntent: null, drunk: 0, read: 0, pastThisTurn: false, turnPlaced: 0, turnDealt: 0,
      drink: { turns: byDrunk(this.game), deadCards: byDrunk(this.game), deadSymbols: byDrunk(this.game), misses: byDrunk(this.game), missLost: byDrunk(this.game), placed: byDrunk(this.game), dealt: byDrunk(this.game), drankPast: 0 },
      waveCount: def?.waves.length ?? 0, wavesCame: new Set(), waveMark: null, turnEnds: 0, oneLeft: 0, oneLeftWaveToCome: 0, lethalLeft: 0, waveDmg: 0, lastWave: null,
      play: { plays: 0, spent: 0, habits: 0, drinks: 0, kills: {} },
      armed: null, afterLethal: { turns: 0, hp: 0, fromIt: 0 }, byAct: {}, hunches: 0,
      build: this.run === null ? { cards: 0, upgraded: 0, relics: 0, home: null } : fightBuild(this.game, this.run),
    };
    if (tier === "boss" && this.bossHp === null) this.bossHp = this.hp;
  }

  /** Opens a fight already under way in `state` (the run's cold open), at the turn it stands on. */
  private adopt(state: GameState): void {
    if (state.screen.screen !== "encounter") return;
    const enc = state.screen.enc;
    this.open(enc.caseId, progressSteps(enc.progress).map((s) => s.key));
    const f = this.fight!;
    f.turn = enc.turn;
    f.drunk = enc.player.drunk;
    for (const st of progressSteps(enc.progress)) {
      const mine = f.steps.find((x) => x.key === st.key)!;
      mine.def = st.def;
      mine.filled = st.filled;
      if (st.filled) f.filled[st.key] = 0;
    }
    for (const e of enc.enemies) {
      f.units.set(e.uid, { uid: e.uid, def: e.enemy, intent: e.intent === null || e.intent.hesitate ? null : e.intent.action, fromWave: e.origin.startsWith("w"), acts: 0 });
      f.order.push(e.uid);
    }
    f.sceneIntent = enc.scene.intent?.action ?? null;
    if (enc.turn >= 1) {
      this.classifyTurn();
      this.markDrinking(state);
    }
  }

  private close(result: "victory" | "loss", turn: number, way: EncounterWay | null): void {
    const f = this.fight;
    if (f === null) return;
    // As harness.ts books it: the turn the encounter ended on counts as played, and a won last turn is never zero.
    if (!f.progress && result !== "victory") f.zero++;
    if (!f.caseMoved && result !== "victory") f.idleCase++;
    const hpEnd = result === "loss" ? 0 : this.hp;
    if (f.tier === "boss" && this.bossEndHp === null) this.bossEndHp = hpEnd;
    this.flushTurn(f);
    this.fights.push(this.rowOf(f, result === "victory" ? "won" : "lost", turn, hpEnd, way));
    this.lastTier = f.tier;
    this.fight = null;
  }

  private rowOf(f: Fight, result: "won" | "lost", turns: number, hpEnd: number, way: EncounterWay | null): FightRow {
    return {
      case: f.caseId, tier: f.tier, act: f.act, day: f.day, hpStart: f.hpStart, hpEnd, result, turns, build: f.build,
      steps: f.steps.map((s) => s.key), filled: { ...f.filled }, dmg: { ...f.dmg }, healed: f.healed, zeroTurns: f.zero, idleCaseTurns: f.idleCase, spendTurns: f.spendTurns, defeatTurns: f.defeatTurns, noSymbolTurns: f.noSymbolTurns, lostTurns: f.lostTurns,
      drink: {
        turns: [...f.drink.turns], deadCards: [...f.drink.deadCards], deadSymbols: [...f.drink.deadSymbols], misses: [...f.drink.misses], missLost: [...f.drink.missLost],
        placed: [...f.drink.placed], dealt: [...f.drink.dealt], drankPast: f.drink.drankPast,
        burstWin: result === "won" && f.drunk > drunkFree(this.game.content.tuning), lastRead: f.read,
      },
      waves: { way, turnEnds: f.turnEnds, oneLeft: f.oneLeft, oneLeftWaveToCome: f.oneLeftWaveToCome, lethalLeft: f.lethalLeft, waveDmg: f.waveDmg, lastWave: f.lastWave === null ? null : { ...f.lastWave } },
      play: { ...f.play, kills: { ...f.play.kills } },
      lingering: { afterLethal: { ...f.afterLethal }, byAct: Object.fromEntries(Object.entries(f.byAct).map(([k, v]) => [k, { acts: [...v.acts], hp: [...v.hp] }])) },
      hunches: f.hunches,
    };
  }

  private remove(f: Fight, uid: EnemyUid): void {
    f.order = f.order.filter((u) => u !== uid);
  }

  /** As a turn's start has run: whether no open step takes symbols, and whether a Defeat step is open (rule 183). */
  private classifyTurn(): void {
    const f = this.fight;
    if (f === null || f.turn < 1) return;
    const beat = f.steps.find((s) => !s.filled)?.beat;
    const open = f.steps.filter((s) => s.beat === beat && !s.filled);
    if (open.length === 0) return;
    const takes = (s: (typeof open)[number]) => s.def.goals.some((g) => g.goal === "symbols");
    if (!open.some(takes)) f.noSymbolTurns++;
    if (open.some((s) => !takes(s) && s.def.goals.some((g) => g.goal === "defeat"))) f.defeatTurns++;
  }

  /** The enemy an `enemyAct` block belongs to, as it says; in the log of an older build the next one, in board order as the enemy turn began, with that name. */
  private actorOf({ actor, label }: EventBlock): Unit | null {
    const f = this.fight;
    if (f === null) return null;
    if (actor !== undefined) return f.units.get(actor) ?? null;
    while (this.actQueue.length > 0) {
      const uid = this.actQueue.shift()!;
      const u = f.units.get(uid);
      if (u !== undefined && this.enemyName(u.def) === label) return u;
    }
    return null;
  }

  private enemyName(id: EnemyId): string {
    return this.game.content.enemies[id]?.name ?? id;
  }

  private actionName(id: EnemyId, action: string | null): string {
    if (action === null) return "?";
    return this.game.content.enemies[id]?.pattern.actions.find((a) => a.id === action)?.name ?? action;
  }

  private sceneActionName(): string {
    const f = this.fight;
    if (f === null || f.sceneIntent === null) return "?";
    const def = this.game.content.cases[f.caseId as keyof typeof this.game.content.cases];
    return def?.scene.pattern?.actions.find((a) => a.id === f.sceneIntent)?.name ?? f.sceneIntent;
  }

  /** A turn's marks are on the state, rolled as its draw came in (rule 166): read once per turn, at its first decision. */
  private markDrinking(after: GameState): void {
    const f = this.fight;
    if (f === null || after.screen.screen !== "encounter" || after.screen.enc.caseId !== f.caseId) return;
    const enc = after.screen.enc;
    if (enc.turn !== f.turn || f.marked === f.turn) return;
    this.flushTurn(f);
    f.marked = f.turn;
    f.read = Math.min(enc.turnState.drunkRead, f.drink.turns.length - 1);
    f.drink.turns[f.read]!++;
    for (const h of enc.piles.hand) {
      if (h.dead !== true) continue;
      f.drink.deadCards[f.read]!++;
      const { card, tier } = after.run.deck[h.uid]!, def = this.game.content.cards[card];
      f.drink.deadSymbols[f.read]! += def === undefined ? 0 : faceSymbols(def, tier).length;
    }
  }

  /** The turn's placed symbols and enemy HP dealt, booked under the Drunk it read. */
  private flushTurn(f: Fight): void {
    if (f.marked > 0) {
      f.drink.placed[f.read]! += f.turnPlaced;
      f.drink.dealt[f.read]! += f.turnDealt;
    }
    f.turnPlaced = 0;
    f.turnDealt = 0;
  }

  /** A card played: counted, and as a Habit or a drink card by what its definition says it is. */
  private played(before: GameState, uid: CardUid): void {
    const f = this.fight!;
    const def = this.game.content.cards[before.run.deck[uid]?.card as keyof typeof this.game.content.cards];
    f.play.plays++;
    if (def?.type === "habit") f.play.habits++;
    if (def !== undefined && def.type !== "junk" && def.archetype === "drink") f.play.drinks++;
  }

  /** A card reward's pick with its offer, and each Fence visit's stock and buys, as the players' record keeps them. */
  private decision(before: GameState, action: Action): void {
    const s = before.screen;
    if (s.screen === "reward" && s.queue[0]?.choice === "card" && (action.t === "takeCard" || action.t === "skipCard")) {
      const options = s.queue[0].options.map((o): PickOption => (o.partner === undefined ? [o.card, o.tier > 0] : [o.card, o.tier > 0, o.partner.card]));
      const deck = Object.values(before.run.deck).map((c) => [c.card, c.tier > 0] as const);
      const pay = passPay(this.game, before.run, s.queue[0]);
      this.picks.push({ day: before.run.day, hp: before.run.hp, after: this.lastTier, deck, options, pick: action.t === "skipCard" ? null : options.findIndex(([c]) => c === action.card), ...(pay === null ? {} : { pass: { pay, maxHp: before.run.maxHp } }) });
    }
    if (s.screen !== "fence") {
      this.visit = null;
      return;
    }
    if (this.visit === null) {
      this.visit = { day: before.run.day, gold: before.run.gold, cards: visitCards(s.stock, (c) => c.offer.tier > 0), relics: s.stock.relics.map((r) => [r.relic, r.price] as const), removalPrice: s.stock.removalPrice, bought: [], removed: [] };
      this.fence.push(this.visit);
    }
    if (action.t === "buyCard") this.visit.bought.push(action.card);
    if (action.t === "buyRelic") this.visit.bought.push(action.relic);
    if (action.t === "tradeCard") this.visit.bought.push(action.card);
    if (action.t === "removeCard" || action.t === "tradeCard") this.visit.removed.push(before.run.deck[action.t === "tradeCard" ? action.give : action.card]?.card ?? "?");
  }

  /** Rule 167: an Attack card marked to miss misses; what it cost is the same play on a copy whose card is not marked. */
  private missed(s: StepSeen, action: Extract<Action, { t: "play" }>): void {
    const { before } = s;
    if (before.screen.screen !== "encounter" || !willMiss(encSim({ game: this.game, state: before, log: createLog(false) }), action.card)) return;
    const f = this.fight!;
    f.drink.misses[f.read]!++;
    const steady = cloneState(before);
    if (steady.screen.screen === "encounter") {
      const h = steady.screen.enc.piles.hand.find((x) => x.uid === action.card);
      if (h !== undefined) delete h.miss;
    }
    const r = step(this.game, steady, action, { events: true });
    if (r.ok) f.drink.missLost[f.read]! += enemyHpLost(r.events) - enemyHpLost(s.events);
  }
}

/** One count per Drunk read, 0 to the cap. */
function byDrunk(game: Game): number[] {
  return new Array<number>(game.content.tuning.drunkCap + 1).fill(0);
}

/** Enemy HP lost to damage in a step's events. */
function enemyHpLost(entries: readonly LogEntry[]): number {
  return flat(entries).reduce((a, e) => a + (e.e === "hp" && e.unit.unit === "enemy" && e.delta < 0 ? -e.delta : 0), 0);
}

/** Plays a task's runs with the fight log on every step. */
export async function fightLogJob(task: Task): Promise<FightLogResult> {
  const game = applyOverrides(await loadGame(task.game), task.overrides ?? NO_OVERRIDES);
  return { rows: fightLogRuns(game, task) };
}

export function fightLogRuns(game: Game, task: Task): FightRunRow[] {
  const bot = makeBot(game, task.spec);
  const log = new FightLog(game);
  const rows: FightRunRow[] = [];
  for (const s of task.seeds) {
    log.begin();
    const stats = newStats();
    const row = playMeasuredRun(game, s, bot, stats, { difficulty: task.difficulty, cap: task.cap ?? 20_000, tier0: "off", onStep: log.onStep, relics: task.overrides?.relics ?? [], cards: task.overrides?.cards ?? [] });
    rows.push(log.finish(row, stats));
  }
  return rows;
}

/** Positions `lethalOnTheLast` looks at in a game whose modules list moves of their own. */
const LETHAL_POSITIONS = 400;

/**
 * The maintainer's ruling 9 (2026-12-04): whether a turn ending in `state` leaves standing a last enemy the hand could
 * have killed this turn. With exactly one enemy on the board, it tries every order of plays of the cards in hand as
 * the turn ends (each on that enemy when it takes a target), within the energy left, on copies of the state: a play
 * that defeats it, or passes the case by doing so (rule 181), is lethal. Cards a play draws are not played, a play
 * that stops for a choice (a scry) ends that line, and the engine's own rolls are the state's, so this reads what the
 * hand held, as a player at the table would count it. In a game whose modules list moves of their own (moves.ts) every
 * way of playing them and every act is tried too, the likeliest first, over at most LETHAL_POSITIONS positions: past them it says no.
 */
export function lethalOnTheLast(game: Game, state: GameState): boolean {
  if (state.screen.screen !== "encounter") return false;
  const enc = state.screen.enc;
  if (enc.enemies.length !== 1 || enc.pending !== null) return false;
  const target = enc.enemies[0]!.uid;
  const held = new Set(enc.piles.hand.map((h) => h.uid));
  const seen = new Set<string>();
  const own = listsMoves(game);
  const down = (s: GameState): boolean => {
    if (s.screen.screen !== "encounter") return s.run.lastEncounter?.way === "passed";
    // A game that keeps a foe at 0 (core atZero) has it down at 0, before its module takes it off.
    return !s.screen.enc.enemies.some((e) => e.uid === target && (e.hp > 0 || !staysAtZero(game)));
  };
  const search = (s: GameState, depth: number): boolean => {
    if (s.screen.screen !== "encounter" || depth > 8) return false;
    const e = s.screen.enc;
    if (e.pending !== null) return false;
    const es = simIn(game, s);
    const key = JSON.stringify([e.piles.hand.filter((h) => held.has(h.uid)).map((h) => s.run.deck[h.uid]!.card).sort(), e.player.energy, e.enemies.map((x) => [x.hp, x.block, x.statuses])]) + (own ? restKey(es, true) : "");
    if (seen.has(key)) return false;
    seen.add(key);
    if (own && seen.size > LETHAL_POSITIONS) return false;
    for (const a of turnMoves(es)) {
      if (a.t === "play" && (!held.has(a.card) || (a.target !== null && a.target !== target))) continue;
      const r = step(game, s, a, { events: false });
      if (!r.ok) continue;
      if (down(r.state) || search(r.state, depth + 1)) return true;
    }
    return false;
  };
  return search(cloneState(state), 0);
}