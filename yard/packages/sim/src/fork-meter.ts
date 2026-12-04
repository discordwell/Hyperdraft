// The measurements of bible part 1 section 9's forks 1 to 8, taken from whole
// runs by a step observer (harness.ts `onStep`). Each run keeps one row of
// counts, so arms played on the same seeds pair run by run and every table is
// a ratio of sums with a per-run interval (fork-matrix.ts).
//
// A turn runs from its `turnStarted` event to the next one, or to the end of
// its encounter, so the enemy turn's Survive and kills count for the turn
// before it, as the harness counts zero-progress turns.

import type { Action, CardUid, CaseTier, EncounterState, EventBlock, Game, GameEvent, GameState, LogEntry } from "@yard/core";
import { billOf, cardText, cloneState, effectiveSymbols, faceOf, legalActions, step } from "@yard/core";
import type { RunRow } from "./metrics.ts";
import { newStats, turnClass } from "./metrics.ts";
import type { TurnClass } from "./metrics.ts";
import type { StepSeen } from "./harness.ts";
import { flat } from "./bot.ts";
import { playMeasuredRun } from "./harness.ts";
import { simIn, simOf } from "./model.ts";
import type { Task } from "./task.ts";
import { loadGame, makeBot } from "./task.ts";
import { applyOverrides, NO_OVERRIDES } from "./overrides.ts";

/** What a case asks for: only kills or survival, only symbols, or both. */
export type CaseType = "fight" | "mixed" | "symbols";

/**
 * What the current step asks for as a turn starts: a kill or survival only
 * (where a drink costs nothing, bible part 1 section 1), either way, or only
 * symbols.
 */
export type StepType = "defeat" | "either" | "symbols";
export const STEP_TYPES: readonly StepType[] = ["defeat", "either", "symbols"];

export type EncRow = {
  readonly case: string;
  readonly tier: CaseTier;
  readonly type: CaseType;
  /** The turn the encounter ended on. */
  readonly turns: number;
  readonly result: "won" | "lost";
  /** The Heat turn as played (rule 50, after tuning, Hard and souring). */
  readonly heatTurn: number;
};

export type ForkRow = {
  readonly seed: number;
  readonly result: RunRow["result"];
  readonly bossHp: number | null;
  /** Counts over the run's turns (see `Turn` and `closeTurn`); a key ending in `.defeat`, `.either` or `.symbols` counts turns whose current step was of that type as they started. */
  readonly c: Record<string, number>;
  readonly enc: EncRow[];
};

export type ForkArmResult = { readonly rows: ForkRow[] };

/** A heuristic's plan for a hand, from the turn's start: the cards it plays and the best value its spend could reach. */
type Heuristic = { readonly played: string; readonly value: number };

type Start = {
  readonly state: GameState;
  readonly hand: readonly CardUid[];
  readonly spendFirst: Heuristic;
  readonly playFirst: Heuristic;
  /** The best value any legal-sized spend of the starting hand reaches. */
  readonly bestSpend: number;
};

type Turn = {
  readonly n: number;
  /** Null until the turn's first decision is seen. */
  type: StepType | null;
  start: Start | null;
  cls: TurnClass | null;
  plays: CardUid[];
  drinks: number;
  /** Fork 3: the bill read as the turn started (rule 165). */
  bill: number;
  /** Fork 3, read at the turn's first decision: Blurred cards in hand, and whether you are Reeling. */
  marked: boolean;
  blurred: number;
  reeling: boolean;
  /** Fork 3: a Drink card was in hand at some decision of the turn. */
  drinkInHand: boolean;
  /** Fork 3: Drunk rose above the free line in a step of the turn's own (a play or a choice, not the end of the turn). */
  drankPast: boolean;
  /** Fork 3: Attack cards that missed (rule 170), and the enemy HP those misses cost (`missLost`). */
  misses: number;
  missLost: number;
  /** The end of turn's spend (Both cards not included), or null if the encounter ended first. */
  spend: readonly CardUid[] | null;
  spentCards: number;
  printedWilds: number;
  hunch: number;
  floor: number;
  margin: boolean;
  endPlaced: number;
  fillPlaced: number;
  progress: boolean;
};

