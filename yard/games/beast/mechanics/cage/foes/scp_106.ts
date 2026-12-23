// SCP-106, the Old Man (2026-12-23): he goes through walls, and his wall is the hand. He stands behind one card of it,
// and playing moves him on, so the order of the cards brings him to the one that is worth most against him.
// He stands alone for his whole room, and before this little he chose in it mattered. Counted on 24 doors of real Hard runs,
// each hand played at him in ten random orders and the best one found: 35 orders of a hundred were worse than the best, by
// 2 Fright of 33. With his card twice over 85 were, by 11 of 46, and still one who never looked where he stands lost only
// 1.7 more health to the room than one who minded him: his place was a gift and no question. So it is three times over and
// he hits harder, and the one loses 15 and the other 22.
//
// Its own state (`me.own`), never shown as it stands: `behind`, the card he is behind, by uid; `just`, the last card
// played; and each card's place in the row, by its uid.

import type { CageState, FoeState } from "../../types.ts";
import { nextIn, slotsOf } from "../row.ts";
import type { Foe, FoeCtx } from "./foe.ts";

/** How many times over the card he is behind frightens him. */
export const TIMES = 3;

const rowOf = (me: FoeState): ReadonlyMap<number, number> => new Map(Object.entries(me.own ?? {}).flatMap(([k, slot]) => (/^\d+$/.test(k) ? [[Number(k), slot] as const] : [])));

/** Writes the row as the hand stands now, and the card he is behind. */
function stand(x: FoeCtx, behind: number | null, just: number | null, row: ReadonlyMap<number, number>): void {
  x.me.own = { ...Object.fromEntries(slotsOf(row, x.port.hand().map((c) => c.uid), just)), ...(just === null ? {} : { just }), ...(behind === null ? {} : { behind }) };
}

/** The card he is behind and the one he goes to next, by uid, null for none; null while he is behind none. */
export function behindOf(s: CageState, uid: number, hand: readonly number[]): { readonly card: number; readonly next: number | null } | null {
  const me = s.foes?.[uid];
  const card = me?.own?.["behind"];
  if (me === undefined || card === undefined || s.inCage.includes(uid) || !hand.includes(card)) return null;
  const row = rowOf(me);
  return { card, next: nextIn(row, row.get(card)!, hand.filter((c) => c !== card)) };
}

export const scp106: Foe = {
  says: () => "He hides behind a card. Play another and he moves on; play his, and it frightens him three times over.",
  more: [
    "As your turn starts he is behind the first card of your hand. The card he goes to next has a stain on it, and after the last he goes round to the first.",
    "Three times over is all the Fright his card gave him, its Loud too, twice more. What comes again never takes him past his nerve, so it brings no panic.",
    "Once you have played his card he is gone into the wall, and he is behind no card until your next turn.",
  ],
  starts: (x) => {
    if (x.inside) return void delete x.me.own;
    const hand = x.port.hand().map((c) => c.uid);
    stand(x, hand[0] ?? null, null, new Map());
  },
  // Cards that came in the middle of a card's play take their places as it is done.
  drew: (x) => {
    if (x.me.own?.["behind"] === undefined || x.s.whole !== undefined) return;
    stand(x, x.me.own["behind"], x.me.own["just"] ?? null, rowOf(x.me));
  },
  done: (x, { card, given }) => {
    const behind = x.me.own?.["behind"];
    if (card === null || behind === undefined) return;
    if (x.inside) return void delete x.me.own;
    if (card.uid === behind) {
      delete x.me.own;
      const again = Math.min((TIMES - 1) * (given[x.uid] ?? 0), x.th.left);
      if (again <= 0) return;
      x.sign("caught", { thing: x.uid }, again);
      x.kit.frighten(x.uid, again);
      return x.kit.runIn();
    }
    // Along the row as he was shown it: a card this one drew stands in it only from now on.
    const row = rowOf(x.me);
    const hand = x.port.hand().map((c) => c.uid).filter((c) => c !== card.uid);
    const to = nextIn(row, row.get(behind) ?? -1, hand.filter((c) => c !== behind)) ?? (hand.includes(behind) ? behind : (hand[0] ?? null));
    stand(x, to, card.uid, row);
    if (to !== null && to !== behind) x.sign("comesUp", { card: to });
  },
};
