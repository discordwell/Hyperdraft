// The words of a foe that takes something from Daisy: health for each of your carriages, of its own kind or of what is left
// of it, your money, or half the boiler.

import type { TrainCtx } from "../../types.ts";
import { metCars } from "./cars.ts";
import type { FoeWord, FoeWordRow, Said } from "./rows.ts";

/** A foe that has fallen in the middle of its own move does nothing more. */
const stands = (ctx: TrainCtx, by: number | null): by is number => by !== null && ctx.port.foes().some((f) => f.uid === by);

/** A word that hits Daisy once for n of each thing counted, so her Block and the foe's Strength meet the whole of it. With none to count there is no hit. */
export function hitsForEach(count: (ctx: TrainCtx, by: number) => number, says: (n: number) => string): FoeWordRow {
  const deals = (ctx: TrainCtx, { n, by }: Said): number => (stands(ctx, by) ? n * count(ctx, by) : 0);
  return {
    hit: (ctx, said) => ({ n: deals(ctx, said), now: true }),
    does: (ctx, said) => {
      const n = deals(ctx, said);
      if (n > 0) ctx.port.foeHit(said.by!, n, []);
    },
    says: (n, _car, lands) => `${says(n)}${lands === undefined ? "" : ` (${lands} now)`}`,
  };
}

/** The health a foe has left; none for one that has fallen. */
const healthOf = (ctx: TrainCtx, by: number | null): number => ctx.port.foes().find((f) => f.uid === by)?.hp ?? 0;

/** The foes of this one's kind that stand, itself among them. */
function kin(ctx: TrainCtx, by: number): number {
  const foes = ctx.port.foes();
  const key = foes.find((f) => f.uid === by)?.key;
  return foes.filter((f) => f.key === key).length;
}

export const TOLL_WORDS: Readonly<Record<Extract<FoeWord, "bill" | "pack" | "crash" | "rob" | "halve">, FoeWordRow>> = {
  // The carriages there will be when the bill comes: those laid this turn, and none that burns up as it ends.
  bill: hitsForEach((ctx) => Object.keys(metCars(ctx)).length, (n) => `deals ${n} damage for each loaded carriage`),
  pack: hitsForEach(kin, (n) => `deals ${n} damage for each of its kind here, itself among them`),
  // The train runs into it, whatever is left of it, and through it. A point of damage dealt to it and a point of Block come to the same.
  crash: {
    hit: (ctx, { by }) => ({ n: healthOf(ctx, by), now: true }),
    does: (ctx, { by }) => {
      const n = healthOf(ctx, by);
      if (by === null || n <= 0) return;
      ctx.port.emit("crash", n, { foe: by });
      ctx.port.foeHit(by, n, []);
      if (stands(ctx, by) && !ctx.port.over()) ctx.port.sendOff([by]);
    },
    says: (_n, _car, lands) => `hits you for the health it has left${lands === undefined ? "" : ` (${lands} now)`}, and is gone`,
  },
  // It follows the foe's hits in its move: Block that held all of them holds the money too.
  rob: {
    does: (ctx, { n, by }) => {
      if (stands(ctx, by) && (ctx.s.turn.reached[String(by)] ?? 0) > 0) ctx.port.gainMoney(-n);
    },
    says: (n) => `takes ${n} money if any of its damage reaches you`,
  },
  // The Heat is let out, not spent: nothing that hears Heat spent hears it.
  halve: {
    does: ({ s, port }) => {
      const n = Math.floor(s.heat / 2);
      if (n <= 0) return;
      s.heat -= n;
      port.emit("halve", n);
    },
    says: () => "halves your Heat",
  },
};
