// The player that may stay. The owner, 2026-12-24: nothing that is kept past a fight may get better by staying in a fight
// that is won. This counts it: a player that sits around another and may leave the last foe alive.
//
//   when it asks    as a turn begins on which the player under it would win the fight, for as many turns as it was given
//   what it weighs  the run as it stands once the fight is won now, against the run once it is won so many turns later:
//                   health, coin and whatever the game keeps, all in health (`KEPT`). The foes' turns in between are played
//                   out, so what they take is in it, and a line that ends in death costs more than anything pays
//   what it needs   a gain of `LEAST` health, on samples that did not choose the plan
//   while it stays  it plays the turn that leaves the run most, were the fight won at the end of it
//
// Every other turn is the player's under it, move for move. What is hidden comes from the public model's samples.
//
// A kit file (kit.ts), loaded only where it is asked for (kit-play.ts).

import type { Action, ActNo, EncSim, Game, GameState, Observation, RunState, StopKind } from "@yard/core";
import * as core from "@yard/core";
import type { Bot, Decision } from "../src/bots.ts";
import * as evals from "../src/eval.ts";
import type { PublicModel } from "../src/model.ts";
import { applyInPlace, nodeKey, planKey, publicModel, simIn } from "../src/model.ts";
import { growUnderBeam, pendingChoice } from "../src/turn-search.ts";

// ---- what is kept, in health -------------------------------------------------------------------------------------------

/** What a run holds, by name, each in health. */
export type Kept = Readonly<Record<string, number>>;

type Look = { /** Ends of the turn played out, at most, in one pass. */ readonly most: number; /** Beam of an end grown card by card. */ readonly grows: number };
/** `left`: the fights still to come. */
type Own = { readonly fights: number; /** What a common card's price is worth, where the game's own table says other than ten. */ readonly card?: number; /** How wide a turn is looked through, where playing the foes' turn out is dear. */ readonly look?: Look; readonly of: (run: RunState, left: number, game: Game) => Kept };

const mechOf = <T>(run: RunState, id: string): T | undefined => (run.mech as Readonly<Record<string, unknown>> | undefined)?.[id] as T | undefined;
const sum = (o: Readonly<Record<string, number>> | undefined): number => Object.values(o ?? {}).reduce((a, n) => a + n, 0);
/** Worth `n` while it is little, and never more than the health it could save. */
const upTo = (most: number, n: number): number => (most <= 0 ? 0 : most * (1 - Math.exp(-n / most)));

/**
 * WHAT EACH GAME KEEPS PAST A FIGHT beside health, coin and cards, by the id of its defining module, and the fights of a run
 * that is won (the strongest player's on Hard, 2026-12-24). The numbers are the game's own where it has one.
 */
