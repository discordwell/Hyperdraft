// What the page sends before its title is what the title needs: a game's page draws its title before the libraries a
// fight is drawn with are here (app/later.ts), so nothing the page starts from may import them. The owner's line brings
// 60 to 90 KB a second and Pixi alone is a second of it (2026-12-22). Read from the imports themselves, so an import
// added in passing fails here and not on a player's line.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { expect, it } from "vitest";

const YARD = resolve(import.meta.dirname, "../../..");
const SHELL = join(YARD, "packages/shell");

/** What a file takes with it when it loads: its imports and re-exports of values, none it fetches later (`import(…)`). */
function takes(text: string): string[] {
  const code = text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const named = [...code.matchAll(/^\s*(?:import|export)\s+(type\s+)?(?:([^"';()]*?)\s+from\s+)?["']([^"']+)["']/gm)];
  return named.flatMap(([, type, names, from]) => {
    const inner = /^\{([\s\S]*)\}$/.exec(names?.trim() ?? "")?.[1]?.split(",").map((n) => n.trim()).filter((n) => n !== "");
    const typesOnly = type !== undefined || (inner !== undefined && inner.length > 0 && inner.every((n) => n.startsWith("type ")));
    return typesOnly ? [] : [from!];
  });
}

/** A file the build runs, whose page gets what it exports and nothing of what makes it (node/made.ts). */
const MADE = /\.made\.ts$/;

/** Every file and library loaded with `entry`, each with the file that takes it. */
function loadedWith(entry: string): Map<string, string> {
  const by = new Map<string, string>([[entry, ""]]);
  const next = [entry];
  for (let f = next.pop(); f !== undefined; f = next.pop()) {
    for (const from of takes(readFileSync(f, "utf8"))) {
      const to = from.startsWith(".") ? resolve(dirname(f), from) : from;
      if (by.has(to)) continue;
      by.set(to, f);
      if (from.startsWith(".") && /\.tsx?$/.test(to) && !MADE.test(to)) next.push(to);
    }
  }
  return by;
}

/** How a file came to be loaded, from the entry down. */
function way(by: ReadonlyMap<string, string>, to: string): string {
  const files = [to];
  for (let f = by.get(to); f !== undefined && f !== ""; f = by.get(f)) files.unshift(f);
  return files.map((f) => (f.startsWith("/") ? relative(YARD, f) : f)).join(" > ");
}

/** The ways `entry` loads what `late` names. */
const lateIn = (entry: string, late: RegExp): string[] => {
  const by = loadedWith(entry);
  return [...by.keys()].filter((f) => late.test(f.startsWith("/") ? relative(YARD, f) : f)).map((f) => way(by, f));
};

const clients = readdirSync(join(YARD, "games")).map((id) => join(YARD, "games", id, "client/index.tsx")).filter(existsSync);

/** The stage's canvas and what it draws with, in two dimensions or three; the wiki's pages and its search. */
const LATE = /^pixi\.js|^three(?:\/|$)|stage\/canvas\.tsx$|shell\/src\/wiki\/(?:Panel|search|questions)\.tsx?$/;
const START = join(SHELL, "src/main.tsx");

it.each([START, ...clients].map((c) => [relative(YARD, c), c]))("the title does not wait for the stage, the wiki or 3D: %s", (_, entry) => {
  expect(lateIn(entry, LATE)).toEqual([]);
});

it("what this reads is what the page loads: its title is in it", () => {
  expect([...loadedWith(START).keys()]).toContain(join(SHELL, "src/app/Title.tsx"));
});

// Regression (2026-12-22): a name read from Pelagic's figures in the beats, and one in the pages between fights, put every
// figure (100 KB packed) back before the title, two hours after they had been put behind it. Each brings these by itself
// (client/later.tsx, client/between.ts).
it.each([
  ["pelagic", /^games\/pelagic\/(?:skin\/(?:figures|pictures|places|theatre|roster)|client\/(?:deep|pages|story|drawn|fight|board\/stage))\.tsx?$/],
  // What moves in the story's paintings: client/alive.tsx brings it once a painting is here.
  ["last-train", /^games\/last-train\/client\/alive\//],
  ["only-skating", /^games\/only-skating\/client\/(?:between|views|shop|sellers|rest|stash|phone\/(?:pages|fight|line))\.tsx?$/],
])("nor for what comes after it: %s", (id, late) => {
  expect(lateIn(join(YARD, `games/${id}/client/index.tsx`), late)).toEqual([]);
});
