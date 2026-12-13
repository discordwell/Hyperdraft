// The stop page's plants (harness/checks/stop/page.check.ts): a scratch repository under the check's own cache holding a
// run folder at stop 1 with its page, and its play copy in the repository's shared git folder, as a stage's end and the
// page stage leave them. Each plant spoils one thing of them.

import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Ctx } from "../../checks/types.ts";
import { copyFolderName, copyRecordPath } from "../../run/play-copy.ts";

/** A page whose first screen holds `words` words and whose links are `links`. */
export function pageOf(words: number, links: readonly string[] = ["#first"]): string {
  // The title's one word and each link's one, then the rest.
  const said = Array.from({ length: Math.max(0, words - 1 - links.length) }, (_, i) => `word${i}`).join(" ");
  return `<!doctype html><html><head><title>Stub: stop 1</title></head><body><header><h1>Stub</h1></header><main><section id="first"><p>${said}</p>${links.map((l) => `<a href="${l}">go</a>`).join("")}</section><details class="fold"><summary>More: 1 part.</summary><section id="more"><p>${said} ${said}</p></section></details></main></body></html>\n`;
}

/** A planted run folder for `ctx.gameId` at stop 1, its page `html`, its copy made unless `copy` is false. */
export function plantedStop(ctx: Ctx, plant: string, html: string, copy = true): Ctx {
  const repo = join(ctx.root, "loops", ".cache", "plants", plant);
  rmSync(repo, { recursive: true, force: true });
  mkdirSync(repo, { recursive: true });
  execFileSync("git", ["init", "-q", repo]);
  const runs = join(repo, "yard", "runs");
  const dir = join(runs, ctx.gameId);
  mkdirSync(join(dir, "stops", "1"), { recursive: true });
  writeFileSync(join(dir, "stops", "1", "index.html"), html);
  const folder = copyFolderName(ctx.gameId, 1);
  writeFileSync(copyRecordPath(dir, 1), `${JSON.stringify({ game: ctx.gameId, stop: 1, stage: "T7", commit: "0123456789abcdef0123456789abcdef01234567", lane: "graphics", built: "2026-12-11T00:00:00.000Z", folder, bytes: 0, imports: [] }, null, 2)}\n`);
  if (copy) {
    const out = join(repo, ".git", "yard", folder);
    mkdirSync(out, { recursive: true });
    writeFileSync(join(out, "index.html"), "<!doctype html><title>Stub</title><p>The game.</p>\n");
    writeFileSync(join(out, "play.json"), `${JSON.stringify({ name: "Stub", variants: [] })}\n`);
  }
  return { ...ctx, runs, stage: "T8", plant };
}
