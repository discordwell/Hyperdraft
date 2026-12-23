// The words of the rules, for the shell to mark in every sentence and to explain.

import { TERM_WORDS } from "../content/words.ts";
import { NAMES } from "../content/names.ts";
import type { GameTerms } from "../../../packages/wiki/src/registry.ts";

export const terms: GameTerms = {
  game: "broadside",
  names: Object.values(NAMES),
  terms: Object.entries(TERM_WORDS).map(([id, t]) => ({ id, name: t.name, kind: "keyword" as const, forms: t.forms, short: t.short, page: [t.short], rules: [], makes: [], reads: [] })),
};