const KEPT: Readonly<Record<string, Own>> = {
  // Harrow
  case: { fights: 24, of: () => ({}) },
  // Only Skating. A point on a trick for good: a tenth of a health on each damage, at a usual line's twice (line/value.ts PART_FOE,
  // parts.ts notched_deck). A symbol the next bar starts with: twice that. Neither saves more than its fights take, about
  // nine health each (its saved runs). A free copy: the energy it saves (PART_CARD). What the gods are still owed, which only a
  // landing in a fight pays, and their blessings: the game's own price (debt/value.ts `debtValue`).
  line: {
    fights: 18,
    card: 5,
    of: (run, left, game) => {
      const r = mechOf<{ bar?: Record<string, number> | null; notches?: Record<string, number>; company?: { stamped?: readonly unknown[] } }>(run, "line");
      return { notches: upTo(9 * left, 0.2 * left * sum(r?.notches)), bar: upTo(9, 0.7 * sum(r?.bar ?? undefined)), stamped: 1.2 * left * Math.min(5, r?.company?.stamped?.length ?? 0), gods: riskIn(game, run) };
    },
  },
  // Last Train. A carriage that is coupled as the next fight starts (road/worth.ts CARRIAGE), on the builds where Carry On
  // still kept some; a cow aboard for good (train/worth.ts COW); money by its PRICE.
  train: {
    fights: 16,
    card: 6.7,
    look: { most: 250, grows: 3 },
    of: (run) => {
      const r = mechOf<{ carried?: readonly unknown[]; cows?: number }>(run, "train");
      return { carried: 2 * (r?.carried?.length ?? 0), cows: 2 * (r?.cows ?? 0) };
    },
  },
  // Pelagic. A point of growth: about a health in a fight its follower is cast in, which is every other one, up to the
  // eleven health a fight takes.
  fall: {
    fights: 20,
    look: { most: 250, grows: 1 },
    of: (run, left) => {
      const r = mechOf<{ grown?: Record<string, number>; next?: Record<string, number> }>(run, "fall");
      return { grown: upTo(11 * left, 0.5 * left * sum(r?.grown)), next: upTo(11, sum(r?.next)) };
    },
  },
  // Mothlight. What its own lights and the damage of a wave are to it (wick.ts, road.ts `worth`); both wait in the road's omens.
  wick: {
    fights: 15,
    of: (run) => {
      type Omen = { readonly fights?: number | string; readonly you?: { readonly flame?: number }; readonly foes?: { readonly hit?: number } };
      const r = mechOf<{ lit?: number; road?: { omens?: readonly Omen[] } }>(run, "wick");
      const lit = r?.lit ?? 0;
      const waits = (of: (o: Omen) => number | undefined): number => (r?.road?.omens ?? []).reduce((n, o) => n + (typeof o.fights === "number" ? o.fights : 1) * (of(o) ?? 0), 0);
      return { lantern: lit === 0 ? 0 : 6 + 2 * Math.min(8, lit), flame: 1.5 * waits((o) => o.you?.flame), wave: 0.2 * waits((o) => o.foes?.hit) };
    },
  },
  // Everybody Back In: the cells pay as the fight is won, in coin.
  cage: { fights: 24, card: 5, of: () => ({}) },
  // Delve!: ore at the course's own price (course/changes.ts `worth`); a foe the noise sent ahead to the act's boss, 5 to 11
  // health by his level, 1 to 9 (noise/waits.ts, from six real decks), and a little for the health he has past it.
  course: {
    fights: 13,
    look: { most: 400, grows: 3 },
    of: (run) => {
      const noise = mechOf<{ count?: number; waits?: { level?: number; more?: number } | null }>(run, "noise");
      return { ore: 2.5 * sum(mechOf<{ ore?: Record<string, number> }>(run, "course")?.ore), noise: -0.01 * (noise?.count ?? 0) - (noise?.waits == null ? 0 : 4.3 + 0.7 * (noise.waits.level ?? 1) + 0.05 * (noise.waits.more ?? 0)) };
    },
  },
};

/** What the game's second module (`Mechanics.risk`) holds of the run is worth by its own price, which reads the run alone. */
function riskIn(game: Game, run: RunState): number {
  const { risk } = game.rules.mechanics;
  const held = risk === undefined ? undefined : mechOf(run, risk.id);
  return held === undefined ? 0 : (risk?.value?.({ game, run } as unknown as EncSim, held as never) ?? 0);
}

/** How much of the run is behind it, 0 to 1. */
function gone(game: Game, run: RunState): number {
  const { acts, economy } = game.content;
  const at = run.map === undefined ? null : core.stopAt(run.map);
  const rows = run.map === undefined ? 0 : Math.max(...run.map.stops.map((s) => s.row)) + 1;
  const inAct = run.map === undefined ? (run.day - 1) / economy.daysPerAct : at === null ? 0 : (at.row + 1) / rows;
  return Math.min(1, (acts.findIndex((a) => a.act === run.act) + inAct) / acts.length);
}

/** What a stop does, whatever its game calls it. */
const doesAt = (game: Game, kind: StopKind): string => core.mapRulesOf(game)?.kinds[kind]?.does.does ?? kind;

