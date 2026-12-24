// The card that comes along. In a game with the rule (content `lastComesAlong`) the last card of the deck played before a
// case closes lies in the first hand of the next one and costs nothing. A turn's search values a won fight by the health
// left, so which card it played last was chance. This player sits around another and looks at one thing more: when the
// plan of the player under it closes the case this very turn, it looks for a way to close it as well with a better card
// last.
//
//   what it tries   the plan's own plays in another order, a play from the hand after them, or one in the place of one of them
//   what it keeps   only a line that ends the same as the plan on every sample: once the case has closed the run holds the
//                   same, with no less health and no less gold. So it never puts off a win and never pays for the card
//   chance          the samples redraw what the player cannot see. A plan that does not close the case on all of them, or a
//                   line that does not, is left alone
//
// Every other decision is the player's under it, move for move. What is hidden comes from the public model's samples.
//
// A kit file (kit.ts), loaded only on a build that has the rule (kit-play.ts).

import type { Action, CardFace, CardUid, Game, GameState, Observation } from "@yard/core";
import * as core from "@yard/core";
import type { Bot, Decision } from "../src/bots.ts";
import { faceWorth } from "../src/eval.ts";
import type { PublicModel } from "../src/model.ts";
import { planKey, publicModel, simIn } from "../src/model.ts";
import { pendingChoice } from "../src/turn-search.ts";

/** The card that comes along to the next case, once a case has closed. */
const alongIn = (state: GameState): CardUid | undefined => (state.run as { readonly along?: CardUid }).along;

/** Samples a line has to hold on. */
const SAMPLES = 4;

/** Plays, answers and the turn's end of one turn, past which a plan is left alone. */
const MOST_STEPS = 60;

/** An action, and planKey of the state it is to be played on. */
type Step = { readonly at: string; readonly action: Action };

const fightIn = (state: GameState) => (state.screen.screen === "encounter" ? state.screen.enc : null);

/** A line without its answers to choices: those are made anew as each sample shows them. */
const isAnswer = ({ t }: Action): boolean => t === "scryPlace" || t === "chooseCard" || t === "chooseStep" || t === "doneChoosing";

/** All a closed case leaves the run, but for the card that comes along, and health and gold, of which more is better. */
function leftOver({ run, screen }: GameState): string {
  const { along: _along, hp: _hp, gold: _gold, ...rest } = run as GameState["run"] & { readonly along?: CardUid };
  return JSON.stringify([rest, screen]);
}

/**
 * What a card is worth to the next case's first hand: what the player's own table says of its face (eval.ts `faceWorth`)
 * at a price of nothing, which is what it costs there. Of the simple numbers tried on Harrow (its cost, its kind, both), this
 * one ordered the cards of a deck most nearly as the best first turn with each of them did, in every act (2026-12-24).
 */
export function worthAlong(game: Game, run: GameState["run"], uid: CardUid): number {
  const card = run.deck[uid];
  const def = card === undefined ? undefined : game.content.cards[card.card];
  if (card === undefined || def === undefined || def.type === "junk") return 0;
  const face: CardFace = card.tier > 0 ? def.upgraded : def.base;
  return faceWorth({ ...face, cost: 0 }, def.type === "habit");
}

/** `inner`, that closes a case with the best card last which costs it nothing to play last. */
export class LastCardBot implements Bot {
  readonly name: string;
  private readonly game: Game;
  private readonly inner: Bot;
  private readonly worth: typeof worthAlong;
  private line: Step[] = [];

  constructor(game: Game, inner: Bot, worth: typeof worthAlong = worthAlong) {
    this.game = game;
    this.inner = inner;
    this.worth = worth;
    this.name = inner.name;
  }

  reset(): void {
    this.inner.reset();
    this.line = [];
  }

  decide(obs: Observation, model: PublicModel): Decision {
    const { screen } = obs;
    if (screen.view !== "encounter") {
      this.line = [];
      return this.inner.decide(obs, model);
    }
    const now = model.sample(0);
    const next = this.line.shift();
    if (next !== undefined && next.at === planKey(this.game, now)) return { key: core.actionKey(next.action), steps: 0, search: null };
    this.line = [];
    const own = this.inner.decide(obs, model);
    if (screen.pending !== null) return own;
    const plan = this.playedOut(own, now);
    const better = plan.end === null ? null : this.better(plan.all, plan.end, model);
    const [first, ...rest] = better === null ? plan.sure : this.steps(better, now);
    this.line = rest;
    return first === undefined ? own : { ...own, key: core.actionKey(first.action) };
  }

