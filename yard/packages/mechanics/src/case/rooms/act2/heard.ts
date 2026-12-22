// The Wire Chief (fights.md 34): he has heard what you pitched last turn, so it counts for nothing in this one.

import type { Sym } from "@yard/core";
import { SYMBOLS } from "@yard/core";
import { keep } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The symbols that count for nothing now. A wild is never one of them. */
type Heard = { readonly dead: readonly Sym[] };

export const heardRule: RoomRule<Heard | null> = {
  id: "heard",
  pitched: (es, _s, symbols) => keep(es, { dead: SYMBOLS.filter((x) => symbols.includes(x)) }),
  symbolsOf: (_es, s, _card, shows) => (s === null ? shows : shows.filter((x) => x === "wild" || !s.dead.includes(x))),
  observe: (_es, s) => s,
  narrate: (now) => {
    const dead = (now as Heard | null)?.dead ?? [];
    return dead.length === 0 ? [] : [`Dead this turn, for you pitched ${dead.length === 1 ? "it" : "them"} last turn: ${dead.join(", ")}.`];
  },
};
