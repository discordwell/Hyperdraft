// The Crawler (2026-12-22): it hangs over a block of the course and stands in no line, so only what is under it reaches
// it, or a hit on every foe. It goes one block nearer Wren each turn, and from over block 1 it Drops on her. On Hard it
// drops on her as it falls too, when what felled it lay under it: a Guard laid further left meets it.

import { caseData } from "../data.ts";
import type { Foe } from "./foe.ts";
import { inHerWork } from "./foe.ts";
import { go, ready, take, under } from "./place.ts";

/** The blocks, from 0, that the fight's first two start over; any other starts over the last. */
const OPENS = [3, 1] as const;

/** The move it makes from over block 1, never one of its order (content/act2/foes.ts). */
const DROP = "Drop";

/** What it drops for as it falls, Regular and Hard: nothing on Regular. */
export const FALL = [0, 5] as const;

export const crawler: Foe = {
  says: (hard) => `Only cards under it or hitting every foe can hit it. It crawls nearer each turn.${hard ? ` Felled from below, it hits for ${FALL[1]}.` : ""}`,
  brief: (hard) => `Only cards under it or hitting every foe can hit it, and it crawls nearer each turn${hard ? `; felled from below, it hits for ${FALL[1]}` : ""}.`,
  more: [
    "For a card or a thing standing under it, it is both the front foe and the last foe. A wide card is under it with any of its blocks. If it falls partway through a card, the card's other hits go to the foes in the line.",
    "A card that digs on the last block digs and does not strike it. A card activated from the hand misses it.",
    "The fight's first Crawler starts over block 4 and its second over block 2, any other over the last block. After its move it crawls one block nearer to you. If it starts its turn over block 1 it Drops on you in place of its move, and goes back over the last block.",
    `On Hard, a card or a thing under it that fells it in your Work brings it down on you, for ${FALL[1]} past walls. Guard from a card further left meets it. Felled by a hit on every foe from a card that is not under it, by Cracks, in the foes' turn or with its move lost, it drops on nobody.`,
    "If it loses its move it does not crawl. Two Crawlers never hang over one block: the second takes the next one nearer to you.",
  ],
  puts: { move: DROP, says: "It Drops when it is over block 1 as its turn comes." },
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
  // Where what struck it last lay: under it, or anywhere for a hit on every foe.
  lets: (x, hit) => {
    x.me.own = { under: under(x, hit.block, hit.block + hit.width - 1) };
    return hit.amount;
  },
  falls: (x) => {
    const n = FALL[x.hard ? 1 : 0];
    if (n === 0 || x.me.own?.["under"] !== true || !inHerWork(x)) return;
    x.sign("drops", { foe: x.foe }, x.lands(n));
    x.strike(n, ["reach"]);
  },
  shows: (x, picked) => (x.me.at === 0 ? DROP : picked),
  after: (x) => x.sign("comes", { block: go(x) }),
};
