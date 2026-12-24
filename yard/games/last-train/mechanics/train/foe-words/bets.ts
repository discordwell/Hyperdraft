// The word of a foe that bets: each turn she names a number, and it is hers or the player's.
//
// - Her first game is on damage. Her count is the health that damage has taken off her since she last moved: the opening
//   pass, the cards, the laid cards, the lever's pass and what burns up. What answers her own hit comes after she has
//   settled, so it counts for the next bet.
// - At two thirds of her health she changes the game, at once and whatever took her there (`changesGame`): a bet not met by
//   then is off, and from then on she bets on Block. Her count is the Block that stands as she moves. A bet she makes while
//   your turn is ending is counted as the next turn ends, and as this one does she does nothing: nobody could answer it.
// - Met, she pays: she loses as much health as she bet, hits nobody, and bets double. What she pays is no damage and can be
//   the last she has. Not met, she hits once for the bet, and starts again above where she last started (`startsAfter`),
//   as she does in her new game.
//
// `fight.notes` keep, by foe: `bet` what she bets now, `from` where she last started (both absent until she has settled
// once: her data's `first`), `mark` her health as she last settled, `block` once she bets on that, `made` how many bets
// she has made before this one, and `waits` the turn in whose end she made her first on Block.

import type { FoeData, FoeView, TrainCtx } from "../../types.ts";
import { foeOwn } from "../foes.ts";
import type { FoeWord, FoeWordRow, Said } from "./rows.ts";

const NOTE = { bet: (foe: number): string => `bet:${foe}`, from: (foe: number): string => `betFrom:${foe}`, mark: (foe: number): string => `betMark:${foe}`, block: (foe: number): string => `betBlock:${foe}`, made: (foe: number): string => `betsMade:${foe}`, waits: (foe: number): string => `betWaits:${foe}` } as const;

/** How far above her first bet she starts for each 1 more that her next start is above that one, as the foes' Strength presses (content/foes.ts `PRESS`): 2 more each time was held by the Block of a whole train for ever (test/waiting.test.ts). */
const PRESS = 6;
/** Where she starts once a bet from the start `from` or doubled from it has not been met. */
const startsAfter = ({ first, step }: NonNullable<FoeData["bets"]>, from: number): number => from + step + Math.floor((from - first) / PRESS);

/** What she bets on: that she won't be dealt so much damage, and from two thirds of her health on that she won't meet so much Block. */
export type BetOn = "damage" | "block";
/**
 * A bet as it stands: the `nth` of foe `foe`, what she bets (`n`) and on what, how many times her start that is (`chips`: 1, and twice as many
 * for each one met), how much of it there is (`count`), and what she bets next if it is met, which can be on Block already,
 * and if it is not. `last`: met, it costs her the last of her health. `turns`: on damage, so much more brings her to where she
 * changes the game and calls it off before it is met; 0 where she is there and it is met, so it still stands and is her last
 * on damage; null for one that can be met first, and on Block. `waits`: it was made as this turn ends, and is counted as the
 * next one does.
 */
export type Bet = { readonly foe: number; readonly nth: number; readonly on: BetOn; readonly n: number; readonly chips: number; readonly count: number; readonly met: { readonly on: BetOn; readonly n: number }; readonly missed: number; readonly last: boolean; readonly turns: number | null; readonly waits: boolean };

/** The health at which she changes the game. */
export const changesAt = (maxHp: number): number => Math.floor((2 * maxHp) / 3);

function betOf(ctx: TrainCtx, { uid: foe, hp, maxHp }: Pick<FoeView, "uid" | "hp" | "maxHp">, own: FoeData | null): Bet | null {
  if (own?.bets === undefined) return null;
  const { notes } = ctx.s.fight;
  const { first } = own.bets;
  const on = notes[NOTE.block(foe)] === undefined ? "damage" : "block";
  const n = notes[NOTE.bet(foe)] ?? first;
  const from = notes[NOTE.from(foe)] ?? first;
  const count = on === "block" ? ctx.port.block() : Math.max(0, (notes[NOTE.mark(foe)] ?? hp) - hp);
  const lacks = on === "block" ? 0 : Math.max(0, n - count);
  const left = hp - changesAt(maxHp);
  const missed = startsAfter(own.bets, from);
  // What she pays for one that is met can bring her there too.
  const met: Bet["met"] = on === "damage" && left - lacks <= n ? { on: "block", n: missed } : { on, n: 2 * n };
  return { foe, nth: 1 + (notes[NOTE.made(foe)] ?? 0), on, n, chips: n / from, count, met, missed, last: hp - lacks <= n, turns: on === "damage" && (left <= 0 || left < lacks) ? Math.max(0, left) : null, waits: notes[NOTE.waits(foe)] === ctx.port.turn() };
}

