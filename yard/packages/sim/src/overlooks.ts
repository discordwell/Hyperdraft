// A player that overlooks a thing or two in every turn of a fight (2026-12-24; `--overlooks N`), for a person who has just
// learnt the game: he thinks his turn through, and there is something in front of him he did not think of. It is laid on any
// player that searches its turns, under whatever else is laid on it, so that one with habits overlooks things too.
//
// As a turn begins it draws N of the things in front of it (0.5: one, every second turn on average), each as likely as any:
//
//   a card     of its hand, junk aside: the turn is planned as if that card were in the discard pile
//   a button   of the game's own (Last Train's sight, Pelagic's ink), whatever it is used on: the turn is planned as if it
//              could not be pressed
//   a foe's    move, as far as it does more than damage: a mark on its hits, a status, Block, somebody it calls. The damage
//              is not overlooked, for every game's page adds up what the foes' turn will take; but a blow the page tells in
//              words and not as a hit is (Last Train's Company Town), and so is a mark that has a hit do more. Two foes of a
//              kind that show the same move are one thing
//
// Two cards alike in the hand are two things, so about one card in five it overlooks has its like beside it and costs little.
//
// It plans in the build's own search, on samples and with a game that lack those things. The fight itself is untouched.
//
// What it overlooked it sees again
//   as the next turn begins, which has a draw of its own
//   when it would end its turn and every card left that could still be played is one it overlooked: a card that can be paid
//       for lies there alone, and nobody ends a turn on that without a look. While another is left it does not look again:
//       it has thought of that one and let it be. A button is not looked for so
//   when ending its turn would be its death: whoever adds up what is coming and finds he is dead looks at everything again
//   when a choice on the screen names the card; and while any choice of cards is open the hand is left as it is, for the
//       choice may be of the discard pile
//   when the game refuses what it planned
//
// The draw is keyed by the public fingerprint of the turn's first screen (model.ts `publicKey`), so the same start plays the
// same way twice, and like every bot it never sees the seed.
//
// A kit file: it runs in builds from before it, so a name of core that some lack is looked for first.

import * as core from "@yard/core";
import type { Action, ActionId, CardUid, Effect, EnemyDef, EnemyId, Game, GameState, LegalAction, Observation, Op } from "@yard/core";
import { legalAction } from "@yard/core";
import type { Bot, Decision } from "../src/bots.ts";
import type { PublicModel } from "../src/model.ts";
import { mix, simIn, unit } from "../src/model.ts";
import { buttonKey } from "./acts.ts";
import { ownMarks, withoutMarks } from "./first-meeting.ts";
import { withoutButtons } from "./turned.ts";

/** One thing on the screen of a turn. `says`: the words a module's op has of its own there, by which it is told from a module's blow. */
export type Thing =
  | { readonly thing: "card"; readonly card: CardUid }
  | { readonly thing: "button"; readonly button: string }
  | { readonly thing: "foe"; readonly foe: EnemyId; readonly move: ActionId; readonly says: readonly string[] };

/** How many things a turn `--overlooks` asks for, or null for words that say no such number. */
export function overlooksOf(said: string): number | null {
  const n = /^\d+(\.\d+)?$/.test(said) ? Number(said) : 0;
  return n > 0 ? n : null;
}

/** A button by its module and its own name alone, not by what it is used on: "act:fall ink". */
const buttonOf = (key: string): string => /^act:\S+(?: \w+)?/.exec(key)?.[0] ?? key;

/** The things in front of a player on a screen of a fight, each once. */
function inFront({ screen, legal }: Observation): readonly Thing[] {
  if (screen.view !== "encounter") return [];
  const buttons = new Set(legal.flatMap(({ action }) => (action.t === "mech" ? [buttonOf(buttonKey(action))] : [])));
  const moves = new Map<string, Thing>();
  for (const { enemy, intent, justIn } of screen.enemies) {
    if (justIn || intent === null || intent.hesitate || intent.parts.every((p) => p.part === "hit" && p.flags === undefined)) continue;
    moves.set(`${enemy} ${intent.action}`, { thing: "foe", foe: enemy, move: intent.action, says: intent.parts.flatMap((p) => (p.part === "mech" ? [p.ev] : [])) });
  }
  return [...screen.hand.flatMap((c): Thing[] => (c.type === "junk" ? [] : [{ thing: "card", card: c.uid }])), ...[...buttons].map((button): Thing => ({ thing: "button", button })), ...moves.values()];
}

