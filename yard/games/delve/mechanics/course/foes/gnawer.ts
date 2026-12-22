// The Root Gnawer (2026-12-22): on its turn it brings down what has stood longest on the course, and with nothing there
// it bites. A thing set last turn feeds it, so what she cares for goes up after.
//
// It bites past a thing only once the dark has drawn in (rule noise.draws-in): a wall laid every turn kept it from ever
// biting, so its Rise meant nothing, and 60 turns went by at full health (An Old Tunnel under Stop Hitting Yourself,
// seeds 1004903 to 1004938, 2026-12-22).

import type { Built } from "../../types.ts";
import { byAge } from "../age.ts";
import type { Foe, FoeCtx } from "./foe.ts";

/** The moves it makes while something stands there, never one of its order (content/act1/foes.ts): the second once the dark has drawn in. */
const FELL = "Bring Down";
const BOTH = "Bring Down and Bite";

/** What it will bring down: the oldest but for one each that the Gnawers before it in the line will have brought down by then. */
const its = (x: FoeCtx): Built | undefined => {
  const line = x.es.enc.enemies;
  const before = line.slice(0, line.findIndex((e) => e.uid === x.foe)).filter((e) => x.c.foes?.[e.uid]?.ask === x.me.ask && e.intent?.hesitate === false && !e.justIn);
  return byAge(x.c)[before.length];
};
/** The move the course and the dark give it now, for the one its order chose. */
const moveFor = (x: FoeCtx, order: string): string => (its(x) === undefined ? order : x.drawn ? BOTH : FELL);
/** Shows it. */
const look = (x: FoeCtx): void => {
  if (x.move !== null) x.show(moveFor(x, x.order));
};

export const gnawer: Foe = {
  says: () => "It brings down what has stood longest on your course; with nothing there, it bites you.",
  more: [
    "One thing each turn, as its turn comes, and then it does not bite. Of two set in one Work it takes the one further left. The thing goes to your discard pile, whatever its health.",
    "A thing lying flat and what lies beside the course are safe from it.",
    "Two Root Gnawers bring down a thing each, the two that have stood longest. With one thing between them, the second bites.",
    "If another foe breaks what it was after, it brings down the next, and with none left it does nothing that turn.",
    "Once the dark has drawn in on the fight, it brings its thing down and bites you in the same turn, until a foe is nearer to falling.",
  ],
  puts: { move: FELL, says: "It does this whenever something of yours stands on the course as your Work ends." },
  seen: true,
  has: (_, __, drawn) => (drawn ? "The dark has drawn in, so it brings a thing down and bites you as well." : null),
  shows: moveFor,
  readies: look,
  counted: look,
  sees: look,
  acts: (x) => {
    const oldest = byAge(x.c)[0];
    if ((x.move === FELL || x.move === BOTH) && oldest !== undefined) x.throwDown(oldest.uid, "gnaws");
  },
  works: ({ c, me }, thing) => {
    const before = byAge(c).findIndex((b) => b.uid === thing.uid);
    const gnawers = Object.values(c.foes ?? {}).filter((f) => f.ask === me.ask).length;
    return before < 0 ? Infinity : Math.floor(before / gnawers) + 1;
  },
};
