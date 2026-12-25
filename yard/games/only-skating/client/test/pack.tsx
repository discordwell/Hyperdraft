// The client tests' own reading of the pack (T4 r4 unit client, 2026-12-20): a fight's hand planted from the deck, the
// pack's tricks of a kind read off their line data, the debt's run state a taken blessing leaves. Read from the pack's
// own data, never by a card's name, so a tuned pool keeps every test. The fights are the game's own test helpers'
// (test/helpers/fight.ts).

import type { GameState } from "../../../../packages/core/src/index.ts";
import { cardId, needsTarget } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { CardKey, FoeKey } from "../../content/keys.ts";
import { CARD_KEYS, foe } from "../../content/keys.ts";
import { blessingsOf } from "../../mechanics/debt/blessings.ts";
import { cardLineOf } from "../../mechanics/line/data.ts";
import { DEBT_TUNING } from "../../mechanics/debt/tuning.ts";
import type { BlessingId, DebtRun, Kind } from "../../mechanics/types.ts";
import { play, read } from "../../test/helpers/fight.ts";

/** A card's line data in the pack, or null. */
export function lineData(k: CardKey) {
  const def = game.content.cards[cardId(k)];
  return def === undefined ? null : cardLineOf(game, def);
}

/** A card's cost at tier 0. */
export const costOf = (k: CardKey): number => {
  const def = game.content.cards[cardId(k)];
  return def === undefined || def.type === "junk" ? 99 : def.base.cost;
};

/**
 * A card of the pool that takes a foe (core `needsTarget`), or null. LN503: Pressure Flip took one in the build of
 * 2026-12-16; the T4 r4 pool has none, and the line dragged onto a foe is the gesture that takes one. The page's tests of
 * a card picked up for its foe run on such a card while the pool has one.
 */
export const AIMING: CardKey | null =
  CARD_KEYS.find((k) => {
    const def = game.content.cards[cardId(k)];
    return def !== undefined && def.type !== "junk" && needsTarget(def.base);
  }) ?? null;

/** The pack's tricks of a kind, the most of that kind's symbols for their energy first. */
export function tricksOf(kind: Kind): CardKey[] {
  const n = (k: CardKey): number => lineData(k)?.symbols[0][kind] ?? 0;
  return CARD_KEYS.filter((k) => lineData(k)?.kind === kind && n(k) > 0).sort((a, b) => n(b) / Math.max(1, costOf(b)) - n(a) / Math.max(1, costOf(a)) || costOf(a) - costOf(b));
}

/** The pack's plain cards (a line card that prints no symbol), cheapest first. */
export function plainCards(): CardKey[] {
  return CARD_KEYS.filter((k) => {
    const d = lineData(k);
    return d !== null && d.kind === null;
  }).sort((a, b) => costOf(a) - costOf(b));
}

/**
 * A copy of a fight whose hand holds exactly these cards (each the first of its key not already taken, wherever it was:
 * a missing one is added to the deck), the rest of its hand put back on the draw pile, and her energy set.
 */
export function plantHand(s: GameState, keys: readonly string[], energy = 9): GameState {
  const c = structuredClone(s);
  if (c.screen.screen !== "encounter") throw new Error("no fight to plant a hand in");
  const deck = c.run.deck as unknown as Record<number, { uid: number; card: string; upgraded: boolean; tier: number; origin: string }>;
  const taken = new Set<number>();
  const uids = keys.map((k) => {
    const have = Object.values(deck)
      .filter((x) => x.card === cardId(k) && !taken.has(x.uid))
      .map((x) => x.uid)
      .sort((a, b) => a - b)[0];
    const uid = have ?? Math.max(0, ...Object.values(deck).map((x) => x.uid)) + 1;
    if (have === undefined) deck[uid] = { uid, card: cardId(k) as string, upgraded: false, tier: 0, origin: `planted-${uid}` };
    // A card that makes another in the fight gives that the next number.
    c.run.nextCardUid = Math.max(c.run.nextCardUid, uid + 1);
    taken.add(uid);
    return uid;
  });
  const piles = c.screen.enc.piles as unknown as { hand: { uid: number; paired: boolean }[]; window: number[]; unseen: number[]; discard: number[]; exhausted: number[] };
  const out = (u: number) => !taken.has(u);
  const back = piles.hand.map((h) => h.uid).filter(out);
  piles.window = piles.window.filter(out);
  piles.unseen = [...back, ...piles.unseen.filter(out)];
  piles.discard = piles.discard.filter(out);
  piles.exhausted = piles.exhausted.filter(out);
  piles.hand = uids.map((uid) => ({ uid, paired: false }));
  c.screen.enc.player.energy = energy;
  return c;
}

/** The uid of the hand's first card of a key. */
export function handUid(s: GameState, k: CardKey): number {
  const es = read(game, s);
  const h = es.enc.piles.hand.find((x) => es.run.deck[x.uid]?.card === cardId(k));
  if (h === undefined) throw new Error(`no ${k} in the hand`);
  return h.uid as number;
}

/** A turn: the hand planted, the cards played in order, each with no foe or at the first foe it takes. */
export function lay(s0: GameState, hand: readonly CardKey[], plays: readonly CardKey[], energy = 9): GameState {
  let s = plantHand(s0, hand, energy);
  for (const k of plays) {
    const uid = handUid(s, k);
    const first = read(game, s).enc.enemies[0]?.uid as number | undefined;
    try {
      s = play(game, s, uid).state;
    } catch {
      s = play(game, s, uid, first ?? null).state;
    }
  }
  return s;
}

/** The uid of the first foe standing of a kind. */
export const uidOf = (s: GameState, k: FoeKey): number => read(game, s).enc.enemies.find((e) => e.enemy === foe(k))!.uid as number;

/** The first blessing of a god (debt/blessings.ts). */
export function blessingOfGod(god: Kind): BlessingId {
  return blessingsOf(DEBT_TUNING).find((b) => b.god === god)!.id;
}

/** The debt's run state after taking these blessings in act `act`, each a debt still owed (types.ts `DebtRun`). */
export function owing(r: DebtRun, ids: readonly BlessingId[], act = 1): DebtRun {
  const defs = blessingsOf(DEBT_TUNING);
  const god = (id: BlessingId): Kind => defs.find((b) => b.id === id)!.god;
  return {
    ...r,
    blessings: ids.map((id, i) => ({ id, god: god(id), act, debt: i + 1 })),
    owed: ids.map((id, i) => ({ id: i + 1, god: god(id), blessing: id, act, from: "stash" as const })),
    nextId: ids.length + 1,
  };
}
