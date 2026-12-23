// The screen list as frames (the G2 architect, 2026-12-12; "Every line marked `ours` or `changed`
// has its screen, and a scripted frame that opens it, in the client's `facts.tsx`. A line marked `absent` has none").
// One entry for each line of bible/screens.json, by its table and its screen as the marks name them: the scripted
// frames (facts.tsx `script`) that open its screen, and what of it waits on a filed ask. test/screens.test.tsx holds the
// table to the marks (every line, its mark) and to the script (every frame named is made, none missed); nothing
// else reads the marks.

import { FRAME } from "./shape.tsx";

/** The first table's name in the marks. The table itself went with the old line of stages: `git show yard-before-out-2:yard/harness/reference/parity.json`. */
const REF = "yard/harness/reference/parity.json";
const OWN = "docs/yard/delve/research/parity.json";

/** One line of the screen list: its table and screen (bible/screens.json's), its frames, and what waits on an ask. */
export type ParityLine = {
  readonly table: typeof REF | typeof OWN;
  readonly screen: string;
  /** The frames that open its screen; empty only for a line marked absent. */
  readonly frames: readonly string[];
  /** A part of the screen the shell or the pack cannot hold yet: the filed ask it waits on, and what it is. */
  readonly waits?: readonly { readonly ask: string; readonly what: string }[];
};

export const PARITY: readonly ParityLine[] = [
  // ---- the reference deckbuilder's table ----
  { table: REF, screen: "Title and character select", frames: ["title", "title-settings", "new-run"], waits: [{ ask: "G2-seed", what: "the run's seed, shown and entered on the new-run page" }] },
  { table: REF, screen: "Neow (run start)", frames: [FRAME.opening] },
  { table: REF, screen: "Map", frames: ["run", FRAME.runElite, FRAME.bossWay] },
  { table: REF, screen: "Top bar (every screen)", frames: [FRAME.barFull, FRAME.barKit], waits: [{ ask: "A1-bread", what: "bread, stone and lampstone in the pack" }] },
  { table: REF, screen: "Combat", frames: ["fight"] },
  { table: REF, screen: "Card reward", frames: ["reward", FRAME.rewardPeek] },
  { table: REF, screen: "Combat rewards", frames: ["reward", FRAME.rewardPaid, FRAME.rewardKeepsake] },
  { table: REF, screen: "Rest site", frames: [FRAME.rest, FRAME.restSit, FRAME.restBurn, FRAME.forgePeek], waits: [{ ask: "G2-house", what: "one thing built on the house an act" }] },
  { table: REF, screen: "Merchant", frames: [FRAME.trader] },
  // A4 r3 (2026-12-19; LN469, LN480): the map's events, drawn from a pool, each a page of choices; what one gave.
  { table: REF, screen: "Event (? room)", frames: [FRAME.piece, FRAME.bench, FRAME.cache] },
  { table: REF, screen: "Treasure", frames: [FRAME.cache] },
  { table: REF, screen: "Boss relic choice", frames: [FRAME.bossKeepsakes] },
  { table: REF, screen: "Deck view", frames: ["fight-deck", FRAME.deckRun, FRAME.deckPeek] },
  { table: REF, screen: "Death and victory", frames: ["ending-lost", FRAME.summary] },
  { table: REF, screen: "Run history and compendium", frames: [], waits: [{ ask: "G2-run-history", what: "the runs recorded on this device, replayed by act and depth" }] },
  // ---- the founder's table, the game's own ----
  { table: OWN, screen: "Starting a world", frames: ["new-run"], waits: [{ ask: "G2-seed", what: "a seed to share" }] },
  { table: OWN, screen: "First-time hints", frames: [FRAME.hintFight, FRAME.hintDig] },
  { table: OWN, screen: "The world, with its bar and meters", frames: [FRAME.barFull, "fight"] },
  { table: OWN, screen: "Inventory and its small grid", frames: [FRAME.deckRun] },
  { table: OWN, screen: "Crafting table and recipe book", frames: [FRAME.forgeAll] },
  { table: OWN, screen: "Furnace", frames: [] },
  { table: OWN, screen: "A chest", frames: [] },
  { table: OWN, screen: "Sleeping and the night", frames: [FRAME.rest, FRAME.restSlept] },
  { table: OWN, screen: "Death and respawn", frames: ["ending-lost"] },
  { table: OWN, screen: "Goals screen", frames: [] },
  { table: OWN, screen: "The map", frames: ["run"] },
  { table: OWN, screen: "Enchanting", frames: [] },
  { table: OWN, screen: "The anvil", frames: [FRAME.forgePeek, "reward-raised"] },
  { table: OWN, screen: "Trading", frames: [FRAME.trader] },
  { table: OWN, screen: "Smithing: the ladder's top step", frames: [FRAME.forgeRoots] },
  { table: OWN, screen: "Winning: the closing text and credits", frames: [FRAME.summary, FRAME.credits] },
  { table: OWN, screen: "Pause and statistics", frames: [FRAME.pause, FRAME.stats] },
];
