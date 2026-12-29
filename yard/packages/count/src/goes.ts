// Somebody who goes for one trick and nothing else: takes its pieces wherever they are laid out, buys them, makes better what
// has to be better, and leaves every other choice to the player he stands on.

import type { ActionKey, Game, GameState, LegalAction, Observation } from "@yard/core";
import { askAct, cardsSaying } from "@yard/core";
import type { Bot, Decision, PublicModel } from "@yard/sim";
import type { Road } from "./turns.ts";

/** One place of a trick, and all that fill it, the best first: a card by its id, with + where it has to be made better, a thing with a star. */
export type Trick = { readonly places: readonly (readonly string[])[] };

const bare = (x: string): string => x.replace(/\++$/, "");
/** The card or thing a choice between fights takes or buys, a thing with a star. */
const namedBy = ({ action }: LegalAction): string | null => {
  const a = action as { readonly t: string; readonly card?: unknown; readonly relic?: unknown };
  return a.t === "takeCard" || a.t === "buyCard" ? String(a.card) : a.t === "takeRelic" || a.t === "buyRelic" ? `*${String(a.relic)}` : null;
};
/** Whether what is had does for what is asked: a better card does for a plain one. */
const does = (had: string, asked: string): boolean => bare(had) === bare(asked) && had.length >= asked.length;

/** Which places are still open with this deck: each card fills one. `plain`: a card that has yet to be made better counts too. */
export function open(trick: Trick, deck: readonly string[], things: readonly string[], plain = false): number[] {
  const left = [...deck, ...things.map((x) => `*${x}`)];
  // The place with the fewest to fill it chooses first.
  const order = trick.places.map((_, i) => i).sort((a, b) => trick.places[a]!.length - trick.places[b]!.length);
  const out: number[] = [];
  for (const i of order) {
    const at = left.findIndex((x) => trick.places[i]!.some((p) => does(x, plain ? bare(p) : p)));
    if (at < 0) out.push(i);
    else left.splice(at, 1);
  }
  return out.sort((a, b) => a - b);
}
export const together = (trick: Trick, deck: readonly string[], things: readonly string[]): boolean => open(trick, deck, things).length === 0;

export class Goes implements Bot {
  readonly name = "goes for one trick";
  private readonly game: Game;
  private readonly trick: Trick;
  private readonly road: Road;
  /** What is not of the trick: chosen by the player underneath, or passed. */
  private readonly others: "own" | "pass";
  constructor(game: Game, trick: Trick, road: Road, others: "own" | "pass" = "own") {
    this.game = game;
    this.trick = trick;
    this.road = road;
    this.others = others;
  }
  reset(): void {
    this.road.reset();
  }
  sees(state: GameState): void {
    this.road.sees?.(state);
  }

  decide(obs: Observation, model: PublicModel): Decision {
    return this.mine(obs) ?? this.road.decide(obs, model);
  }

  private mine(obs: Observation): Decision | null {
    const { screen, run, legal } = obs;
    if (screen.view === "encounter") return null;
    const say = (l: LegalAction): Decision => ({ key: l.key as ActionKey, steps: 0, search: null });
    const up = this.game.content.tuning.starterTier ?? 0;
    const named = (c: { readonly card: string; readonly tier: number }): string => `${c.card}${"+".repeat(Math.max(0, c.tier - up))}`;
    const deck = run.deck.map(named);
    const things = run.relics.map((r) => r.relic as string);
    const missing = open(this.trick, deck, things, true);
    const wanted = (name: string): number => {
      let best = -1;
      for (const i of missing) {
        const at = this.trick.places[i]!.findIndex((p) => bare(p) === bare(name));
        if (at >= 0) best = Math.max(best, 1000 / this.trick.places[i]!.length - at);
      }
      return best;
    };
    let take: { readonly l: LegalAction; readonly v: number } | null = null;
    for (const l of legal) {
      const name = namedBy(l);
      if (name === null) continue;
      const v = wanted(name);
      if (v >= 0 && (take === null || v > take.v)) take = { l, v };
    }
    if (take !== null) return say(take.l);
    // Where one can ask for a kind of card, the word that lays out what is missing soonest.
    const asked = legal.flatMap((l) => {
      const word = l.action.t !== "mech" ? undefined : this.game.content.informant?.words.find((w) => askAct(w.id) === (l.action as { readonly payload: string }).payload);
      const those = word === undefined ? [] : cardsSaying(this.game, word).map((c) => c.id as string);
      return [{ l, v: those.filter((c) => wanted(c) >= 0).length / Math.max(1, those.length) }];
    }).reduce((a, b) => (b.v > a.v ? b : a), { l: legal[0]!, v: 0 });
    if (asked.v > 0) return say(asked.l);
    // A piece that does only when it is better is made better first.
    if (screen.view === "study") {
      const still = new Set(open(this.trick, deck, things).flatMap((i) => this.trick.places[i]!.map(bare)));
      const at = new Map(run.deck.map((c) => [c.uid as number, c]));
      for (const l of legal) if (l.action.t === "upgrade") {
        const c = at.get(l.action.card as number);
        if (c !== undefined && still.has(c.card)) return say(l);
      }
    }
    if (this.others === "pass") {
      // A small deck is what brings the pieces together: nothing else is taken, and what she set out with goes wherever it can.
      const skip = legal.find((l) => l.action.t === "skipCard");
      if (screen.view === "reward" && skip !== undefined && legal.some((l) => l.action.t === "takeCard")) return say(skip);
      const at = new Map(run.deck.map((c) => [c.uid as number, c]));
      const asked = new Set(this.trick.places.flatMap((p) => p.map(bare)));
      const goes = (id: string): number => (asked.has(id) ? -1 : this.game.content.cards[id as never]?.type === "junk" ? 3 : (this.game.content.starterDeck as readonly string[]).includes(id) ? 2 : 1);
      let out: { readonly l: LegalAction; readonly v: number } | null = null;
      for (const l of legal) if (l.action.t === "removeCard") {
        const c = at.get(l.action.card as number);
        const v = c === undefined ? -1 : goes(c.card);
        if (v > 0 && (out === null || v > out.v)) out = { l, v };
      }
      if (out !== null) return say(out.l);
    }
    return null;
  }
}
