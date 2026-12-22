// Every word a foe says to the train, and everything a foe has of its own, with its row, joined from the files of them; one
// with no row, or two, fails to compile here. The join is made at the first look-up, as the acts' is (../table.ts).

import type { FoeCar, FoeData } from "../../types.ts";
import { isFoeCar } from "./cars.ts";
import { FIRST_TRAITS, FIRST_WORDS } from "./first.ts";
import { HIT_WORDS, HURT_TRAITS } from "./hurt.ts";
import { MOVE_WORDS } from "./move.ts";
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
});

let joined: { readonly words: Readonly<Record<FoeWord, FoeWordRow>>; readonly traits: Readonly<Record<FoeTrait, FoeTraitRow>> } | null = null;
const table = () => (joined ??= { words: { ...FIRST_WORDS, ...MOVE_WORDS, ...TOLL_WORDS, ...WRECK_WORDS }, traits: { ...FIRST_TRAITS, ...HURT_TRAITS, ...WRECK_TRAITS } });

export const foeWordRow = (word: FoeWord): FoeWordRow => table().words[word];

const NAMING: ReadonlySet<string> = new Set(["board", "light", "freeze"]);

/** An enemy's word as the train reads it (`TrainEnemyEv`), taken apart, or null for one it does not know. */
export function foeWordOf(ev: string): { readonly word: FoeWord; readonly car: FoeCar | null } | null {
  const [word, car] = ev.split(":") as [string, string | undefined];
  if (!Object.hasOwn(table().words, word) || NAMING.has(word) !== (car !== undefined)) return null;
  if (car === undefined) return { word: word as FoeWord, car: null };
  return isFoeCar(car) ? { word: word as FoeWord, car } : null;
}

/** What a foe has of its own. */
const traitsOf = (data: FoeData): FoeTrait[] => (Object.keys(table().traits) as FoeTrait[]).filter((t) => data[t] !== undefined);

/** The rules of a foe's own, a sentence or two each: its badges' words, and its wiki page's. */
export const foeTraitsSay = (data: FoeData, nameOf: (foe: string) => string): string[] => traitsOf(data).map((t) => table().traits[t].says(data, nameOf));

/** The first thing a foe has of its own that no row is written for yet, or null. */
export const traitToBuild = (data: FoeData): FoeTrait | null => traitsOf(data).find((t) => table().traits[t].unbuilt === true) ?? null;

/** The words and traits no row is written for yet, by family. Empty when the foes' part of the language is whole. */
export function foeWordsNotBuilt(): Readonly<Record<string, readonly string[]>> {
  const out: Record<string, string[]> = {};
  for (const [name, parts] of Object.entries(families())) {
    const left = Object.entries(parts as Readonly<Record<string, Readonly<Record<string, { readonly unbuilt?: true }>>>>).flatMap(([part, rows]) => Object.entries(rows).flatMap(([word, r]) => (r.unbuilt === true ? [`${part} ${word}`] : [])));
    if (left.length > 0) out[name] = left;
  }
  return out;
}
