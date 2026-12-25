// The player who knows the genre and not the game (BRIEF 5.171, 2026-12-25), on a game of the core: `--draft genre`. What
// goes on in that head is genre.ts, for any game; here is what it is shown (the cards' words as the page prints them, the
// boss the map names) and what it decides by it: which card it takes and which it passes, which starting card it has
// taken out, what it buys, which card it makes better, and, of relics laid side by side, the one that has to do with its
// deck. Every other choice is the player's under it.
//
// How strong a card looks by itself is what its face adds up to in the sim's oldest table (`PRIOR_WEIGHTS`: a point of
// damage, of Block, a card drawn, what it costs), against the game's other cards. No run of the game was counted for it.
//
// A kit file (kit.ts): a name some build lacks is read off the whole module and looked for first.

import * as core from "@yard/core";
import type { Action, ActionKey, CardId, CaseId, Game, LegalAction, Observation } from "@yard/core";
import type { Bot, Decision } from "../src/bots.ts";
import type { PublicModel } from "../src/model.ts";
import * as policy from "../src/policy.ts";
import { PRIOR_RATES, PRIOR_WEIGHTS } from "../src/run-policy.ts";
import { type Face, Mind, Reading, type Whole } from "./genre.ts";

type Shown = { readonly card: CardId; readonly text: string; readonly rarity: string; readonly tier: number; readonly head?: string; readonly symbols: readonly unknown[]; readonly type: string };

/** How rare a card is says how strong it is, to somebody who knows such games; and what it adds up to, by so much for each step from the middle. */
const RARE: Readonly<Record<string, number>> = { starter: 0.35, common: 1, uncommon: 1.3, rare: 1.7, special: 0.8 }, STEP = 0.3;
/** A card made better is worth so much more. */
const BETTER = 0.5;
/** Junk is worse than nothing. */
const JUNK = -1;
/** What a card in a shop has to be worth more than one that is free, for each common card's price it costs. */
const PAID = 0.5;

/** What each card adds up to, against the others of its rarity: 0 in the middle, 1 a step above. */
function adding(game: Game): (card: string, upgraded: boolean) => number {
  const shares = policy.sharesOf([]), weights = policy.priorWeights(game, PRIOR_WEIGHTS);
  const sum = (card: string, upgraded: boolean): number => policy.dot(weights, policy.cardFeatures(game, card, upgraded, PRIOR_RATES, shares));
  const by = new Map<string, number[]>();
  for (const c of Object.values(game.content.cards)) if (c.type !== "junk") by.set(c.rarity, [...(by.get(c.rarity) ?? []), sum(c.id, false)]);
  const middle = new Map([...by].map(([rarity, all]) => {
    const mean = all.reduce((a, b) => a + b, 0) / all.length;
    return [rarity, { mean, step: Math.sqrt(all.reduce((n, x) => n + (x - mean) ** 2, 0) / all.length) }] as const;
  }));
  return (card, upgraded) => {
    const its = middle.get(game.content.cards[card as CardId]?.rarity ?? "");
    return its === undefined || its.step < 1e-9 ? 0 : Math.max(-2, Math.min(2, (sum(card, upgraded) - its.mean) / its.step));
  };
}

/** Everything the page says of a foe in words: its traits, and what its moves say of themselves. */
function saysOf(x: unknown, out: string[] = []): string[] {
  if (Array.isArray(x)) for (const y of x) saysOf(y, out);
  else if (typeof x === "object" && x !== null) for (const [k, y] of Object.entries(x)) if (typeof y === "string" ? /^(says|text|hint)$/.test(k) : true) typeof y === "string" ? out.push(y) : saysOf(y, out);
  return out;
}

export class GenreDraft implements Bot {
  readonly name: string;
  private readonly game: Game;
  private readonly inner: Bot;
  private readonly adds: (card: string, upgraded: boolean) => number;
  private readonly starters: ReadonlySet<string>;
  /** Read off the first page, for a card's words are the page's. */
  private reading: Reading | null = null;
  private mind: Mind | null = null;
  private shown = "";
  private boss = "";

