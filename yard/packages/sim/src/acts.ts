// What somebody gets to do in a turn, written a turn at a time as a run is played (`play-build.ts --acts`): what the turn
// could be spent on, what was done, what went on by itself, what was left, and which of the foes' moves came. And beside
// each turn, by thing (a card, a relic, a button of the game's own), what it gave, saved, returned and denied.
//
// AN ACT is a card played, a card laid at the turn's end where a game lays them there, or a button of the game's own.
//
// It is read from the engine's own events, never from a list of ours. The log does not say where the effect of one thing
// ends and that of the next begins, so each step is taken a second time on a copy of the game whose operations are
// overheard: every operation is run with its source, and each event it makes is noted under it. The run itself is not
// touched. What a module does with no operation and no source is counted for the turn and told of no thing.
//
// A kit file (kit.ts).

import * as core from "@yard/core";
import type { Action, CardId, EffectSource, EnemyState, EventBlock, Game, GameEvent, GameState, HabitFace, LegalAction, LogEntry, Observation, Sim } from "@yard/core";
import { cardName } from "./kit-record.ts";

/** What a thing did to a turn. Absent: nought. Shares of a foe's fall need not be whole numbers. */
export type Did = {
  /** GIVES: energy, and cards drawn or made. */
  energy?: number;
  cards?: number;
  /** SAVES: 1 where it did something this turn and was begun in an earlier one (a relic: before the fight). */
  self?: number;
  /** RETURNS: cards that came back to the hand from where the played ones lie. */
  back?: number;
  /** DENIES: moves of foes that are dead (its share of the damage), held, or whose blow found nobody. */
  dead?: number;
  held?: number;
  other?: number;
};

export type TurnRow = {
  readonly fight: { readonly act: number; readonly day: number; readonly case: string; readonly tier: string };
  readonly turn: number;
  /** Cards: drawn as the turn began, kept from the last, and come into the hand within the turn. */
  fresh: number;
  kept: number;
  back: number;
  /** Acts done; `own`: those of them that were a button of the game's own. */
  done: number;
  own?: number;
  /** Things begun in an earlier turn that did something by themselves in this one. */
  self: number;
  /** Cards that could still be played together as the turn was ended. */
  idle: number;
  /** The same for energy, with what was paid and what was left over. */
  energy: { fresh: number; kept: number; back: number; paid: number; left: number };
  /** `now`: of the dead, those that fell this very turn. `changed`: foes made to do something else; they acted all the same. */
  foes: { meant: number; did: number; denied: { dead: number; held: number; other: number }; now: number; changed?: number };
  /** What was done, in order, and what of the hand was left at the end: what could still be played, what could have been earlier in the turn, and what never could. */
  did: string[];
  could?: string[];
  might?: string[];
  never?: string[];
  /** What could be played as the turn was ended and lies beside the hand, as a game's flasks do. */
  aside?: string[];
  /** Buttons of the game's own that could be pressed at some time in the turn and were not. */
  buttons?: string[];
  by?: Record<string, Did>;
};

/** A choice between fights: what was open and what was taken, in words that say the kind of thing and not its place. */
export type Chose = { readonly act: number; readonly day: number; readonly hp: number; readonly maxHp: number; readonly at: string; readonly open: readonly string[]; readonly took: string };

export type ActsPart = {
  readonly turns: readonly TurnRow[];
  readonly chose: readonly Chose[];
  /** Every action of the run by its key, so that it can be gone through again with no player (`play-build.ts --again`). */
  readonly keys: readonly string[];
  /** What this build could not tell, in words. Absent: nothing. */
  readonly unsaid?: readonly string[];
};

type Heard = { readonly source: EffectSource };

/** The game with its operations overheard, and under which source each event was made. */
export function overheard(game: Game): { readonly game: Game; readonly by: WeakMap<object, Heard>; readonly whole: boolean } {
  const by = new WeakMap<object, Heard>();
  const stack: Heard[] = [];
  const heard = new WeakSet<object>();
  type Ctx = { readonly source?: EffectSource };
  type Log = { emit(e: GameEvent): void };
  type Op = { readonly execute: (op: unknown, ctx: Ctx, es: { readonly log: Log }) => void };
  const ops = (game.rules as unknown as { readonly ops?: Readonly<Record<string, Op>> }).ops;
  if (ops === undefined || !Object.values(ops).every((o) => typeof o?.execute === "function")) return { game, by, whole: false };
  const listen = (log: Log): void => {
    if (heard.has(log)) return;
    heard.add(log);
    const emit = log.emit;
    log.emit = (e) => {
      const top = stack.at(-1);
      if (top !== undefined) by.set(e, top);
      emit.call(log, e);
    };
  };
  const wrapped = Object.fromEntries(
    Object.entries(ops).map(([name, op]) => [
      name,
      {
        ...op,
        execute: (o: unknown, ctx: Ctx, es: { readonly log: Log }): void => {
          if (ctx.source === undefined) return op.execute(o, ctx, es);
          listen(es.log);
          stack.push({ source: ctx.source });
          try {
            op.execute(o, ctx, es);
          } finally {
            stack.pop();
          }
        },
      },
    ]),
  );
  return { game: { ...game, rules: { ...game.rules, ops: wrapped as unknown as Game["rules"]["ops"] } }, by, whole: true };
}

