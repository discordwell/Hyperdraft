// The people every run has met, whom its last night is about: five of them speak in the Courtroom, and five sleep at the
// top of the Incline. Each goes by one symbol, and the kit piece of that symbol gives theirs a start.

import type { NonEmpty, PersonId, PieceKind, Sym } from "@yard/core";
import { DOC, SORKIN_PERSON, TUESDAY } from "../../act1/people.ts";
import { IDA, NELL, ROSA } from "../../act2/people.ts";

type Person = { readonly who: PersonId; readonly name: string; readonly symbol: Sym; readonly piece: PieceKind };

const known = {
  nell: { who: NELL, name: "Nell Pacek", symbol: "boot", piece: "bell" },
  doc: { who: DOC, name: "Doc Hennessy", symbol: "lens", piece: "candle" },
  rosa: { who: ROSA, name: "Rosa Quill", symbol: "lips", piece: "chant" },
  sorkin: { who: SORKIN_PERSON, name: "Abe Sorkin", symbol: "key", piece: "chalk" },
  tuesday: { who: TUESDAY, name: "Old Tuesday", symbol: "key", piece: "chalk" },
  ida: { who: IDA, name: "Ida Pruitt", symbol: "book", piece: "book" },
} as const satisfies Readonly<Record<string, Person>>;
export type Known = keyof typeof known;

/** Five of them in the order they stand in, one to a symbol. */
export const five = <const K extends NonEmpty<Known>>(...ids: K): NonEmpty<Person & { readonly id: K[number] }> => ids.map((id) => ({ id, ...known[id] })) as unknown as NonEmpty<Person & { readonly id: K[number] }>;