/** Every bet that stands. */
export const betsOn = (ctx: TrainCtx): Bet[] => ctx.port.foes().flatMap((f) => betOf(ctx, f, ctx.foe(f.key)) ?? []);

/** The bet of the foe that says the word, which only a foe that bets does. */
function herBet(ctx: TrainCtx, { by }: Said): Bet | null {
  const foe = ctx.port.foes().find((f) => f.uid === by);
  if (foe === undefined) return null;
  const bet = betOf(ctx, foe, foeOwn(ctx, foe.uid));
  if (bet === null) throw new Error(`a bet from foe ${foe.uid}, which has no bets`);
  return bet;
}

/** What she bets from now on; `from`: where she starts, where this is one. */
function names(ctx: TrainCtx, foe: number, n: number, from?: number): void {
  const { notes } = ctx.s.fight;
  notes[NOTE.bet(foe)] = n;
  if (from !== undefined) notes[NOTE.from(foe)] = from;
  notes[NOTE.made(foe)] = (notes[NOTE.made(foe)] ?? 0) + 1;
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

/** At two thirds of her health or less with a bet on damage that isn't met: that is off, and she starts again, on Block. Asked after each hit on a foe and after what she pays. */
export function changesGame(ctx: TrainCtx, uid: number): void {
  const foe = ctx.port.foes().find((f) => f.uid === uid);
  const bet = foe === undefined ? null : betOf(ctx, foe, ctx.foe(foe.key));
  if (foe === undefined || bet === null || bet.on === "block" || bet.count >= bet.n || foe.hp > changesAt(foe.maxHp)) return;
  // Told while the bet that is off still stands, as one that is settled is.
  ctx.port.emit("newGame", bet.missed, { foe: uid });
  ctx.s.fight.notes[NOTE.block(uid)] = 1;
  if (ctx.s.turn.ending !== null) ctx.s.fight.notes[NOTE.waits(uid)] = ctx.port.turn();
  names(ctx, uid, bet.missed, bet.missed);
}

function settles(ctx: TrainCtx, said: Said): void {
  const bet = herBet(ctx, said);
  if (bet === null || bet.waits) return;
  const { foe, n } = bet;
  const met = bet.count >= n;
  // Told while the count still stands, for whoever follows the events reads it off the notes.
  ctx.port.emit(met ? "betMet" : "betMissed", n, { foe });
  if (met) {
    // Where what she pays brings her to her new game, that takes this one's place at once.
    names(ctx, foe, 2 * n);
    ctx.port.pay(foe, n);
    mark(ctx, foe);
    changesGame(ctx, foe);
  } else {
    names(ctx, foe, bet.missed, bet.missed);
    mark(ctx, foe);
    ctx.port.foeHit(foe, n, []);
  }
}

const SAYS: Readonly<Record<BetOn, (n: number, lands: number) => string>> = {
  damage: (n, lands) => `bets ${n}. Deal her ${n} damage this turn, and she loses ${n} more and doesn't hit you; deal less, and she hits you for ${lands}`,
  block: (n, lands) => `bets ${n}. Have ${n} Block as your turn ends, and she loses ${n} health and doesn't hit you; have less, and she hits you for ${lands}`,
};

export const BET_WORDS: Readonly<Record<Extract<FoeWord, "bet">, FoeWordRow>> = {
  bet: {
    does: settles,
    now: (ctx, said) => herBet(ctx, said)?.n ?? said.n,
    hit: (ctx, said) => {
      const bet = herBet(ctx, said);
      return bet === null ? { n: 0, now: false } : { n: bet.n, now: !bet.waits && bet.count < bet.n, says: (lands) => SAYS[bet.on](bet.n, lands) };
    },
    says: (n, _car, lands = n) => SAYS.damage(n, lands),
  },
};