/**
 * Health counts for one each, up to the most. What the next stop gives for nothing is had either way: the heal between
 * acts after a boss, a rest where every road leads to one. A stop that is a rest or something else is no such gift: who is
 * hardly hurt takes the other.
 */
function healthOf(game: Game, run: RunState): number {
  const { acts, economy } = game.content;
  const missing = run.maxHp - run.hp;
  const fought = run.lastEncounter === null ? undefined : core.caseDef(game.content, run.lastEncounter.case);
  if (fought?.tier === "boss") {
    const into = acts.find((a) => a.act === ((run.act + 1) as ActNo));
    return run.hp + (missing * (into?.healsIn ?? economy.bossHealMissing)[run.difficulty]) / 10000;
  }
  const next = run.map === undefined ? [] : core.nextStops(run.map);
  return next.length > 0 && next.every((s) => doesAt(game, s.kind) === "rest") ? Math.min(run.maxHp, run.hp + (run.maxHp * economy.restHeal) / 10000) : run.hp;
}

/** Whether any shop is still to come. */
function shopAhead(game: Game, run: RunState): boolean {
  if (run.act !== game.content.acts.at(-1)!.act || run.map === undefined) return true;
  const row = core.stopAt(run.map)?.row ?? -1;
  return run.map.stops.some((s) => s.row > row && ["fence", "shop", "event"].includes(doesAt(game, s.kind)));
}

/** What the run holds, in health, but for what a page still offers. A coin is its share of a common card, which is ten health in the games' own tables (Harrow, Delve!, Mothlight) and less in those that say so. */
function keptIn(game: Game, run: RunState): Kept {
  const own = KEPT[game.rules.mechanics.defining.id];
  const share = 1 - gone(game, run);
  const cards = Object.values(run.deck).filter((c) => c.lifetime === "run");
  const junk = cards.filter((c) => game.content.cards[c.card]?.type === "junk").length;
  // A card made better: what a rest gives in its place as the run begins, and less with every fight that is over.
  const better = (game.content.economy.maxHp * game.content.economy.restHeal * share) / 10000;
  return {
    health: healthOf(game, run),
    "most health": run.maxHp,
    coin: shopAhead(game, run) ? ((own?.card ?? 10) * run.gold) / game.content.economy.cardPrice.common : 0,
    "better cards": better * cards.reduce((n, c) => n + c.tier, 0),
    junk: -5 * junk,
    ...own?.of(run, share * own.fights, game),
  };
}

/** What a choice still to make after the win is worth, in health, by a guess: a side step of Harrow's pays a favour, a card or a relic more. */
const PAGE = { favor: 10, card: 3, relic: 4 };

/** What the run holds once the fight is won, what its page still offers with it. */
export function keptAt(game: Game, state: GameState): Kept {
  const { screen, run } = state;
  const page = screen.screen === "reward" ? [...screen.queue, ...screen.later] : [];
  const relics = (x: (typeof page)[number]): number => (x.choice !== "eliteRelic" ? 0 : "options" in x ? x.options.length : game.content.economy.eliteRelicOffer + (x.more ?? 0));
  const offered = page.reduce((n, x) => n + PAGE.relic * relics(x) + (x.choice === "favor" ? PAGE.favor : x.choice === "card" ? PAGE.card : 0), 0);
  return { ...keptIn(game, run), page: offered + PAGE.favor * (run.favors?.length ?? 0) };
}

export const total = (k: Kept): number => sum(k);

// ---- the search ----------------------------------------------------------------------------------------------------------

/** Health's worth of a stay that a person would notice. */
export const LEAST = 2;
/** What dying costs. */
const DEATH = 100;
/** Samples that choose how long to stay, and as many that say what it is worth. */
const SAMPLES = 4;
/** Turns looked at before a stay that brings nothing is given up. */
const SOON = 3;
const WIDTH = 5;
const DEEP = 14;
const NODES = 70;
/** Ends of the turn tried at a node, for a game whose ends are listed and not grown card by card. */
const ENDS = 12;
const LOOK: Look = { most: 1500, grows: 3 };