type Where = "play" | "start" | "end" | "foe" | "other";
type Foe = { readonly uid: number; readonly name: string; action: string; held: boolean; justIn: boolean };

/** A thing by a name of its own, and for a card which of its copies. */
type Thing = { readonly key: string; readonly uid: number | null };

const isBlock = (x: LogEntry): x is EventBlock => "block" in x;
const flat = (xs: readonly LogEntry[]): GameEvent[] => xs.flatMap((x) => (isBlock(x) ? flat(x.children) : [x]));
const add = (by: Record<string, Did>, key: string, what: keyof Did, n: number): void => {
  if (n !== 0) (by[key] ??= {})[what] = round((by[key]![what] ?? 0) + n);
};
const round = (n: number): number => Math.round(n * 1000) / 1000;

export class ActsRecord {
  private readonly game: Game;
  private readonly ears: ReturnType<typeof overheard>;
  private readonly rows: TurnRow[] = [];
  private readonly chose: Chose[] = [];
  private readonly keys: string[] = [];
  private readonly unsaid = new Set<string>();

  private row: TurnRow | null = null;
  private fight: TurnRow["fight"] | null = null;
  private hand = new Set<number>();
  private energy = 0;
  /** The turn each card was played on last, and what the act under way is. */
  private playedOn = new Map<number, number>();
  private current: Thing | null = null;
  /** The foes that stand, in the row's order; those meant to act this turn; and who has. */
  private foes: Foe[] = [];
  private meant = new Set<number>();
  private acted = new Set<number>();
  private denied = new Map<number, "dead" | "held" | "other">();
  /** By whom each foe is held; the damage each thing did to it; and those that fell in an earlier turn. */
  private heldBy = new Map<number, string>();
  /** Of each foe, the thing by which a module last said something about it, till its next move. */
  private readonly toldOf = new Map<number, string>();
  private hurtBy = new Map<number, Map<string, number>>();
  private fallen = new Set<number>();
  /** Those that stood up again as the foes moved: too late for this turn, so its move is denied all the same. */
  private readonly risen = new Set<number>();
  /** Who put what is on each foe there: what it loses over time is theirs. */
  private laidOn = new Map<number, Map<string, number>>();
  private selves = new Set<string>();
  private saved = new Set<string>();
  private began = false;
  /** Cards laid at this turn's end, and what a module says first of a card so laid as it does its work. */
  private laid = new Set<number>();
  private readonly works = new Set<string>();
  /**
   * Outside of a card's play a module does things with no operation's source, and says whose doing they are: `noted`, the
   * thing it named last; `after`, its next word, where it speaks once a thing is done (`late`); `shares`, the cards that
   * made what lands. And where each card lies.
   */
  private noted: Thing | null = null;
  private after: GameEvent | null = null;
  private late = false;
  private shares: { readonly by: string; readonly of: readonly { readonly card: number; readonly share: number }[] } | null = null;
  /** What a relic has just said it gives, a card being played, while nothing else has happened. */
  private promised: { readonly by: Thing; readonly told: string; left: number } | null = null;
  private readonly lies = new Map<number, string>();
  /** What stands at each place, where a module tells of it by that. */
  private readonly placed = new Map<number, Thing>();
  /** What could be played or pressed at some time in this turn. */
  private readonly playable = new Set<number>();
  private readonly pressable = new Set<string>();
  private readonly pressed = new Set<string>();

  constructor(game: Game, start?: GameState) {
    this.game = game;
    this.ears = overheard(game);
    if (!this.ears.whole) this.unsaid.add("which thing did what: this build's operations cannot be overheard");
    if (start?.screen.screen === "encounter") this.enter(start);
  }

  /** A fight already begun, taken up as it stands: what its start did is not told of any thing. */
  stands(at: GameState): void {
    this.enter(at);
  }

  /** Her health as the last step left it, before anything a won fight healed. */
  health = 0;

  /** A fight begun outside a run: `begin` is done to a copy of `before`, as it was done to the fight's own state. */
  opens(before: GameState, begin: (sim: Sim) => void): void {
    const sim: Sim = { game: this.ears.game, state: core.cloneState(before), log: core.createLog(true) };
    begin(sim);
    this.walk(sim.log.take(), "other", before);
    this.look(sim.state);
  }

  /**
   * One step of the run: the state it was taken in, what was seen of it, and the act. With no `obs` it is looked at only
   * as a turn ends: what could have been played earlier in the turn is then not told apart.
   */
  step(before: GameState, obs: Observation | null, action: Action): void {
    this.keys.push(core.actionKey(action));
    if (before.screen.screen === "encounter") this.act(before, obs ?? (action.t === "endTurn" ? core.observe(this.game, before) : null), action);
    else if (obs !== null) this.choice(obs, action);
    const heard = core.step(this.ears.game, before, action, { events: true });
    if (!heard.ok) {
      this.unsaid.add("a step the overheard game refused");
      return;
    }
    this.began = false;
    this.shares = this.noted = null;
    this.walk(heard.events, "other", before);
    this.look(heard.state);
  }

  finish(): ActsPart {
    this.close(true);
    return { turns: this.rows, chose: this.chose, keys: this.keys, ...(this.unsaid.size === 0 ? {} : { unsaid: [...this.unsaid] }) };
  }

