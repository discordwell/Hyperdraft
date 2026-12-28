// What the players that measure the game make of a deck and of a turn that has ended. Nothing a person sees reads it.

import type { Amount, CardDef, CardId, CardInstance, CardUid, DeckCard, Effect, EncSim, Game, RelicId } from "../../../packages/core/src/index.ts";
import { opsIn } from "../../../packages/core/src/index.ts";
import { DECK_KINDS, kindsIn } from "../content/deck-kinds.ts";
import { healthToCome } from "./foes.ts";
import type { CardData } from "./kinds.ts";
import { WICK } from "./kinds.ts";
import { CARDS, RELICS } from "./measured.ts";

/** What another copy of a card is worth beside the one before it; of a Power, whose rule is often in play already. */
const AGAIN = 0.8;
const POWER_AGAIN = 0.4;
/** What a relic gives that the measured fights do not show: a light kept, a rest, cards that come upgraded, Soot. */
const BESIDE: Readonly<Record<string, number>> = { fee: 1, stone: 1, reading: 2, chart: -2 };
/**
 * Set by hand, in place of the table (2026-12-22): what these saved in fights with the decks that whole runs hold. The bench
 * gives a relic of energy or cards several times as much, and a relic that costs a card a turn ten times. A lantern that is
 * never lit costs runs since foes feed on the dark: 11 of 43 won with it, 22 of 47 with another (test player, 2026-12-22).
 */
const BY_HAND: Readonly<Record<string, number>> = {
  dark: 3, star: 6.1, shell: 5.8, chart: 5.8, flint: 5.7, port: 5, turning: 4.5, chime: 3.9, warmnest: 3.8, fireflyjar: 3.7, candle: 1.5, owl: 2.9, spyglass: 2.6, tide: 2.6,
  trimmer: 2.5, kite: 2.4, wick: 2.4, whale: 2.3, vane: 2.3, storm: 2.1, honey: 2, rope: 2, bell: 1.9, coat: 1.8, hook: 1.8, paper: 1.6, flame: 1.5, ashpan: 1.4, bullseye: 3,
  dial: 1.3, clock: 1.2, coal: 1, jar: 1, crown: 3, porch: 0.8, lens: 0.8, table: 0.8, lamp: 0.5,
  // A guess: the bench plays each fight by itself, and this one works from one fight to the next.
  bag: 1.5,
};

const short = (id: string): string => id.slice("moth_".length);

/** How much of each kind a deck is, from 0 to 1. */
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
  const byHand = BY_HAND[short(relic)];
  if (byHand !== undefined) return byHand + (BESIDE[short(relic)] ?? 0);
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
  return Math.min(6, (healthToCome(es) + es.enc.enemies.reduce((n, e) => n + e.hp + e.block, 0)) / A_TURN[es.run.act - 1]!);
}

/** A health of a foe's, as the searching player counts it (sim eval.ts `enemyHp`), and what it already counts for a stack of Bleeding. */
const FOE = 0.6;
const COUNTED = 1;
/** The damage a card is taken to deal on its last play, its burning included, and the health each point it leaves a foe with costs who has no cards. */
const LAST = 18;
const OUT = 1;
/** What it costs to go on with no card left that deals damage, with one, and with two; all of it against this much health still to fell. */
const UNARMED = [40, 16, 6] as const;
const A_FIGHT = 60;

/** What an energy that stays for the next turn is worth beside what every game's search counts for it. */
const KEPT = 2.5;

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
    hp += (turns === 1 ? 1 : turns === 2 ? 1.6 : 2.2) * ahead(es, line.effect);
  }
  // A turn owed to the ferryman is two energy short, however often it is owed.
  if (delayed.some((line) => line.effect.some((op) => op.op === "mech" && op.ev === "debt"))) hp -= 8 + 4 * es.run.act;
  // Its foe is taken to fall in as many turns as its health is thirties.
  for (const e of enemies) {
    const n = e.statuses.bleeding;
    const life = Math.min(n, Math.max(1, Math.ceil(e.hp / 30)));
    if (n > 0) hp += Math.max(0, FOE * Math.min(e.hp, (life * (2 * n - life + 1)) / 2) - COUNTED * life);
  }
  if (keeps) hp += 0.45 * Math.min(player.block, 24);
  hp += KEPT * Math.min(6, player.energy);
  const toFell = healthToCome(es) + enemies.reduce((n, e) => n + e.hp, 0);
  const cards = cardsLeft(es.enc);
  if (burnsAll) hp -= OUT * Math.max(0, toFell - LAST * cards.length);
  const armed = [...cards, ...piles.habits].filter((uid) => deals(es.game.content.cards[es.run.deck[uid]!.card]!)).length;
  hp -= (UNARMED[armed] ?? 0) * Math.min(1, toFell / A_FIGHT);
  // The search lays a Power it tries the fight without among the burned cards.
  const burned = piles.exhausted.map((uid) => es.run.deck[uid]!).filter((c) => es.game.content.cards[c.card]!.type !== "habit");
  for (const c of burned) hp -= burnedLoss(es, c);
  let readers = 0;
  for (const uid of [...piles.unseen, ...piles.window, ...piles.discard]) if (BURNED.has(es.run.deck[uid]!.card)) readers++;
  return hp + Math.min(4, readers) * 0.9 * Math.min(burned.length, 12);
}