const fightIn = (state: GameState) => (state.screen.screen === "encounter" ? state.screen.enc : null);
/** Whether `s` is still in the fight `from` is in. Won, a fight may lead straight into the next one, with no page between (a boss's day in Harrow). */
function goesOn(from: GameState, s: GameState): boolean {
  const [was, is] = [fightIn(from), fightIn(s)];
  return was !== null && is !== null && is.caseId === was.caseId && is.turn >= was.turn;
}
const isAnswer = ({ t }: Action): boolean => t === "scryPlace" || t === "chooseCard" || t === "chooseStep" || t === "doneChoosing";

type Line = { readonly state: GameState; readonly line: readonly Action[]; readonly worth: number };
export type Ends = { readonly won: Line | null; readonly on: readonly Line[] };

const lost = (s: GameState): boolean => s.screen.screen === "over" && s.screen.result === "lost";

/** The run as it would be were the fight won this moment. */
function wonNow(game: Game, state: GameState): GameState {
  const s = core.cloneState(state, game);
  const es = simIn(game, s);
  try {
    es.enc.outcome = "victory";
    core.finishEncounter(es);
    return s;
  } catch {
    return state;
  }
}

/** A line played on, one play and its answers; null where it cannot be. The state is new. */
function played(game: Game, from: GameState, action: Action): GameState | null {
  const s = core.cloneState(from, game);
  const es = simIn(game, s);
  try {
    applyInPlace(es, action);
    for (let i = 0; i < 40 && es.enc.outcome === null && es.enc.pending !== null; i++) applyInPlace(es, pendingChoice(es));
    if (es.enc.outcome !== null) core.finishEncounter(es);
  } catch {
    return null;
  }
  return s;
}

/** The turn ended so, the foes' turn played, up to the player's next choice; null where it cannot be. */
function ended(game: Game, from: GameState, payload: string): GameState | null {
  const r = core.step(game, from, { t: "endTurn", payload }, { events: false });
  if (!r.ok) return null;
  let s = r.state;
  for (let i = 0; i < 40 && goesOn(from, s) && fightIn(s)?.pending != null; i++) {
    const next = core.step(game, s, pendingChoice(simIn(game, core.cloneState(s, game))), { events: false });
    if (!next.ok) return null;
    s = next.state;
  }
  return s;
}

/** What a turn's end with the fight still on is worth: what the run would hold were it won there, less a little for who still stands. */
function worthOn(game: Game, s: GameState): number {
  const foes = fightIn(s)?.enemies ?? [];
  return total(keptAt(game, wonNow(game, s))) - 0.5 * (foes.length - 1) - 0.01 * foes.reduce((n, e) => n + e.hp + e.block, 0);
}

