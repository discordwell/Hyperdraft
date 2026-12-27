// The two players of a whole run (packages/run/src/players.ts), who know nothing of clothes: they put on whatever they
// find, at once, and never stop before the mirror otherwise.

import type { Act, Pilots, Player, RunState } from "../../../packages/run/src/index.ts";
import { pilotsOf } from "../../../packages/run/src/index.ts";
import type { Mine } from "../content/index.ts";
import { book, game } from "../content/index.ts";

type S = RunState<Mine>;
const { places: _, ...plain } = book as typeof book & { readonly places?: unknown };
const kit = pilotsOf<Mine>(plain as typeof book, { legal: (s) => game.rules.legal(s).filter((a) => a.do !== "dress") });

const dressed = (player: Player<Mine>): Player<Mine> => (s: S) => {
  const [ask] = s.asks;
  if (ask?.ask !== "gear") return player(s);
  const wears = (a: Act<Mine>): boolean => a.do === "wear" && a.id === ask.found;
  return (game.rules.legal(s).find(wears) ?? { key: "done" }).key;
};

export const pilots: Pilots<Mine> = { looks: (seed) => dressed(kit.looks(seed)), knows: (seed) => dressed(kit.knows(seed)) };
