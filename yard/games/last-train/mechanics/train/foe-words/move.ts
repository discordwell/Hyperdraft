// The words of a foe that stops a carriage for a pass or turns the train round.

import type { TrainCtx } from "../../types.ts";
import { at } from "../../types.ts";
import { lastFlatcar, missNext } from "../run.ts";
import { coupledFlatcars } from "../who.ts";
import { FOE_CAR, foesCar } from "./cars.ts";
import type { FoeWord, FoeWordRow, Said } from "./rows.ts";

/** The carriage a freeze is for: the one coupled last where it names none. */
const frozen = (ctx: TrainCtx, { car, by }: Said): number | null => foesCar(ctx, car ?? "newest", by);

function freeze(ctx: TrainCtx, said: Said): void {
  const flatcar = frozen(ctx, said);
  const uid = flatcar === null ? undefined : ctx.s.cars[at(flatcar)];
  if (flatcar === null || uid === undefined) return;
  missNext(ctx, uid);
  ctx.port.emit("freeze", 0, { card: uid, flatcar });
}

/**
 * The train is turned end for end, its empty places too: each carriage with its boarder, its Hold and its rider's rule, and the
 * place a card promised back is to couple on. The order they coupled in is no place, and stays.
 */
function turnRound(ctx: TrainCtx): void {
  const { s, port } = ctx;
  const last = lastFlatcar(ctx);
  const turned = <T>(rec: Readonly<Record<string, T>>): Record<string, T> => Object.fromEntries(Object.entries(rec).map(([f, x]) => [at(last + 1 - Number(f)), x]));
  s.cars = turned(s.cars);
  s.boarders = turned(s.boarders);
  s.holds = turned(s.holds);
  if (s.whose !== undefined) s.whose = turned(s.whose);
  if (s.shut !== undefined) s.shut = s.shut.map((f) => last + 1 - f);
  s.next.back = s.next.back.map((b) => ({ ...b, flatcar: last + 1 - b.flatcar }));
  port.emit("turned", coupledFlatcars(ctx).length, { flatcar: last });
}

export const MOVE_WORDS: Readonly<Record<Extract<FoeWord, "freeze" | "turn">, FoeWordRow>> = {
  freeze: { does: freeze, says: (_n, car) => `makes ${FOE_CAR[car ?? "newest"]} sit out once`, names: frozen },
  turn: { does: turnRound, says: () => "turns your train round, so your back carriage is your front one" },
};