/** What Sea Wall deals as the next turn starts, with so much Block left. */
export function thrown(es: EncSim, block: number): number {
  const walls = es.enc.piles.habits.map((uid) => es.run.deck[uid]!).filter((c) => c.card === "moth_wall").reduce((n, c) => n + 1 + Math.min(1, c.tier), 0);
  return walls === 0 ? 0 : FOE * 0.9 * es.enc.enemies.reduce((n, e) => n + Math.min(e.hp, walls * block), 0);
}

/** What a Harbour Wall deals then with so much Block lost, to the first foe alone. */
export const broken = (es: EncSim, block: number): number => FOE * 0.9 * Math.min(es.enc.enemies[0]?.hp ?? 0, block);
/** What it is worth to draw these cards next, and not whatever the deck would have brought: a card comes up about twice in the fight it is measured by. */
export function drawnFirst(es: EncSim, uids: readonly CardUid[]): number {
  const worth = ({ card, tier }: CardInstance): number => ((row) => row[tier > 0 && row.length > 1 ? 1 : 0]!)(CARDS[short(card)] ?? [0]);
  const deck = Object.values(es.run.deck).filter((c) => c.lifetime !== "encounter"), mean = deck.reduce((n, c) => n + worth(c), 0) / Math.max(1, deck.length);
  return deck.reduce((n, c) => n + (uids.includes(c.uid) ? (worth(c) - mean) / 2 : 0), 0);
}

/** The cards a fight still has to play: in hand, to draw and to draw again. */
const cardsLeft = ({ piles }: EncSim["enc"]): CardUid[] => [...piles.unseen, ...piles.window, ...piles.hand.map((h) => h.uid), ...piles.discard];
/** Whether every card that can hurt a foe, by damage or by Bleeding, has burned this fight. */
export function unarmed(es: EncSim): boolean {
  const hurts = (uid: CardUid): boolean => {
    const def = es.game.content.cards[es.run.deck[uid]!.card]!;
    return deals(def) || (def.type !== "junk" && opsIn(def.base.effect).some((op) => op.op === "applyStatus" && op.status === "bleeding"));
  };
  return es.enc.piles.exhausted.some(hurts) && ![...cardsLeft(es.enc), ...es.enc.piles.habits].some(hurts);
}

/** Whether playing this deals damage, now or as the fight goes on. */
function deals(def: CardDef): boolean {
  if (def.type === "junk") return false;
  const ops = def.type === "habit" ? def.base.passives.triggers.flatMap((t) => opsIn(t.effect)) : opsIn(def.base.effect);
  return ops.some((op) => op.op === "damage" || (op.op === "mech" && op.ev === "firefly"));
}

/** Burned, it is back in the hand with the next turn: nothing is lost. */
const comesBack = (def: CardDef): boolean =>
  def.type !== "junk" && opsIn((def.mech?.[WICK] as unknown as CardData | undefined)?.sides[0].whenBurns ?? []).some((op) => op.op === "mech" && op.ev === "unburn");

/** A card that burns by its own word is worth what it is with that; Soot and the starting cards are little missed. */
function burnedLoss(es: EncSim, { card, tier }: CardInstance): number {
  const def = es.game.content.cards[card]!;
  const upgraded = tier > 0;
  const row = CARDS[short(card)];
  if (row === undefined || def.type === "junk" || (upgraded ? def.upgraded : def.base).keywords.includes("exhaust") || comesBack(def)) return 0;
  const up = upgraded && row.length > 1 ? 1 : 0;
  return GONE * Math.max(-2, Math.min(6, Math.max(row[up]!, row[up + 2] ?? row[up]!)));
}
const BURNED: ReadonlySet<string> = new Set(["ember", "moult", "cinders", "sunrise", "sootfall"].map((k) => `moth_${k}`));

/** What the effect of a line that waits is worth now: its numbers were fixed as it was set, but for the cards the turn still counts. */
function ahead(es: EncSim, effect: Effect, times = 1): number {
  const { enemies, player, turnState } = es.enc;
  const n = (a: Amount): number => (typeof a === "number" ? a : a.base + a.per * (a.of.count === "playedThisTurn" ? turnState.played : 2));
  let hp = 0;
  for (const op of effect) {
    if (op.op === "damage") {
      const dealt = enemies.map((e) => Math.min(e.hp, (n(op.amount) + player.statuses.grit) * n(op.times) * times));
      hp += FOE * 0.9 * (op.target.sel === "allEnemies" ? dealt.reduce((sum, x) => sum + x, 0) : Math.max(0, ...dealt));
    } else if (op.op === "block") hp += 0.6 * times * n(op.amount);
    else if (op.op === "draw") hp += 2.2 * times * n(op.n);
    else if (op.op === "mech" && op.ev === "unburn") hp += 2.2;
    else if (op.op === "gainEnergy") hp += 4 * times * n(op.n);
    else if (op.op === "gainGrit") hp += 2 * times * n(op.n);
    else if (op.op === "repeat") hp += ahead(es, op.effect, times * n(op.times));
  }
  return hp;
}