  /**
   * The rest of the turn as the player under it means to play it, on a sample: all of it, the part of it that was planned
   * before anything new was seen (asking has used that plan up, so it is played from here), and how the case closed, or
   * null where it goes on.
   */
  private playedOut(first: Decision, start: GameState): { readonly all: readonly Action[]; readonly sure: readonly Step[]; readonly end: GameState | null } {
    const turn = fightIn(start)?.turn;
    const all: Action[] = [];
    const sure: Step[] = [];
    let state = start;
    let { key } = first;
    let planned = true;
    while (all.length < MOST_STEPS) {
      const legal = core.legalAction(this.game, state, key);
      if (legal === null) break;
      all.push(legal.action);
      if (planned) sure.push({ at: planKey(this.game, state), action: legal.action });
      const next = core.step(this.game, state, legal.action, { events: false });
      if (!next.ok) break;
      state = next.state;
      const fight = fightIn(state);
      if (fight === null) return { all, sure, end: state };
      if (fight.turn !== turn) break;
      const d = this.inner.decide(core.observe(this.game, state), publicModel(this.game, state));
      planned &&= d.search === null && d.steps === 0 && fight.pending === null;
      key = d.key;
    }
    return { all, sure, end: null };
  }

  /** The best card to bring along by a line that closes the case as the plan does, or null where the plan's own is as good. */
  private better(plan: readonly Action[], end: GameState, model: PublicModel): readonly Action[] | null {
    // A run that is over has no next case.
    if (end.screen.screen === "over") return null;
    const line = plan.filter((a) => !isAnswer(a));
    const samples = Array.from({ length: SAMPLES }, (_, k) => model.sample(k));
    const ends = samples.map((s) => this.closes(line, s));
    const mine = ends.map((e) => (e === null ? null : this.worthOf(e)));
    if (mine.some((w) => w === null)) return null;
    const own = Math.max(...(mine as number[]));
    const run = samples[0]!.run;
    const tried = this.others(line, samples[0]!)
      .map((other) => ({ other, worth: this.worth(this.game, run, other.last) }))
      .filter((t) => t.worth > own)
      .sort((a, b) => b.worth - a.worth);
    for (const { other, worth } of tried) {
      const holds = samples.every((s, k) => {
        const e = this.closes(other.line, s);
        return e !== null && this.worthOf(e) >= worth && e.run.hp >= ends[k]!.run.hp && e.run.gold >= ends[k]!.run.gold && leftOver(e) === leftOver(ends[k]!);
      });
      if (holds) return other.line;
    }
    return null;
  }

  private worthOf(end: GameState): number {
    const uid = alongIn(end);
    return uid === undefined ? -Infinity : this.worth(this.game, end.run, uid);
  }

  /** The lines like this one that play another card last. */
  private others(line: readonly Action[], start: GameState): { readonly last: CardUid; readonly line: readonly Action[] }[] {
    const closing = line.at(-1)!;
    const ended = closing.t === "endTurn" ? [closing] : [];
    const plays = closing.t === "endTurn" ? line.slice(0, -1) : [...line];
    const out: { last: CardUid; line: readonly Action[] }[] = [];
    const without = (i: number): Action[] => plays.filter((_, j) => j !== i);
    plays.forEach((p, i) => {
      if (p.t === "play" && i < plays.length - 1) out.push({ last: p.card, line: [...without(i), p, ...ended] });
    });
    // Another play after them all, or in the place of one of them: what is legal once the others are played.
    const befores = [...(ended.length > 0 ? [plays] : []), ...plays.map((_, i) => without(i))];
    for (const before of befores) {
      const state = this.after(before, start);
      if (state === null) continue;
      for (const { action } of core.legalActions(this.game, state)) {
        if (action.t !== "play" || plays.some((p) => p.t === "play" && p.card === action.card)) continue;
        out.push({ last: action.card, line: [...before, action, ...ended] });
      }
    }
    return out;
  }

  /** A sample once these are played on it, each choice answered as the search answers it; null where one of them cannot be, or the turn is over. */
  private after(line: readonly Action[], start: GameState, seen?: (s: Step) => void): GameState | null {
    let state = start;
    for (const action of line) {
      if (fightIn(state) === null) return null;
      seen?.({ at: planKey(this.game, state), action });
      const next = core.step(this.game, state, action, { events: false });
      if (!next.ok) return null;
      state = next.state;
      for (let i = 0; i < MOST_STEPS && fightIn(state)?.pending != null; i++) {
        const answer = pendingChoice(simIn(this.game, core.cloneState(state)));
        const answered = core.step(this.game, state, answer, { events: false });
        if (!answered.ok) return null;
        state = answered.state;
      }
    }
    return state;
  }

  /** The state in which the line closes the case, won; null where it does not, or has more plays than it needs. */
  private closes(line: readonly Action[], start: GameState): GameState | null {
    const end = this.after(line, start);
    return end === null || fightIn(end) !== null || end.run.lastEncounter?.result !== "victory" ? null : end;
  }

  /** The line as steps to play, up to the first choice it meets: from there on the player under it looks again. */
  private steps(line: readonly Action[], start: GameState): Step[] {
    const out: Step[] = [];
    this.after(line, start, (s) => out.push(s));
    return out;
  }
}
