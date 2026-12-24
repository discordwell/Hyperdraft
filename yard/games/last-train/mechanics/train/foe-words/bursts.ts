// A foe that feeds on the ash pan (types.ts `FoeData.bursts`): each Cinder in it is Strength of its own for as long as it
// lies there, it drops Cinders in itself (`ash`), and with too many there as its turn comes it bursts in place of its move.
//
// - `feed`: its Strength for the pan is what the pan holds now, and no more: read wherever the foes are settled and once
//   more as it acts, so what the lever has just dropped counts, and a burned or shuffled Cinder does not.
// - `burst` (the module's `foes.acts`): the health it loses is a loss of its own, no hit: no Block meets it and Flagged adds
//   nothing. The pan's Cinders go with it. The Strength it has gained by its moves stays.
// - How often it has burst, and the Strength the pan gives it, are the fight's notes, by the foe.
//
// Regression (played on paper and by the Block train of players/waiting.ts, 2026-12-24): it burst by its Strength, all of
// it, and lost that and the health for it; so it felled itself in front of a player who only waited.

import type { FoeData, TrainCtx } from "../../types.ts";
import type { FoeTrait, FoeTraitRow, FoeWord, FoeWordRow } from "./rows.ts";

type Bursts = NonNullable<FoeData["bursts"]>;
/** What `fight.notes` calls the Strength the pan gives a foe, and the times it has burst. */
const NOTE = { fed: (foe: number): string => `fed:${foe}`, burst: (foe: number): string => `burst:${foe}` } as const;

/** How it bursts now: at more Cinders each time it has. */
export const burstsNow = (own: Bursts, notes: Readonly<Record<string, number>>, foe: number): Bursts => ({ ...own, at: own.at + own.step * (notes[NOTE.burst(foe)] ?? 0) });

/** The foe that has burst in this fight, by its notes, or null. */
export const burstIn = (foes: readonly number[], notes: Readonly<Record<string, number>>): number | null => foes.find((foe) => (notes[NOTE.burst(foe)] ?? 0) > 0) ?? null;

/** What a foe has of its own, with the numbers that change in a fight as they are now. */
export function asNow(ctx: TrainCtx, kind: string, foe: number): FoeData | null {
  const own = ctx.foe(kind);
  return own?.bursts === undefined ? own : { ...own, bursts: burstsNow(own.bursts, ctx.s.fight.notes, foe) };
}

/** Each foe that bursts has 1 Strength for every Cinder in the ash pan. */
export function feed(ctx: TrainCtx): void {
  const { notes } = ctx.s.fight;
  for (const f of ctx.port.foes()) {
    if (ctx.foe(f.key)?.bursts === undefined) continue;
    const [pan, fed] = [ctx.port.pan(), notes[NOTE.fed(f.uid)] ?? 0];
    if (pan === fed) continue;
    notes[NOTE.fed(f.uid)] = pan;
    ctx.port.strength(f.uid, pan - fed);
  }
}

/** Its turn has come: whether it bursts in place of its move, and if so what comes of it. */
export function burst(ctx: TrainCtx, foe: number): boolean {
  const view = ctx.port.foes().find((f) => f.uid === foe);
  const own = view === undefined ? undefined : asNow(ctx, view.key, foe)?.bursts;
  if (own === undefined) return false;
  feed(ctx);
  const pan = ctx.port.pan();
  if (pan < own.at) return false;
  const { notes } = ctx.s.fight;
  notes[NOTE.burst(foe)] = (notes[NOTE.burst(foe)] ?? 0) + 1;
  ctx.port.emit("bursts", pan * own.per, { foe });
  ctx.port.pay(foe, pan * own.per);
  ctx.port.emptyPan();
  feed(ctx);
  return true;
}

export const BURST_WORDS: Readonly<Record<Extract<FoeWord, "ash">, FoeWordRow>> = {
  ash: {
    does: ({ port }, { n }) => port.drop(n),
    says: (n) => `drops ${n === 1 ? "a Cinder" : `${n} Cinders`} into your ash pan`,
  },
};

export const BURST_TRAITS: Readonly<Record<Extract<FoeTrait, "bursts">, FoeTraitRow>> = {
  bursts: {
    says: ({ bursts }) => `It has 1 Strength for each Cinder in your ash pan.\nWith ${bursts!.at} or more there on its turn, it bursts instead of attacking. It loses ${bursts!.per} health for each, and they are gone.`,
    more: ({ bursts }) => `Each time it bursts, it takes ${bursts!.step} more Cinders to burst again.`,
  },
};