function stepType(enc: EncounterState): StepType {
  const cur = enc.progress.steps.find((s) => !s.filled);
  const ways = cur === undefined ? [] : cur.def.goals.map((g) => g.goal);
  const symbols = ways.includes("symbols");
  return symbols && ways.length > 1 ? "either" : symbols ? "symbols" : "defeat";
}

function caseType(enc: EncounterState): CaseType {
  const ways = enc.progress.steps.map((s) => s.def.goals.map((g) => g.goal));
  const symbols = ways.some((w) => w.includes("symbols"));
  const fight = ways.some((w) => w.includes("defeat") || w.includes("survive"));
  return symbols && fight ? "mixed" : symbols ? "symbols" : "fight";
}

/** Case progress as rule 27 orders it: steps filled first, then symbols placed; a won encounter beats everything. */
function progressScore(enc: EncounterState): number {
  if (enc.outcome === "victory") return 1e9;
  let s = 0;
  for (const st of enc.progress.steps) s += st.filled ? 1000 : st.placed;
  const opt = enc.progress.optional;
  if (opt !== null) s += opt.filled ? 1000 : opt.placed;
  return s;
}

function combos<T>(items: readonly T[], k: number): T[][] {
  const out: T[][] = [];
  const pick = (from: number, chosen: T[]): void => {
    if (chosen.length === k) {
      out.push([...chosen]);
      return;
    }
    for (let i = from; i <= items.length - (k - chosen.length); i++) {
      chosen.push(items[i]!);
      pick(i + 1, chosen);
      chosen.pop();
    }
  };
  pick(0, []);
  return out;
}

export class ForkMeter {
  private readonly game: Game;
  private readonly pairedText = new Map<string, boolean>();
  private c: Record<string, number> = {};
  private encs: EncRow[] = [];
  private encKey: string | null = null;
  private turn: Turn | null = null;
  /** Drunk now, from every `drunk` event of the encounter (each carries its value after), for the bill a turn reads. */
  private drunk = 0;
  /** The bill of an encounter's first turn, read in the step that started the encounter. */
  private firstBill = 0;
  /** The action of the step whose events are being read: a Drink card's Drunk comes in a step that is not an end of turn. */
  private stepAction: Action["t"] | null = null;
  /** "Paired:" cards now Paired in the hand, by uid, each counted once when it leaves the hand (Fork 8). */
  private paired = new Map<CardUid, string>();
  /** Sees each turn Fork 1 compares, for debugging the heuristics. */
  trace: ((t: { hand: string; spendFirst: Heuristic; playFirst: Heuristic; plays: string; spend: string; value: number }) => void) | null = null;

  constructor(game: Game) {
    this.game = game;
    for (const def of Object.values(game.content.cards)) {
      for (const up of [false, true]) this.pairedText.set(`${def.id}${up ? "+" : ""}`, cardText({ game, combat: null }, def, up).includes("Paired:"));
    }
  }

  /** Starts a run's row. */
  begin(): void {
    this.c = {};
    this.encs = [];
    this.encKey = null;
    this.turn = null;
    this.drunk = 0;
    this.firstBill = 0;
    this.paired.clear();
  }

  /** The finished run's row. */
  finish(row: RunRow): ForkRow {
    return { seed: row.seed, result: row.result, bossHp: row.bossHp, c: this.c, enc: this.encs };
  }

  private add(key: string, n = 1): void {
    if (n !== 0) this.c[key] = (this.c[key] ?? 0) + n;
  }

  cardKey(state: GameState, uid: CardUid): string {
    const card = state.run.deck[uid];
    return card === undefined ? "?" : `${card.card}${card.upgraded ? "+" : ""}`;
  }