  constructor(game: Game, inner: Bot) {
    this.game = game;
    this.inner = inner;
    this.name = `${inner.name}, by the genre`;
    this.adds = adding(game);
    this.starters = new Set(game.content.starterDeck);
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

  private head(): Mind {
    this.reading ??= new Reading(Object.values(this.game.content.cards).filter((c) => c.type !== "junk").map((c) => this.printed(c.id)));
    return (this.mind ??= new Mind(this.reading));
  }
  private readonly words = new Map<string, string>();
  /** A card as the wiki prints it. */
  private printed(id: CardId): Face {
    const def = this.game.content.cards[id]!;
    let words = this.words.get(id);
    if (words === undefined) this.words.set(id, (words = core.cardTextAt({ game: this.game, combat: null }, def, 0)));
    return { id, words, looks: 1, ...(def.type !== "junk" && def.symbols.length > 0 ? { tags: def.symbols.map(String) } : {}), ...(this.starters.has(id) || def.rarity === "starter" ? { starter: true } : {}) };
  }
  private readonly faces = new Map<string, Face>();
  private face(c: Shown): Face {
    const key = `${c.card}/${c.tier}`;
    let f = this.faces.get(key);
    if (f === undefined) this.faces.set(key, (f = this.weighed(c)));
    return f;
  }
  private weighed(c: Shown): Face {
    const its = this.printed(c.card), up = c.tier > 0;
    const looks = c.type === "junk" ? JUNK : (RARE[its.starter === true ? "starter" : c.rarity] ?? 1) * (1 + STEP * this.adds(c.card, false)) + (up ? BETTER : 0);
    return { ...its, looks };
  }
  private deckOf(obs: Observation, but?: number): Face[] { return obs.run.deck.filter((c) => c.uid !== but).map((c) => this.face(c)); }

  /** Who waits at the end of this act, once the map or the board says so. */
  private looksAhead(obs: Observation): void {
    const map = obs.run.map, last = map?.stops.filter((s) => s.case !== undefined).at(-1)?.case ?? (obs.screen.view === "board" ? (obs.screen as { readonly ahead?: { readonly people?: { readonly boss?: { readonly case?: CaseId } } } }).ahead?.people?.boss?.case : undefined);
    if (last === undefined || last === this.boss) return;
    this.boss = last;
    const its = this.game.content.cases[last] as unknown as { readonly waves?: readonly (readonly unknown[])[]; readonly enemies?: readonly unknown[] } | undefined;
    const ids = [...new Set((JSON.stringify(its ?? {}).match(/"[\w-]+"/g) ?? []).map((x) => x.slice(1, -1)).filter((x) => Object.hasOwn(this.game.content.enemies, x)))];
    this.head().faces(ids.flatMap((id) => saysOf(this.game.content.enemies[id as keyof typeof this.game.content.enemies])).join(" "), ids.length);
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
    if (screen.view === "study") {
      const gone = this.goes(obs, of("removeCard"));
      if (gone !== null) return gone;
      // The card it thinks most of is the one it makes better.
      const best = of("upgrade").map((l) => { const c = obs.run.deck.find((x) => x.uid === l.action.card); return { key: l.key, worth: c === undefined ? 0 : mind.worth(this.face(c), this.deckOf(obs, c.uid)) }; }).sort((a, b) => b.worth - a.worth)[0];
      return best === undefined || (screen.does !== undefined && screen.does !== null) ? null : best.key;
    }
    return null;
  }

  /** A card that is better out of the deck, the one that is missed least: junk, then a starting card. */
  private goes(obs: Observation, outs: readonly (LegalAction & { readonly action: { readonly card: number | string } })[]): ActionKey | null {
    const mind = this.head();
    const by = outs.map((l) => { const c = obs.run.deck.find((x) => x.uid === l.action.card); return { key: l.key, worth: c === undefined ? 0 : mind.worth(this.face(c), this.deckOf(obs, c.uid)) }; }).sort((a, b) => a.worth - b.worth)[0];
    return by !== undefined && by.worth < 0 ? by.key : null;
  }
}
