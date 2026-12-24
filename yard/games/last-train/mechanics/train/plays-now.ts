// What a card in the hand would do were it played now: the numbers of its own Play side, for a side whose numbers turn on
// how things stand (cards coupled this turn, the Heat to spend, the Block it hits with). The page puts them in the signs
// the card has at rest (client/gives.ts `givesOf`).
//
// It is the card's own words that are read, act for act, as the interpreter does them (types.ts `Sees`) on a public copy:
// nothing here counts by itself. What others make of it (a foe that is Exposed, a carriage that hears it) is not in it: the
// page says that of a card held over its place (forecast.ts `playAhead`).

import type { CardUid, EnemyUid, Game, GameState } from "../../../../packages/core/src/index.ts";
import { SCREEN_SEED, UNHURT, cloneState, createLog, encSim, redrawPiles, startCardPlay } from "../../../../packages/core/src/index.ts";
import type { Act, TrainCtx } from "../types.ts";
import { countsOf, heldBy } from "../types.ts";
import type { Doing } from "./acts.ts";
import { amount, playCard, shareOf } from "./acts.ts";
import { aimsAtTarget, doneAsPlayed } from "./cards.ts";
import { ctxOf, trainIn } from "./port.ts";
import { dataOfCard } from "./side.ts";
import { hitNow } from "./strike.ts";

/** One kind of thing a play does, and its numbers in order: a hit's once for each time it lands. */
export type Does = { readonly do: "hit" | "block" | "draw" | "energy" | "heat" | "rattle" | "flag"; readonly ns: readonly number[] };

/** An act's numbers now, or null for one of another kind. */
export function doesNow(ctx: TrainCtx, a: Act, d: Doing): Does | null {
  switch (a.do) {
    case "hit": {
      const { n, times } = hitNow(ctx, a, d);
      return { do: a.do, ns: Array.from({ length: times }, () => n) };
    }
    case "block":
      return { do: a.do, ns: [amount(ctx, d, a) + shareOf(ctx, d, a.equal)] };
    case "draw": {
      const n = amount(ctx, d, a);
      // Her hand takes no more than it has room for; what is drawn as the turn ends comes with the next one's. Regression (a
      // player's look, 2026-12-24): a card said 2 cards and brought none, in a hand full of what she had kept.
      return { do: a.do, ns: n > 0 ? [ctx.s.turn.ending === null ? Math.min(ctx.port.room(), n) : n] : [] };
    }
    case "energy":
    case "heat":
      return { do: a.do, ns: [amount(ctx, d, a)] };
    case "rattle":
    case "flag":
      return { do: a.do, ns: [a.n] };
    default:
      return null;
  }
}

/** One play on a public copy. No foe falls there, whatever it has left: the hits are said whole, and not what a fall would bring. */
function played(game: Game, state: GameState, card: CardUid, target: EnemyUid | null): readonly Does[] {
  const copy = cloneState(state);
  redrawPiles(copy, SCREEN_SEED);
  const es = encSim({ game, state: copy, log: createLog(false) });
  for (const e of es.enc.enemies) if (e.hp > 0) e.hp += UNHURT;
  startCardPlay(es, card, target);
  const ctx = ctxOf(es, trainIn(es)!);
  const does = new Map<Does["do"], number[]>();
  ctx.sees = {
    act: (a, d, go) => {
      // Its own as it is played: not what a carriage it sets off does, nor an answer.
      const now = d.at.face === "played" && d.at.card === (card as number) && d.about === null ? doesNow(ctx, a, d) : null;
      if (now !== null) does.set(now.do, [...(does.get(now.do) ?? []), ...now.ns.filter((n) => n > 0 || now.do === "draw")]);
      go();
    },
  };
  playCard(ctx, card, target);
  return [...does].flatMap(([kind, ns]) => (ns.length === 0 ? [] : [{ do: kind, ns }]));
}

/**
 * What a card of the hand would do played now, whether or not it can be paid. Null where its words say it already, for no
 * number of theirs turns on anything (a draw does, on the room in her hand), and where it is not the same on every foe it could be played at.
 */
export function playsNow(game: Game, state: GameState, card: CardUid): readonly Does[] | null {
  const es = encSim({ game, state, log: createLog(false) });
  const s = trainIn(es);
  const c = s === null ? null : dataOfCard(ctxOf(es, s), card as number);
  if (c === null) return null;
  const acts = doneAsPlayed(c.data.played[c.tier]);
  if (!acts.some((a) => a.do === "draw" || countsOf(a).length > 0 || heldBy(a).length > 0)) return null;
  const targets = acts.some(aimsAtTarget) ? es.enc.enemies.filter((e) => e.hp > 0).map((e) => e.uid) : [null];
  const [first, ...others] = targets.map((t) => played(game, state, card, t));
  return first === undefined || others.some((x) => JSON.stringify(x) !== JSON.stringify(first)) ? null : first;
}