  // ---- the player's own acts ----------------------------------------------------------------------------------------

  private act(before: GameState, obs: Observation | null, action: Action): void {
    const { row } = this;
    if (row === null || before.screen.screen !== "encounter") return;
    const { run } = before;
    for (const { action: a } of obs?.legal ?? []) {
      if (a.t === "play") this.playable.add(a.card);
      if (a.t === "mech") this.pressable.add(buttonKey(a));
    }
    const card = (uid: number): string => {
      const c = run.deck[uid as never] as { readonly card: string } | undefined;
      return c === undefined ? "?" : cardName(this.game, c);
    };
    const did = (thing: Thing, says: string): void => {
      row.done++;
      row.did.push(says);
      this.current = thing;
      if (thing.uid !== null) this.playedOn.set(thing.uid, row.turn);
    };
    if (action.t === "play" || (action.t === "answer" && action.card !== null)) {
      const uid = action.card as number;
      did({ key: cardKey(run.deck[uid as never]?.card), uid }, card(uid));
    } else if (action.t === "mech") {
      row.own = (row.own ?? 0) + 1;
      this.pressed.add(buttonKey(action));
      did({ key: buttonKey(action), uid: null }, buttonKey(action));
    } else if (action.t === "endTurn" && obs?.screen.view === "encounter") {
      const { hand, energy } = obs.screen;
      const payloads = (core as { readonly payloadsOf?: typeof core.payloadsOf }).payloadsOf?.(this.game);
      const laid = payloads?.cards(action.payload) ?? [];
      for (const uid of laid) did({ key: cardKey(run.deck[uid]?.card), uid }, card(uid));
      this.laid = new Set(laid);
      this.current = null;
      // Every card some turn's end would lay: one of them left in the hand was left for another. A menu may name one of several alike.
      const layable = new Set(obs.legal.flatMap((l) => (l.action.t === "endTurn" ? (payloads?.cards(l.action.payload) ?? []) : [])).map(card));
      const most = Math.max(laid.length, ...obs.legal.map((l) => (l.action.t === "endTurn" ? (payloads?.cards(l.action.payload).length ?? 0) : 0)));
      const left = hand.filter((c) => !laid.includes(c.uid));
      const plays = new Set(obs.legal.flatMap((l) => (l.action.t === "play" ? [l.action.card as number] : [])));
      const open = left.filter((c) => plays.has(c.uid));
      let purse = energy;
      for (const cost of open.map((c) => c.cost ?? 0).sort((x, y) => x - y)) if (cost <= purse) (purse -= cost), row.idle++;
      row.idle = Math.min(left.length, row.idle + most - laid.length);
      row.energy.left = energy;
      const says = (cs: typeof left): string[] => cs.map((c) => card(c.uid));
      const could = left.filter((c) => plays.has(c.uid) || layable.has(card(c.uid)));
      if (could.length > 0) row.could = says(could);
      const rest = left.filter((c) => !could.includes(c));
      const [might, never] = [rest.filter((c) => this.playable.has(c.uid)), rest.filter((c) => !this.playable.has(c.uid))];
      if (might.length > 0) row.might = says(might);
      if (never.length > 0) row.never = says(never);
      const aside = [...plays].filter((uid) => !hand.some((c) => c.uid === uid));
      if (aside.length > 0) row.aside = aside.map(card);
      this.sync(before.screen.enc.enemies);
    }
  }

  // ---- the events ---------------------------------------------------------------------------------------------------

  private walk(entries: readonly LogEntry[], where: Where, before: GameState): void {
    const words = entries.flatMap((x) => (isBlock(x) || x.e !== "mech" ? [] : [x]));
    this.late = this.works.size === 0 && speaksAfter(entries, (e) => this.named(e, before) !== null, (e) => this.ears.by.get(e) !== undefined);
    for (const x of entries) {
      if (words[0] === x) words.shift();
      this.after = words[0] ?? null;
      if (!isBlock(x)) this.event(x, where, before);
      else {
        const phase = PHASES.get(x.block);
        if (phase !== undefined) this.noted = null;
        if (phase === "foe") this.theirTurn(x, before);
        else if (phase === "end") this.work(x.children, before);
        else this.walk(x.children, phase ?? where, before);
        if (phase !== undefined) this.noted = null;
      }
    }
  }

  /**
   * A turn's end. Where a game lays its cards there, its module works through them with no operation's source, and says of
   * each that its turn has come: the first word that names it, and any a deed with no source follows on. What follows is
   * that card's doing till the next is named. A card named so that was not
   * laid this turn stands from an earlier one, and works by itself.
   */
  private work(entries: readonly LogEntry[], before: GameState): void {
    const met = new Set<number>();
    const events = flat(entries);
    events.forEach((e, i) => {
      const card = aboutOf(e)?.card;
      if (card === undefined || !this.playedOn.has(card)) return;
      const next = events[i + 1];
      const deed = next !== undefined && next.e !== "mech" && this.ears.by.get(next) === undefined && didSomething(next);
      if (deed || (this.laid.has(card) && !met.has(card))) this.works.add(wordOf(e));
      met.add(card);
    });
    // What the laid cards cost is paid before anything of them is told.
    const paid = this.laid.size === 0 ? 0 : events.slice(0, Math.max(0, events.findIndex((e) => e.e === "mech"))).reduce((n, e) => n - (e.e === "energy" ? Math.min(0, e.delta) : 0), 0);
    if (this.row !== null) (this.row.energy.paid += paid), (this.row.energy.left -= paid);
    this.walk(entries, "end", before);
    this.laid.clear();
  }