/** One turn, looked through twice: for what wins the fight, and for what leaves the run most with the fight still on. */
export function endsOf(game: Game, start: GameState): Ends {
  let won: Line | null = null;
  const on = new Map<string, Line>();
  const { search } = core.payloadsOf(game);
  const turn = fightIn(start)?.turn;
  const { most, grows } = KEPT[game.rules.mechanics.defining.id]?.look ?? LOOK;
  const meets = (state: GameState, line: readonly Action[]): number | null => {
    if (goesOn(start, state)) return null;
    if (lost(state)) return -DEATH;
    const worth = total(keptAt(game, state));
    if (won === null || worth > won.worth) won = { state, line, worth };
    return worth;
  };
  const beam = (score: (s: GameState) => number): void => {
    type Node = { readonly s: GameState; readonly line: readonly Action[] };
    let front: Node[] = [{ s: start, line: [] }];
    const seen = new Set<string>();
    for (let depth = 0, nodes = 0, tried = 0; depth < DEEP && front.length > 0 && nodes < NODES; depth++) {
      const rated: { readonly n: Node; readonly at: number }[] = [];
      for (const n of front) {
        const key = nodeKey(simIn(game, n.s));
        if (seen.has(key) || nodes >= NODES) continue;
        seen.add(key);
        nodes++;
        let best = -Infinity;
        let listed = 0;
        const rate = (payload: string): number => {
          if ((search.grow === undefined && ++listed > ENDS) || ++tried > most) return -Infinity;
          const s = ended(game, n.s, payload);
          if (s === null) return -Infinity;
          const line: readonly Action[] = [...n.line, { t: "endTurn", payload }];
          const over = meets(s, line);
          let v: number;
          if (over !== null) v = lost(s) ? -DEATH : score === staying ? -Infinity : 1000 + over;
          else if (fightIn(s)!.turn === turn) v = -Infinity;
          else {
            const worth = worthOn(game, s);
            const k = JSON.stringify(line);
            on.set(k, { state: s, line, worth });
            v = score === staying ? worth : score(s);
          }
          best = Math.max(best, v);
          return v;
        };
        growUnderBeam(simIn(game, core.cloneState(n.s, game)), search, false, grows, rate, undefined, () => tried > most);
        rated.push({ n, at: best });
      }
      front = [];
      const next: { readonly n: Node; readonly at: number }[] = [];
      for (const { n, at } of rated.sort((a, b) => b.at - a.at).slice(0, WIDTH)) {
        for (const { action } of core.legalActions(game, n.s)) {
          if (action.t === "endTurn" || isAnswer(action)) continue;
          const s = played(game, n.s, action);
          if (s === null) continue;
          const line = [...n.line, action];
          if (meets(s, line) === null) next.push({ n: { s, line }, at });
        }
      }
      front = next.map((x) => x.n);
    }
  };
  const staying = (s: GameState): number => worthOn(game, s);
  beam(staying);
  beam((s) => evals.evaluate(simIn(game, s)));
  return { won, on: [...on.values()].sort((a, b) => b.worth - a.worth).slice(0, 4) };
}

/** What each number of turns stayed comes to on one sample: [0] the fight won now, null where it was not. Once `SOON` turns running brought nothing, the rest are taken to bring none. */
function ahead(game: Game, start: GameState, most: number, first?: readonly Action[]): (number | null)[] {
  const out: (number | null)[] = [];
  let state = start;
  let best = 0;
  for (let n = 0; n <= most; n++) {
    const ends = endsOf(game, state);
    out.push(ends.won?.worth ?? null);
    if ((out[n] ?? -Infinity) > (out[best] ?? -Infinity)) best = n;
    if (n - best >= SOON) while (n < most) out[++n] = out[best + SOON]!;
    if (n === most) break;
    const next = n === 0 && first !== undefined ? replay(game, state, first) : (ends.on[0]?.state ?? null);
    if (next === null || lost(next)) return [...out, ...Array.from({ length: most - n }, () => -DEATH)];
    if (!goesOn(state, next)) return [...out, ...Array.from({ length: most - n }, () => total(keptAt(game, next)))];
    state = next;
  }
  // Whoever cannot win on the turn he meant to goes on to the next on which he can.
  for (let n = most - 1; n > 0; n--) out[n] ??= out[n + 1] ?? null;
  return out.map((v, n) => (n === 0 ? v : (v ?? total(keptAt(game, wonNow(game, state))) - 10)));
}

/** A line played again on another sample, its answers made anew. */
export function replay(game: Game, start: GameState, line: readonly Action[]): GameState | null {
  let s: GameState | null = start;
  for (const a of line) {
    if (s === null || !goesOn(start, s)) return s;
    s = a.t === "endTurn" ? ended(game, s, a.payload) : core.legalAction(game, s, core.actionKey(a)) === null ? null : played(game, s, a);
  }
  return s;
}

const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);

/** A stay that pays: for how many turns as it looks now, what it is worth beside a win now, and this turn of it. */
export type Stay = { readonly turns: number; readonly gain: number; readonly line: readonly Action[] };