  readonly onStep = (s: StepSeen): void => {
    const { before, after, action } = s;
    if (before.screen.screen !== "encounter") {
      if (after.screen.screen === "encounter") this.firstBill = this.billAsFirstTurnStarts(s.events);
      return;
    }
    const enc = before.screen.enc;
    if (this.encKey !== enc.key) {
      this.encKey = enc.key;
      this.drunk = enc.player.drunk;
      this.turn = this.openTurn(enc.turn);
      this.turn.bill = this.firstBill;
    }
    const turn = this.turn!;
    if (turn.type === null && enc.turn === turn.n) turn.type = stepType(enc);
    if (turn.start === null && enc.turn === turn.n && enc.pending === null && enc.turnState.played === 0) turn.start = this.startOf(before);
    const search = s.decision.search;
    if (search !== null && search.turnStart && turn.cls === null) turn.cls = turnClass(search.best, search.second, search.greedy);
    if (!turn.marked && enc.turn === turn.n) {
      turn.marked = true;
      turn.blurred = enc.piles.hand.filter((h) => h.blurred === true).length;
      turn.reeling = enc.turnState.reeling;
    }
    if (!turn.drinkInHand && enc.piles.hand.some((h) => this.isDrink(before, h.uid))) turn.drinkInHand = true;
    for (const h of enc.piles.hand) if (h.paired && this.pairedText.get(this.cardKey(before, h.uid)) === true) this.paired.set(h.uid, this.cardKey(before, h.uid).replace("+", ""));
    if (action.t === "play") {
      this.played(before, action.card, turn);
      this.missed(s, action, turn);
    }
    if (action.t === "endTurn") this.ended(before, action.spend, turn);
    const margin = this.game.content.tuning.margin;
    const marks = (g: GameState) => (g.screen.screen === "encounter" && g.screen.enc.key === enc.key ? (g.screen.enc.turnState.margin?.length ?? 0) : 0);
    if (margin !== undefined && margin !== null && marks(before) < margin.kinds && marks(after) >= margin.kinds) turn.margin = true;
    this.stepAction = action.t;
    this.walk(s.events, false);
    const still = after.screen.screen === "encounter" && after.screen.enc.key === enc.key;
    // A Paired card that left the hand without being played or spent was discarded; one still there when the encounter ended was neither.
    const hand = still && after.screen.screen === "encounter" ? after.screen.enc.piles.hand : [];
    for (const uid of [...this.paired.keys()]) {
      if (!still) this.leftPaired(uid, "ended");
      else if (!hand.some((h) => h.uid === uid)) this.leftPaired(uid, "discarded");
    }
    if (!still) {
      const lost = after.run.lastEncounter?.result === "loss";
      this.closeTurn(this.turn!, lost ? "loss" : "victory");
      this.encs.push({ case: enc.caseId, tier: enc.tier, type: caseType(enc), turns: after.run.lastEncounter?.turns ?? enc.turn, result: lost ? "lost" : "won", heatTurn: enc.heatTurn });
      this.encKey = null;
      this.turn = null;
    }
  };

  private openTurn(n: number): Turn {
    return {
      n, type: null, start: null, cls: null, plays: [], drinks: 0, bill: 0, marked: false, blurred: 0, reeling: false, drinkInHand: false, drankPast: false, misses: 0, missLost: 0,
      spend: null, spentCards: 0, printedWilds: 0, hunch: 0, floor: 0, margin: false, endPlaced: 0, fillPlaced: 0, progress: false,
    };
  }

  private walk(entries: readonly LogEntry[], inEnd: boolean): void {
    for (const entry of entries) {
      if ("block" in entry) {
        this.walk((entry as EventBlock).children, inEnd || (entry as EventBlock).block === "endTurn");
        continue;
      }
      this.event(entry as GameEvent, inEnd);
    }
  }

