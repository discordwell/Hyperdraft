// What the page sends before its title is what the title needs: a game's page draws its title before the libraries a
// fight is drawn with are here (app/later.ts), so nothing the page starts from may import them. The owner's line brings
// 60 to 90 KB a second and Pixi alone is a second of it (2026-12-22). Read from the imports themselves, so an import
// added in passing fails here and not on a player's line.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const YARD = resolve(import.meta.dirname, "../../..");
const SHELL = join(YARD, "packages/shell");

/** What a file takes with it when it loads: its imports and re-exports of values, none it fetches later (`import(…)`). */
export function takes(text: string): string[] {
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
function loadedWith(entry: string, read: (file: string) => string = (f) => readFileSync(f, "utf8")): Map<string, string> {
  const by = new Map<string, string>([[entry, ""]]);
  const next = [entry];
  for (let f = next.pop(); f !== undefined; f = next.pop()) {
    for (const from of takes(read(f))) {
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

describe("what loads before the title", () => {
  it("reads a file's imports as the build does", () => {
    expect(takes('import type { A } from "a";\nimport { type B } from "b";\nimport { c, type D } from "c";\nimport "d";\nexport { e } from "e";\nexport type { F } from "f";\nconst g = () => import("g");\n// import "h";\nimport i, {\n  j,\n} from "i";')).toEqual(["c", "d", "e", "i"]);
  });

  // Regression (2026-12-24, one game's lead): its title took what its starts are drawn with from a file the build makes, and this
  // read that file's own imports, three.js among them, as if the page loaded them.
  it("takes nothing of what makes a file the build makes", () => {
    const files: Readonly<Record<string, string>> = { "/g/index.tsx": 'import { WAYS } from "./ways.made.ts";\nimport { say } from "./say.ts";', "/g/ways.made.ts": 'import { ways } from "three";\nexport const WAYS = ways();', "/g/say.ts": 'import "react";' };
    expect([...loadedWith("/g/index.tsx", (f) => files[f]!).keys()].sort()).toEqual(["/g/index.tsx", "/g/say.ts", "/g/ways.made.ts", "react"]);
  });

  it("has the page's own start and its title", () => {
    const by = loadedWith(join(SHELL, "src/main.tsx"));
    for (const f of ["src/app/App.tsx", "src/app/Title.tsx", "src/stage/Stage.tsx", "src/ui/Tip.tsx"]) expect([...by.keys()]).toContain(join(SHELL, f));
  });

  /** The stage's canvas and what it draws with, in two dimensions or three; the wiki's pages and its search. */
  const LATE = /^pixi\.js|^three(?:\/|$)|stage\/canvas\.tsx$|shell\/src\/wiki\/(?:Panel|search|questions)\.tsx?$/;

  it("leaves the stage's canvas and the wiki for behind the title", () => {
    expect(lateIn(join(SHELL, "src/main.tsx"), LATE)).toEqual([]);
  });

  it.each(clients.map((c) => [relative(YARD, c), c]))("so does %s", (_, client) => {
    expect(lateIn(client, LATE)).toEqual([]);
  });

  // Regression (2026-12-24): two games took the first game's rules whole for the chassis they stand on, 28 KB packed that none of theirs ever runs.
  it.each(["delve", "beast", "only-skating"])("nor does %s's take the rooms of the first game (mechanics/src/chassis.ts is all a game with modules of its own needs)", (id) => {
    expect(lateIn(join(YARD, `games/${id}/client/index.tsx`), /^packages\/mechanics\/src\/(?:index|case\/(?:module|rooms\/index))\.ts$/)).toEqual([]);
  });

  it("nor does Only Skating's take its pages between two fights or what only a phone draws (client/between.ts brings them)", () => {
    expect(lateIn(join(YARD, "games/only-skating/client/index.tsx"), /^games\/only-skating\/client\/(?:between|views|shop|sellers|rest|stash|phone\/(?:pages|fight|line))\.tsx?$/)).toEqual([]);
  });

  // Regression (2026-12-22): a name read from Pelagic's figures in the beats, and one in the pages between fights, put
  // every figure (100 KB packed) back before the title, two hours after they had been put behind it.
  it("nor does Pelagic's take its figures, pictures, the pages between its fights or the fight's stage (client/later.tsx brings them)", () => {
    expect(lateIn(join(YARD, "games/pelagic/client/index.tsx"), /^games\/pelagic\/(?:skin\/(?:figures|pictures|places|theatre|roster)|client\/(?:deep|pages|story|drawn|fight|board\/stage))\.tsx?$/)).toEqual([]);
  });
});
