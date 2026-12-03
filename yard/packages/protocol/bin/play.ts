// The text game: `pnpm play [--seed N] [--hard] [--json]`. Reads one command a
// line from stdin, prints the screen after each. With --json, prints the
// Observation and the named actions as one JSON line per state (for agents).
// Unit: protocol (U7).

import { noir } from "@yard/content-noir";
import { notImplemented } from "@yard/core";

export async function main(argv: readonly string[]): Promise<void> {
  void noir;
  notImplemented("play main");
}

await main(process.argv.slice(2));