/** What a player overlooks in the turn under way: one for all the players made for one run, so that they overlook the same. */
export class Overlooked {
  private readonly share: number;
  private turn: string | null = null;
  private left: readonly Thing[] = [];

  constructor(share: number) {
    this.share = share;
  }

  /** The things overlooked on this screen of a fight, drawn on the first screen of its turn. */
  at(obs: Observation, model: PublicModel): readonly Thing[] {
    const { run, screen } = obs;
    if (screen.view !== "encounter") throw new Error("nothing is overlooked outside a fight");
    const turn = `${run.act} ${run.day} ${screen.case.id} ${screen.turn}`;
    if (turn !== this.turn) {
      this.turn = turn;
      this.left = this.drawn(inFront(obs), mix(model.key, 0x0e71));
    }
    return this.left;
  }

  private drawn(things: readonly Thing[], key: number): readonly Thing[] {
    const whole = Math.floor(this.share);
    const n = whole + (unit(mix(key, 0)) < this.share - whole ? 1 : 0);
    const rest = [...things];
    return Array.from({ length: Math.min(n, rest.length) }, (_, i) => rest.splice(Math.floor(unit(mix(key, i + 1)) * rest.length), 1)[0]!);
  }

  /** These it has seen, for the rest of the turn. */
  sees(which: (t: Thing) => boolean): void {
    this.left = this.left.filter((t) => !which(t));
  }

  over(): void {
    this.turn = null;
    this.left = [];
  }
}

/** The fight with these cards of the hand in the discard pile. */
function discarded(state: GameState, cards: ReadonlySet<CardUid>): GameState {
  const { screen } = state;
  if (screen.screen !== "encounter") return state;
  const { piles } = screen.enc;
  const gone = piles.hand.filter((h) => cards.has(h.uid)).map((h) => h.uid);
  return { ...state, screen: { ...screen, enc: { ...screen.enc, piles: { ...piles, hand: piles.hand.filter((h) => !cards.has(h.uid)), discard: [...piles.discard, ...gone] } } } };
}

/**
 * A foe whose move does its damage and nothing else. A module's own op stays where the screen shows it as a hit. So does a
 * mark the foe's own rule is written about: a module may look through his moves for it until it finds one.
 */
function damageAlone(def: EnemyDef, { move, says }: Extract<Thing, { readonly thing: "foe" }>): EnemyDef {
  const own = ownMarks(def);
  const blows = (effect: Effect): Effect => effect.flatMap((op): Op[] => (op.op === "if" ? [{ ...op, then: blows(op.then), else: blows(op.else) }] : op.op === "attack" || op.op === "damage" || (op.op === "mech" && !says.includes(op.ev)) ? [op] : []));
  const less = (effect: Effect): Effect => withoutMarks(blows(effect), (mark) => !own.has(mark));
  const [first, ...rest] = def.pattern.actions;
  const said = (a: typeof first): typeof first => (a.id !== move ? a : { ...a, effect: less(a.effect), ...(a.hardEffect === undefined ? {} : { hardEffect: less(a.hardEffect) }) });
  return { ...def, pattern: { ...def.pattern, actions: [said(first), ...rest.map(said)] } };
}

/** The game as a player plans in it who overlooks these things on this turn. */
function lacking(game: Game, turn: number, things: readonly Thing[]): Game {
  const buttons = new Set(things.flatMap((t) => (t.thing === "button" ? [t.button] : [])));
  const enemies = { ...game.content.enemies };
  for (const t of things) if (t.thing === "foe") enemies[t.foe] = damageAlone(enemies[t.foe]!, t);
  const told = { ...game, content: { ...game.content, enemies } };
  return buttons.size === 0 ? told : withoutButtons(told, (es, button) => es.enc.turn === turn && buttons.has(buttonOf(button)));
}

/** Players made on games that lack something, kept while there are few. */
const MOST_KEPT = 16;

/** The player `make` makes on a game, overlooking in each turn of a fight what `overlooked` draws. */
export class Overlooks implements Bot {
  readonly name: string;
  private readonly game: Game;
  private readonly make: (game: Game) => Bot;
  private readonly inner: Bot;
  private readonly overlooked: Overlooked;
  private readonly made = new Map<string, Bot>();