  /** Whose doing an event was; null for the foes', the room's and the rules' own. */
  private of(e: GameEvent, where: Where, state: GameState): Thing | null {
    const source = this.ears.by.get(e)?.source;
    switch (source?.src) {
      case "card":
      case "habit":
        return { key: cardKey(this.cardAt(source.card, state)), uid: source.card };
      case "relic":
        return { key: `relic:${source.relic}`, uid: null };
      case "enemy":
      case "scene":
      case "rival":
        return null;
      default:
        // A module's own act, or what no operation did: while something is being played, it is that thing's.
        return (where === "play" ? this.current : this.said(e, where, state)) ?? (source?.src === "module" ? { key: `rule:${source.id}`, uid: null } : null);
    }
  }

  /** The thing a module's word names as the one that did what it tells: a relic of the run's, or a card. */
  private named(e: GameEvent, state: GameState): Thing | null {
    const about = aboutOf(e);
    if (e.e !== "mech") return null;
    const relic = about?.relic ?? state.run.relics.find((r) => e.told?.startsWith(`${this.game.content.relics[r]?.name}:`));
    if (relic !== undefined) return { key: `relic:${relic}`, uid: null };
    if (about?.card !== undefined) return { key: cardKey(this.cardAt(about.card, state)), uid: about.card };
    return about?.block === undefined ? null : (this.placed.get(about.block) ?? null);
  }

  /** Whose doing something with no source is by what its module says beside it. */
  private said(e: GameEvent, where: Where, state: GameState): Thing | null {
    if (e.e === "mech") return this.named(e, state) ?? this.noted;
    // What lies on somebody and what every turn begins with are nobody's doing in it.
    if ((e.e === "hp" && e.cause === "bleeding") || ((e.e === "energy" || e.e === "cardMoved") && where !== "end")) return null;
    const foe = "unit" in e && typeof e.unit === "object" && e.unit.unit === "enemy" ? e.unit.uid : undefined;
    if (!this.late) return this.noted;
    return foe !== undefined && this.after !== null && aboutOf(this.after)?.foe === foe ? this.named(this.after, state) : null;
  }

  /** A word of a module: whose doing what follows is, and by whom that lands which has no one maker. */
  private hears(e: Extract<GameEvent, { readonly e: "mech" }>, where: Where, state: GameState): void {
    const about = aboutOf(e);
    const { current } = this;
    // Some modules tell of what stands somewhere by its place alone: it is the card's that was played as it came there.
    if (where === "play" && about?.block !== undefined && about.card === undefined && current !== null && current.uid !== null) {
      const name = this.game.content.cards[(this.cardAt(current.uid, state) ?? "") as CardId]?.name;
      if (name !== undefined && e.told?.startsWith(name)) this.placed.set(about.block, current);
    }
    const its = this.named(e, state);
    this.promised = where === "play" && its !== null && its.uid === null && e.told !== undefined ? { by: its, told: e.told, left: e.n } : null;
    if (about?.shares !== undefined) this.shares = { by: e.by, of: about.shares };
    else if (its !== null || this.shares?.by !== e.by) this.shares = null;
    if (where === "play") return;
    // Where cards are laid, a card at work has all that follows till the next one's word.
    if (this.works.size === 0) this.noted = its ?? { key: `rule:${e.by}`, uid: null };
    else if (its !== null && (its.uid === null || this.works.has(wordOf(e)))) this.noted = its;
  }

  /** The relic whose word came right before this, if that word spoke of a draw or energy: with a card being played, what follows runs under the card's name. */
  private owed(e: GameEvent, what: RegExp): Thing | null {
    const { promised } = this;
    if (promised === null || promised.left <= 0 || !what.test(promised.told)) return null;
    promised.left -= e.e === "energy" ? e.delta : 1;
    return promised.by;
  }

  private readonly ids = new Map<number, string>();
  private cardAt(uid: number, state: GameState): string | undefined {
    return this.ids.get(uid) ?? (state.run.deck[uid as never] as { readonly card: string } | undefined)?.card;
  }

  private earlier(t: Thing): boolean {
    if (t.uid !== null) return this.playedOn.get(t.uid) !== this.row?.turn;
    return !t.key.startsWith("act:");
  }

