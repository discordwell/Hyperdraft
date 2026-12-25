// Every word a foe says to the train, and everything a foe has of its own, with its row, joined from the files of them; one
// with no row, or two, fails to compile here. The join is made at the first look-up, as the acts' is (../table.ts).

import type { FoeCar, FoeData, TrainCtx } from "../../types.ts";
import { BEHIND_TRAITS } from "./behind.ts";
import { BET_WORDS } from "./bets.ts";
import { BOTTLE_WORDS } from "./bottles.ts";
import { isFoeCar } from "./cars.ts";
import { BESIDE_TRAITS, BESIDE_WORDS } from "./beside.ts";
import { BURST_TRAITS, BURST_WORDS } from "./bursts.ts";
import { COPY_WORDS } from "./copies.ts";
import { FIRST_TRAITS, FIRST_WORDS } from "./first.ts";
import { HIT_WORDS, HURT_TRAITS } from "./hurt.ts";
import { MOON_TRAITS } from "./moon.ts";
import { MOVE_WORDS } from "./move.ts";
import { PAST_TRAITS } from "./past.ts";
import { ROUND_TRAITS } from "./round.ts";
import { SONG_TRAITS } from "./sings.ts";
import type { FoeTrait, FoeTraitRow, FoeWord, FoeWordRow } from "./rows.ts";
import { TOLL_WORDS } from "./toll.ts";
import { WRECK_TRAITS, WRECK_WORDS } from "./wreck.ts";

/** What each file holds, by the family that fills it: the foes' words, what they have of their own, and the words on a hit. */
const families = () => ({
  base: { foe: FIRST_WORDS, trait: FIRST_TRAITS },
  pass: { foe: MOVE_WORDS },
  hand: { foe: TOLL_WORDS },
  guard: { trait: HURT_TRAITS, hit: HIT_WORDS },
  load: { foe: WRECK_WORDS, trait: WRECK_TRAITS },
  ash: { foe: BURST_WORDS, trait: BURST_TRAITS },
  copy: { foe: COPY_WORDS },
  beside: { foe: BESIDE_WORDS, trait: BESIDE_TRAITS },
  bets: { foe: BET_WORDS },
  bottles: { foe: BOTTLE_WORDS },
  moon: { trait: MOON_TRAITS },
  round: { trait: ROUND_TRAITS },
  song: { trait: SONG_TRAITS },
  behind: { trait: BEHIND_TRAITS },
  past: { trait: PAST_TRAITS },
});

let joined: { readonly words: Readonly<Record<FoeWord, FoeWordRow>>; readonly traits: Readonly<Record<FoeTrait, FoeTraitRow>> } | null = null;
const table = () => (joined ??= { words: { ...FIRST_WORDS, ...MOVE_WORDS, ...TOLL_WORDS, ...WRECK_WORDS, ...BURST_WORDS, ...COPY_WORDS, ...BESIDE_WORDS, ...BET_WORDS, ...BOTTLE_WORDS }, traits: { ...FIRST_TRAITS, ...HURT_TRAITS, ...WRECK_TRAITS, ...BURST_TRAITS, ...BESIDE_TRAITS, ...MOON_TRAITS, ...ROUND_TRAITS, ...SONG_TRAITS, ...BEHIND_TRAITS, ...PAST_TRAITS } });

export const foeWordRow = (word: FoeWord): FoeWordRow => table().words[word];

const NAMING: ReadonlySet<string> = new Set(["board", "hook", "light", "freeze"]);

/** An enemy's word as the train reads it (`TrainEnemyEv`), taken apart, or null for one it does not know. */
export function foeWordOf(ev: string): { readonly word: FoeWord; readonly car: FoeCar | null } | null {
  const [word, car] = ev.split(":") as [string, string | undefined];
  if (!Object.hasOwn(table().words, word) || NAMING.has(word) !== (car !== undefined)) return null;
  if (car === undefined) return { word: word as FoeWord, car: null };
  return isFoeCar(car) ? { word: word as FoeWord, car } : null;
}

/** What a foe has of its own. */
export const traitsOf = (data: FoeData): FoeTrait[] => (Object.keys(table().traits) as FoeTrait[]).filter((t) => data[t] !== undefined);

/** What a foe has of its own, with the numbers that change in a fight as they are now. */
export function asNow(ctx: TrainCtx, kind: string, foe: number): FoeData | null {
  const own = ctx.foe(kind);
  return own === null ? null : traitsOf(own).reduce((d, t) => table().traits[t].now?.(ctx, d, foe) ?? d, own);
}

/** The rules of a foe's own, a sentence or two each: its badges' words. */
export const foeTraitsSay = (data: FoeData, nameOf: (foe: string) => string): string[] => traitsOf(data).map((t) => foeTraitSays(data, t, nameOf));
/** One of them alone. */
export const foeTraitSays = (data: FoeData, t: FoeTrait, nameOf: (foe: string) => string): string => table().traits[t].says(data, nameOf);

/** The same as its wiki page has them, each with the rest of its rule; where the badge says it in two lines, two of them. */
export const foeTraitsTell = (data: FoeData, nameOf: (foe: string) => string): string[] =>
  traitsOf(data).flatMap((t) => [table().traits[t].says(data, nameOf), table().traits[t].more?.(data) ?? []].flat().join(" ").split("\n"));
