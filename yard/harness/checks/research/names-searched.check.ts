// T2's gate (gap HW-7, 2026-12-13): every name the story proposes, the game's title and every name and title of its
// bible, searched against existing works in five sources and judged (yard/tools/research/names.py, the research
// folder's names/searched.json). The fourth game's story referees found "Bob Wire" by hand, and the sixth's "Gristle the
// Cook": names of existing works the story had proposed, which no check read. The research's own proposed names are
// held at T1 by research.tags (names.py lint). A game's rows that name this check as their holder are held by it.

import type { Check } from "../types.ts";
import { searchedVerdict } from "./run.ts";

const check: Check = {
  id: "research.names-searched",
  rows: [],
  gameRows: true,
  level: "data",
  cls: "gate",
  holds: { stage: true, for: "maker", why: "a name not searched against other works" },
  stages: ["T2"],
  plants: ["research.unsearched-name"],
  run: (_game, ctx) => searchedVerdict(check, ctx),
};

export default check;