  private event(e: GameEvent, where: Where, state: GameState): void {
    if (e.e === "cardGained") this.ids.set(e.card, e.def);
    if (e.e === "hp" && e.unit.unit === "player" && this.fight !== null) this.health = e.after;
    if (e.e === "encounterStarted") return this.enterEvents(e.case, state);
    if (this.fight === null) return;
    if (e.e === "mech") this.hears(e, where, state);
    if (e.e === "turnStarted") return this.openRow(e.turn);
    const { row } = this;
    if (e.e === "cardRemoved") this.hand.delete(e.card);
    if (e.e === "energy") {
      const by = (e.delta > 0 ? this.owed(e, /energy/i) : null) ?? this.of(e, where, state);
      this.energy = e.after;
      if (row !== null && where !== "end") {
        if (e.delta < 0) row.energy.paid -= e.delta;
        else {
          row.energy[where === "start" ? "fresh" : "back"] += e.delta;
          if (by !== null) this.credit(by, "energy", e.delta);
        }
      }
      return;
    }
    if (e.e === "cardMoved") {
      this.lies.set(e.card, e.to);
      if (e.from === "hand") this.hand.delete(e.card);
      if (e.to !== "hand" || this.hand.has(e.card)) return;
      this.hand.add(e.card);
      if (row === null) return;
      row[where === "start" ? "fresh" : "back"]++;
      const by = this.owed(e, /\bdraws?\b/i) ?? this.of(e, where, state);
      const played = e.from !== "unseen" && e.from !== "window" && e.from !== "revealed" && e.from !== "deck" && e.from !== "taken" && e.from !== "gone";
      // A card nobody else is said to fetch comes back by its own words.
      if (by !== null) this.credit(by, played ? "back" : "cards", 1);
      else if (played) this.credit({ key: cardKey(this.cardAt(e.card, state)), uid: null }, "back", 1);
      return;
    }
    if (e.e === "arrived") {
      this.foes.splice(e.at ?? this.foes.length, 0, { uid: e.enemy, name: e.def, action: "", held: false, justIn: true });
      // Another stands in the place of one that fell.
      if (e.was !== undefined) (where === "foe" ? this.risen.add(e.was) : this.fallen.delete(e.was));
      this.up(e.enemy, where);
      return;
    }
    if (e.e === "stoodUp") return this.up(e.enemy, where);
    if (e.e === "intent" && e.actor !== null) return this.intent(e, e.actor, where, state);
    if (e.e === "defeated") return this.fell(e.enemy, e.how === "fled" && (e as { readonly taken?: true }).taken !== true && where === "foe");
    if (e.e === "encounterEnded") return this.ended(e.result === "victory");
    if (e.e !== "mech") this.promised = null;
    this.deed(e, where, state);
  }

  /** Anything else an event says was done: to whom the harm to a foe goes, and what went on by itself. */
  private deed(e: GameEvent, where: Where, state: GameState): void {
    const by = this.of(e, where, state);
    if (e.e === "hp" && e.unit.unit === "enemy" && e.delta < 0) {
      const foe = e.unit.uid;
      const hurt = this.hurtBy.get(foe) ?? new Map<string, number>();
      this.hurtBy.set(foe, hurt);
      const share = (key: string, n: number): void => void hurt.set(key, (hurt.get(key) ?? 0) + n);
      const over = by === null && e.cause === "bleeding" ? (this.laidOn.get(foe) ?? null) : null;
      if (over !== null && over.size > 0) {
        // What lies on a foe goes on by itself: a turn's worth, shared among those that laid it.
        const all = [...over.values()].reduce((s, n) => s + n, 0);
        for (const [key, n] of over) {
          share(key, (-e.delta * n) / all);
          this.saves(`over time ${key}`, key, n / all);
        }
        this.itself("over time");
      } else if (this.shares !== null && e.cause === "damage") {
        const all = this.shares.of.reduce((s, x) => s + x.share, 0);
        for (const x of this.shares.of) share(cardKey(this.cardAt(x.card, state)), (-e.delta * x.share) / all);
      } else share(by?.key ?? "nobody", -e.delta);
    }
    if (e.e === "status" && e.unit.unit === "enemy" && e.delta > 0 && by !== null && this.overTime.has(e.status)) {
      const laid = this.laidOn.get(e.unit.uid) ?? new Map<string, number>();
      this.laidOn.set(e.unit.uid, laid.set(by.key, (laid.get(by.key) ?? 0) + e.delta));
    }
    if (e.e === "mech" && by !== null && where !== "foe") {
      const foe = (e as { readonly about?: { readonly foe?: number } }).about?.foe;
      if (foe !== undefined) this.toldOf.set(foe, by.key);
    }
    // What a module does of a word that shares it among cards is theirs, and goes on by nobody's self.
    const theirs = this.shares !== null && by?.key === `rule:${this.shares.by}`;
    const doer = e.e === "mech" ? this.ofItself(e, where, state) : by !== null && !theirs && this.earlier(by) && didSomething(e) ? by : null;
    if (doer === null) return;
    this.itself(copyOf(doer));
    this.saves(copyOf(doer), doer.key, 1);
  }

  /** Of a module's word: the thing that did something by itself, if it tells of one. */
  private ofItself(e: Extract<GameEvent, { readonly e: "mech" }>, where: Where, state: GameState): Thing | null {
    const its = this.named(e, state);
    if (e.n <= 0) return null;
    // Where no word names a thing, its operation's source does.
    if (its === null) return where === "foe" ? null : ((by) => (by !== null && this.ears.by.get(e) !== undefined && this.earlier(by) ? by : null))(this.of(e, where, state));
    if (its.uid === null) return its;
    if (where === "play" || !this.earlier(its) || !this.playedOn.has(its.uid)) return null;
    if (aboutOf(e)?.card === undefined) return its;
    return this.works.size > 0 ? (this.works.has(wordOf(e)) ? its : null) : OFF_TABLE.has(this.lies.get(its.uid) ?? "") ? null : its;
  }

