// Every word a foe says to the train with its row, joined from the files of them; a word with no row, or two, fails to
// compile here. The join is made at the first look-up, as the acts' is (../table.ts).

import type { FoeCar } from "../../types.ts";
import { isFoeCar } from "./cars.ts";
import { FIRST_WORDS } from "./first.ts";
import { HURT_WORDS } from "./hurt.ts";
import { MOVE_WORDS } from "./move.ts";
import type { FoeWord, FoeWordRow } from "./rows.ts";
import { WRECK_WORDS } from "./wreck.ts";

let joined: Readonly<Record<FoeWord, FoeWordRow>> | null = null;
const table = (): Readonly<Record<FoeWord, FoeWordRow>> => (joined ??= { ...FIRST_WORDS, ...MOVE_WORDS, ...HURT_WORDS, ...WRECK_WORDS });

export const foeWordRow = (word: FoeWord): FoeWordRow => table()[word];

const NAMING: ReadonlySet<string> = new Set(["board", "light", "freeze"]);

/** An enemy's word as the train reads it (`TrainEnemyEv`), taken apart, or null for one it does not know. */
export function foeWordOf(ev: string): { readonly word: FoeWord; readonly car: FoeCar | null } | null {
  const [word, car] = ev.split(":") as [string, string | undefined];
  if (!Object.hasOwn(table(), word) || NAMING.has(word) !== (car !== undefined)) return null;
  if (car === undefined) return { word: word as FoeWord, car: null };
  return isFoeCar(car) ? { word: word as FoeWord, car } : null;
}

/** The words no row is written for yet. */
export const foeWordsNotBuilt = (): readonly string[] => Object.entries(table()).flatMap(([word, row]) => (row.unbuilt === true ? [word] : []));
