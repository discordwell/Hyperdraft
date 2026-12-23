// Plays the game in its real page and says where the page stops (pages-play.ts, beside this, has what is played and what
// fails). The page is built from one copy of the yard and its rules are read from that same copy, never from the folder
// others are working in: a page some minutes older than the rules it was held to was called a page that never ended (2026-12-23).
//
//   node games/moult/tools/pages.mjs [--commit HASH] --runs greedy:1-4,knows:1-4 --ends 1-3 --at 3 --minutes 20 [more: pages-play.ts]
//   node games/moult/tools/pages.mjs [--commit HASH] --into DIR      the copy, built, and nothing played: to be sent to other machines
//   node games/moult/tools/pages.mjs --with heard.ts --page [...]    another tool of this folder, in that copy
//   node games/moult/tools/pages.mjs --again FILE                    one failure once more, from the file it left
//
// Without --commit it is the folder as it stands. Exits 1 on a failure of the page's, 2 where it does not build.

import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { copyOut, installIn, snapshot } from "../../../harness/run/site-copy.ts";

const argv = process.argv.slice(2), root = resolve(import.meta.dirname, "../../../..");
const take = (name) => { const i = argv.indexOf(name); return i < 0 ? null : argv.splice(i, 2)[1]; };
const commit = take("--commit"), into = take("--into"), tool = take("--with") ?? "pages-play.ts", again = argv.indexOf("--again");
if (again >= 0) argv[again + 1] = resolve(argv[again + 1]);
const dir = into === null ? mkdtempSync(join(tmpdir(), "moult-pages-")) : resolve(into), yard = join(dir, "yard");
let code = 2;
try {
  copyOut(root, commit ?? snapshot(root, ["yard/games/moult"]), ["yard", "docs/yard"], dir);
  for (const g of readdirSync(join(yard, "games"))) if (g !== "moult") rmSync(join(yard, "games", g), { recursive: true });
  // What plays is today's, whatever commit is played.
  for (const f of ["pages-play.ts", tool]) cpSync(join(import.meta.dirname, f), join(yard, "games/moult/tools", f));
  installIn(yard);
  const built = spawnSync("pnpm", ["-s", "client:build", "--game", "moult"], { cwd: yard, encoding: "utf8", env: { ...process.env, YARD_AUDIO_CACHE: join(root, "yard/packages/client/node_modules/.cache/yard-audio") } });
  if (built.status !== 0) console.error(`it does not build:\n${`${built.stdout}\n${built.stderr}`.trim().split("\n").slice(-15).join("\n")}`);
  else code = into !== null ? 0 : spawnSync(process.execPath, [`games/moult/tools/${tool}`, ...argv], { cwd: yard, stdio: "inherit" }).status ?? 2;
} catch (x) {
  console.error(x instanceof Error ? x.message : String(x));
} finally {
  if (into === null) rmSync(dir, { recursive: true, force: true });
}
process.exit(code);