  constructor(game: Game, make: (game: Game) => Bot, overlooked: Overlooked) {
    this.game = game;
    this.make = make;
    this.inner = make(game);
    this.overlooked = overlooked;
    this.name = `${this.inner.name}, overlooks`;
  }

  reset(): void {
    this.inner.reset();
    for (const bot of this.made.values()) bot.reset();
    this.overlooked.over();
  }

  decide(obs: Observation, model: PublicModel): Decision {
    const { overlooked } = this;
    const { screen, legal } = obs;
    if (screen.view !== "encounter") {
      overlooked.over();
      return this.inner.decide(obs, model);
    }
    const drawn = overlooked.at(obs, model);
    if (drawn.length === 0) return this.inner.decide(obs, model);
    overlooked.sees((t) => t.thing === "card" && legal.some(({ action }) => action.t === "chooseCard" && action.card === t.card));
    const things = overlooked.at(obs, model);
    const own = this.planned(obs, model, screen.turn, things);
    const made = legalAction(this.game, model.sample(0), own.key);
    if (made === null) {
      overlooked.sees(() => true);
      return this.inner.decide(obs, model);
    }
    if (made.action.t !== "endTurn") return own;
    if (things.length > 0 && this.dies(model, made.action)) {
      overlooked.sees(() => true);
      return this.inner.decide(obs, model);
    }
    const left = this.cardsLeft(legal, model, made.action.payload);
    const isLeft = (t: Thing): boolean => t.thing === "card" && left.has(t.card);
    if (left.size === 0 || things.filter(isLeft).length < left.size) return own;
    overlooked.sees(isLeft);
    return this.decide(obs, model);
  }

  /** Whether the turn ended so is the last of the run, as the screen tells it. */
  private dies(model: PublicModel, action: Action): boolean {
    const next = core.step(this.game, model.sample(0), action, { events: false });
    return next.ok && next.state.screen.screen === "over" && next.state.screen.result === "lost";
  }

  /** What the player does that plans without these things. */
  private planned(obs: Observation, model: PublicModel, turn: number, things: readonly Thing[]): Decision {
    const choosing = obs.legal.some(({ action }) => action.t === "chooseCard");
    const cards = new Set(things.flatMap((t) => (t.thing === "card" && !choosing ? [t.card] : [])));
    const others = things.filter((t) => t.thing !== "card");
    const buttons = new Set(others.flatMap((t) => (t.thing === "button" ? [t.button] : [])));
    const legal = obs.legal.filter(({ action: a }) => !((a.t === "play" || a.t === "answer") && a.card !== null && cards.has(a.card)) && !(a.t === "mech" && buttons.has(buttonOf(buttonKey(a)))));
    const bot = others.length === 0 ? this.inner : this.playerWithout(turn, others);
    return bot.decide({ ...obs, legal }, { ...model, sample: (k) => discarded(model.sample(k), cards) });
  }

  private playerWithout(turn: number, things: readonly Thing[]): Bot {
    const key = JSON.stringify([turn, things]);
    let bot = this.made.get(key);
    if (bot === undefined) {
      if (this.made.size >= MOST_KEPT) this.made.clear();
      this.made.set(key, (bot = this.make(lacking(this.game, turn, things))));
    }
    return bot;
  }

  /** The cards that could still be played in a turn that is about to end so, or be laid as it ends. */
  private cardsLeft(legal: readonly LegalAction[], model: PublicModel, payload: string): ReadonlySet<CardUid> {
    const left = new Set(legal.flatMap(({ action }) => (action.t === "play" ? [action.card] : [])));
    const ends = (core as { readonly payloadsOf?: typeof core.payloadsOf }).payloadsOf?.(this.game);
    if (ends === undefined) return left;
    const laid = new Set(ends.cards(payload));
    const es = simIn(this.game, model.sample(0));
    for (const more of [...ends.menu(es), ...(ends.search.grow?.(es, payload) ?? [])]) {
      const cards = ends.cards(more);
      if (cards.length > laid.size && [...laid].every((c) => cards.includes(c))) for (const c of cards) left.add(c);
    }
    for (const c of laid) left.delete(c);
    return left;
  }
}
