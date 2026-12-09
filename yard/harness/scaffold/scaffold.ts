// The game folder a new game starts with (docs/yard/harness/DESIGN.md 8.1; BUILD.md Y1): the manifest, the brief, the
// scaffold's pack and its test, and a TypeScript project for them. `pnpm yard new` writes it; nothing else does.
//
// Every file is written only where it is missing, so run again it changes nothing, and a file a stage has since
// changed is kept as the stage left it. Every path is from the repository's root and no file holds an absolute path.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { StopNo } from "../run/state.ts";

const HERE = import.meta.dirname;

/** A game's folder, from the repository's root. */
export const gameFolder = (id: string): string => `yard/games/${id}`;
/** A game's documents (DESIGN 8.2), from the repository's root. T1 writes them. */
export const docsFolder = (id: string): string => `docs/yard/${id}`;
/** A game's art run (DESIGN 7.1), from the repository's root. Its pictures are kept in Git LFS. */
export const artFolder = (id: string): string => `art-runs/yard-${id}`;

/** "four-dollars" -> "Four Dollars". */
export const titleOf = (id: string): string => id.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

const stopsText = (stops: readonly StopNo[]): string =>
  stops.length === 0 ? "none: each page is written and the next phase starts at once" : stops.length === 3 ? "the three default stops: the theme, Act 1, the finished game" : `only stop ${stops.join(", ")}`;

/** The manifest. Parts the game does not have yet (art, client, wiki, trace) are left out; the stage that builds one adds it. */
function manifest(id: string, title: string): string {
  const g = gameFolder(id);
  const m = {
    id,
    title,
    pack: { module: `${g}/content/index.ts`, export: "game" },
    docs: docsFolder(id),
    // The pack's tests and its TypeScript project are the gameplay lane's, beside the folders lanes.ts gives it. The
    // manifest is written by the stage that makes a part (T6 its art, W1 its wiki, the gameplay lane its story and
    // trace), so each of those lanes may write it; the theme phase runs one stage at a time.
    lanes: { gameplay: [`${g}/test/**`, `${g}/tsconfig.json`, `${g}/game.json`], graphics: [`${g}/game.json`], words: [`${g}/game.json`] },
  };
  return `${JSON.stringify(m, null, 2)}\n`;
}

function brief(id: string, title: string, theme: string, stops: readonly StopNo[], date: string): string {
  return [
    `# ${title}`,
    "",
    `Started by \`pnpm yard new\` on ${date}, from the owner's sentence:`,
    "",
    ...theme.split("\n").map((l) => `> ${l}`.trimEnd()),
    "",
    `Stops: ${stopsText(stops)}. The run is \`yard/runs/${id}/\`: its \`STATUS.md\` says where it stands, and \`pnpm yard advance --game ${id}\` moves it.`,
    "",
    "## This folder",
    "",
    "| Path | Holds | Written by |",
    "|---|---|---|",
    "| `game.json` | The manifest: where each part of the game is. Every command takes the game by `--game " + id + "`. | `yard new`; a stage that builds a part names it here |",
    "| `content/` | The pack. Until T4 and A3 replace it, the scaffold's stand-in, marked as such (`harness/scaffold/mark.ts`). | T4, A3, A4 |",
    "| `test/` | The pack's tests, run by `pnpm game`. | the gameplay lane |",
    "| `bible/` | `story.ts` (T2), `screens.json` (T2: the screen list marked against the parity tables), `plan.ts` (T4, from the mechanic's synthesis; the checks read it here), `rules.json` (A1). | T2, T4, A1 |",
    "| `mechanics/`, `examples/` | The mechanic module and its examples. | T4, A1 |",
    "| `players/`, `variants/` | The pilot's weights; the variants. | A2, F4 |",
    "| `client/` | The game's screens on the shell: T7 copies the client template here and names it as the manifest's `client`. The shell itself is the harness's: what it lacks is an ask to the harness naming its file. | the graphics lane |",
    "| `skin/`, `style/`, `art/`, `audio/` | The client's skin, the style's pose plan (`style/poses.json`), the art tables, the cue table. The style packet is with the documents, `style/packet-<style>.md`. | the graphics lane |",
    "| `wiki/` | The wiki's game data. | W1, F5 |",
    "",
    `The game's documents (its research, the story's drafts) are in \`${docsFolder(id)}/\`. Its pictures are in \`${artFolder(id)}/\`, kept in Git LFS.`,
    "",
  ].join("\n");
}

/** The pack's TypeScript project: `pnpm game --game <id>` typechecks it (loops/steps.ts forGame). */
// The game's plan (bible/plan.ts, which T4 writes and only the harness imports) and its modules are typechecked with
// the pack, so a plan's misnamed part is a type error before mechanic.contract reads it.
const TSCONFIG = `${JSON.stringify({ extends: "../../tsconfig.base.json", compilerOptions: { types: ["node"] }, include: ["content/**/*.ts", "mechanics/**/*.ts", "bible/**/*.ts", "test/**/*.ts"] }, null, 2)}\n`;

/** The files of a new game's folder, by path from the repository's root. */
export function gameFiles(o: { readonly id: string; readonly title: string; readonly theme: string; readonly stops: readonly StopNo[]; readonly date: string }): Readonly<Record<string, string>> {
  const g = gameFolder(o.id);
  return {
    [`${g}/game.json`]: manifest(o.id, o.title),
    [`${g}/brief.md`]: brief(o.id, o.title, o.theme, o.stops, o.date),
    [`${g}/tsconfig.json`]: TSCONFIG,
    // The two below are copied as they are: they import the engine by a path that is the same from either folder.
    [`${g}/content/index.ts`]: readFileSync(join(HERE, "content", "index.ts"), "utf8"),
    [`${g}/test/pack.test.ts`]: readFileSync(join(HERE, "test", "pack.test.ts"), "utf8"),
  };
}

export type Written = { readonly path: string; readonly state: "written" | "kept" | "kept, changed since" };

/** Writes each file that is missing. A file already there is kept, whatever it holds. */
export function writeFiles(repo: string, files: Readonly<Record<string, string>>): readonly Written[] {
  return Object.entries(files).map(([path, text]) => {
    const file = join(repo, path);
    if (existsSync(file)) return { path, state: readFileSync(file, "utf8") === text ? "kept" : "kept, changed since" };
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
    return { path, state: "written" };
  });
}
