// `pnpm yard balance --game <id>`: the balance read, the moment the owner says he played (BRIEF 5.23, 5.24; row
// B5.23-balance-read; harness/stop/balance.ts). His recorded runs of the game, each replayed through its engine: how far
// each got and where it ended, what he took most and never, the one line of play that did most of his damage and its
// share, how much of each fight's foes' moves were hidden when he ended his turn and whether he lifted one, the
// strongest test player on the same starts, named, with how the others did there (BRIEF 5.78), and what departs from
// the targets. A reading, never a gate; the next stop page draws the same parts under "Your play". It opens on a first
// screen of at most a dozen short lines, which the session gives him, and prints the rest under a rule below it
// (harness unit HR-C: he reads by eye and wants few words).
//
//   pnpm yard balance --game ID [--from DIR]... [--since ISO] [--no-reference] [--ids] [--json]
//
// --from DIR       also read this folder (repeatable); by default the play server's folder, playtests/runlogs and the
//                  folders `yard owner-runs` reads
// --since ISO      only the runs started at or after this time
// --no-reference   do not play the test players from each run's start
// --ids            the maintainer's text too: each run's id and build, the targets by id and the folders read. Without
//                  it the text is the owner's own, said to him as printed (the yard skill's row "He says he played").
// --json           the reading as data

import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { gameIds, readManifest } from "../../packages/core/node/manifest.ts";
import { balanceFolders, balanceText, readBalance } from "../stop/balance.ts";
import { shown } from "./owner-runs.ts";

export const about = "--game <id>: the balance read of the owner's recorded runs, in plain words (never a gate)";

const YARD = resolve(fileURLToPath(new URL("..", import.meta.url)), "..");

export async function main(argv: readonly string[]): Promise<number> {
  const { values } = parseArgs({
    args: [...argv],
    options: { game: { type: "string" }, from: { type: "string", multiple: true, default: [] }, since: { type: "string" }, "no-reference": { type: "boolean", default: false }, ids: { type: "boolean", default: false }, json: { type: "boolean", default: false } },
  });
  if (values.game === undefined || !gameIds().includes(values.game)) {
    console.error(`usage: pnpm yard balance --game ${gameIds().join("|")} [--from DIR]... [--since ISO] [--no-reference] [--ids] [--json]`);
    return 2;
  }
  const m = readManifest(values.game);
  const folders = [...(await balanceFolders(YARD)), ...values.from.map((d) => resolve(d))];
  const { gitCommit } = await import("../../packages/sim/src/index.ts");
  const read = await readBalance({ manifest: m, folders, shown: (f) => shown(YARD, f), since: values.since ?? null, reference: !values["no-reference"], commit: gitCommit() });
  if (read === null) {
    console.error(`yard balance: ${m.title} is not drawn by the shell; its people's runs are read by pnpm yard owner-runs --game ${m.id}`);
    return 2;
  }
  console.log(values.json ? JSON.stringify(read, null, 1) : balanceText(read, { ids: values.ids }));
  return 0;
}
