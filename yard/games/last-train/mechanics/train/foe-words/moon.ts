// A foe with the moon behind it, which it turns down and up as one does a lamp (types.ts `FoeData.moon`; the Devil in the
// moon): dark, half, full, a turn each, and round again.
//
// - What a hit on it counts is read off the move it shows, and off nothing else, so the light changes as its move ends: her
//   next opening pass falls under the new one, and what the page says of a turn is read on the same light.
// - Every hit on it counts so many times: a card's, a carriage's, a fitting's, a burn-up's, a Cinder's (strike.ts). In the
//   dark it is no hit: nothing hears one, though Flagged and Rattled stick. The light comes first, and then Flagged.
// - While it stands, what she does not use is kept: the energy left after the lever is there on top of the next turn's
//   (`keepsEnergy`), and the hand stays (the module's `keepsHand`). So a turn in the dark is one to save, couple and build in.
// - Each card she keeps makes its hit harder (`harderFor`, the module's `foes.attack`). The hand is counted where the hit is
//   read, on its sign as where it lands: so the sign says it with every card still in hand, and falls as one is played or
//   laid. A Cinder counts nothing: it burns as her turn ends, and is never kept.
// - At half its health it puts the light out. The hit that would take it past half takes it to half and no further
//   (`toHalf`), and from there on the turn is a dark one, whatever still hits it: the rest of that card or pass, the lever's,
//   a burn-up, a Cinder. It makes the move it shows all the same, and then its night begins again (`putsOut`), which gives her
//   one turn in the dark whichever way she took it there. Put out in her turn, or as that ends, the next one is dark and half
//   moon the one after. Put out by the pass a turn opens with, before she has done anything in it, that turn is the dark one
//   (`alreadyDark`). It does so once in a fight, for nothing heals it: over half its health its cord is still to pull. So no
//   train takes all of it under one full moon.

import type { FoeData, TrainCtx } from "../../types.ts";
import { holdsNow } from "../holds.ts";
import { halfOf } from "./beside.ts";
import type { FoeTrait, FoeTraitRow } from "./rows.ts";

/** What `turn.used` calls it that a foe has put its light out in this turn. */
const OUT = (foe: number): string => `lampOut:${foe}`;
/** Whether it has: nothing hurts it until the turn is over, whatever move it shows. */
export const isOut = (s: TrainCtx["s"], foe: number): boolean => s.turn.used[OUT(foe)] !== undefined;

/** How many times a hit on this foe counts now, by what it has of its own: 1 on one with no moon behind it. */
export function lightOn(ctx: TrainCtx, foe: number, own: FoeData | null): number {
  const moon = own?.moon;
  if (moon !== undefined && isOut(ctx.s, foe)) return 0;
  const shown = moon === undefined ? null : ctx.port.shown(foe);
  return shown === null ? 1 : moon!.counts[shown % moon!.counts.length]!;
}

/** The light of the fight as it stands: what a hit on the foe with the moon behind it counts; null where none stands there. */
export function moonNow(ctx: TrainCtx): number | null {
  const by = ctx.port.foes().map((f) => ({ uid: f.uid, own: ctx.foe(f.key) })).find((f) => f.own?.moon !== undefined);
  return by === undefined ? null : lightOn(ctx, by.uid, by.own);
}

/** The most a hit can take of a foe with the moon behind it, down to half its health; undefined of any other, and of one that is there or under it. */
export function toHalf(ctx: TrainCtx, foe: number, own: FoeData | null): number | undefined {
  const it = own?.moon === undefined ? undefined : ctx.port.foes().find((f) => f.uid === foe);
  const left = it === undefined ? 0 : it.hp - halfOf(it.maxHp);
  return left > 0 ? left : undefined;
}

/** It is at half its health: the light is out for the rest of this turn, and the move after the one it shows is the first of its order. */
export function putsOut(ctx: TrainCtx, foe: number): void {
  ctx.s.turn.used[OUT(foe)] = 1;
  ctx.port.emit("lampOut", 0, { foe });
  ctx.port.goesOnFrom(foe, 0);
}

