// The game's own entries rule, run by the harness (ask T1-entries-check, 2026-12-10): a game that takes text or
// pictures under a share-alike licence keeps `<docs>/research/entries/entries.json`, and every entry its bible, pack,
// wiki or client names that the file lacks or marks other than usable fails. The harness names no licence and no site;
// a game with no entries file is not asked. A gate at the integration; `research.entries-list` lists the same before it
// (run.ts says why: an unsettled entry may be settled by the owner's reading).

import type { Check } from "../types.ts";
import { listVerdict } from "./run.ts";

const check: Check = {
  id: "research.entries",
  rows: [],
  gameRows: true,
  level: "data",
  cls: "gate",
  holds: { stage: true, for: "licence", why: "a share-alike entry not settled usable" },
  stages: ["F6"],
  plants: ["research.unsettled-entry", "research.unknown-entry"],
  run: (_game, ctx) => listVerdict("entries", check, ctx, true),
};

export default check;
