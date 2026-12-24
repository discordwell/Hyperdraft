// What a foe with `bottles` does (Doctor Sulfur): each turn, once the player's train has made its pass, it puts free
// bottles in the player's hand (content/bottles.ts), more of them the longer its show runs.
//
// - One drunk, a card played like any other, is an encore: it does this turn's act once more for each. A hit's times are so
//   many times over (`encoreAttack`, core `FoeRules.attack`), and so is what its `cure` gives, on its plate and as it lands.
// - One left it drinks itself, as its act ends (`drinks`), and has the word's Strength for each from then on. Left is each
//   one it handed out that was not drunk: held, discarded, burned, or with no room in the hand.
// - Drunk or left, a bottle is gone as the turn ends (`bottlesGo`): it is in no hand, no pile and on no carriage of a later turn.
//
// `fight.notes` keep `bottle:<card>`, the foe that handed out each one still to be drunk, and `encores:<foe>`, how many
// were drunk this turn. Both are over once it has drunk, and as it hands out the next.

import type { FoeAttack, SizedAttack } from "../../../../../packages/core/src/index.ts";
import type { FoeData, TrainCtx } from "../../types.ts";
import { foeOwn } from "../foes.ts";
import type { FoeWord, FoeWordRow, Said } from "./rows.ts";

const BOTTLE = "bottle:";
const encoresKey = (foe: number): string => `encores:${foe}`;

/** Whether a card is a bottle. */
export const isBottle = (ctx: TrainCtx, card: number): boolean => ctx.data(ctx.port.card(card).key)?.bottle === true;

/** What it hands out on a turn: the show's round for it, the last one from then on. */
const roundOf = ({ rounds, turns }: NonNullable<FoeData["bottles"]>, turn: number): readonly string[] => rounds[Math.min(rounds.length - 1, Math.floor((turn - 1) / turns))]!;

/** The bottles of a foe's still to be drunk: by the player, or by it. */
const leftBy = (ctx: TrainCtx, foe: number): number[] => Object.entries(ctx.s.fight.notes).flatMap(([k, by]) => (k.startsWith(BOTTLE) && by === foe ? [Number(k.slice(BOTTLE.length))] : []));
const encoresOf = (ctx: TrainCtx, foe: number): number => ctx.s.fight.notes[encoresKey(foe)] ?? 0;

/** A foe's show as it stands: how many times it does its act this turn, and how many of its bottles are still to be drunk. */
export type Show = { readonly foe: number; readonly times: number; readonly left: number };

/** The show of every foe that has one. */
export const showsOn = (ctx: TrainCtx): Show[] =>
  ctx.port.foes().flatMap((f) => (ctx.foe(f.key)?.bottles === undefined ? [] : [{ foe: f.uid, times: 1 + encoresOf(ctx, f.uid), left: leftBy(ctx, f.uid).length }]));

function over(ctx: TrainCtx, foe: number): void {
  for (const card of leftBy(ctx, foe)) delete ctx.s.fight.notes[`${BOTTLE}${card}`];
  delete ctx.s.fight.notes[encoresKey(foe)];
}

/** The fight with this turn's show over, for a reading of the turns to come: its encores and its bottles are none of theirs. */
export function showsOver(ctx: TrainCtx): void {
  for (const { foe } of showsOn(ctx)) over(ctx, foe);
}

/** The turn's bottles come to the hand. */
export function handsOut(ctx: TrainCtx): void {
  const { port, s } = ctx;
  for (const f of port.foes()) {
    const own = ctx.foe(f.key)?.bottles;
    if (own === undefined || port.over()) continue;
    over(ctx, f.uid);
    for (const key of roundOf(own, port.turn())) {
      const card = port.newCard(key);
      if (card === null) continue;
      s.fight.notes[`${BOTTLE}${card}`] = f.uid;
      port.emit("handsOut", 0, { card, foe: f.uid });
    }
  }
}

/** A bottle has been drunk: an encore from the foe that handed it out, or for a copy of one from whoever has a show. */
export function drunk(ctx: TrainCtx, card: number): void {
  const { notes } = ctx.s.fight;
  const foe = notes[`${BOTTLE}${card}`] ?? showsOn(ctx)[0]?.foe;
  delete notes[`${BOTTLE}${card}`];
  if (foe === undefined || foeOwn(ctx, foe) === null) return;
  notes[encoresKey(foe)] = encoresOf(ctx, foe) + 1;
  ctx.port.emit("encore", 1 + encoresOf(ctx, foe), { card, foe });
}

/** The player's turn is over: every bottle leaves the hand and the piles. */
export function bottlesGo(ctx: TrainCtx): void {
  const { port, s } = ctx;
  const handed = Object.keys(s.fight.notes).flatMap((k) => (k.startsWith(BOTTLE) ? [Number(k.slice(BOTTLE.length))] : []));
  const lie = [...port.hand().map((h) => h.uid), ...port.discarded()].filter((uid) => isBottle(ctx, uid));
  for (const uid of new Set([...lie, ...handed.filter((c) => port.inDrawPile(c))])) port.burn(uid);
}

/** Its attack with this turn's encores, or null for one that has none (core `FoeRules.attack`). */
export function encoreAttack(ctx: TrainCtx, foe: number, as: FoeAttack): SizedAttack | null {
  const more = encoresOf(ctx, foe);
  return more === 0 ? null : { ...as, times: as.times * (1 + more) };
}

const times = (ctx: TrainCtx, { by }: Said): number => (by === null ? 1 : 1 + encoresOf(ctx, by));
const left = (ctx: TrainCtx, { by }: Said): number => (by === null ? 0 : leftBy(ctx, by).length);

export const BOTTLE_WORDS: Readonly<Record<Extract<FoeWord, "cure" | "drinks">, FoeWordRow>> = {
  cure: {
    does: (ctx, said) => {
      if (said.by !== null) ctx.port.guard(said.by, said.n * times(ctx, said));
    },
    now: (ctx, said) => said.n * times(ctx, said),
    says: (n) => `gains ${n} Block`,
  },
  drinks: {
    does: (ctx, said) => {
      if (said.by === null) return;
      const n = left(ctx, said);
      over(ctx, said.by);
      if (n === 0) return;
      ctx.port.emit("swigs", n, { foe: said.by });
      ctx.port.strength(said.by, n * said.n);
    },
    now: (ctx, said) => said.n * left(ctx, said),
    says: (n) => (n === 0 ? "has no bottle left to drink" : `drinks the bottles you leave, for ${n} Strength`),
  },
};
