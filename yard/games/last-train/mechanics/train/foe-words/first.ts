// The words the first foes say: Drag, a boarding, a fire, the Hangman's hook, the Devil's reach and the Company Town's
// move.

import type { FoeCar, FoeView, TrainCtx } from "../../types.ts";
import { at } from "../../types.ts";
import { byRole, foeOwn, holds, throwsAtHalf, thrownStands } from "../foes.ts";
import { happens } from "../hear.ts";
import { holding } from "../holds.ts";
import { numberWord } from "../say.ts";
import { LIT_BY_FOE, leave, light, newChain, standing, wreck } from "../run.ts";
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

function hook(ctx: TrainCtx, { by, car }: Said): void {
  const flatcar = foesCar(ctx, car ?? "rear", by);
  const keeps = by === null ? undefined : foeOwn(ctx, by)?.keeps;
  const card = flatcar === null ? null : leave(ctx, flatcar, "hook");
  if (card === null) return;
  if (keeps !== undefined) return holds(ctx, card, by!);
  const engine = byRole(ctx.port.foes(), "hangman")[0];
  if (engine !== undefined) ctx.port.strength(engine.uid, ctx.t.hangmanStep);
  if (ctx.t.hook === "flatcar") ctx.s.flatcars -= 1;
}

/**
 * The health of the model the Town builds on its move, which it pays out of its own; null when it builds none: `most`
 * stand, or the model would take the last of it. Paid for, a model felled is always a step towards the Town's fall:
 * built free, a train whose every hit a model met fought models for thirty turns.
 */
export function townBuilds(town: { readonly hp: number; readonly step: number }, built: number, standing: number, health: number, most: number): number | null {
  const next = town.hp + town.step * built;
  return standing < most && next < health ? next : null;
}

/** Whether nobody builds the Town a model this turn, or mends one: the gangs she fed have downed tools (`notes.idle`, the turns it lasts; mechanics/road/fights.ts). */
const idle = (ctx: TrainCtx): boolean => ctx.port.turn() <= (ctx.s.fight.notes["idle"] ?? 0);

/** What the Town `by` builds now (`townBuilds`), among `foes`: nothing while the house it threw is on its way or on the line. Undefined for a foe with no town data. */
function buildsNow(ctx: TrainCtx, by: number | null, foes: readonly FoeView[]): number | null | undefined {
  const own = by === null ? undefined : foeOwn(ctx, by)?.town;
  if (own !== undefined && (idle(ctx) || thrownStands(ctx))) return null;
  return own === undefined ? undefined : townBuilds(own, ctx.s.built, byRole(foes, "model").length, foes.find((f) => f.uid === by)?.hp ?? 0, ctx.t.townModels);
}

/** Brings each model still standing back to full health, for as much of the Town's own: what a train does to one it can't fell is done to the Town. */
function mendModels(ctx: TrainCtx, by: number): void {
  for (const { uid } of byRole(ctx.port.foes(), "model")) {
    const [own, model] = [by, uid].map((x) => ctx.port.foes().find((f) => f.uid === x)!);
    const lacks = model!.maxHp - model!.hp;
    if (lacks <= 0 || lacks >= own!.hp) continue;
    ctx.port.pay(by, lacks);
    ctx.port.mend(uid);
  }
}

function town(ctx: TrainCtx, { n, by }: Said): void {
  if (by !== null && foeOwn(ctx, by)?.mends === true && !idle(ctx)) mendModels(ctx, by);
  const next = buildsNow(ctx, by, ctx.port.foes());
  if (by === null || next === undefined) throw new Error(`the Company Town's word from foe ${by}, which has no town data`);
  // What it pays for its models can take it to half: then the house goes, and nothing is built this turn.
  const own = ctx.port.foes().find((f) => f.uid === by);
  const threw = own !== undefined && throwsAtHalf(ctx, own, own.hp - (next ?? 0));
  if (next !== null && !threw) {
    const { model, harder = 0 } = foeOwn(ctx, by)!.town!;
    ctx.port.pay(by, next);
    // The night shift, aboard with her, leaves each of them the weaker for it (`notes.lighter`).
    const came = ctx.port.addFoe(model, Math.max(1, next - (ctx.s.fight.notes["lighter"] ?? 0)));
    if (harder * ctx.s.built > 0) ctx.port.strength(came, harder * ctx.s.built);
    ctx.s.built += 1;
    ctx.port.emit("build", ctx.s.built);
  } else if (idle(ctx)) ctx.port.emit("noOne", 0);
  if (!standing(ctx, by)) return;
  ctx.port.foeHit(by, n, []);
  // An answer to the first shell can fell it.
  if (standing(ctx, by)) ctx.port.foeHit(by, n, ["car:rear"]);
}

