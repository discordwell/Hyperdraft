// The Crawler (2026-12-22): it hangs over a block of the course and stands in no line, so only what is under it reaches
// it, or a hit on every foe. It goes one block nearer Wren each turn, and from over block 1 it Drops on her.

import { caseData } from "../data.ts";
import type { Foe } from "./foe.ts";
import { go, ready, take, under } from "./place.ts";

/** The blocks, from 0, that the fight's first two start over; any other starts over the last. */
const OPENS = [3, 1] as const;

export const crawler: Foe = {
  says: () => "Only a card under it reaches it, or one that hits every foe. It crawls nearer each turn.",
  more: [
    "For a card or a thing standing under it, it is both the front foe and the farthest. A wide card is under it with any of its blocks. If it falls partway through a card, the card's other hits go to the foes in the line.",
    "A card that digs on the face digs and does not strike it. A card fired from the hand misses it.",
    "The fight's first Crawler starts over block 4 and its second over block 2, any other over the last block. After its move it crawls one block nearer to you. If it starts its turn over block 1 it Drops on you in place of its move, and goes back over the last block.",
    "If it loses its move it does not crawl. Two Crawlers never hang over one block: the second takes the next one nearer to you.",
  ],
  enters: (x) => {
    x.me.hangs = true;
    // Core's origins: `s` is a place in the fight's own list, which stands as it opens.
    const opened = x.es.enc.enemies.find((e) => e.uid === x.foe)!.origin.startsWith("s") && caseData(x.es.game, x.es.enc.caseId)?.over !== "last";
    take(x, (opened ? OPENS[x.nth] : undefined) ?? x.c.len - 1);
  },
  readies: ready,
  line: (x, line, who, from, to) => {
    const rest = line.filter((f) => f !== x.foe);
    if (!under(x, from, to)) return rest;
    if (who === "farthest") return [...rest, x.foe];
    // Behind another that hangs over the same wide card.
    const at = rest.findIndex((f) => x.c.foes?.[f]?.hangs !== true);
    return at < 0 ? [...rest, x.foe] : [...rest.slice(0, at), x.foe, ...rest.slice(at)];
  },
  shows: (x, picked) => (x.me.at === 0 ? "Drop" : picked),
  after: (x) => x.sign("comes", { block: go(x) }),
};