  private saves(id: string, key: string, n: number): void {
    if (this.saved.has(id) || this.row === null) return;
    this.saved.add(id);
    add((this.row.by ??= {}), key, "self", n);
  }

  private overTimeOf: ReadonlySet<string> | null = null;
  private get overTime(): ReadonlySet<string> {
    if (this.overTimeOf === null) {
      const table = (core as { readonly statusTableOf?: typeof core.statusTableOf }).statusTableOf?.(this.game);
      this.overTimeOf = new Set(table === undefined ? ["bleeding"] : table.filter((d) => d.behaviour === "overTime").map((d) => d.id));
    }
    return this.overTimeOf;
  }

  private itself(id: string): void {
    if (this.row === null || this.selves.has(id)) return;
    this.selves.add(id);
    this.row.self++;
  }

  private credit(t: Thing, what: keyof Did, n: number): void {
    if (this.row === null) return;
    add((this.row.by ??= {}), t.key, what, n);
    if (this.earlier(t)) this.itself(copyOf(t));
  }

  private intent(e: Extract<GameEvent, { readonly e: "intent" }>, uid: number, where: Where, state: GameState): void {
    const foe = this.foes.find((f) => f.uid === uid);
    if (foe === undefined) return;
    const by = this.of(e, where, state);
    if (e.hesitate && !foe.held) this.heldBy.set(uid, by?.key ?? "nobody");
    if (!e.hesitate) this.heldBy.delete(uid);
    const other = foe.action !== "" && e.action !== foe.action && !e.hesitate && where === "play";
    if (other && this.row !== null) this.row.foes.changed = (this.row.foes.changed ?? 0) + 1;
    foe.held = e.hesitate;
    foe.action = e.action;
  }

  // ---- the foes -----------------------------------------------------------------------------------------------------

  private fell(uid: number, ownFeet: boolean): void {
    this.foes = this.foes.filter((f) => f.uid !== uid);
    if (this.meant.has(uid) && !this.acted.has(uid) && !this.denied.has(uid)) this.denied.set(uid, "dead");
    // One that walks off by its own move is nobody's doing.
    if (!ownFeet) this.fallen.add(uid);
  }

  /** One that fell stands again and may act yet, or from the next turn on. */
  private up(uid: number, where: Where): void {
    if (where === "foe") {
      this.risen.add(uid);
      return;
    }
    this.fallen.delete(uid);
    if (this.denied.get(uid) === "dead") this.denied.delete(uid);
  }

  private theirTurn(block: EventBlock, before: GameState): void {
    const waiting = this.foes.filter((f) => !f.justIn);
    for (const x of block.children) {
      if (!isBlock(x) || x.block !== "enemyAct") {
        if (isBlock(x)) this.walk(x.children, "foe", before);
        else this.event(x, "foe", before);
        continue;
      }
      // Whose act it is, as the block says; in the log of an older build, by his place in the row.
      let foe = x.actor === undefined ? waiting.shift() : this.foes.find((f) => f.uid === x.actor);
      while (foe !== undefined && !this.foes.includes(foe)) foe = waiting.shift();
      const { row } = this;
      if (foe === undefined || row === null) {
        this.walk(x.children, "foe", before);
        continue;
      }
      const { uid, held, action } = foe;
      const extra = !this.meant.has(uid);
      if (extra) this.meant.add(uid);
      const events = flat(x.children);
      const fallen = this.denied.has(uid);
      this.walk(x.children, "foe", before);
      if (this.denied.has(uid)) {
        // One that fell or left in the course of its own move made it all the same.
        const till = events.findIndex((e) => e.e === "defeated" && e.enemy === uid);
        if (fallen || held || action === HESITATES || this.cameToNothing(before, foe, events.slice(0, till))) continue;
        this.denied.delete(uid);
      }
      if (held) this.keptStill(uid);
      else if (action === HESITATES) this.meant.delete(uid);
      else if (this.cameToNothing(before, foe, events)) {
        this.denied.set(uid, "other");
        const by = this.toldOf.get(uid);
        if (by !== undefined) add((row.by ??= {}), by, "other", 1);
      } else this.acted.add(uid);
      this.toldOf.delete(uid);
    }
  }

  private keptStill(uid: number): void {
    this.denied.set(uid, "held");
    const by = this.heldBy.get(uid);
    if (by !== undefined && by !== "nobody" && this.row !== null) add((this.row.by ??= {}), by, "held", 1);
  }

  /** Whether a foe's move, which has something in it, did nothing: a blow of it found nobody, and there was no more to it. */
  private cameToNothing(state: GameState, foe: Foe, events: readonly GameEvent[]): boolean {
    const def = this.game.content.enemies[foe.name as never] as { readonly pattern: { readonly actions: readonly { readonly id: string; readonly effect: Parameters<typeof core.opsIn>[0]; readonly hardEffect?: Parameters<typeof core.opsIn>[0] }[] } } | undefined;
    const move = def?.pattern.actions.find((a) => a.id === foe.action);
    if (move === undefined) return false;
    const effect = state.run.difficulty === "hard" && move.hardEffect !== undefined ? move.hardEffect : move.effect;
    if (effect.length === 0) return false;
    const swings = core.opsIn(effect).some((op) => op.op === "attack");
    return !events.some((e) => {
      if (e.e === "hit") return e.target.unit === "player" && e.amount > 0;
      // What a module says of a blow is said of a miss as well; of any other move it is what the move did.
      if (e.e === "mech") return !swings;
      return e.e === "hp" ? (e.unit.unit === "player" ? e.delta < 0 && e.cause !== "bleeding" : e.delta > 0) : e.e === "block" ? e.unit.unit === "enemy" && e.delta > 0 : e.e === "status" ? e.delta > 0 : !QUIET.has(e.e);
    });
  }