  private event(e: GameEvent, inEnd: boolean): void {
    const turn = this.turn;
    if (turn === null) return;
    switch (e.e) {
      case "turnStarted":
        if (e.turn > turn.n) {
          this.closeTurn(turn, "endTurn");
          this.turn = this.openTurn(e.turn);
          // Rules 13 and 165: the bill reads Drunk as the turn starts, before it drops.
          this.turn.bill = billOf(this.drunk, this.game.content.tuning);
        }
        return;
      case "drunk":
        this.drunk = e.after;
        if (this.stepAction !== "endTurn" && e.delta > 0 && e.after > this.game.content.tuning.drunkFree) turn.drankPast = true;
        return;
      case "placed":
        if (inEnd) turn.endPlaced += e.n;
        else turn.fillPlaced += e.n;
        turn.progress = true;
        return;
      case "survived":
      case "defeated":
        turn.progress = true;
        return;
      case "stepFilled":
        if (!e.optional) turn.progress = true;
        return;
      case "hunch":
        turn.hunch += e.wilds;
        return;
      case "floor":
        turn.floor += e.wilds;
        return;
      default:
        return;
    }
  }

  /** Fork 8 per Paired instance: how a "Paired:" card that became Paired left the hand, overall and per card. */
  private leftPaired(uid: CardUid, how: "played" | "spent" | "discarded" | "ended"): void {
    const card = this.paired.get(uid);
    if (card === undefined) return;
    this.paired.delete(uid);
    this.add(`pi.${how}`);
    this.add(`pi.${card}.${how}`);
  }

  private played(before: GameState, uid: CardUid, turn: Turn): void {
    this.leftPaired(uid, "played");
    turn.plays.push(uid);
    if (this.isDrink(before, uid)) turn.drinks++;
    if (before.screen.screen !== "encounter") return;
    const h = before.screen.enc.piles.hand.find((x) => x.uid === uid);
    if (h !== undefined && this.pairedText.get(this.cardKey(before, uid)) === true) this.add(h.paired ? "pairedPlayed" : "unpairedPlayed");
  }

  /** Rule 95: Drunk is 0 as an encounter starts, and start-of-encounter effects (Gin Mill) may set it before the first turn reads it. */
  private billAsFirstTurnStarts(entries: readonly LogEntry[]): number {
    let drunk = 0;
    for (const e of flat(entries)) {
      if (e.e === "drunk") drunk = e.after;
      if (e.e === "turnStarted") return billOf(drunk, this.game.content.tuning);
    }
    return 0;
  }

  private isDrink(state: GameState, uid: CardUid): boolean {
    return faceOf(this.game, state.run, uid)?.effect.some((op) => op.op === "drink") === true;
  }

  /**
   * Fork 3: an Attack card played while Reeling misses (rule 170). What the
   * miss cost is the enemy HP the same play takes on a copy that is not
   * Reeling, minus what it took, its `cardMissed` triggers included; a play
   * that pauses for a choice is counted up to the pause.
   */
  private missed(s: StepSeen, action: Action, turn: Turn): void {
    const { before } = s;
    if (action.t !== "play" || before.screen.screen !== "encounter" || !before.screen.enc.turnState.reeling) return;
    if (this.game.content.cards[before.run.deck[action.card]!.card]?.type !== "attack") return;
    turn.misses++;
    const steady = cloneState(before);
    if (steady.screen.screen === "encounter") steady.screen.enc.turnState.reeling = false;
    const r = step(this.game, steady, action, { events: true });
    if (r.ok) turn.missLost += enemyHpLost(r.events) - enemyHpLost(s.events);
  }

  private ended(before: GameState, spend: readonly CardUid[], turn: Turn): void {
    if (before.screen.screen !== "encounter") return;
    const enc = before.screen.enc;
    turn.spend = spend;
    const es = simIn(this.game, before);
    this.add("endTurns");
    if (this.game.rules.caseTrack.spendLimit(es) > this.game.content.tuning.spendLimit) this.add("extraSpendTurns");
    const cards = [...spend, ...enc.turnState.bothPlayed];
    turn.spentCards = cards.length;
    // Rule 151: a symbol an effect makes wild is a wild where symbols are read.
    for (const uid of cards) turn.printedWilds += effectiveSymbols(es, uid).filter((x) => x === "wild").length;
    for (const uid of spend) this.leftPaired(uid, "spent");
    for (const h of enc.piles.hand) {
      if (this.pairedText.get(this.cardKey(before, h.uid)) !== true) continue;
      const spent = spend.includes(h.uid);
      this.add(`${h.paired ? "paired" : "unpaired"}${spent ? "Spent" : "Held"}`);
    }
  }

