// The people of Harrow who have a body of their own, by id: one file a person, sculpted with kit.ts after their painting.
// Whoever is not listed here is still drawn by noir-cast.ts from the one body they share.

import { bigSal } from "./big_sal.ts";
import { chorister } from "./chorister.ts";
import type { Person } from "./kit.ts";
import { ragman } from "./ragman.ts";
import { vail } from "./vail.ts";

export const PEOPLE: Readonly<Record<string, Person>> = { big_sal: bigSal, ragman, vail, chorister };
