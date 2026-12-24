// The figures drawn once in the sea's own light, each its picture (`node export-panels.mjs cast`): who stands in the
// paintings of the road, and every foe alone, as its page in the wiki and a lost run show it.

import type { Stills } from "../../../packages/shell/src/cinema/use-still.ts";

const FILES = Object.fromEntries(Object.entries(import.meta.glob<string>("./pictures/cast/*.webp", { eager: true, query: "?url", import: "default" })).map(([path, url]) => [path.slice(path.lastIndexOf("/") + 1, -5), url]));

/** Where the picture called `file` is. */
export const castUrl = (file: string): string | undefined => FILES[file];

/** The foes, for the shell's pages (game.ts `WikiParts.foes`): each is there from the start, and one and the same answer every time it is asked for, or a page draws itself without end. */
const FOES = new Map(Object.entries(FILES).filter(([file]) => file.startsWith("foe-")).map(([file, url]) => [file, { url }]));
const stills: Stills = { of: (key) => FOES.get(key) ?? "none", ask: () => () => {} };
export const foes = { stills, key: (foe: string): string => `foe-${foe}` };
