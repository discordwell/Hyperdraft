// The screen list as frames (the G2 architect, 2026-12-17; "Every line marked `ours` or `changed`
// has its screen, and a scripted frame that opens it, in the client's `facts.tsx`. A line marked `absent` has none").
// One entry for each line of bible/screens.json, by its table and its screen as the marks name them: the scripted frames
// (facts.tsx `script`) that open its screen, and what of it waits on a filed ask. delve's G2 is the worked example
// (games/delve/client/parity.ts). test/screens.test.tsx holds the table to the marks (every line, its mark) and to the
// script (every frame named is made, none missed); nothing else reads the marks.
//
// A frame id that ends in `*` names every frame whose id starts with what is before it: the plan's frames are named by
// the stop the run stands on (`run-1a`), which the seed the frames' run is played from decides (facts.tsx `PLAN_SEEDS`).

import { BOSSES_LATER } from "./acts.ts";
import { FRAME } from "./shape.tsx";

/** The first table's name in the marks. The table itself went with the old line of stages: `git show yard-before-out-2:yard/harness/reference/parity.json`. */
const REF = "yard/harness/reference/parity.json";

/** One line of the screen list: its table and screen (bible/screens.json's), its frames, and what waits on an ask. */
export type ParityLine = {
  readonly table: typeof REF;
  readonly screen: string;
  /** The frames that open its screen; empty only for a line marked absent. */
  readonly frames: readonly string[];
  /** A part of the screen the shell or the pack cannot hold yet: the filed ask it waits on, and what it is. */
  readonly waits?: readonly { readonly ask: string; readonly what: string }[];
};

export const PARITY: readonly ParityLine[] = [
  { table: REF, screen: "Title and character select", frames: ["title", "title-settings", "new-run", "title-credits"], waits: [{ ask: "G2-seed", what: "the run's seed, shown and entered on the new-run page" }] },
  { table: REF, screen: "Neow (run start)", frames: ["opening"] },
  { table: REF, screen: "Map", frames: ["run-*", "fight-map", FRAME.seam12, FRAME.runAct2, FRAME.seam23, FRAME.runAct3] },
  { table: REF, screen: "Top bar (every screen)", frames: ["fight", "run-*", FRAME.runAct2, FRAME.runAct3] },
  { table: REF, screen: "Combat", frames: ["fight", "cells", "caged", "boss", `encounter-${BOSSES_LATER.cases.director}`, FRAME.gate] },
  { table: REF, screen: "Card reward", frames: ["reward", FRAME.rewardRaised, FRAME.handRaised] },
  { table: REF, screen: "Combat rewards", frames: ["reward", "reward-trophy", "trophy-taken"] },
  { table: REF, screen: "Rest site", frames: ["study", "rest", FRAME.studyHeld], waits: [{ ask: "G2-ruth-flag", what: "Ruth held by the pack's own Act 2 midpoint; the fixture's flag stands in" }] },
  { table: REF, screen: "Merchant", frames: ["shop", FRAME.shopAct2] },
  // The Unknown room's optional step (ask A1-optional-steps) is the cage's bonus, drawn by his plate since A4 r1's fixer.
  { table: REF, screen: "Event (? room)", frames: ["encounter-beast_tenant", "encounter-beast_wish"] },
  { table: REF, screen: "Treasure", frames: ["stores"] },
  { table: REF, screen: "Boss relic choice", frames: [FRAME.bossTrophies], waits: [{ ask: "G2-boss-trophies", what: "each boss's own three trophies from its room; three of the pool's boss trophies, drawn by the run, stand in" }] },
  { table: REF, screen: "Deck view", frames: ["fight-deck", FRAME.deckRun, FRAME.deckRaised] },
  { table: REF, screen: "Death and victory", frames: ["ending-lost", "ending-lost-caged", "ending-won", FRAME.dayOne, FRAME.endCard] },
  { table: REF, screen: "Run history and compendium", frames: [FRAME.videos, FRAME.video, FRAME.book], waits: [{ ask: "G2-book-lines", what: "each thing's page in the Site's book, in the file's flat voice" }] },
];

/** Whether frame `id` is one `named` names: the id itself, or every id that starts with a name ending in `*`. */
export const names = (named: string, id: string): boolean => (named.endsWith("*") ? id.startsWith(named.slice(0, -1)) : id === named);
