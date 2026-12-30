// A rest: one of the things it offers, and then on.

import type { PlacePage } from "../book.ts";
import { lookOf, restsOf } from "../reckon.ts";
import type { Act, RestOffer } from "../types.ts";

export const rest: PlacePage<"rest"> = {
  legal: (book, s) => [...restsOf(book, s).filter((b) => book.tongue.can(b.does, lookOf(book, s))).map((b): Act => ({ key: `rest:${b.id}`, do: "rest", id: b.id })), { key: "leave", do: "leave" }],
  act(w, a) {
    if (a.do !== "rest") return w.leave();
    const { does } = restsOf(w.book, w.s).find((b) => b.id === a.id) as RestOffer;
    const picks = does.find((u) => w.book.tongue.picks(u));
    if (!picks) {
      w.say(does);
      return w.leave();
    }
    // What needs a card asks for it first and does the rest after, so that the player may look and go back.
    w.say([picks]);
    const ask = w.s.asks.pop();
    if (ask?.ask === "pick") w.ask({ ...ask, back: true, then: does.filter((u) => u !== picks) });
  },
  see: (book, s, _at, can) => ({
    at: "rest",
    offers: restsOf(book, s).map((b) => {
      const share = b.does.find((u) => u.v === "mend")?.["share"], gives = typeof share === "number" ? Math.round(share * s.healthMax) : 0;
      return { id: b.id, words: book.tongue.words(b.does), open: can.has(`rest:${b.id}`), shut: book.tongue.shut(b.does, lookOf(book, s)), mends: Math.min(s.healthMax - s.health, gives), gives };
    }),
  }),
};