const setsAlight = (car: FoeCar): string => `sets ${FOE_CAR[car]} alight`;

/** Whether something done on the road stops this once more: one of its count is spent (types.ts `FightTally.notes`). */
function takesNote(ctx: TrainCtx, key: string): boolean {
  const { notes } = ctx.s.fight;
  if ((notes[key] ?? 0) <= 0) return false;
  notes[key]! -= 1;
  return true;
}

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
    does: (ctx, { n, by }) => {
      // The cow on the line, aboard, is sitting on the first brake the Devil goes to throw (mechanics/road/fights.ts).
      if (by !== null && foeOwn(ctx, by)?.role === "devil" && takesNote(ctx, "sitting")) ctx.port.emit("sitsOnIt", 0, { foe: by });
      else layDrag(ctx, n);
    },
    says: (n) => `adds ${n} Drag to your train`,
  },
  // With no such car, or another boarder there, he boards the car nearest it (T5 r1 finding 13).
  board: { does: board, says: (_n, car) => `climbs aboard ${FOE_CAR[car ?? "rear"]}, or the carriage nearest it`, names: (ctx, { car, by }) => boardsAt(ctx, car ?? "rear", by) },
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
    // T5 r1 finding 7: three seats learned the hook's price from "Strength +4" after it was paid. Who has the Strength, the
    // foe's own page and the fight say by name: the Hangman Express for his Hook Car, his widow for her two hooks, and
    // every Vulture for each of them (`keeps`).
    says: (_n, car) => `takes ${FOE_CAR[car ?? "rear"]}${car === "blocker" ? ", or your back one if none did," : ""} off the train and holds it until it falls, and each carriage it holds gives ${TRAIN_TUNING.hangmanStep} Strength`,
    names: (ctx, { car, by }) => foesCar(ctx, car ?? "rear", by),
  },
  pull: {
    does: (ctx) => {
      const flatcar = foesCar(ctx, "hardest", null);
      // Mabel, aboard, answers for Daisy the first time (mechanics/road/fights.ts).
      if (flatcar !== null && takesNote(ctx, "answers")) ctx.port.emit("answered", 0);
      else if (flatcar !== null) wreck(ctx, flatcar, "pull");
    },
    // With no car's hit last run the reach takes the front car, and says so (T4 r1 verifier, finding 9).
    says: () => `destroys ${FOE_CAR.hardest}`,
    names: (ctx) => foesCar(ctx, "hardest", null),
  },
  town: {
    does: town,
    // Its two shells, one for Daisy and one for the back carriage, are drawn apart (client/table.tsx `townChips`).
    hit: (_ctx, { n }) => ({ n, now: false }),
    // The Town's move is one word: the rule's number is read from the draft tuning, as an intent's words take no game.
    says: (n, _car, lands = n) => `builds a model out of its own health if fewer than ${numberWord(TRAIN_TUNING.townModels)} stand, and hits you and your back carriage for ${lands}`,
    names: (ctx) => foesCar(ctx, "rear", null),
  },
};

/** One in the way takes the carriages' single hits (aim.ts); one in the smoke hides its move (foes.ts `smoked`). */
export const FIRST_TRAITS: Readonly<Record<Extract<FoeTrait, "inWay" | "smoke" | "mends">, FoeTraitRow>> = {
  inWay: { says: () => "It stands in the way: your carriages hit it before any other foe. A card you play can reach past it." },
  mends: { says: () => "As it moves, it mends each model still standing, out of its own health." },
  smoke: { says: () => "It rides in the smoke: its next move is hidden until something hits it that turn." },
};
