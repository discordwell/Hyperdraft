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
//   Shakedown"), the Scene's ("Scene: Fire"), Heat, Stalling, Bleeding, your
//   own cards ("self: Bathtub Gin") and triggers ("relic: ...", "Goon:
//   trigger"). Heat is the part of an enemy's attack that the Grit Heat gave it
//   (rule 51) added: the hit's amount minus the same hit without that Grit,
//   counted against the HP the hit took (Block takes the rest first), and the
//   intent keeps what is left, so the sources sum to the damage taken.
// - Turns with no progress (nothing placed, no step filled, no enemy defeated,
//   no turn survived), counted as harness.ts counts them; turns that started
//   with a Defeat step current (a step with a Defeat way and no symbol way);
//   and turns that started with any step that takes no symbols current (a
//   Defeat or Survive step, where spends are lost: rules 28, 33).
// - The bill (rules 165-172): turns that started with a bill, Blurred cards
//   and Reeling as each turn started (read off the state, which the events do
//   not carry), Attack cards that missed, and the enemy HP those misses cost:
//   the same play on a copy that is not Reeling, as fork-meter.ts counts it.
// - What the plays were (players.ts PlayCounts): cards played and spent,
//   Habits and drink cards played, and the turn each enemy type was first
//   killed.
// Per run: HP as the boss started and as its fight ended, off-duty days, each
// card reward with its offer and the pick, and each Fence visit, in the
// players' record's shapes (players.ts), so a bot's runs and the model
// players' read alike; and the run's wall time and, for each Habit drawn, how
// often it was drawn and played (from the run's own stats, harness.ts).

import type { Action, CardUid, CaseTier, EnemyId, EnemyUid, Game, GameEvent, GameState, LogEntry, StepDef, Statuses, TriggerSource } from "@yard/core";
import { billOf, cloneState, computeHit, noStatuses, opsIn, step } from "@yard/core";
import type { RunRow, Stats } from "./metrics.ts";
import { newStats } from "./metrics.ts";
import type { StepSeen } from "./harness.ts";
import { playMeasuredRun } from "./harness.ts";
import { flat } from "./bot.ts";
import type { Task } from "./task.ts";
import type { CardPick, FenceVisit, PlayCounts } from "./players.ts";
import { loadGame, makeBot } from "./task.ts";
import { NO_OVERRIDES, applyOverrides } from "./overrides.ts";

export type BillCounts = {
  /** Turns that started with a bill (rule 165). */
  readonly billTurns: number;
  /** Blurred cards as the turns started (rule 166). */
  readonly blurred: number;
  /** Turns that started Reeling (rule 169). */
  readonly reelingTurns: number;
  /** Attack cards that missed (rule 170), and the enemy HP those misses cost. */
  readonly misses: number;
  readonly missLost: number;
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
  readonly heatTurn: number;
  /** The case's steps in order, and the turn each filled (0 before turn 1); a step never filled is absent. */
  readonly steps: readonly string[];
  readonly filled: Readonly<Record<string, number>>;
  /** HP lost to each source (see the header); they sum to the damage taken. */
  readonly dmg: Readonly<Record<string, number>>;
  /** HP healed during the fight. */
  readonly healed: number;
  /** Turns with no progress, as harness.ts counts them. */
  readonly zeroTurns: number;
  /** Turns that started with a Defeat step current: one with a Defeat way and no symbol way. */
  readonly defeatTurns: number;
  /** Turns that started with a step that takes no symbols current (Defeat or Survive), where spends are lost. */
  readonly noSymbolTurns: number;
  readonly bill: BillCounts;
  readonly play: PlayCounts;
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
  readonly follows: number;
  readonly fights: readonly FightRow[];
  /** Card rewards (the offer, the deck it would join, the pick) and Fence visits, as the players' record keeps them. */
  readonly picks: readonly CardPick[];
  readonly fence: readonly FenceVisit[];
  /** The run's wall time (harness.ts RunRow.seconds), for the time a run takes at a skill. */
  readonly seconds: number;
  /** For each Habit drawn in the run: times drawn and times played (the run's stats), for Habit play rates. */
  readonly habits: Readonly<Record<string, { readonly drawn: number; readonly played: number }>>;
};