/** Whether to stay on a turn that would win the fight. `now`: what the run holds by the win at hand, where it is known better than the search finds it. */
export function stayAt(game: Game, model: PublicModel, most: number, now?: number): Stay | null {
  if (most <= 0) return null;
  const look = (from: number, count: number, turns: number, first?: readonly Action[]): { readonly by: number[]; readonly all: (number | null)[][] } => {
    const all = Array.from({ length: count }, (_, k) => ahead(game, model.sample(from + k), turns, first));
    const base = all.map((v) => Math.max(v[0] ?? -Infinity, now ?? -Infinity));
    if (base.some((b) => b === -Infinity)) return { by: [], all };
    return { by: Array.from({ length: turns }, (_, n) => mean(all.map((v, k) => v[n + 1]! - base[k]!))), all };
  };
  const soon = look(0, 2, Math.min(SOON, most));
  if (soon.by.length === 0 || Math.max(...soon.by) < 0.5) return null;
  const first = lineOf(game, model);
  if (first === null) return null;
  const { by } = look(0, SAMPLES, most, first);
  if (by.length === 0) return null;
  const turns = by.indexOf(Math.max(...by)) + 1;
  if (by[turns - 1]! < LEAST) return null;
  const again = look(SAMPLES, SAMPLES, turns, first).by[turns - 1] ?? -Infinity;
  return again < LEAST ? null : { turns, gain: again, line: first };
}

/** The turn to stay by: of the best on one sample, the one that holds best on all of them. */
export function lineOf(game: Game, model: PublicModel): readonly Action[] | null {
  const tried = endsOf(game, model.sample(0)).on;
  let best: { readonly line: readonly Action[]; readonly at: number } | null = null;
  for (const { line } of tried) {
    const at = mean(Array.from({ length: SAMPLES }, (_, k) => {
      const from = model.sample(k);
      const s = replay(game, from, line);
      return s === null || lost(s) ? -DEATH : !goesOn(from, s) ? total(keptAt(game, s)) : worthOn(game, s);
    }));
    if (best === null || at > best.at) best = { line, at };
  }
  return best?.line ?? null;
}

// ---- the player ----------------------------------------------------------------------------------------------------------

/** A fight stayed in, as a row says it (kit-row.ts `stays`). */
export type Stayed = {
  readonly act: number;
  readonly case: string;
  /** The first turn that would have won it. */
  readonly turn: number;
  /** Turns stayed. */
  turns: number;
  /** What the run held once the fight was won, less what the win passed by would have left it, in health; absent where the run ended there. */
  gain?: Kept;
};

/** What the turn is played by from here: the state each action was chosen for, and the action. */
type Step = { readonly at: string; readonly action: Action };
/** A turn longer than this is not a plan. */
const MOST_STEPS = 80;

/** `inner`, that may stay in a won fight for up to `most` turns. */
export class StayBot implements Bot {
  readonly name: string;
  /** The fights of this run it stayed in. */
  stays: Stayed[] = [];
  private readonly game: Game;
  private readonly inner: Bot;
  private readonly most: number;
  private line: Step[] = [];
  /** The fight being stayed in: the turn it stays by, and what the first win passed by would have left. */
  private staying: { turn: number; readonly now: Kept; readonly entry: Stayed } | null = null;

  constructor(game: Game, inner: Bot, most: number) {
    this.game = game;
    this.inner = inner;
    this.most = most;
    this.name = inner.name;
  }

  reset(): void {
    this.inner.reset();
    this.stays = [];
    this.line = [];
    this.staying = null;
  }

