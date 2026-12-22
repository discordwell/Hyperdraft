// The words the first foes say: Drag, a boarding, a fire, the Hangman's hook, the Devil's reach and the Company Town's
// move.

import type { FoeCar, TrainCtx } from "../../types.ts";
import { at } from "../../types.ts";
import { byRole, foeOwn } from "../foes.ts";
import { happens } from "../hear.ts";
import { holding } from "../holds.ts";
import { LIT_BY_FOE, leave, light, newChain, standing } from "../run.ts";
import { TRAIN_TUNING } from "../tuning.ts";
import { FOE_CAR, boardsAt, foesCar } from "./cars.ts";
import type { FoeTrait, FoeTraitRow, FoeWord, FoeWordRow, Said } from "./rows.ts";

function board(ctx: TrainCtx, { by, car }: Said): void {
  if (by === null) return;
  const { s } = ctx;
  const flatcar = boardsAt(ctx, car ?? "rear", by);
  const stood = foesCar(ctx, "mine", by);
  for (const k of Object.keys(s.boarders)) if (s.boarders[k] === by) delete s.boarders[k];
  if (flatcar === null) return;
  s.boarders[at(flatcar)] = by;
  ctx.port.emit("board", 0, { flatcar, foe: by });
  // One that stays where it stood has climbed onto nothing.
  if (stood !== flatcar) happens(ctx, "boarded", { card: s.cars[at(flatcar)]!, flatcar, foe: by }, newChain("hand"));
}

function hook(ctx: TrainCtx): void {
  const rear = foesCar(ctx, "rear", null);
  if (rear === null || leave(ctx, rear, "hook") === null) return;
  const engine = byRole(ctx.port.foes(), "hangman")[0];
  if (engine !== undefined) ctx.port.strength(engine.uid, ctx.t.hangmanStep);
  if (ctx.t.hook === "flatcar") ctx.s.flatcars -= 1;
}

function town(ctx: TrainCtx, { n, by }: Said): void {
  const own = by === null ? undefined : foeOwn(ctx, by)?.town;
  if (by === null || own === undefined) throw new Error(`the Company Town's word from foe ${by}, which has no town data`);
  if (byRole(ctx.port.foes(), "model").length < ctx.t.townModels) {
    ctx.port.addFoe(own.model, own.hp + own.step * ctx.s.built);
    ctx.s.built += 1;
    ctx.port.emit("build", ctx.s.built);
    return;
  }
  ctx.port.foeHit(by, n, []);
  // An answer to the first shell can fell it.
  if (standing(ctx, by)) ctx.port.foeHit(by, n, ["car:rear"]);
}

/** A verb and "alight" around a carriage's name: the long name goes last. */
const setsAlight = (car: FoeCar): string => (FOE_CAR[car].includes(",") ? `sets alight ${FOE_CAR[car]}` : `sets ${FOE_CAR[car]} alight`);

/** Lays n more Drag on the train, whoever does, but for the first so much of a fight that slips off (`dragSlips`, counted by its name for all who hold it). */
export function layDrag(ctx: TrainCtx, n: number): void {
  const { used } = ctx.s.fight;
  const slips = Math.min(Math.max(0, n), Math.max(0, holding(ctx, "dragSlips", 0) - (used["dragSlips"] ?? 0)));
  if (slips > 0) used["dragSlips"] = (used["dragSlips"] ?? 0) + slips;
  if (n - slips <= 0) return;
  ctx.s.drag += n - slips;
  ctx.port.emit("drag", n - slips);
}

export const FIRST_WORDS: Readonly<Record<Extract<FoeWord, "drag" | "board" | "light" | "hook" | "pull" | "town">, FoeWordRow>> = {
  // Ask T7-cold-words: the cold read (T7 r1, words.cold-read-list) found "lays 2 Drag", "boards your rear car" and "hooks
  // your rear car" did not read; each is said as the client's intent tooltip says it (client/table.tsx).
  drag: {
    does: (ctx, { n }) => layDrag(ctx, n),
    says: (n) => `adds ${n} Drag to your train`,
  },
  // With no such car, or another boarder there, he boards the car nearest it (T5 r1 finding 13).
  board: { does: board, says: (_n, car) => `climbs onto ${FOE_CAR[car ?? "rear"]}, or the carriage nearest it`, names: (ctx, { car, by }) => boardsAt(ctx, car ?? "rear", by) },
  light: {
    does: (ctx, { car, by }) => {
      const flatcar = foesCar(ctx, car ?? "front", by);
      if (flatcar !== null) light(ctx, flatcar, LIT_BY_FOE);
    },
    says: (_n, car) => setsAlight(car ?? "front"),
    names: (ctx, { car, by }) => foesCar(ctx, car ?? "front", by),
  },
  hook: {
    does: hook,
    // T5 r1 finding 7: three seats learned the hook's price from "Strength +4" after it was paid.
    says: () => `takes your back carriage off the train, and the Hangman Express gains ${TRAIN_TUNING.hangmanStep} Strength for each carriage taken, until the Hook Car falls`,
    names: (ctx) => foesCar(ctx, "rear", null),
  },
  pull: {
    does: (ctx) => {
      const flatcar = foesCar(ctx, "hardest", null);
      if (flatcar !== null) leave(ctx, flatcar, "discard", undefined, "pull");
    },
    // With no car's hit last run the reach takes the front car, and says so (T4 r1 verifier, finding 9).
    says: () => `pulls off ${FOE_CAR.hardest}`,
    names: (ctx) => foesCar(ctx, "hardest", null),
  },
  town: {
    does: town,
    // The Town's move is one word: the rule's number is read from the draft tuning, as an intent's words take no game.
    says: (n) => `builds a model while fewer than ${TRAIN_TUNING.townModels} stand, or shells you and your back carriage for ${n}`,
    // It shells the rear car once its models stand at their most.
    names: (ctx, _said, foes) => (byRole(foes, "model").length >= ctx.t.townModels ? foesCar(ctx, "rear", null) : null),
  },
};

/** One in the way takes the carriages' single hits (aim.ts); one in the smoke hides its move (foes.ts `smoked`). */
export const FIRST_TRAITS: Readonly<Record<Extract<FoeTrait, "inWay" | "smoke">, FoeTraitRow>> = {
  inWay: { says: () => "It stands in the way: your carriages hit it before any other foe. A card you play can reach past it." },
  smoke: { says: () => "It rides in the smoke: its next move is hidden until something hits it that turn." },
};
