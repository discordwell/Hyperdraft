// The Roxy (fights.md 49): the picture is your draw pile, and it is dark while it runs. Each man has a number, and once
// the pile is down to it he can see you, whatever you have done to him. It runs by itself between your turns, whatever you
// do with your cards. When it has run out the lights stay up.

import type { ActionId, EncSim, EnemyId, EnemyUid } from "@yard/core";
import { enemyByUid, showMove, toDiscard } from "@yard/core";
import { WAITS, isRuled, keep, roomOf, waitsNoMore } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** What each of them does while he can see you and while he can't, by enemy; the cards left at which the first of them can, the second, and so on; and how many run by between two turns. */
type Data = { readonly finds: Readonly<Record<EnemyId, ActionId>>; readonly looks: ActionId; readonly under: readonly number[]; readonly runs: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** Each man's number, by who he is in this room; and whether the lights are up. */
type Reel = { readonly at: Readonly<Record<string, number>>; readonly up: boolean };

const left = (es: EncSim): number => es.enc.piles.window.length + es.enc.piles.unseen.length;
const sees = (es: EncSim, s: Reel, foe: EnemyUid): boolean => s.at[foe] !== undefined && (s.up || left(es) <= s.at[foe]);
/** What he does now; null where he can see you and has moves of his own. */
const doesNow = (es: EncSim, s: Reel, foe: EnemyUid): ActionId | null => {
  if (sees(es, s, foe)) return dataOf(es).finds[enemyByUid(es, foe)!.enemy] ?? null;
  return isRuled(es, foe) ? dataOf(es).looks : WAITS;
};

/** Read after each card drawn: the next one shuffles an empty pile full again. */
function runs(es: EncSim, was: Reel | null): void {
  let s = was;
  if (s === null) {
    // One more than the picture has numbers for, he came along with them, sees you once it is out.
    s = { at: Object.fromEntries(es.enc.enemies.map((e, i) => [String(e.uid), dataOf(es).under[i] ?? 0])), up: false };
  }
  if (!s.up && left(es) === 0) s = { ...s, up: true };
  if (s !== was) keep(es, s);
  for (const { uid } of [...es.enc.enemies]) {
    if (s.at[uid] === undefined) continue;
    const move = doesNow(es, s, uid);
    if (move === null) waitsNoMore(es, uid);
    else showMove(es, uid, move);
  }
}

/** What a card of the picture is worth to a test player, in health, up to so many of them. */
const A_CARD = 1.2;
const COUNTED = 20;

export const reelRule: RoomRule<Reel | null> = {
  id: "reel",
  hooks: {
    // The end of the reel first: what you know of the next cards still holds.
    turnStart: (es, s) => {
      if (es.enc.turn === 1 || s?.up === true) return;
      for (const card of es.enc.piles.unseen.slice(-dataOf(es).runs)) toDiscard(es, card);
      runs(es, s);
    },
    afterDraw: runs, cardDrawn: (es, s) => runs(es, s), cardPlayed: (es, s) => runs(es, s), cardDone: (es, s) => runs(es, s),
  },
  foes: {
    move: (es, s, foe, picked) => (s === null || s.at[foe] === undefined ? picked : (doesNow(es, s, foe) ?? picked)),
    traits: (es, s, foe) => {
      const n = s?.at[foe];
      return n === undefined || sees(es, s!, foe) ? [] : [{ id: "cant_see_you", name: "Can't see you", n, says: n === 0 ? "Once your draw pile is empty, he can." : `With ${n} cards or fewer in your draw pile, he can.` }];
    },
  },
  value: (es, s) => (s?.up === true ? 0 : A_CARD * Math.min(COUNTED, left(es))),
  observe: (es, s) => (s?.up === true ? { short: "The lights are up", up: true, sign: { off: true } } : { short: `${left(es)} ${left(es) === 1 ? "card" : "cards"} of the picture left`, sign: { n: left(es) } }),
};
