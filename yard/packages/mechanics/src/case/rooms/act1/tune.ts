// The Eleventh Day of the Dance (fights.md 2): the band calls one of the five symbols a turn, and a card that shows it
// shows it twice. What you neither play nor pitch stays in your hand for the next tune, and the floor judge's ruler
// counts it (his move, content act1/fights/dance.ts).

import type { EncSim, Json, Sym } from "@yard/core";
import { SYMBOLS, defOf, rngKeys, shuffled } from "@yard/core";
import { keep } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** What the band plays now, and the two it plays next. Kept, since what is shown is known to everybody at the table. */
export type TuneNow = { readonly tune: Sym; readonly next: readonly [Sym, Sym] };

/** The band's list on turn `turn`: all five in a dealt order, then all five again, never one twice running. */
function tuneOn(es: EncSim, turn: number): Sym {
  const at = (turn - 1) % SYMBOLS.length;
  return played(es, (turn - 1 - at) / SYMBOLS.length)[at]!;
}

/** The five of round `round`, from 0. */
function played(es: EncSim, round: number): readonly Sym[] {
  const order = shuffled(es.run.seed, rngKeys.calls(es.enc.key, round), SYMBOLS);
  return round > 0 && order[0] === played(es, round - 1).at(-1) ? [...order.slice(1), order[0]!] : order;
}

/** What it remembers: null before the first turn. */
const heard = (s: Json): TuneNow | null => s as TuneNow | null;

export const theTune: RoomRule = {
  id: "the_tune",
  hooks: {
    turnStart: (es, s) => {
      const t = es.enc.turn, was = heard(s);
      const now: TuneNow = was === null ? { tune: tuneOn(es, t), next: [tuneOn(es, t + 1), tuneOn(es, t + 2)] } : { tune: was.next[0], next: [was.next[1], tuneOn(es, t + 2)] };
      keep(es, now);
    },
  },
  symbolsOf: (_es, s, _card, shows) => shows.flatMap((x) => (x === heard(s)?.tune ? [x, x] : [x])),
  keepsHand: (es) => es.enc.piles.hand.map((h) => h.uid).filter((uid) => defOf(es.game, es.run, uid).type !== "junk"),
  observe: (_es, s) => s,
  narrate: (now) => {
    const { tune, next } = now as TuneNow;
    return [`The band plays ${tune}: a card that shows it shows it twice this turn. Next ${next[0]}, then ${next[1]}. A card you neither play nor spend stays in your hand.`];
  },
};
