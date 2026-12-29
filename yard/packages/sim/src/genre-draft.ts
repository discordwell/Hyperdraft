// The player who knows the genre and not the game (BRIEF 5.171, 2026-12-25), on a game of the core: `--draft genre`. What
// goes on in that head is genre.ts, for any game; here is what it is shown (the cards' words as the page prints them, the
// sign the board shows of the boss) and what it decides by it: which card it takes and which it passes, which starting card it has
// taken out, what it buys, which card it makes better, and, of relics laid side by side, the one that has to do with its
// deck. Every other choice is the player's under it.
// How a card looks by itself is faces.ts's.
//
// A kit file (kit.ts): a name some build lacks is read off the whole module and looked for first.

import * as core from "@yard/core";
import type { Action, ActionKey, CardId, Game, LegalAction, Observation } from "@yard/core";
import type { Bot, Decision } from "../src/bots.ts";
import type { PublicModel } from "../src/model.ts";
import { Faces } from "./faces.ts";
import { type Face, Mind, type Whole } from "./genre.ts";

type Shown = { readonly card: CardId; readonly text: string; readonly rarity: string; readonly tier: number; readonly head?: string; readonly symbols: readonly unknown[]; readonly type: string };

/** What a card in a shop has to be worth more than one that is free, for each common card's price it costs. */
const PAID = 0.5;

/** What the best of `n` of them is worth on the mean, each as likely to be laid out; `worths` from the best down. */
function bestOf(worths: readonly number[], n: number): number {
  let sum = 0, all = 1;
  // `all`: the chance that none of the better ones is there.
  worths.forEach((w, i) => {
    const left = worths.length - i, here = Math.min(1, n / left);
    sum += w * all * here;
    all *= 1 - here;
  });
  return sum;
}

export class GenreDraft implements Bot {
  readonly name: string;
  private readonly game: Game;
  private readonly inner: Bot;
  private readonly faces: Faces;
  private mind: Mind | null = null;
  private shown = "";
  private boss = "";

  constructor(game: Game, inner: Bot) {
    this.game = game;
    this.inner = inner;
    this.name = `${inner.name}, by the genre`;
    this.faces = new Faces(game);
  }

  reset(): void {
    this.inner.reset();
    this.mind = null;
    this.shown = "";
    this.boss = "";
    this.inMind = null;
  }

  /** The deck in mind when it last chose between two fights, and how whole it was; the run's row says it (kit-row.ts `mind`). */
  inMind: Whole | null = null;

  private head(): Mind { return (this.mind ??= new Mind(this.faces.reading)); }
  private face(c: Shown): Face { return this.faces.of(c); }
  private deckOf(obs: Observation, but?: number): Face[] { return obs.run.deck.filter((c) => c.uid !== but).map((c) => this.face(c)); }

  /** What the page shows of who waits at the end: in most games a name, which tells somebody new nothing; on Harrow's board also the symbol he asks for most. What a boss does is known once it was met, and that is too late to draft for. */
  private looksAhead(obs: Observation): void {
    const boss = obs.screen.view === "board" ? (obs.screen as { readonly ahead?: { readonly people?: { readonly boss?: { readonly case: string; readonly hint: string | null } } } }).ahead?.people?.boss : undefined;
    if (boss === undefined || boss.case === this.boss) return;
    this.boss = boss.case;
    this.head().faces("", 1, boss.hint === null ? [] : [boss.hint]);
  }

  decide(obs: Observation, model: PublicModel): Decision {
    if (obs.screen.view === "encounter") return this.inner.decide(obs, model);
    this.looksAhead(obs);
    this.head().think(this.deckOf(obs));
    this.inMind = this.head().whole(this.deckOf(obs));
    const key = this.choose(obs);
    if (key === null) return this.inner.decide(obs, model);
    if (typeof key === "string") return { key, steps: 0, search: null };
    return this.inner.decide({ ...obs, legal: key }, model);
  }

