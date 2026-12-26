// A fight as a test of the page wants it: the cards it names in her hand, a fixed one as "kickflip+", and some of them played.

import type { GameState } from "../../../../packages/core/src/index.ts";
import { cardId, legalAction } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { inHand, play, plantHand as plant, read } from "../../test/helpers/fight.ts";

/** A copy of a fight with exactly these cards in her hand, each put into her deck where that has no more of it. */
export function plantHand(from: GameState, keys: readonly string[], energy = 9): GameState {
  const s = structuredClone(from), names = keys.map((k) => cardId(k.replace("+", ""))), { deck } = s.run;
  for (const card of new Set(names))
    for (let has = Object.values(deck).filter((c) => c.card === card).length; has < names.filter((n) => n === card).length; has++) {
      const uid = s.run.nextCardUid++;
      Object.assign(deck, { [uid]: { uid, card, upgraded: false, tier: 0, origin: `planted-${uid}` } });
    }
  const t = plant(game, s, names, energy);
  read(game, t).enc.piles.hand.forEach(({ uid }, i) => { if (keys[i]!.endsWith("+")) Object.assign(t.run.deck[uid]!, { upgraded: true, tier: 1 }); });
  return t;
}
/** The first card of a name in her hand. */
export const handUid = (s: GameState, k: string): number => inHand(game, s, k.replace("+", ""))[0]!;
/** The hand planted, and these of it played in their order, each at nobody or at the first foe it takes. */
export const lay = (from: GameState, hand: readonly string[], plays: readonly string[], energy = 9): GameState =>
  plays.reduce((s, k) => play(game, s, handUid(s, k), legalAction(game, s, `play:${handUid(s, k)}`) === null ? (read(game, s).enc.enemies[0]!.uid as number) : null).state, plantHand(from, hand, energy));
