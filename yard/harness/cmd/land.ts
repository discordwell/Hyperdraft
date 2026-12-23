// `pnpm yard land --game <id> -m "<message>"`: a branch that many hands write in, and never breaks. What stands now in the
// game's folder is checked in a copy, joined with the newest of the branch, and only then does the branch move
// (harness/run/land.ts). Nobody's open files, index or half-made commit is touched.
//
//   --path <more>      another file or folder that lands with it, again for each; also one that git ignores (an art run),
//                      but for what git's other rules keep out of it
//   --hold <path>      a part of all that which stays as the branch has it: somebody has not finished it
//   --to <branch>      the branch it goes to, where that is not the one this checkout is on
//   --quick            types and build alone
//   --private <file>   words that must never be published, a line each; ~/.config/yard/private-words where none is named
//
// Exits 0 (landed, or nothing to land), or 1 (nothing moved, and it says why).

import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";

export const about = '--game <id> -m "<message>" [--path <more>] [--hold <path>] [--to <branch>] [--quick]: checks a snapshot of the game out of a checkout many hands write in, and only then moves the branch';

const WORDS = join(homedir(), ".config/yard/private-words");

export async function main(argv: readonly string[]): Promise<number> {
  const { values: v } = parseArgs({
    args: [...argv],
    options: { game: { type: "string" }, message: { type: "string", short: "m" }, path: { type: "string", multiple: true }, hold: { type: "string", multiple: true }, to: { type: "string" }, quick: { type: "boolean", default: false }, private: { type: "string" } },
  });
  const no = (why: string): number => (console.error(`yard land: ${why}`), 2);
  if (v.game === undefined || (v.message ?? "").trim() === "") return no(`usage: pnpm yard land ${about.split(":")[0]}`);
  // Loaded here and not above: it runs out of the checkout that others write in, and one of its own files may be half written.
  const loaded = await Promise.all([import("../../packages/core/node/manifest.ts"), import("../run/land.ts")]).catch((x: unknown) => {
    const at = /file:\/\/\S*?\/(yard\/\S+?):(\d+)/.exec(x instanceof Error ? (x.stack ?? "") : "");
    console.log(`NOT LANDED, nothing moved: \`yard land\` itself does not load${at === null ? "" : `, for ${at[1]} line ${at[2]}: somebody may be in the middle of it`}. ${x instanceof Error ? x.message : String(x)}`);
    return null;
  });
  if (loaded === null) return 1;
  const [{ ManifestError, readManifest }, { land, wordsIn }] = loaded;
  try {
    const list = v.private ?? (existsSync(WORDS) ? WORDS : null);
    if (list !== null && !existsSync(list)) return no(`there is no list ${list}`);
    const r = await land({
      root: readManifest(v.game).root,
      game: v.game,
      message: v.message!.trim(),
      paths: v.path ?? [],
      hold: v.hold ?? [],
      to: v.to ?? null,
      quick: v.quick,
      words: list === null ? null : wordsIn(readFileSync(list, "utf8")),
      say: (l) => console.log(l),
    });
    return r.why === null ? 0 : 1;
  } catch (e) {
    if (e instanceof ManifestError) return no(e.message);
    console.log(`NOT LANDED, nothing moved: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}