  // ---- a fight and its turns ----------------------------------------------------------------------------------------

  private enter(at: GameState): void {
    if (at.screen.screen !== "encounter") return;
    this.enterEvents(at.screen.enc.caseId, at);
    this.health = at.run.hp;
    this.sync(at.screen.enc.enemies);
    this.openRow(at.screen.enc.turn);
    for (const h of at.screen.enc.piles.hand) this.hand.add(h.uid);
    this.energy = at.screen.enc.player.energy;
    this.row!.fresh = this.hand.size;
    this.row!.energy.fresh = this.energy;
    this.look(at);
  }

  private enterEvents(id: string, state: GameState): void {
    this.close(true);
    const def = this.game.content.cases[id as never] as { readonly tier?: string } | undefined;
    this.fight = { act: state.run.act, day: state.run.day, case: id, tier: def?.tier ?? "normal" };
    this.hand.clear();
    this.energy = 0;
    this.current = null;
    this.foes = [];
    for (const m of [this.playedOn, this.heldBy, this.toldOf, this.hurtBy, this.laidOn, this.lies, this.placed]) m.clear();
    this.fallen.clear();
    this.risen.clear();
  }

  private openRow(turn: number): void {
    this.close(false);
    for (const uid of this.risen) this.fallen.delete(uid);
    this.risen.clear();
    this.row = {
      fight: this.fight!, turn, fresh: 0, kept: this.hand.size, back: 0, done: 0, self: 0, idle: 0,
      energy: { fresh: 0, kept: this.energy, back: 0, paid: 0, left: 0 },
      foes: { meant: 0, did: 0, denied: { dead: 0, held: 0, other: 0 }, now: 0 },
      did: [],
    };
    this.began = true;
    this.current = null;
    // Till the state says better: whoever stands as the turn begins.
    this.meant = new Set(this.foes.map((f) => f.uid));
    this.acted.clear();
    this.denied.clear();
    for (const s of [this.selves, this.saved, this.playable, this.pressable, this.pressed]) s.clear();
  }

  /** The state a step left: who stands and means to act, and as a turn begins, what is given every turn. */
  private look(state: GameState): void {
    if (this.fight === null || state.screen.screen !== "encounter") return;
    const { enemies, piles, player } = state.screen.enc;
    this.sync(enemies);
    if (!this.began || this.row === null) return;
    this.fight = { ...this.fight, act: state.run.act, day: state.run.day };
    (this.row as { fight: TurnRow["fight"] }).fight = this.fight;
    this.began = false;
    this.energy = player.energy;
    this.meant = new Set(enemies.filter((e) => !e.justIn && e.intent !== null && e.intent.action !== HESITATES).map((e) => e.uid as number));
    for (const [key, statics] of [...state.run.relics.map((r) => [`relic:${r}`, this.game.content.relics[r]?.passives.statics] as const), ...piles.habits.map((uid) => [cardKey(state.run.deck[uid]?.card), (core.faceOf(this.game, state.run, uid) as Partial<HabitFace> | null)?.passives?.statics] as const)])
      for (const s of statics ?? []) if ((s.mod === "energyPerTurn" || s.mod === "drawPerTurn") && s.when === undefined && s.delta > 0) this.credit({ key, uid: null }, s.mod === "energyPerTurn" ? "energy" : "cards", s.delta);
  }

  private sync(enemies: readonly EnemyState[]): void {
    this.foes = enemies.map((e) => ({ uid: e.uid, name: e.enemy, action: e.intent?.action ?? "", held: e.intent?.hesitate === true, justIn: e.justIn === true }));
  }

  /** The fight is over: whoever still meant to act does not. */
  private ended(won: boolean): void {
    if (won) for (const uid of this.meant) if (!this.acted.has(uid) && !this.denied.has(uid)) this.denied.set(uid, this.foes.some((f) => f.uid === uid) ? "other" : "dead");
    this.close(true);
  }

  private close(over: boolean): void {
    const { row } = this;
    this.row = null;
    if (row !== null) {
      const { foes } = row;
      const buttons = [...this.pressable].filter((k) => !this.pressed.has(k));
      if (buttons.length > 0) row.buttons = buttons;
      const shares = (uid: number): void => {
        const hurt = [...(this.hurtBy.get(uid) ?? [])];
        const all = hurt.reduce((s, [, n]) => s + n, 0);
        for (const [key, n] of hurt) if (key !== "nobody") add((row.by ??= {}), key, "dead", n / all);
      };
      foes.did = this.acted.size;
      for (const [uid, how] of this.denied) {
        foes.denied[how]++;
        if (how === "dead") {
          foes.now++;
          shares(uid);
        }
      }
      for (const uid of this.fallen)
        if (!this.denied.has(uid) && !this.acted.has(uid)) {
          foes.denied.dead++;
          shares(uid);
        }
      foes.meant = foes.did + foes.denied.dead + foes.denied.held + foes.denied.other;
      this.rows.push(row);
    }
    if (over) this.fight = null;
  }