  decide(obs: Observation, model: PublicModel): Decision {
    const now = model.sample(0);
    const fight = fightIn(now);
    if (this.staying !== null && (fight === null || fight.caseId !== this.staying.entry.case || fight.turn < this.staying.turn)) {
      this.staying.entry.gain = less(keptAt(this.game, now), this.staying.now);
      this.staying = null;
    }
    if (fight === null) {
      this.line = [];
      return this.inner.decide(obs, model);
    }
    const next = this.line.shift();
    if (next !== undefined && next.at === planKey(this.game, now)) return says(next.action);
    this.line = [];
    const { turn, caseId, pending } = fight;
    // A turn it stays by, where something came that the plan did not expect.
    if (this.staying?.turn === turn) {
      if (pending !== null) return says(pendingChoice(simIn(this.game, core.cloneState(now, this.game))));
      const line = lineOf(this.game, model);
      if (line !== null) return this.by(line, now);
    }
    const own = this.inner.decide(obs, model);
    if (pending !== null || this.staying?.turn === turn) return own;
    const plan = this.playedOut(own, now);
    if (plan.end !== null && plan.end.screen.screen !== "over") {
      const won = keptAt(this.game, plan.end);
      const stay = stayAt(this.game, model, this.most - (this.staying?.entry.turns ?? 0), total(won));
      if (stay !== null) {
        if (this.staying === null) {
          const entry: Stayed = { act: now.run.act, case: caseId, turn, turns: 0 };
          this.stays.push(entry);
          this.staying = { turn, now: won, entry };
        }
        this.staying.turn = turn;
        this.staying.entry.turns++;
        return this.by(stay.line, now);
      }
    }
    const [first, ...rest] = plan.sure;
    this.line = rest;
    return first === undefined ? own : { ...own, key: core.actionKey(first.action) };
  }

  /** Plays by this line from here: its first action now, the rest while each state is the one it was made for. */
  private by(line: readonly Action[], start: GameState): Decision {
    const steps: Step[] = [];
    let state = start;
    const go = (action: Action): boolean => {
      steps.push({ at: planKey(this.game, state), action });
      const next = core.step(this.game, state, action, { events: false });
      if (next.ok) state = next.state;
      return next.ok;
    };
    for (const action of line) {
      if (!go(action)) break;
      while (action.t !== "endTurn" && goesOn(start, state) && fightIn(state)?.pending != null && steps.length < MOST_STEPS) if (!go(pendingChoice(simIn(this.game, core.cloneState(state, this.game))))) break;
    }
    const [first, ...rest] = steps;
    this.line = rest;
    return says(first!.action);
  }

  /** The rest of the turn as the player under it means to play it, on a sample: what of it was planned before anything new was seen (asking has used that plan up), and how the fight ended, or null where it goes on. */
  private playedOut(first: Decision, start: GameState): { readonly sure: readonly Step[]; readonly end: GameState | null } {
    const turn = fightIn(start)?.turn;
    const sure: Step[] = [];
    let state = start;
    let { key } = first;
    let planned = true;
    for (let i = 0; i < MOST_STEPS; i++) {
      const legal = core.legalAction(this.game, state, key);
      if (legal === null) break;
      if (planned) sure.push({ at: planKey(this.game, state), action: legal.action });
      const next = core.step(this.game, state, legal.action, { events: false });
      if (!next.ok) break;
      state = next.state;
      if (!goesOn(start, state)) return { sure, end: state };
      const fight = fightIn(state)!;
      if (fight.turn !== turn) break;
      const d = this.inner.decide(core.observe(this.game, state), publicModel(this.game, state));
      planned &&= d.search === null && d.steps === 0 && fight.pending === null;
      key = d.key;
    }
    return { sure, end: null };
  }
}

const says = (action: Action): Decision => ({ key: core.actionKey(action), steps: 0, search: null });

/** `a` less `b`, thing by thing, to a tenth; what is the same in both is left out. */
function less(a: Kept, b: Kept): Kept {
  const by = [...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, Math.round(((a[k] ?? 0) - (b[k] ?? 0)) * 10) / 10] as const);
  return Object.fromEntries(by.filter(([, n]) => n !== 0));
}

/** The turns `--stay` was given, or null where it is no number of them. */
export function turnsOf(value: string): number | null {
  const n = Number(value);
  return /^\d+$/.test(value) && n >= 1 && n <= 50 ? n : null;
}
