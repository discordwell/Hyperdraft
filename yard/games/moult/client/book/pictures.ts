// The grounds of the book, which stand on a field of their own (Field.tsx) and are cut clear where the sky would be.
// Where one is not painted yet: the wood, for a place of the wood; the floor of its act, for the others (places.tsx).

import { PLACES } from "./grounds.ts";

export const GROUNDS: Readonly<Record<string, string>> = { ...Object.fromEntries(["hollow-beech", "fallen-oak", "sand-pit", "chalk-hole"].map((g) => [`ground/${g}`, PLACES["ground/hanger-wood"]!])), ...PLACES };
