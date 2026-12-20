// The wiki's pictures from the game's art run (L101: the wiki leads with pictures; W1 r1, looker-rules F1 and
// looker-screen 1: no page of the third game showed one). A page names each picture by its art key
// (`<img data-art="card/the_prize">`, html.ts `picture`). A game whose manifest names an art run has its finals
// (`<run>/final/<style>/card.the_prize.webp`): the build fills each key that has a final with its file, copied beside the
// site under `art/`, so the built site shows them wherever it is served. A key with no final is left for the game's
// client to fill (the first game's packages/client/scripts/wiki-art.ts), and its frame shows its drawn ground till then.

import { existsSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";
import { rel } from "./site/html.ts";

/** The art run's finals: each final's name (`card.the_prize`, `char.beast_moth.idle`) to its file. */
export type Finals = ReadonlyMap<string, string>;

/** Where the built site keeps the finals it shows. */
export const ART_DIR = "art";

/** An art key as the art run names its final: `card/the_prize` is `card.the_prize`. */
export const finalName = (key: string): string => key.split("/").join(".");

const PICTURE = /\.(webp|png|jpe?g)$/;

/** The finals in an art run's style folder, by name; none where the folder is missing. */
export function finalsIn(dir: string): Finals {
  if (!existsSync(dir)) return new Map();
  return new Map(
    readdirSync(dir)
      .filter((f) => PICTURE.test(f))
      .map((f) => [f.replace(PICTURE, ""), join(dir, f)] as const),
  );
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