export type FightLogResult = { readonly rows: FightRunRow[] };

type Unit = { readonly uid: EnemyUid; readonly def: EnemyId; intent: string | null; grit: number; heatGrit: number; shaken: number };

type Fight = {
  readonly caseId: string;
  readonly tier: CaseTier;
  readonly act: number;
  readonly day: number;
  readonly hpStart: number;
  readonly heatTurn: number;
  readonly steps: { readonly key: string; def: StepDef; filled: boolean }[];
  readonly filled: Record<string, number>;
  readonly dmg: Record<string, number>;
  healed: number;
  turn: number;
  zero: number;
  defeatTurns: number;
  noSymbolTurns: number;
  progress: boolean;
  /** The turn whose start the bill marks were read for. */
  marked: number;
  readonly units: Map<EnemyUid, Unit>;
  /** The board in order, for matching an `enemyAct` block to its enemy. */
  order: EnemyUid[];
  sceneIntent: string | null;
  exposed: number;
  drunk: number;
  billTurns: number;
  blurred: number;
  reelingTurns: number;
  misses: number;
  missLost: number;
  readonly play: { plays: number; spent: number; habits: number; drinks: number; readonly kills: Record<string, number> };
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
  private bossHp: number | null = null;
  private bossEndHp: number | null = null;
  private offDuty = { rest: 0, study: 0, fence: 0 };
  private follows = 0;
  private picks: CardPick[] = [];
  private fence: FenceVisit[] = [];
  /** The Fence visit under way, or null off the Fence screen. */
  private visit: FenceVisit | null = null;
  /** The tier of the last fight closed: what paid the next card reward. */
  private lastTier: string | null = null;
  /** Set between a `heat` event and the first enemy's act: the Grit given then is Heat's. */
  private inHeat = false;
  /** The enemies on the board as the enemy turn began, and how far `enemyAct` blocks have matched into it. */
  private actQueue: EnemyUid[] = [];
  /** The last hit on you, read by the `hp` event that follows it. */
  private lastHit: { readonly amount: number; readonly attack: boolean } | null = null;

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
    this.follows = 0;
    this.picks = [];
    this.fence = [];
    this.visit = null;
    this.lastTier = null;
    this.inHeat = false;
    this.actQueue = [];
    this.lastHit = null;
  }

  /** The finished run's row. */
  /** The run's row; `stats`, the stats the run was played into alone, gives its Habits' draws and plays. */
  finish(row: RunRow, stats: Stats | null = null): FightRunRow {
    const habits: Record<string, { drawn: number; played: number }> = {};
    for (const [id, c] of Object.entries(stats?.cards ?? {})) {
      if (this.game.content.cards[id as keyof typeof this.game.content.cards]?.type === "habit" && c.drawn > 0) habits[id] = { drawn: c.drawn, played: c.played };
    }
    return {
      seed: row.seed, result: row.result, act: row.act, day: row.day, bossHp: this.bossHp, bossEndHp: this.bossEndHp, offDuty: { ...this.offDuty }, follows: this.follows,
      fights: this.fights, picks: this.picks, fence: this.fence, seconds: row.seconds, habits,
    };
  }

  readonly onStep = (s: StepSeen): void => {
    const { before, action } = s;
    this.hp = before.run.hp;
    this.act = before.run.act;
    this.day = before.run.day;
    if (action.t === "offDuty") this.offDuty[action.what]++;
    if (action.t === "follow") this.follows++;
    // The run's first encounter starts in newRun, with no step to carry its events: it is read off the state, as harness.ts opens it.
    if (this.fight === null && before.screen.screen === "encounter") this.adopt(before);
    this.decision(before, action);
    if (action.t === "play" && this.fight !== null) {
      this.missed(s, action);
      this.played(before, action.card);
    }
    this.walk(s.events, { source: null, actor: null, acting: false });
    this.markBill(s.after);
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
          break;
        case "enemyAct": {
          this.inHeat = false;
          const actor = this.actorOf(entry.label);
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
      if (entry.block === "enemyTurn") this.inHeat = false;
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
        this.open(e.case, e.heatTurn, e.steps.map((st) => st.key));
        return;
      case "encounterEnded":
        this.close(e.result, e.turn);
        return;
      case "day":
        this.act = e.act;
        this.day = e.day;
        return;
      case "hp":
        if (e.unit.unit !== "player") return;
        if (f !== null) {
          if (e.delta > 0) f.healed += e.delta;
          else if (e.delta < 0) this.damage(f, -e.delta, e.cause, ctx);
        }
        this.hp = e.after;
        this.lastHit = null;
        return;
      case "hit":
        if (e.target.unit === "player") this.lastHit = { amount: e.amount, attack: e.attack };
        return;
      default:
        break;
    }
    if (f === null) return;
    switch (e.e) {
      case "turnStarted":
        if (e.turn > 1 && !f.progress) f.zero++;
        f.progress = false;
        f.turn = e.turn;
        // Rules 13 and 165: the bill reads Drunk as the turn starts, before it drops.
        if (billOf(f.drunk, this.game.content.tuning) > 0) f.billTurns++;
        return;
      case "drunk":
        f.drunk = e.after;
        return;
      case "placed":
      case "survived":
      case "defeated":
        f.progress = true;
        if (e.e === "defeated") {
          const u = f.units.get(e.enemy);
          if (e.how === "killed" && u !== undefined && f.play.kills[u.def] === undefined) f.play.kills[u.def] = f.turn;
          this.remove(f, e.enemy);
        }
        return;
      case "spent":
        f.play.spent += e.cards.length;
        return;
      case "stepFilled": {
        if (e.optional) return;
        f.progress = true;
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
        f.units.set(e.enemy, { uid: e.enemy, def: e.def, intent: null, grit: 0, heatGrit: 0, shaken: 0 });
        f.order.push(e.enemy);
        return;
      case "intent":
        if (e.actor === null) f.sceneIntent = e.action;
        else {
          const u = f.units.get(e.actor);
          if (u !== undefined) u.intent = e.hesitate ? null : e.action;
        }
        return;
      case "heat":
        this.inHeat = true;
        return;
      case "status": {
        if (e.unit.unit === "player") {
          if (e.status === "exposed") f.exposed = e.after;
          return;
        }
        const u = f.units.get(e.unit.uid);
        if (u === undefined) return;
        if (e.status === "shaken") u.shaken = e.after;
        if (e.status === "grit") {
          u.grit = e.after;
          if (this.inHeat && e.delta > 0) u.heatGrit += e.delta;
          u.heatGrit = Math.min(u.heatGrit, u.grit);
        }
        return;
      }
      default:
        return;
    }
  }

  private damage(f: Fight, n: number, cause: "damage" | "bleeding" | "stalling" | "heal", ctx: Ctx): void {
    const add = (k: string, v: number) => {
      if (v > 0) f.dmg[k] = (f.dmg[k] ?? 0) + v;
    };
    if (cause === "stalling") return add("Stalling", n);
    if (cause === "bleeding") return add("Bleeding", n);
    const source = ctx.source ?? "other";
    const heat = ctx.actor !== null && this.lastHit !== null && this.lastHit.attack ? Math.min(n, this.heatPart(f, ctx.actor, this.lastHit.amount)) : 0;
    add("Heat", heat);
    add(source, n - heat);
  }

  /**
   * The part of an enemy's attack hit that Heat's Grit added: the hit's
   * amount minus the same hit without that Grit (rule 65). The base is one
   * that gives the amount, the attack's printed number when it does (only a
   * Shaken attacker's 3/4 can give one amount from two bases), else the
   * smallest.
   */
  private heatPart(f: Fight, u: Unit, amount: number): number {
    if (u.heatGrit <= 0) return 0;
    const attacker: Statuses = { ...noStatuses(), grit: u.grit, shaken: u.shaken };
    const target: Statuses = { ...noStatuses(), exposed: f.exposed };
    const bases: number[] = [];
    // computeHit only grows with the base, and Shaken (3/4) is its smallest factor, so no base past 2 x (amount + 1) gives the amount.
    for (let base = 0; base <= 2 * (amount + 1); base++) {
      const hit = computeHit(base, attacker, target, true);
      if (hit === amount) bases.push(base);
      if (hit > amount) break;
    }
    if (bases.length === 0) return 0;
    const printed = this.printedAttacks(u);
    const base = bases.find((b) => printed.includes(b)) ?? bases[0]!;
    return amount - computeHit(base, { ...attacker, grit: u.grit - u.heatGrit }, target, true);
  }

  /** The numbers the enemy's current intent attacks for, where they are printed. */
  private printedAttacks(u: Unit): number[] {
    const action = this.game.content.enemies[u.def]?.pattern.actions.find((a) => a.id === u.intent);
    if (action === undefined) return [];
    return opsIn(action.effect).flatMap((op) => (op.op === "attack" && typeof op.amount === "number" ? [op.amount] : []));
  }

  /** The fight in progress as a row, as if it ended now (won, at the HP now); null between fights. */
  openFight(): FightRow | null {
    const f = this.fight;
    return f === null ? null : this.rowOf(f, "won", f.turn, this.hp);
  }

  private open(caseId: string, heatTurn: number, keys: readonly string[]): void {
    const def = this.game.content.cases[caseId as keyof typeof this.game.content.cases];
    const tier: CaseTier = def?.tier ?? "normal";
    const steps = keys.map((key) => ({ key, def: def!.steps.find((s) => s.key === key)! as StepDef, filled: false }));
    this.fight = {
      caseId, tier, act: this.act, day: this.day, hpStart: this.hp, heatTurn, steps, filled: {}, dmg: {}, healed: 0,
      turn: 0, zero: 0, defeatTurns: 0, noSymbolTurns: 0, progress: false, marked: 0,
      units: new Map(), order: [], sceneIntent: null, exposed: 0, drunk: 0,
      billTurns: 0, blurred: 0, reelingTurns: 0, misses: 0, missLost: 0,
      play: { plays: 0, spent: 0, habits: 0, drinks: 0, kills: {} },
    };
    if (tier === "boss" && this.bossHp === null) this.bossHp = this.hp;
  }

  /** Opens a fight already under way in `state` (the run's cold open), at the turn it stands on. */
  private adopt(state: GameState): void {
    if (state.screen.screen !== "encounter") return;
    const enc = state.screen.enc;
    this.open(enc.caseId, enc.heatTurn, enc.progress.steps.map((st) => st.key));
    const f = this.fight!;
    f.turn = enc.turn;
    f.drunk = enc.player.drunk;
    f.exposed = enc.player.statuses.exposed;
    for (const st of enc.progress.steps) {
      const mine = f.steps.find((x) => x.key === st.key)!;
      mine.def = st.def;
      mine.filled = st.filled;
      if (st.filled) f.filled[st.key] = 0;
    }
    for (const e of enc.enemies) {
      f.units.set(e.uid, { uid: e.uid, def: e.enemy, intent: e.intent === null || e.intent.hesitate ? null : e.intent.action, grit: e.statuses.grit, heatGrit: 0, shaken: e.statuses.shaken });
      f.order.push(e.uid);
    }
    f.sceneIntent = enc.scene.intent?.action ?? null;
    if (enc.turn >= 1) {
      if (billOf(f.drunk, this.game.content.tuning) > 0) f.billTurns++;
      this.classifyTurn();
      this.markBill(state);
    }
  }

  private close(result: "victory" | "loss", turn: number): void {
    const f = this.fight;
    if (f === null) return;
    // As harness.ts books it: the turn the encounter ended on counts as played, and a won last turn is never zero.
    if (!f.progress && result !== "victory") f.zero++;
    const hpEnd = result === "loss" ? 0 : this.hp;
    if (f.tier === "boss" && this.bossEndHp === null) this.bossEndHp = hpEnd;
    this.fights.push(this.rowOf(f, result === "victory" ? "won" : "lost", turn, hpEnd));
    this.lastTier = f.tier;
    this.fight = null;
  }

  private rowOf(f: Fight, result: "won" | "lost", turns: number, hpEnd: number): FightRow {
    return {
      case: f.caseId, tier: f.tier, act: f.act, day: f.day, hpStart: f.hpStart, hpEnd, result, turns, heatTurn: f.heatTurn,
      steps: f.steps.map((s) => s.key), filled: { ...f.filled }, dmg: { ...f.dmg }, healed: f.healed, zeroTurns: f.zero, defeatTurns: f.defeatTurns, noSymbolTurns: f.noSymbolTurns,
      bill: { billTurns: f.billTurns, blurred: f.blurred, reelingTurns: f.reelingTurns, misses: f.misses, missLost: f.missLost },
      play: { ...f.play, kills: { ...f.play.kills } },
    };
  }

  private remove(f: Fight, uid: EnemyUid): void {
    f.order = f.order.filter((u) => u !== uid);
  }

  /** As a turn's start has run: whether the step then current takes no symbols, and whether it is a Defeat step. */
  private classifyTurn(): void {
    const f = this.fight;
    if (f === null || f.turn < 1) return;
    const cur = f.steps.find((s) => !s.filled);
    if (cur === undefined || cur.def.goals.some((g) => g.goal === "symbols")) return;
    f.noSymbolTurns++;
    if (cur.def.goals.some((g) => g.goal === "defeat")) f.defeatTurns++;
  }

  /** The enemy an `enemyAct` block belongs to: the next one, in board order as the enemy turn began, with that name (enemy-turn.ts opens one block per enemy left to right). */
  private actorOf(label: string): Unit | null {
    const f = this.fight;
    if (f === null) return null;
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

  /** Blur and Reeling are marks on the state, rolled as a turn starts (rule 171): read once per turn, at its first decision. */
  private markBill(after: GameState): void {
    const f = this.fight;
    if (f === null || after.screen.screen !== "encounter" || after.screen.enc.caseId !== f.caseId) return;
    const enc = after.screen.enc;
    if (enc.turn !== f.turn || f.marked === f.turn) return;
    f.marked = f.turn;
    f.blurred += enc.piles.hand.filter((h) => h.blurred === true).length;
    if (enc.turnState.reeling) f.reelingTurns++;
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
      const options = s.queue[0].options.map((o) => [o.card, o.upgraded] as const);
      const deck = Object.values(before.run.deck).map((c) => [c.card, c.upgraded] as const);
      this.picks.push({ day: before.run.day, hp: before.run.hp, after: this.lastTier, deck, options, pick: action.t === "skipCard" ? null : options.findIndex(([c]) => c === action.card) });
    }
    if (s.screen !== "fence") {
      this.visit = null;
      return;
    }
    if (this.visit === null) {
      this.visit = { day: before.run.day, gold: before.run.gold, cards: s.stock.cards.map((c) => [c.offer.card, c.offer.upgraded, c.price] as const), relics: s.stock.relics.map((r) => [r.relic, r.price] as const), removalPrice: s.stock.removalPrice, bought: [], removed: [] };
      this.fence.push(this.visit);
    }
    if (action.t === "buyCard") this.visit.bought.push(action.card);
    if (action.t === "buyRelic") this.visit.bought.push(action.relic);
    if (action.t === "removeCard") this.visit.removed.push(before.run.deck[action.card]?.card ?? "?");
  }

  /** Rule 170: an Attack card played while Reeling misses; what it cost is the same play on a copy that is not Reeling. */
  private missed(s: StepSeen, action: Extract<Action, { t: "play" }>): void {
    const { before } = s;
    if (before.screen.screen !== "encounter" || !before.screen.enc.turnState.reeling) return;
    if (this.game.content.cards[before.run.deck[action.card]!.card]?.type !== "attack") return;
    const f = this.fight!;
    f.misses++;
    const steady = cloneState(before);
    if (steady.screen.screen === "encounter") steady.screen.enc.turnState.reeling = false;
    const r = step(this.game, steady, action, { events: true });
    if (r.ok) f.missLost += enemyHpLost(r.events) - enemyHpLost(s.events);
  }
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
