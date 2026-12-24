// A foe whose train runs beside yours (types.ts `FoeData.beside`; the Devil at his table): your front places are beside it,
// so many of them, and only the carriages on those can hit it.
//
// - How many is one number in the fight's notes. It starts at the foe's own, is never under 1 and never more than the
//   places of your train.
// - Each Highball brings up one more, and a turn that ends without one drops one back. The lever's own moves it before
//   anything else of the turn's end, so what couples, runs and strikes then does it at the new number; a card's moves it at
//   once, before its pass, and the turn that ends has had its Highball.
// - Once a fight, as its turn comes at half its health or less, it makes no move: its train comes back along the whole of
//   yours, all your places are beside it, and what counts them is three turns off (`comesBack`).
// - A carriage that is not beside it does not touch it: no hit, no Flag, no Rattle, nothing off its Strength. What it would
//   have paid for those it keeps (`outOfReach`), and all else it does it does. Its card's Play line, where it does that
//   (acts.ts `doesPlayLine`), goes by its place too, the one it stood on for one just destroyed. What is played from the
//   hand, a fitting's hits and a carriage that burns up always reach.

import type { Act, Lever, TrainCtx, TrainState } from "../../types.ts";
import type { FoeTrait, FoeTraitRow, FoeWord, FoeWordRow } from "./rows.ts";
import { hitsForEach } from "./toll.ts";

/** What `fight.notes` calls the places beside the foe, once they have changed. */
export const BESIDE = "beside";
/** And that its train has come back along the whole of yours (`comesBack`). */
const CAME_BACK = "cameBack";

/** How many of your places are beside a foe now, from the front, or null where no foe's train runs beside yours. */
export function besideNow(ctx: TrainCtx): number | null {
  for (const f of ctx.port.foes()) {
    const own = ctx.foe(f.key)?.beside;
    if (own !== undefined) return Math.max(1, Math.min(ctx.s.flatcars, ctx.s.fight.notes[BESIDE] ?? own.n));
  }
  return null;
}

/** How many there are as the foe moves: in your turn, as it is if you only end it. */
export function besideThen(ctx: TrainCtx): number | null {
  const n = besideNow(ctx);
  return n === null || ctx.s.turn.ending !== null || ctx.s.turn.highballed > 0 ? n : Math.max(1, n - 1);
}

function moves(ctx: TrainCtx, by: 1 | -1): void {
  const n = besideNow(ctx);
  if (n === null) return;
  const to = Math.max(1, Math.min(ctx.s.flatcars, n + by));
  if (to === n) return;
  ctx.s.fight.notes[BESIDE] = to;
  ctx.port.emit("beside", to);
}

/** A Highball brings up one more. */
export const bringsUp = (ctx: TrainCtx): void => moves(ctx, 1);

/** The turn ends, with the lever here. */
export function besideAtEnd(ctx: TrainCtx, lever: Lever): void {
  if (lever !== "end") moves(ctx, 1);
  else if (ctx.s.turn.highballed === 0) moves(ctx, -1);
}

/** Does something and leaves the places beside a foe as they are: for turns that are only priced (value.ts), whose lever nobody pulls. */
export function besideStays(s: TrainState, does: () => void): void {
  const n = s.fight.notes[BESIDE];
  does();
  if (n === undefined) delete s.fight.notes[BESIDE];
  else s.fight.notes[BESIDE] = n;
}

/** The health at which it does. */
export const halfOf = (maxHp: number): number => Math.floor(maxHp / 2);

/**
 * Its turn has come at half its health or less: once a fight, in place of its move, its train comes back along the whole of
 * yours, and all your places are beside it. Its order then begins again after its first move, so what counts your places
 * is three turns off, whichever move this one stood for.
 */
