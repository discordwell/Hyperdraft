// A card picked from the deck: to take it out, to upgrade it, to have another of it, or another in its place. A shop, a rest, an event or an
// artifact asks for it.

import type { AskPage } from "../book.ts";
import { inItsPlace } from "./offers.ts";
import { pickable } from "../reckon.ts";
import type { Act, CardInDeck } from "../types.ts";

const DONE = { remove: "cardRemoved", upgrade: "cardUpgraded", copy: "cardCopied" } as const;

export const pick: AskPage<"pick"> = {
  legal: (book, s, ask) => [...pickable(book, s, ask.why).map((c): Act => ({ key: `pick:${c.uid}`, do: "pick", uid: c.uid })), ...(ask.back ? [{ key: "back", do: "back" } as Act] : [])],
  act(w, a, ask) {
    const { s, book } = w;
    if (a.do !== "pick") return void s.asks.shift();
    const { uid } = a;
    const card = s.deck.find((c) => c.uid === uid) as CardInDeck;
    if (ask.why === "remove") {
      s.tally.removed++;
      w.part(card);
      const other = ask.another === true ? inItsPlace(book, s, card.id) : null;
      if (other !== null) w.addCard(other.id, other.level, false);
    } else if (ask.why === "upgrade") {
      card.level++;
      s.tally.upgraded++;
      w.tell({ e: "card", what: "upgraded", uid, id: card.id, level: card.level });
    } else w.addCard(card.id, card.level, false);

    if (--ask.left > 0 && pickable(book, s, ask.why).length > 0) {
      s.asks[0] = { ...ask, back: false };
      return;
    }
    s.asks.shift();
    if (s.place.at === "shop" && ask.back) {
      w.spend("removal", ask.price);
      s.removals++;
      s.place.shelf.removal = null;
    } else if (ask.back && ask.price > 0) w.spend("events", ask.price);
    w.moment(DONE[ask.why]);
    if (ask.then) {
      w.say(ask.then);
      w.leave();
    }
  },
  see: (book, s, { then: _, ...ask }) => ({ ...ask, cards: pickable(book, s, ask.why).map((c) => c.uid) }),
};