  // ---- between fights -----------------------------------------------------------------------------------------------

  private choice(obs: Observation, action: Action): void {
    if (obs.legal.length < 2) return;
    const says = (a: Action): string => choiceName(this.game, obs, a);
    const { act, day, hp, maxHp } = obs.run;
    const at = obs.screen.view === "reward" ? `reward ${obs.screen.choice.choice}` : obs.screen.view;
    this.chose.push({ act, day, hp, maxHp, at, open: [...new Set(obs.legal.map((l: LegalAction) => says(l.action)))], took: says(action) });
  }
}

type About = { readonly block?: number; readonly card?: number; readonly foe?: number; readonly relic?: string; readonly shares?: readonly { readonly card: number; readonly share: number }[] };
/** What a module's word is about, and which word it is. */
const aboutOf = (e: GameEvent): About | undefined => (e.e === "mech" ? (e as unknown as { readonly about?: About }).about : undefined);
const wordOf = (e: GameEvent): string => (e.e === "mech" ? `${e.by} ${e.ev}` : "");
const copyOf = (t: Thing): string => (t.uid === null ? t.key : `${t.key} ${t.uid}`);
/** The parts of a step, by the engine's own names. */
const PHASES: ReadonlyMap<string, Where> = new Map([["play", "play"], ["turnStart", "start"], ["endTurn", "end"], ["enemyTurn", "foe"]]);
/** Where a card lies that is not at work. */
const OFF_TABLE: ReadonlySet<string> = new Set(["", "hand", "discard", "unseen", "window", "revealed", "taken", "gone", "deck"]);

/** Whether a module here tells of harm to a foe once it is done: a foe is hurt before the first word that names a thing. */
function speaksAfter(entries: readonly LogEntry[], names: (e: GameEvent) => boolean, sourced: (e: GameEvent) => boolean): boolean {
  for (const x of entries) {
    if (isBlock(x)) continue;
    if (x.e === "hp" && x.unit.unit === "enemy" && x.cause === "damage" && !sourced(x)) return true;
    if (names(x) || aboutOf(x)?.shares !== undefined) return false;
  }
  return false;
}

/** The id of a move that is none: what a foe does that rests by its own order. */
const HESITATES = "hesitate";

/** Events that are not something done. */
const QUIET: ReadonlySet<string> = new Set(["intent", "triggered", "energy", "handFull", "defeated", "encounterEnded", "keptOut", "moved", "marked", "shuffled", "stepWorked"]);

function didSomething(e: GameEvent): boolean {
  if (e.e === "block") return e.delta > 0;
  if (e.e === "status") return e.delta > 0;
  if (e.e === "mech") return e.n > 0;
  // Harm that comes to the player is no act of theirs.
  if (e.e === "hit") return e.target.unit === "enemy";
  if (e.e === "hp") return e.unit.unit === "enemy" || e.delta > 0;
  return e.e === "cardGained" || e.e === "placed" || e.e === "gold" || e.e === "cardUpgraded" || e.e === "meter";
}

const cardKey = (id: string | undefined): string => `card:${id ?? "?"}`;

/** A button of the game's own, by its module and what it asks for, without the numbers that say which copy or foe. */
export function buttonKey(a: Extract<Action, { readonly t: "mech" }>): string {
  const what = a.payload.replace(/\d+/g, "").replace(/[:>,;| ]+$/g, "").replace(/([:>,])\1+/g, "$1");
  return `act:${a.id}${what === "" || what === a.id ? "" : ` ${what}`}`;
}

/** A choice between fights by the kind of thing it is. */
export function choiceName(game: Game, obs: Observation, a: Action): string {
  const card = (uid: number): string => obs.run.deck.find((c) => c.uid === uid)?.card ?? "?";
  switch (a.t) {
    case "travel":
      return `go to ${obs.run.map?.stops.find((s) => s.id === a.stop)?.kind ?? "?"}`;
    case "follow":
      return `follow ${a.lead}`;
    case "offDuty":
      return `day off: ${a.what}`;
    case "takeCard":
      return `take card:${a.card}`;
    case "takeRelic":
      return `take relic:${a.relic}`;
    case "buyCard":
      return `buy card:${a.card}`;
    case "tradeCard":
      return `trade for card:${a.card}`;
    case "buyRelic":
      return `buy relic:${a.relic}`;
    case "removeCard":
      return `remove card:${card(a.card)}`;
    case "copyCard":
      return `copy card:${card(a.card)}`;
    case "upgrade":
      return `better card:${card(a.card)}`;
    case "mech": {
      const shown = "hub" in obs.screen ? obs.screen.hub?.find((h) => h.key === core.actionKey(a))?.name : undefined;
      return `${buttonKey(a)}${shown === undefined ? "" : ` (${shown.replace(/ ?#\d+/g, "")})`}`;
    }
    default:
      return a.t;
  }
}
