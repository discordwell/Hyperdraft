// The Root Gnawer (2026-12-22): on its turn it brings down what has stood longest on the course, and with nothing there
// it bites. A thing set last turn feeds it, so what she cares for goes up after.

import type { Built } from "../../types.ts";
import { byAge } from "../age.ts";
import type { Foe, FoeCtx } from "./foe.ts";

/** The move it makes while something stands there, never one of its order (content/act1/foes.ts). */
const FELL = "Bring Down";

/** What it will bring down: the oldest but for one each that the Gnawers before it in the line will have brought down by then. */
const its = (x: FoeCtx): Built | undefined => {
  const line = x.es.enc.enemies;
  const before = line.slice(0, line.findIndex((e) => e.uid === x.foe)).filter((e) => x.c.foes?.[e.uid]?.ask === x.me.ask && e.intent?.hesitate === false && !e.justIn);
  return byAge(x.c)[before.length];
};
/** Shows the move the course gives it now. */
const look = (x: FoeCtx): void => {
  if (x.move !== null) x.show(its(x) === undefined ? x.order : FELL);
};

export const gnawer: Foe = {
  says: () => "It brings down what has stood longest on your course; with nothing there, it bites you.",
  more: [
    "One thing each turn, as its turn comes, and then it does not bite. Of two set in one Work it takes the one further left. The thing goes to your discard pile, whatever its health.",
    "A thing lying flat and what lies beside the course are safe from it.",
    "Two Root Gnawers bring down a thing each, the two that have stood longest. With one thing between them, the second bites.",
    "If another foe breaks what it was after, it brings down the next, and with none left it does nothing that turn.",
  ],
  puts: { move: FELL, says: "It does this whenever something of yours stands on the course as your Work ends." },
  seen: true,
  shows: (x, picked) => (its(x) === undefined ? picked : FELL),
  counted: look,
  sees: look,
  acts: (x) => {
    const oldest = byAge(x.c)[0];
    if (x.move === FELL && oldest !== undefined) x.throwDown(oldest.uid, "gnaws");
  },
  works: ({ c, me }, thing) => {
    const before = byAge(c).findIndex((b) => b.uid === thing.uid);
    const gnawers = Object.values(c.foes ?? {}).filter((f) => f.ask === me.ask).length;
    return before < 0 ? Infinity : Math.floor(before / gnawers) + 1;
  },
};
