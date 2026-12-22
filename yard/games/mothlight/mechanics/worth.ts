// What the players that measure the game make of a deck and of a turn that has ended. Nothing a person sees reads it.

import type { Amount, CardId, CardInstance, DeckCard, Effect, EncSim, Game, RelicId } from "../../../packages/core/src/index.ts";
import { caseDef } from "../../../packages/core/src/index.ts";
import { DECK_KINDS } from "../content/deck-kinds.ts";
import { CARDS, RELICS } from "./measured.ts";

/** This many cards of a kind make a deck of that kind, and a card of it is worth what it is worth there. */
const PLAN = 5;
/** What another copy of a card is worth beside the one before it; of a Power, whose rule is often in play already. */
const AGAIN = 0.8;
const POWER_AGAIN = 0.4;
/**
 * What a relic gives that the measured fights do not show: a light kept, a rest, cards that come upgraded, Soot. Those
 * fights begin with the lantern lit, as fewer than half of a run's do.
 */
const BESIDE: Readonly<Record<string, number>> = { fee: 1.5, stone: 0.8, reading: 3, chart: -2, porch: -9, owl: 3 };

const short = (id: string): string => id.slice("moth_".length);

/** How much of each kind a deck is, from 0 to 1. */
const kindsIn = (deck: readonly DeckCard[]): number[] => DECK_KINDS.map((k) => Math.min(1, deck.filter((c) => k.cards.includes(c.card)).length / PLAN));

/** The health a fight a deck's cards are worth to it, as players/worth.ts measured them: between a deck of no plan and one of a card's kind. */
export function deckWorth(game: Game, deck: readonly DeckCard[]): number {
  const kinds = kindsIn(deck);
  const held = new Map<CardId, number>();
  return deck.reduce((sum, { card, upgraded }) => {
    const row = CARDS[short(card)];
    if (row === undefined) return sum;
    const up = upgraded && row.length > 1 ? 1 : 0;
    const share = Math.max(0, ...DECK_KINDS.map((k, i) => (k.cards.includes(card) ? kinds[i]! : 0)));
    const one = row[up]! + ((row[up + 2] ?? row[up]!) - row[up]!) * share;
    const before = held.get(card) ?? 0;
    held.set(card, before + 1);
    return sum + (one > 0 ? one * (game.content.cards[card]!.type === "habit" ? POWER_AGAIN : AGAIN) ** before : one);
  }, 0);
}

/** The same of a relic: in a deck of no plan, and in one of each kind the deck is made of. */
export function relicInDeck(_game: Game, relic: RelicId, deck: readonly DeckCard[]): number {
  const [none = 0, ...each] = RELICS[short(relic)] ?? [];
  const kinds = kindsIn(deck);
  const most = Math.max(...kinds);
  const total = kinds.reduce((n, x) => n + x, 0);
  const inKind = total === 0 ? 0 : each.reduce((n, gain, i) => n + gain * kinds[i]!, 0) / total;
  return none * (1 - most) + inKind * most + (BESIDE[short(relic)] ?? 0);
}

/** What a deck deals in a turn, by act, as the players' runs show it. */
const A_TURN = [30, 50, 90] as const;

/** How many turns a fight has left at that. A beacon's keeper stands up again as something else. */
export function turnsLeft(es: EncSim): number {
  const health = es.enc.enemies.reduce((n, e) => n + e.hp + e.block, 0);
  return Math.min(6, health / A_TURN[es.run.act - 1]! + (caseDef(es.game.content, es.enc.caseId).tier === "boss" ? 2 : 0));
}

/** A health of a foe's, as the searching player counts it (sim eval.ts `enemyHp`), and what it already counts for a stack of Bleeding. */
const FOE = 0.6;
const COUNTED = 1;
/** The damage a card is taken to deal on its last play, its burning included, and the health each point it leaves a foe with costs who has no cards. */
const LAST = 22;
const OUT = 0.35;

/** The share of a card's worth that a fight loses with it when it is burned and would have come round again. */
const GONE = 0.6;

/**
 * What a turn that has ended leaves standing, in health, beside what every game's search counts: what is set for next
 * turn, Bleeding that has turns to run, Block that stays, and burned cards: what the deck loses with them, and what its cards count them
 * for. Where every card played burns, it takes what the cards left are not enough to deal.
 */
export function leftStanding(es: EncSim, keeps: boolean, burnsAll: boolean): number {
  const { enemies, delayed, player, piles } = es.enc;
  let hp = 0;
  for (const line of delayed) {
    const turns = Math.min(3, line.turns ?? 1);
    hp += (turns === 1 ? 1 : turns === 2 ? 1.6 : 2.2) * ahead(line.effect, enemies.length, Math.max(0, ...enemies.map((e) => e.hp)), player.statuses.grit);
  }
  // Its foe is taken to fall in as many turns as its health is thirties.
  for (const e of enemies) {
    const n = e.statuses.bleeding;
    const life = Math.min(n, Math.max(1, Math.ceil(e.hp / 30)));
    if (n > 0) hp += Math.max(0, FOE * Math.min(e.hp, (life * (2 * n - life + 1)) / 2) - COUNTED * life);
  }
  if (keeps) hp += 0.45 * Math.min(player.block, 24);
  if (burnsAll) hp -= OUT * Math.max(0, enemies.reduce((n, e) => n + e.hp, 0) - LAST * (piles.unseen.length + piles.window.length + piles.hand.length + piles.discard.length));
  // The search lays a Power it tries the fight without among the burned cards.
  const burned = piles.exhausted.map((uid) => es.run.deck[uid]!).filter((c) => es.game.content.cards[c.card]!.type !== "habit");
  for (const c of burned) hp -= burnedLoss(es, c);
  let readers = 0;
  for (const uid of [...piles.unseen, ...piles.window, ...piles.discard]) if (BURNED.has(es.run.deck[uid]!.card)) readers++;
  return hp + Math.min(4, readers) * 0.9 * Math.min(burned.length, 12);
}

/** A card that burns by its own word is worth what it is with that; Soot and the starting cards are little missed. */
function burnedLoss(es: EncSim, { card, tier }: CardInstance): number {
  const def = es.game.content.cards[card]!;
  const upgraded = tier > 0;
  const row = CARDS[short(card)];
  if (row === undefined || def.type === "junk" || (upgraded ? def.upgraded : def.base).keywords.includes("exhaust")) return 0;
  const up = upgraded && row.length > 1 ? 1 : 0;
  return GONE * Math.max(-2, Math.min(6, Math.max(row[up]!, row[up + 2] ?? row[up]!)));
}
const BURNED: ReadonlySet<string> = new Set(["ember", "moult", "cinders", "sunrise", "sootfall"].map((k) => `moth_${k}`));

/** What the effect of a line that waits is worth now: its numbers were fixed as it was set. */
function ahead(effect: Effect, foes: number, most: number, flame: number): number {
  let hp = 0;
  const n = (a: Amount): number => (typeof a === "number" ? a : a.base + a.per * 2);
  for (const op of effect) {
    if (op.op === "damage") hp += FOE * 0.9 * Math.min(most, (n(op.amount) + flame) * n(op.times)) * (op.target.sel === "allEnemies" ? foes : 1);
    else if (op.op === "block") hp += 0.6 * n(op.amount);
    else if (op.op === "draw") hp += 2.2 * n(op.n);
    else if (op.op === "gainEnergy") hp += 4 * n(op.n);
    else if (op.op === "gainGrit") hp += 2 * n(op.n);
    else if (op.op === "repeat") hp += n(op.times) * ahead(op.effect, foes, most, flame);
  }
  return hp;
}
