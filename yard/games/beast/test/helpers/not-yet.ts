// The kinds that are in the pack and in no room (content/undealt.ts), as the acts' tests ask for them.

import { UNDEALT } from "../../content/undealt.ts";

export const NOT_YET = UNDEALT;
/** Those of them an act has, by their ids. */
export const notYetIn = (act: 1 | 2 | 3): readonly string[] => NOT_YET.filter((id) => (act === 1 ? !/^beast_a\d_/.test(id) : id.startsWith(`beast_a${act}_`)));
