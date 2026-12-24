// The Little Bear (2026-12-22): in the cage it is a help, so it may be worth its place in there.

import type { Foe } from "./foe.ts";

export const bear: Foe = {
  says: () => "In the cage it hugs the one that pushes hardest, which then pushes half as hard.",
  more: ["It never hugs another Little Bear.", "However many bears are in there, one thing is hugged, and once.", "Of two that push as hard, it hugs the one that ran in first."],
  halves: (x) => x.caged.filter((c) => x.s.foes?.[c.uid]?.ask !== x.me.ask).reduce<(typeof x.caged)[number] | null>((most, c) => (most === null || c.push > most.push ? c : most), null)?.uid ?? null,
};
