// The word of a foe that bets on how much damage she will take (the owner, 2026-12-24: "Each turn she names a number. Deal at
// least that much damage and her attack misses. Deal less and it hits twice as hard.").
//
// - Her count is the health that damage has taken off her since she last moved: the opening pass, the cards, the laid cards,
//   the lever's pass and what burns up. What answers her own hit comes after she has settled, so it counts for the next bet.
// - Met, she pays: she loses as much health as she bet, hits nobody, and bets double. What she pays is no damage and can be
//   the last she has. Not met, she hits once for the bet, and starts again above where she last started (`startsAfter`).
//
// `fight.notes` keep, by foe: `bet` what she bets now, `from` where she last started (both absent until she has settled
// once: her data's `first`), and `mark` her health as she last settled.

import type { FoeData, TrainCtx } from "../../types.ts";
import { foeOwn } from "../foes.ts";
import type { FoeWord, FoeWordRow, Said } from "./rows.ts";

const NOTE = { bet: (foe: number): string => `bet:${foe}`, from: (foe: number): string => `betFrom:${foe}`, mark: (foe: number): string => `betMark:${foe}` } as const;

/** How far above her first bet she starts for each 1 more that her next start is above that one, as the foes' Strength presses (content/foes.ts `PRESS`): 2 more each time was held by the Block of a whole train for ever (test/waiting.test.ts). */
const PRESS = 6;
/** Where she starts once a bet from the start `from` or doubled from it has not been met. */
const startsAfter = ({ first, step }: NonNullable<FoeData["bets"]>, from: number): number => from + step + Math.floor((from - first) / PRESS);

/** A bet as it stands: what foe `foe` bets, how many times her start that is (`chips`: 1, and twice as many for each one met), the damage she has been dealt towards it, and what she bets next if it is met and if it is not. `last`: met, it costs her the last of her health. */
export type Bet = { readonly foe: number; readonly n: number; readonly chips: number; readonly dealt: number; readonly met: number; readonly missed: number; readonly last: boolean };

function betOf(ctx: TrainCtx, foe: number, hp: number, own: FoeData | null): Bet | null {
  if (own?.bets === undefined) return null;
  const { notes } = ctx.s.fight;
  const { first } = own.bets;
  const n = notes[NOTE.bet(foe)] ?? first;
  const from = notes[NOTE.from(foe)] ?? first;
  const dealt = Math.max(0, (notes[NOTE.mark(foe)] ?? hp) - hp);
  return { foe, n, chips: n / from, dealt, met: 2 * n, missed: startsAfter(own.bets, from), last: hp - Math.max(0, n - dealt) <= n };
}

/** Every bet that stands. */
export const betsOn = (ctx: TrainCtx): Bet[] => ctx.port.foes().flatMap((f) => betOf(ctx, f.uid, f.hp, ctx.foe(f.key)) ?? []);

/** The bet of the foe that says the word, which only a foe that bets does. */
function herBet(ctx: TrainCtx, { by }: Said): Bet | null {
  const foe = ctx.port.foes().find((f) => f.uid === by);
  if (foe === undefined) return null;
  const bet = betOf(ctx, foe.uid, foe.hp, foeOwn(ctx, foe.uid));
  if (bet === null) throw new Error(`a bet from foe ${foe.uid}, which has no bets`);
  return bet;
}

/** Her count starts again at the health she has. */
function mark(ctx: TrainCtx, foe: number): void {
  const hp = ctx.port.foes().find((f) => f.uid === foe)?.hp;
  if (hp !== undefined) ctx.s.fight.notes[NOTE.mark(foe)] = hp;
}

/** The fight starts: each foe that bets is marked before the first pass can touch her. */
export function betsOpen(ctx: TrainCtx): void {
  for (const f of ctx.port.foes()) if (ctx.foe(f.key)?.bets !== undefined) mark(ctx, f.uid);
}

function settles(ctx: TrainCtx, said: Said): void {
  const bet = herBet(ctx, said);
  if (bet === null) return;
  const { foe, n } = bet;
  const { notes } = ctx.s.fight;
  const met = bet.dealt >= n;
  // Told while the count still stands, for whoever follows the events reads it off the notes.
  ctx.port.emit(met ? "betMet" : "betMissed", n, { foe });
  if (met) {
    notes[NOTE.bet(foe)] = bet.met;
    ctx.port.pay(foe, n);
    mark(ctx, foe);
  } else {
    notes[NOTE.bet(foe)] = notes[NOTE.from(foe)] = bet.missed;
    mark(ctx, foe);
    ctx.port.foeHit(foe, n, []);
  }
}

export const BET_WORDS: Readonly<Record<Extract<FoeWord, "bet">, FoeWordRow>> = {
  bet: {
    does: settles,
    now: (ctx, said) => herBet(ctx, said)?.n ?? said.n,
    hit: (ctx, said) => {
      const bet = herBet(ctx, said);
      return bet === null ? { n: 0, now: false } : { n: bet.n, now: bet.dealt < bet.n };
    },
    says: (n, _car, lands = n) => `bets ${n}. Deal her ${n} damage this turn, and she loses ${n} more and doesn't hit you; deal less, and she hits you for ${lands}`,
  },
};