  /** The act it chooses here; or those it leaves open to the player under it; or null, and all are. */
  private choose(obs: Observation): ActionKey | readonly LegalAction[] | null {
    const { screen, legal } = obs, mind = this.head();
    const of = <T extends Action["t"]>(t: T): (LegalAction & { readonly action: Extract<Action, { readonly t: T }> })[] => legal.filter((l): l is LegalAction & { readonly action: Extract<Action, { readonly t: T }> } => l.action.t === t);
    if (screen.view === "reward" && screen.choice.choice === "card") {
      const offer = screen.choice.options as readonly Shown[];
      const mark = offer.map((c) => `${c.card}${c.tier}`).join(" ") + obs.run.deck.length;
      if (mark !== this.shown) { mind.saw(offer.map((c) => this.face(c))); mind.think(this.deckOf(obs)); }
      this.shown = mark;
      const deck = this.deckOf(obs), takes = of("takeCard").map((l) => ({ key: l.key, worth: mind.worth(this.face(offer.find((c) => c.card === l.action.card)!), deck) })).sort((a, b) => b.worth - a.worth);
      const [best] = takes, [skip] = of("skipCard");
      if (best === undefined) return null;
      // The first page of a run is a gift and no reward: somebody new takes one.
      return best.worth > 0 || skip === undefined || screen.opening === true ? best.key : skip.key;
    }
    if (screen.view === "reward" && screen.choice.choice !== "card" && screen.choice.choice !== "thing") {
      const fits = new Set<string>(screen.choice.options.filter((r) => mind.belongs({ id: r.relic, words: r.text, looks: 1 })).map((r) => r.relic));
      const open = legal.filter((l) => l.action.t !== "takeRelic" || fits.has(l.action.relic));
      return fits.size === 0 || open.length === legal.length ? null : open;
    }
    if (screen.view === "fence") {
      const out = this.goes(obs, of("removeCard"));
      if (out !== null) return out;
      const deck = this.deckOf(obs), common = Math.max(1, this.game.content.economy.cardPrice.common);
      const shelf = [...screen.cards, ...(screen.secondShelf ?? [])];
      const buys = of("buyCard").map((l) => { const its = shelf.find((s) => s.card.card === l.action.card && !s.sold)!; return { key: l.key, worth: mind.worth(this.face(its.card), deck) - (PAID * (its.price ?? 0)) / common }; }).sort((a, b) => b.worth - a.worth);
      if (buys[0] !== undefined && buys[0].worth > 0) return buys[0].key;
      const open = legal.filter((l) => l.action.t !== "buyCard" && l.action.t !== "removeCard");
      return open.length === 0 || open.length === legal.length ? null : open;
    }
    if (screen.view === "board" && screen.informant !== undefined) return this.asks(obs, screen.informant);
    if (screen.view === "study") {
      const gone = this.goes(obs, of("removeCard"));
      if (gone !== null) return gone;
      // The card it thinks most of is the one it makes better.
      const best = of("upgrade").map((l) => { const c = obs.run.deck.find((x) => x.uid === l.action.card); return { key: l.key, worth: c === undefined ? 0 : mind.worth(this.face(c), this.deckOf(obs, c.uid)) }; }).sort((a, b) => b.worth - a.worth)[0];
      return best === undefined || (screen.does !== undefined && screen.does !== null) ? null : best.key;
    }
    return null;
  }

  /** The word he asks for, where one can ask for a kind of card: the best of so many cards that say it, more to this deck than what the money would buy in a shop. */
  private asks(obs: Observation, on: core.InformantView): ActionKey | null {
    const mind = this.head(), deck = this.deckOf(obs), common = Math.max(1, this.game.content.economy.cardPrice.common);
    const by = on.words.flatMap((w) => {
      const word = this.game.content.informant?.words.find((x) => x.id === w.id);
      if (w.key === null || word === undefined) return [];
      const worths = core.cardsSaying(this.game, word).map((c) => Math.max(0, mind.worth(this.faces.of({ card: c.id, tier: 0 }), deck))).sort((a, b) => b - a);
      return [{ key: w.key, worth: bestOf(worths, on.lays) - (PAID * on.price) / common }];
    }).sort((a, b) => b.worth - a.worth)[0];
    return by !== undefined && by.worth > 0 ? by.key : null;
  }

  /** A card that is better out of the deck, the one that is missed least: junk, then a starting card. */
  private goes(obs: Observation, outs: readonly (LegalAction & { readonly action: { readonly card: number | string } })[]): ActionKey | null {
    const mind = this.head();
    const by = outs.map((l) => { const c = obs.run.deck.find((x) => x.uid === l.action.card); return { key: l.key, worth: c === undefined ? 0 : mind.worth(this.face(c), this.deckOf(obs, c.uid)) }; }).sort((a, b) => a.worth - b.worth)[0];
    return by !== undefined && by.worth < 0 ? by.key : null;
  }
}
