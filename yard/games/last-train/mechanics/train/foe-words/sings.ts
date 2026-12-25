// A foe that sings (types.ts `FoeData.sings`; the Night Riders): while its song lasts nothing fells it, and the song puts it
// back on its feet.
//
// - The song is one move of its order, the first time it shows it: from the pass that opens that turn until it makes the
//   move. A hit on it then leaves it 1 health at the least (`allBut1`, asked where a hit lands: strike.ts). One felled in a
//   turn before that stays down.
// - With 1 health left nothing more can be taken of it, so what the train aims by itself goes past it to another (`holdsOn`,
//   aim.ts), though never to a herd. A card may still be aimed at it, for whatever else the card does.
// - As it makes the move it is back at `health`, where it has less (`songEnds`). So what a train takes of it past that before
//   the song is over is lost, and the turn it sings in is one to couple and to Block in.
// - It owes nothing after that, however often its order comes round to the song.

import type { By, FoeData, TrainCtx } from "../../types.ts";
import type { FoeTrait, FoeTraitRow } from "./rows.ts";

/** What `fight.used` calls it that a foe has sung, and `turn.used` that a hit would have felled it as it did. */
const SUNG = (foe: number): string => `sung:${foe}`;
const HELD = (foe: number): string => `singsOn:${foe}`;

/** Whether a foe has a song still to sing. `own`: what it has of its own. */
const toSing = (ctx: TrainCtx, foe: number, own: FoeData | null): boolean => own?.sings !== undefined && ctx.s.fight.used[SUNG(foe)] === undefined;
/** Whether it is singing: it shows its song for the first time. */
export const singing = (ctx: TrainCtx, foe: number, own: FoeData | null): boolean => toSing(ctx, foe, own) && ctx.port.shown(foe) === own!.sings!.move - 1;

/** The foes with a song still to sing, by uid, and whether each is at it now: what the page puts beside them. */
export const songsToCome = (ctx: TrainCtx): Readonly<Record<string, boolean>> =>
  Object.fromEntries(ctx.port.foes().flatMap((f) => (toSing(ctx, f.uid, ctx.foe(f.key)) ? [[String(f.uid), singing(ctx, f.uid, ctx.foe(f.key))]] : [])));

const healthOf = (ctx: TrainCtx, foe: number): number => ctx.port.foes().find((f) => f.uid === foe)?.hp ?? 0;

/** The most a hit can take of a foe that sings; undefined of any other. */
export const allBut1 = (ctx: TrainCtx, foe: number, own: FoeData | null): number | undefined => (singing(ctx, foe, own) ? healthOf(ctx, foe) - 1 : undefined);

/** Whether it sings with no more than its last point of health: a hit takes nothing of it. */
export const holdsOn = (ctx: TrainCtx, f: { readonly uid: number; readonly key: string; readonly hp: number }): boolean => f.hp === 1 && singing(ctx, f.uid, ctx.foe(f.key));

/** A hit is about to land on a foe that sings (`TrainPort.hit`'s own arguments): the first in a turn that would fell it is told as such. */
export function singsOn(ctx: TrainCtx, foe: number, n: number, by: By): void {
  const { used } = ctx.s.turn;
  if (used[HELD(foe)] !== undefined || !ctx.port.fells(foe, n, by, true)) return;
  used[HELD(foe)] = 1;
  ctx.port.emit("singsOn", 0, { foe });
}

/** A foe makes its move: if that is its song, it is back at the health its song gives it, and has sung. */
export function songEnds(ctx: TrainCtx, foe: number): void {
  const at = ctx.port.foes().find((f) => f.uid === foe);
  const own = at === undefined ? null : ctx.foe(at.key);
  if (!singing(ctx, foe, own)) return;
  ctx.s.fight.used[SUNG(foe)] = 1;
  const { health } = own!.sings!;
  if (at!.hp >= health) return;
  ctx.port.emit("sung", health, { foe });
  ctx.port.mend(foe, health);
}

export const SONG_TRAITS: Readonly<Record<Extract<FoeTrait, "sings">, FoeTraitRow>> = {
  sings: {
    says: ({ sings }) => `Nothing fells it in the turn it first sings. Its song brings it back to ${sings!.health} health if it has less.`,
    more: ({ sings }) => `Bring it down to ${sings!.health} before that, use the turn it sings in for your train and your Block, and fell it in the next.`,
  },
};
