// The census's searching player (the fire census's T2), in a module of its own because it reads the file system: the
// fire census's other parts (coverage.ts) are imported by the bot, the metrics and the harness, which a browser build
// reaches, and a node import there turned the shell bench's and the stub frame's typecheck red (LN376, A3 r2). Only the
// fire census's command and its tests import this file.

import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Manifest } from "@yard/core";
import type { BotSpec } from "./task.ts";

/**
 * The census's searching player: T2, drafting by the run policy the pilot stage fitted for the game
 * (`games/<id>/players/run-policy.json`, as the harness's jobs read it) where one exists, else by the sim's own table.
 * By the first game's table, which weighs none of a later game's cards, T2 skipped every reward: the second game's
 * census laid no reward card in 800 whole runs (2026-12-12, the A3 r1 fixer).
 */
export function censusT2(m: Pick<Manifest, "id" | "root">): BotSpec {
  const own = join(m.root, "yard", "games", m.id, "players", "run-policy.json");
  return existsSync(own) ? { bot: "t2", policy: own } : { bot: "t2" };
}

