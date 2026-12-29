// The grounds of the book, which stand on a field of their own (Field.tsx) and are cut clear where the sky would be.
// Where one is not painted yet, the floor of its act stands there (places.tsx).

import { PLACES } from "./grounds.ts";

/** How one lies in its frame (sheet.ts `.b-ground`): as wide as that, and standing on its foot. */
export const ON_FOOT = { fit: "cover", at: "50% 100%" } as const;

export const GROUNDS: Readonly<Record<string, string>> = PLACES;
