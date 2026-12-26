// The Reading Room (fights.md 6): they have come to burn the books. While one of them is on his feet the fire is fed as
// each of your turns ends: with the cheapest card you kept, which is back when the case is closed, or, when you kept
// none, with one of the books on the table, and those pay as the case closes. With all of them down it is out.
//
// On Hard it is hot as well: one card you keep is what it burns, and for every other it hits you as your turn ends, and
// Block takes that. So turn 1 asks something before anybody swings: which one is for the fire, and what becomes of the
// rest; and drawing more has a price.

import type { CardUid, EncSim, EnemyId, EnemyState, Json } from "@yard/core";
import { cardSaid, dealHit, defOf, emitMech, faceOf, toExhausted } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { Left, RoomRule } from "../rule.ts";
import { roomBlow } from "../strikes.ts";

/** Who feeds it, how many books there are, and what it hits you for with each other card you keep, where it does. */
type Data = { readonly who: EnemyId; readonly books: number; readonly heat?: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

type Table = { readonly books: number };
const booksOf = (es: EncSim, s: Json): number => (s as Table | null)?.books ?? dataOf(es).books;

/** The one who feeds it now, or nobody. */
const feeder = (es: EncSim): EnemyState | undefined => es.enc.enemies.find((e) => e.enemy === dataOf(es).who);

/** What it hits you for if the turn ends with this hand. */
const heat = (es: EncSim): number => (dataOf(es).heat ?? 0) * Math.max(0, es.enc.piles.hand.length - 1);

/** Your hand as the fire would have it, the cheapest first: Junk before anything, but for what never leaves a deck, and of two alike the one on the left. */
function kindling(es: EncSim): CardUid[] {
  const def = (uid: CardUid) => defOf(es.game, es.run, uid);
  const cost = (uid: CardUid): number => faceOf(es.game, es.run, uid)?.cost ?? -1;
  const never = (uid: CardUid): boolean => { const d = def(uid); return d.type === "junk" && d.leaves === "never"; };
  return es.enc.piles.hand.map((h) => h.uid).filter((uid) => !never(uid)).sort((a, b) => cost(a) - cost(b));
}

/** What the counts it keeps are called where an amount reads them. */
export const BOOKS_LEFT = "books left";

/** What a book is worth to a test player, in health. */
const A_BOOK = 2;

export const fireRule: RoomRule = {
  id: "fire",
  hooks: {
    turnEnd: (es, s) => {
      if (feeder(es) === undefined) return;
      const hot = heat(es);
      const card = kindling(es)[0];
      if (card !== undefined) {
        emitMech(es, "case", "burns", 1, () => `${cardSaid(es.game, es.run, card)} goes on the fire.`, { card });
        toExhausted(es, card);
      } else if (booksOf(es, s) > 0) {
        keep(es, { books: booksOf(es, s) - 1 });
        emitMech(es, "case", "book", 1, () => "One of the books goes on the fire.");
      }
      if (hot > 0) dealHit(es, { src: "case" }, null, { unit: "player" }, hot, true);
    },
  },
  counter: (es, s) => booksOf(es, s),
  carries: true,
  value: (es, s) => A_BOOK * booksOf(es, s),
  observe: (es, s) => {
    const by = feeder(es);
    const n = booksOf(es, s);
    const left: Left = { n, of: dataOf(es).books, says: `${n} ${n === 1 ? "book" : "books"} left` };
    return by === undefined ? { left, short: "The fire is out", sign: { off: true } } : { left, wants: { by: by.uid, cards: kindling(es), says: "On the fire", hits: roomBlow(es, dataOf(es).heat ?? 0) } };
  },
};
