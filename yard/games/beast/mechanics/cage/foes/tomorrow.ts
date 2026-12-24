// A thing that wants one more day (2026-12-22; white.ts, kennel_dog.ts): its nerve goes, it stays out of the cage until his
// next turn, and it runs in with that turn's first card, whatever the card is. With no card played it goes on waiting.
//
// No Fright panics it until it is in (2026-12-22): he could not shut it in before tomorrow, so a loud deck had its own noise
// waiting on that push at the next door. What a card put on it as the one before it ran in goes too.
//
// `me.n` is the days it still waits: 1 once its nerve is gone, 0 from his next turn's start. `own.free`: that turn's first
// card is being played, so it runs in with that card.

import type { ThingView } from "../../types.ts";
import type { Foe, FoeCtx, FoeSelf } from "./foe.ts";

/** Whether it wants the day now, given the board, front to back. */
type When = (x: FoeSelf, row: readonly ThingView[]) => boolean;

export function waitsADay(when: When): { readonly waits: NonNullable<Foe["waits"]>; readonly passes: NonNullable<Foe["passes"]>; readonly at: Pick<NonNullable<Foe["at"]>, "turnStart" | "frightened" | "beforeLoud" | "ran"> } {
  const free = (x: FoeSelf): boolean => x.me.own?.["free"] !== undefined;
  const ready = (x: FoeCtx): boolean => !x.inside && !free(x) && x.kit.frightOf(x.th) >= x.th.nerve;
  const stays = (x: FoeCtx): void => {
    if (x.me.n !== undefined || !ready(x) || !when(x, x.port.things())) return;
    x.me.n = 1;
    delete x.s.panic[x.uid];
    x.sign("tomorrow", { thing: x.uid });
  };
  return {
    waits: (x, th) => th.uid === x.uid && !free(x) && (x.me.n !== undefined || when(x, x.row)),
    passes: (x) => (!x.inside && (x.me.n !== undefined || when(x, x.port.things())) ? null : undefined),
    at: {
      turnStart: (x) => {
        if (ready(x) && (x.me.n !== undefined || when(x, x.port.things()))) x.me.n = 0;
      },
      frightened: (x, { mine }) => {
        if (mine) stays(x);
      },
      beforeLoud: (x) => {
        if (x.me.n !== 0) return;
        delete x.me.n;
        x.me.own = { free: 1 };
      },
      // Another has run in, which may leave it the one that waits.
      ran: (x, { mine }) => {
        if (!mine) return stays(x);
        delete x.me.n;
        delete x.me.own;
      },
    },
  };
}