  /** The two heuristics of Fork 1 on the turn's starting hand. */
  private startOf(state: GameState): Start {
    const game = this.game;
    if (state.screen.screen !== "encounter") throw new Error("startOf: not in an encounter");
    const enc = state.screen.enc;
    const hand = enc.piles.hand.map((h) => h.uid);
    const playable = new Set<CardUid>();
    for (const l of legalActions(game, state)) if (l.action.t === "play") playable.add(l.action.card);
    const cost = (uid: CardUid) => faceOf(game, state.run, uid)?.cost ?? 99;
    const spendable = new Set(hand.filter((uid) => game.content.cards[state.run.deck[uid]!.card]?.type !== "junk"));
    const limit = game.rules.caseTrack.spendLimit(simIn(game, state));
    const keys = (uids: readonly CardUid[]) => uids.map((u) => this.cardKey(state, u)).sort().join(",");
    const bestSpend = (from: readonly CardUid[]): { set: CardUid[]; value: number } => {
      const cands = from.filter((u) => spendable.has(u));
      let best: { set: CardUid[]; value: number; cost: number } = { set: [], value: 0, cost: 0 };
      for (const set of combos(cands, Math.min(limit, cands.length))) {
        const value = spendValue(game, state, set);
        const c = set.reduce((a, u) => a + cost(u), 0);
        if (value > best.value || (value === best.value && c < best.cost)) best = { set, value, cost: c };
      }
      return best;
    };
    const playByCost = (from: readonly CardUid[], minCost: number): CardUid[] => {
      let energy = enc.player.energy;
      const out: CardUid[] = [];
      const order = from.filter((u) => playable.has(u) && cost(u) >= minCost).sort((a, b) => cost(b) - cost(a) || hand.indexOf(a) - hand.indexOf(b));
      for (const u of order) {
        if (cost(u) > energy) continue;
        out.push(u);
        energy -= cost(u);
      }
      return out;
    };
    // "Spend the best symbols, play the costliest effects": the spend set first (ties keep the costly cards), then plays by cost.
    const sf = bestSpend(hand);
    const spendFirst: Heuristic = { played: keys(playByCost(hand.filter((u) => !sf.set.includes(u)), 0)), value: sf.value };
    // "Play the costliest effects, spend the best symbols": cards costing 1 or more by cost, then the best spend of the rest.
    const pf = playByCost(hand, 1);
    const playFirst: Heuristic = { played: keys(pf), value: bestSpend(hand.filter((u) => !pf.includes(u))).value };
    return { state, hand, spendFirst, playFirst, bestSpend: sf.value };
  }

  private agrees(start: Start, h: Heuristic, plays: readonly CardUid[], spend: readonly CardUid[], value: number): boolean {
    const played = plays.filter((u) => start.hand.includes(u)).map((u) => this.cardKey(start.state, u)).sort().join(",");
    return played === h.played && spend.every((u) => start.hand.includes(u)) && value === h.value;
  }