/**
 * Her turn has opened, and what she does in it is still to come: a light put out by then makes this turn the dark one, and the
 * half moon follows. Regression (a stranger's look, 2026-12-24): END TURN and the Highball both promised to take him to half,
 * and the pass after END TURN cost her two dark turns, the second with ten cards in hand and nothing to do, where the
 * Highball cost one.
 */
export function alreadyDark(ctx: TrainCtx): void {
  for (const { uid } of ctx.port.foes()) if (isOut(ctx.s, uid)) ctx.port.goesOnFrom(uid, 1);
}

/** Whether what she does not use this turn is hers in the next: while a foe with the moon behind it stands. */
export const keepsAll = (ctx: TrainCtx): boolean => ctx.port.foes().some((f) => ctx.foe(f.key)?.moon !== undefined);

/** Whether the energy she has left as her turn ends is hers in the next: by him, or by what holds (`keepEnergy`). */
export const energyStays = (ctx: TrainCtx): boolean => keepsAll(ctx) || holdsNow(ctx, "keepEnergy");

/** As her turn ends, the energy she has left waits for the next one. */
export function keepsEnergy(ctx: TrainCtx): void {
  if (energyStays(ctx)) ctx.s.next.energy += ctx.port.energy();
}

/** The cards she would keep as her hand is now. */
const keptCards = (ctx: TrainCtx): number => ctx.port.hand().filter((h) => !h.cinder).length;

/** What the cards she keeps add to each hit of this foe: 0 on one with no moon behind it. */
export const harderFor = (ctx: TrainCtx, own: FoeData | null): number => (own?.moon === undefined ? 0 : own.moon.kept * keptCards(ctx));

/** What each card kept adds to his hit, as the sign of the hit says it too (client/table.tsx `enemyPlate`). */
export const keptLine = (n: number): string => `He hits ${n} harder for each card you keep.`;
const kept = (n: number): string => `You keep the energy and the cards you don't use for your next turn. ${keptLine(n)}`;
/** What each light says of the turn it is there in, and of the one it comes in. */
const NOW: Readonly<Record<number, string>> = {
  0: "The moon is dark: nothing can hurt him this turn.",
  1: "Half moon: he takes your damage as it is.",
  2: "Full moon: he takes double damage.",
};
const NEXT: Readonly<Record<number, string>> = {
  0: "Next turn it is dark, and nothing can hurt him.",
  1: "Next turn it is half full.",
  2: "Next turn it is full, and he takes double.",
};
const WENT_OUT = "He put the moon out: nothing more can hurt him this turn.";
/** What he does at half his health, as his sign, his bar and his wiki page say it. */
export const AT_HALF = "At half his health he puts the moon out. Nothing more can hurt him, and your next turn is a dark one.";

export const MOON_TRAITS: Readonly<Record<Extract<FoeTrait, "moon">, FoeTraitRow>> = {
  moon: {
    now: (ctx, own, foe) => {
      const cord = isOut(ctx.s, foe) ? "pulled" : toHalf(ctx, foe, own) === undefined ? null : "held";
      // Not always the one after it in his order: he may be made to do his move again (foes.ts `doesAgain`).
      const next = ctx.port.next(foe), { counts } = own.moon!;
      return { ...own, moon: { ...own.moon!, now: lightOn(ctx, foe, own), ...(next === null ? {} : { then: counts[next % counts.length]! }), ...(cord === null ? {} : { cord }) } };
    },
    says: ({ moon }) => {
      const { now, then, cord, kept: n } = moon!;
      if (now === undefined) return `The moon behind him goes dark, half and full, a turn each, and round again. In the dark nothing can hurt him, at half moon he takes your damage as it is, and at full moon he takes double.\n${kept(n)}`;
      return `${cord === "pulled" ? WENT_OUT : NOW[now]!}${then === undefined ? "" : ` ${NEXT[then]!}`}\n${kept(n)}${cord === "held" ? `\n${AT_HALF}` : ""}`;
    },
    more: () => AT_HALF,
  },
};
