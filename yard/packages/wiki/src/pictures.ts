// The wiki's pictures from the game's art run (L101: the wiki leads with pictures; W1 r1, looker-rules F1 and
// looker-screen 1: no page of the third game showed one). A page names each picture by its art key
// (`<img data-art="card/the_prize">`, html.ts `picture`). A game whose manifest names an art run has its finals
// (`<run>/final/<style>/card.the_prize.webp`): the build fills each key that has a final with its file, copied beside the
// site under `art/`, so the built site shows them wherever it is served. A key with no final is left for the game's
// client to fill (the first game's packages/client/scripts/wiki-art.ts), and its frame shows its drawn ground till then.
//
// A final counts only when its bytes are a picture (W1 r2, looker-first-timer 1: in a checkout whose art was never
// pulled every final is a Git LFS pointer, a few lines of text, and the build carried 25 of them as pictures). A pointer
// fills nothing; the build's report names how many there are and how to fetch them (`pointersIn`).

import { closeSync, existsSync, openSync, readSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";
import { rel } from "./site/html.ts";

/** The art run's finals: each final's name (`card.the_prize`, `char.beast_moth.idle`) to its file. */
export type Finals = ReadonlyMap<string, string>;

/** Where the built site keeps the finals it shows. */
export const ART_DIR = "art";

/** An art key as the art run names its final: `card/the_prize` is `card.the_prize`. */
export const finalName = (key: string): string => key.split("/").join(".");

const PICTURE = /\.(webp|png|jpe?g)$/;

/** What a file's first bytes say it is: a picture (PNG, WebP or JPEG), a Git LFS pointer, or something else. */
export function fileKind(path: string): "picture" | "pointer" | "other" {
  const fd = openSync(path, "r");
  const head = Buffer.alloc(48);
  try {
    readSync(fd, head, 0, head.length, 0);
  } finally {
    closeSync(fd);
  }
  if (head.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "picture";
  if (head.toString("latin1", 0, 4) === "RIFF" && head.toString("latin1", 8, 12) === "WEBP") return "picture";
  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return "picture";
  return head.toString("latin1").startsWith("version https://git-lfs") ? "pointer" : "other";
}

/** The picture files of an art run's style folder, each with its kind; none where the folder is missing. */
function finalFiles(dir: string): (readonly [string, string, ReturnType<typeof fileKind>])[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => PICTURE.test(f))
    .map((f) => [f.replace(PICTURE, ""), join(dir, f), fileKind(join(dir, f))] as const);
}

/** The finals in an art run's style folder that are pictures, by name; none where the folder is missing. */
export function finalsIn(dir: string): Finals {
  return new Map(finalFiles(dir).flatMap(([name, file, kind]) => (kind === "picture" ? [[name, file] as const] : [])));
}

/** The names of the finals in an art run's style folder that are Git LFS pointers, not pictures: art never pulled. */
export function pointersIn(dir: string): string[] {
  return finalFiles(dir).flatMap(([name, , kind]) => (kind === "pointer" ? [name] : []));
}

/** The build report's line on finals that are pointers: how many, and how to fetch them; none when there are none. */
export function pointersNote(pointers: readonly string[]): string | null {
  if (pointers.length === 0) return null;
  const n = pointers.length;
  if (n === 1) return "1 of the art run's finals is a Git LFS pointer, not a picture, so its frame shows no picture in this build. Fetch it with `git lfs pull` and build again.";
  return `${n} of the art run's finals are Git LFS pointers, not pictures, so their frames show no picture in this build. Fetch them with \`git lfs pull\` and build again.`;
}

/**
 * Fills each page's pictures that have a final: `src` from the page to `art/<file>`, the key kept. Returns the files the
 * site must carry, by their path in the site, each with the final it copies.
 */
export function fillPictures(files: Map<string, string>, finals: Finals): Map<string, string> {
  const art = new Map<string, string>();
  if (finals.size === 0) return art;
  for (const [path, html] of files) {
    if (!path.endsWith(".html") || !html.includes("data-art=")) continue;
    const up = rel(path, "");
    files.set(
      path,
      html.replace(/<img data-art="([^"]+)"/g, (all, key: string) => {
        const file = finals.get(finalName(key.replace(/&amp;/g, "&")));
        if (file === undefined) return all;
        const site = `${ART_DIR}/${basename(file)}`;
        art.set(site, file);
        return `<img src="${up}${site}" data-art="${key}"`;
      }),
    );
  }
  return art;
}
