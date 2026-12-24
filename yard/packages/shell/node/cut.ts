// How a built game's scripts are cut into files. A game goes up several times a day, and on the owner's line, 60 to 90 KB
// a second, whatever lies in a file whose name changes with the build is fetched again each time (2026-12-23: 730 KB of
// scripts before a fight, all but React's anew for one card's words). So each file holds what changes together, and is
// named by what is in it and by nothing else: the scripts ask for each other by names that stay (Vite's import map, in
// the page itself), so a new file does not rename whoever asks for it.

import { join, sep } from "node:path";
import type { Rolldown } from "vite";

type Cut = Exclude<Rolldown.OutputOptions["codeSplitting"], boolean | undefined>;
type Group = NonNullable<Cut["groups"]>[number];

/** `entriesAware`: what only a part fetched later draws with stays with that part (pixi's renderers, one of which a browser runs), and what is too small for a request of its own goes with its neighbour. */
const library = (name: string, test: RegExp): Group => ({ name, test, priority: 6, entriesAware: true, entriesAwareMergeThreshold: 8_000 });

/** React, pixi and three, each by itself: they change with no build. What rolldown and Vite put into every build goes with the first of them. */
const LIBRARIES: Group[] = [
  { name: "react", test: /[\\/]node_modules[\\/](?:react|react-dom|scheduler)[\\/]|vite[\\/]preload-helper|rolldown[\\/]runtime/, priority: 9 },
  library("pixi", /[\\/]node_modules[\\/]pixi\.js[\\/]/),
  library("three", /[\\/]node_modules[\\/]three[\\/]/),
];

/**
 * What the page starts with, by how it changes: the rules engine, the shell, the game's own rules, what it says and holds
 * (its content, its words, its sounds), what its pages draw and play by code of their own, and those pages. Each takes what it
 * stands on with it, so an earlier one never asks a later one for anything. What is left is the page's own start (index.html
 * and src/main.tsx): a few KB, and new with every build (build-file.ts).
 */
export const firstPage = (yard: string): Group[] => {
  const within = (...folders: readonly string[]) => (id: string): boolean => folders.some((f) => id.startsWith(join(yard, f) + sep));
  const first = (name: string, priority: number, test: (id: string) => boolean): Group => ({ name, priority, test, tags: ["$initial"] });
  /** A game's folder a file lies in; null outside the games. */
  const folder = (id: string): string | null => (within("games")(id) ? id.slice(join(yard, "games", sep).length).split(sep)[1]! : null);
  return [
    first("engine", 5, within("packages/core", "packages/mechanics", "packages/protocol")),
    first("shell", 4, (id) => within("packages")(id) && !/[\\/]shell[\\/](?:index\.html|src[\\/]main\.tsx)/.test(id)),
    first("rules", 3, (id) => ["mechanics", "deals"].includes(folder(id) ?? "")),
    // The game's words are a module the build makes (terms.ts).
    first("content", 2, (id) => id === "\0yard-terms" || !["client", "skin", null].includes(folder(id))),
    // By the names a game gives those folders. In two games they are 184 of 356 KB of the pages' script and 115 of 434, and more
    // than half of the new builds leave them as they were (a game's lead, 2026-12-24).
    first("drawn", 1.5, (id) => folder(id) !== null && /[\\/]client[\\/](?:.*[\\/])?(?:audio|card-art|drawings|pictures)[\\/]/.test(id)),
    first("page", 1, (id) => folder(id) !== null),
  ];
};

/** The cut, for a build's `output.codeSplitting`. */
export const cutOf = (yard: string): Cut => ({ groups: [...LIBRARIES, ...firstPage(yard)] });

/** A file goes by its part's name alone: Vite's own names say which of the page's scripts ask for it. */
export const plainName = (chunk: Pick<Rolldown.PreRenderedChunk, "name">): string => `assets/${chunk.name.split("~")[0]}-[hash].js`;