  private closeTurn(turn: Turn, endedBy: "endTurn" | "victory" | "loss"): void {
    const both = (key: string, n = 1) => {
      this.add(key, n);
      if (turn.type !== null) this.add(`${key}.${turn.type}`, n);
    };
    both("turns");
    if (turn.cls !== null) {
      this.add("searchTurns");
      if (turn.cls === "close") this.add("close");
    }
    if (turn.start !== null) {
      this.add("startTurns");
      if (turn.plays.length <= 1) this.add("oneCard");
      if (endedBy === "endTurn") {
        this.add("startTurnsOpen");
        if (turn.plays.length <= 1) this.add("oneCardOpen");
      }
      if (turn.spend !== null) {
        const value = spendValue(this.game, turn.start.state, turn.spend);
        this.trace?.({ hand: keysOf(this, turn.start.state, turn.start.hand), spendFirst: turn.start.spendFirst, playFirst: turn.start.playFirst, plays: keysOf(this, turn.start.state, turn.plays), spend: keysOf(this, turn.start.state, turn.spend), value });
        this.add("agreeN");
        if (this.agrees(turn.start, turn.start.spendFirst, turn.plays, turn.spend, value)) this.add("agreeSpendFirst");
        if (this.agrees(turn.start, turn.start.playFirst, turn.plays, turn.spend, value)) this.add("agreePlayFirst");
        if (turn.spend.every((u) => turn.start!.hand.includes(u)) && value === turn.start.bestSpend) this.add("agreeSpendOnly");
      }
    }
    if (turn.hunch > 0) this.add("hunchTurns");
    this.add("hunchWilds", turn.hunch);
    if (turn.margin) this.add("marginTurns");
    if (turn.floor > 0) this.add("floorTurns");
    this.add("floorWilds", turn.floor);
    if (turn.spentCards >= 1) this.add("spendTurns");
    if (turn.spentCards >= 2) this.add("spend2Turns");
    this.add("spentCards", turn.spentCards);
    const placed = turn.endPlaced + turn.fillPlaced;
    this.add("placed", placed);
    // Upper bounds: wilds placed at the end of the turn cannot exceed what was placed then.
    this.add("wildPlaced", turn.fillPlaced + Math.min(turn.printedWilds + turn.hunch + turn.floor, turn.endPlaced));
    this.add("hunchPlaced", Math.min(turn.hunch, turn.endPlaced));
    this.add("floorPlaced", Math.min(turn.floor, turn.endPlaced));
    if (!turn.progress && endedBy !== "victory") both("zero");
    both("drinks", turn.drinks);
    if (turn.bill > 0) this.add("billTurns");
    this.add("blurred", turn.blurred);
    if (turn.reeling) this.add("reelingTurns");
    this.add("misses", turn.misses);
    this.add("missLost", turn.missLost);
    if (turn.drinkInHand) this.add("drinkInHand");
    if (turn.drankPast) this.add("drankPast");
    if (turn.drankPast && endedBy === "victory") this.add("wonDrankPast");
    if (endedBy !== "endTurn") this.add(`ended.${endedBy}`);
  }
}

/** Enemy HP lost to damage in a step's events. */
function enemyHpLost(entries: readonly LogEntry[]): number {
  return flat(entries).reduce((a, e) => a + (e.e === "hp" && e.unit.unit === "enemy" && e.delta < 0 ? -e.delta : 0), 0);
}

function keysOf(m: ForkMeter, state: GameState, uids: readonly CardUid[]): string {
  return uids.map((u) => m.cardKey(state, u)).join(",");
}

/** Case progress a spend makes from this state: the end of the turn's placement run on a copy. */
export function spendValue(game: Game, state: GameState, spend: readonly CardUid[]): number {
  const es = simOf(game, state);
  const before = progressScore(es.enc);
  game.rules.caseTrack.endTurnSpend(es, spend, false);
  return progressScore(es.enc) - before;
}

/** Plays a task's runs with the meter on every step. */
export async function forkArmJob(task: Task): Promise<ForkArmResult> {
  const game = applyOverrides(await loadGame(task.game), task.overrides ?? NO_OVERRIDES);
  const bot = makeBot(game, task.spec);
  const meter = new ForkMeter(game);
  const rows: ForkRow[] = [];
  for (const s of task.seeds) {
    meter.begin();
    const row = playMeasuredRun(game, s, bot, newStats(), { difficulty: task.difficulty, cap: task.cap ?? 20_000, tier0: "off", onStep: meter.onStep, relics: task.overrides?.relics ?? [], cards: task.overrides?.cards ?? [] });
    rows.push(meter.finish(row));
  }
  return { rows };
}