export function comesBack(ctx: TrainCtx, foe: number): boolean {
  const { notes } = ctx.s.fight;
  const it = ctx.port.foes().find((f) => f.uid === foe);
  if (it === undefined || ctx.foe(it.key)?.beside === undefined || CAME_BACK in notes || it.hp > halfOf(it.maxHp)) return false;
  notes[CAME_BACK] = 1;
  notes[BESIDE] = ctx.s.flatcars;
  ctx.port.emit("comesBack", ctx.s.flatcars, { foe });
  ctx.port.goesOnFrom(foe, 1);
  return true;
}

/** Whether a carriage standing on this flatcar can touch the foes. */
export function reachesFoes(ctx: TrainCtx, flatcar: number): boolean {
  const n = besideNow(ctx);
  return n === null || flatcar <= n;
}

/** What an act does to a foe. */
const TO_A_FOE: ReadonlySet<Act["do"]> = new Set(["hit", "flag", "rattle", "strength", "throwOff"]);
/** Whether an act counts what the one before it took. */
const countsTaken = (a: Act): boolean => a.do === "hit" && (a.per === "took" || a.timesPer === "took" || a.doubles === "took" || a.equal?.of === "took");

/**
 * The acts of a carriage that can touch no foe: those to a foe are left out, and with them what is paid for nothing else (the
 * Heat of a Steam Hammer, the Cinders of an Ash Hopper, the carriage a Wrecking Crane destroys, the pass a Buffalo Gun sits
 * out). The same list where nothing in it is to a foe.
 */
export function outOfReach(acts: readonly Act[]): readonly Act[] {
  let missed = false;
  const left: Act[] = [];
  for (const a of acts) {
    const does = TO_A_FOE.has(a.do) ? null : without(a);
    missed ||= does !== a;
    if (does !== null) left.push(does);
    else if (countsTaken(a)) left.pop();
  }
  return missed ? left.filter((a) => a.do !== "sitOut" || a.who !== "self") : acts;
}

/** One act whose own acts can touch no foe: itself where none of them would, null where it is for nothing else. */
function without(a: Act): Act | null {
  switch (a.do) {
    case "if": {
      const other = a.else ?? [];
      const [then, no] = [outOfReach(a.then), outOfReach(other)];
      if (then === a.then && no === other) return a;
      return then.length + no.length === 0 ? null : { ...a, then, else: no };
    }
    case "spend":
    case "discard":
    case "destroy": {
      if (a.then === undefined) return a;
      const then = outOfReach(a.then);
      return then === a.then ? a : then.length === 0 ? null : { ...a, then };
    }
    case "burn": {
      const each = outOfReach(a.each);
      return each === a.each ? a : each.length === 0 ? null : { ...a, each };
    }
    default:
      return a;
  }
}

/** What it does at half its health, as its wiki page says it. */
const AT_HALF = "Once he is at half his health, he doesn't attack that turn. He drops back along your whole train, and all your carriages are beside him. His next dinner is three turns later.";

export const BESIDE_WORDS: Readonly<Record<Extract<FoeWord, "serve">, FoeWordRow>> = {
  // An empty place counts, and one that has just burned up.
  serve: hitsForEach((ctx) => besideThen(ctx) ?? 0, (n) => `hits you for ${n} for each of your places beside him, plus his Strength`),
};

export const BESIDE_TRAITS: Readonly<Record<Extract<FoeTrait, "beside">, FoeTraitRow>> = {
  beside: {
    now: (ctx, own) => ({ ...own, beside: { n: besideNow(ctx) ?? own.beside!.n, ...(CAME_BACK in ctx.s.fight.notes ? { back: true } : {}) } }),
    // Regression (a player's look, 2026-12-24): "Only they can hit him", and a card played hit him from all eight carriages.
    says: ({ beside }) => `Your front ${beside!.n === 1 ? "carriage is" : `${beside!.n} carriages are`} beside him, and your other carriages can't hit him. Cards you play always can.\nEach Highball brings up one more. A turn without a Highball drops one back.`,
    more: ({ beside }) => `The fight starts with ${beside!.n}, and there is always at least 1. A carriage that burns up hits him from anywhere.\n${AT_HALF}`,
  },
};
