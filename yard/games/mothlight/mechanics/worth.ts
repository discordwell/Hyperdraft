// What the players that measure the game make of a deck and of a turn that has ended. Nothing a person sees reads it.

import type { Amount, CardId, Effect, EncSim, Game, Prices, RelicId } from "../../../packages/core/src/index.ts";
import { DECK_KINDS } from "../content/deck-kinds.ts";
import { CARDS, RELICS } from "./measured.ts";

/** The price of a gold piece, in health a fight. */
const GOLD = 0.03;
/** This many cards of a kind make a deck of that kind, and a card of it is worth what it is worth there. */
const PLAN = 5;
/** What another copy of a card is worth beside the one before it; of a Power, whose rule is often in play already. */
const AGAIN = 0.8;
const POWER_AGAIN = 0.4;
/** What a relic gives that no single fight shows: a light kept, a rest, Block carried on, cards that come upgraded, Soot. */
const BESIDE: Readonly<Record<string, number>> = { fee: 1.5, stone: 0.8, shell: 1, flame: 0.8, reading: 3, chart: -2 };

const short = (id: string): string => id.slice("moth_".length);

/** Prices in health a fight, as players/worth.ts measured them (measured.ts), between a deck of no plan and one of the card's kind. */
export function pricesOf(game: Game, deck: readonly { readonly card: CardId; readonly upgraded: boolean }[], _relics: readonly RelicId[], _act: number): Prices {
  const share = DECK_KINDS.map((k) => Math.min(1, deck.filter((c) => k.cards.includes(c.card)).length / PLAN));
  return {
    gold: GOLD,
    card(id, upgraded) {
      const row = CARDS[short(id)];
      if (row === undefined) return 0;
      const up = upgraded && row.length > 1 ? 1 : 0;
      const mine = Math.max(0, ...DECK_KINDS.map((k, i) => (k.cards.includes(id) ? share[i]! : 0)));
      const one = row[up]! + ((row[up + 2] ?? row[up]!) - row[up]!) * mine;
      const held = deck.filter((c) => c.card === id).length;
      return one > 0 ? one * (game.content.cards[id]!.type === "habit" ? POWER_AGAIN : AGAIN) ** held : one;
    },
    relic(id) {
      const row = RELICS[short(id)];
      if (row === undefined) return 0;
      const [none = 0, ...kinds] = row;
      const most = Math.max(0.01, ...share);
      const total = share.reduce((n, x) => n + x, 0);
      // The deck is as much of a plan as the kind it holds most of, and that plan is of the kinds it holds.
      return none * (1 - most) + (total === 0 ? 0 : (most * kinds.reduce((n, g, i) => n + g * share[i]!, 0)) / total) + (BESIDE[short(id)] ?? 0);
    },
  };
}

/** A health of a foe's, as the searching player counts it (sim eval.ts `enemyHp`), and what it already counts for a stack of Bleeding. */
const FOE = 0.6;
const COUNTED = 1;
/** The damage a card is taken to deal on its last play, and the health each point it leaves a foe with costs who has no cards. */
const LAST = 14;
const OUT = 0.35;

/**
 * What a turn that has ended leaves standing, in health, beside what every game's search counts: what is set for next
 * turn, Bleeding that has turns to run, Block that stays, and burned cards that cards of the deck count. Where every card
 * played burns, it takes what the cards left are not enough to deal.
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
  let readers = 0;
  for (const uid of [...piles.unseen, ...piles.window, ...piles.discard]) if (BURNED.has(es.run.deck[uid]!.card)) readers++;
  return hp + Math.min(4, readers) * 0.9 * Math.min(piles.exhausted.length, 12);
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
