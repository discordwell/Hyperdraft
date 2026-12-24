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

import type { FoeData, TrainCtx } from "../../types.ts";
import type { FoeTrait, FoeTraitRow } from "./rows.ts";

/** How many times a hit on this foe counts now, by what it has of its own: 1 on one with no moon behind it. */
export function lightOn(ctx: TrainCtx, foe: number, own: FoeData | null): number {
  const moon = own?.moon;
  const shown = moon === undefined ? null : ctx.port.shown(foe);
  return shown === null ? 1 : moon!.counts[shown % moon!.counts.length]!;
}

/** Whether what she does not use this turn is hers in the next: while a foe with the moon behind it stands. */
export const keepsAll = (ctx: TrainCtx): boolean => ctx.port.foes().some((f) => ctx.foe(f.key)?.moon !== undefined);

/** As her turn ends, the energy she has left waits for the next one. */
export function keepsEnergy(ctx: TrainCtx): void {
  if (keepsAll(ctx)) ctx.s.next.energy += ctx.port.energy();
}

/** The cards she would keep as her hand is now. */
const keptCards = (ctx: TrainCtx): number => ctx.port.hand().filter((h) => !h.cinder).length;

/** What the cards she keeps add to each hit of this foe: 0 on one with no moon behind it. */
export const harderFor = (ctx: TrainCtx, own: FoeData | null): number => (own?.moon === undefined ? 0 : own.moon.kept * keptCards(ctx));

/** What each card kept adds to his hit, as the sign of the hit says it too (client/table.tsx `enemyPlate`). */
export const keptLine = (n: number): string => `He hits ${n} harder for each card you keep.`;
const kept = (n: number): string => `You keep the energy and the cards you don't use for your next turn. ${keptLine(n)}`;
/** What each light says: of this turn, and of the next. */
const SAYS: Readonly<Record<number, string>> = {
  0: "The moon is dark: nothing can hurt him this turn. Next turn it is half full.",
  1: "Half moon: he takes your damage as it is. Next turn it is full, and he takes double.",
  2: "Full moon: he takes double damage. Next turn it is dark, and nothing can hurt him.",
};

export const MOON_TRAITS: Readonly<Record<Extract<FoeTrait, "moon">, FoeTraitRow>> = {
  moon: {
    now: (ctx, own, foe) => ({ ...own, moon: { ...own.moon!, now: lightOn(ctx, foe, own) } }),
    says: ({ moon }) =>
      moon!.now === undefined
        ? `The moon behind him goes dark, half and full, a turn each, and round again. In the dark nothing can hurt him, at half moon he takes your damage as it is, and at full moon he takes double.\n${kept(moon!.kept)}`
        : `${SAYS[moon!.now]!}\n${kept(moon!.kept)}`,
  },
};
