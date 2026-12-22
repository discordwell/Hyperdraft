// Nothing in the shell's stage names a game (docs/yard/harness/X5-shell.md): it was copied out of the first game's
// client, and every word that named that game, its figures, its fight or its run went with the cut. The words are the
// census's (yard/notes/x5-shell.notes.md, "names the first game"), less the stage words any game uses (a pose, a scene,
// ink). An import from outside the shell's own package, or of a game's content or rules, fails too.

import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const SHELL = join(import.meta.dirname, "../..");
const ROOTS = ["src/stage", "test/stage"];

/** The first game's own words, from its census: its name, its people, its places, its turn and its look. */
const WORDS = [
  "noir",
  "four[- ]dollars",
  "augie",
  "drunk",
  "hunch",
  "grit",
  "casebook",
  "harrow",
  "ragman",
  "ragpicker",
  "big[ _]sal",
  "dunne",
  "peacoat",
  "hale",
  "sewer",
  "goon",
  "mugger",
  "bootlegger",
  "yard[ _]bull",
  "room ?9",
  "fence",
  "scry",
  "lamp",
  "rain",
  "tie",
  "pulp",
  "wine",
  "district",
  "office",
  "encounter",
  "enem(y|ies)",
  "detective",
  "bottle",
  "painting",
  "painted",
  "plate key",
  "waves?",
  "spend",
  "energy",
  "end turn",
];
const NAMES = new RegExp(`\\b(${WORDS.join("|")})\\b`, "i");

/** An import of anything but the shell's own files and the libraries it draws with. */
const IMPORT = /^\s*import\b[^"']*["']([^"']+)["']/;
const ALLOWED = (spec: string) => spec.startsWith(".") || ["react", "react-dom/client", "react-dom/server", "pixi.js", "pixi.js/browser", "vitest", "node:fs", "node:path"].includes(spec);

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [join(dir, e.name)] : []));
}

const ALL = ROOTS.flatMap((r) => files(join(SHELL, r)));

describe("the stage's copy", () => {
  it("names no game", () => {
    const hits: string[] = [];
    for (const f of ALL) {
      if (f.endsWith("names.test.ts")) continue;
      readFileSync(f, "utf8")
        .split("\n")
        .forEach((line, i) => {
          const m = NAMES.exec(line);
          if (m !== null) hits.push(`${relative(SHELL, f)}:${i + 1}: ${m[0]}`);
        });
    }
    expect(hits).toEqual([]);
  });

  it("imports only the shell's own files and the libraries it draws with", () => {
    const out: string[] = [];
    for (const f of ALL)
      readFileSync(f, "utf8")
        .split("\n")
        .forEach((line, i) => {
          const m = IMPORT.exec(line);
          if (m === null) return;
          const spec = m[1]!;
          const inside = spec.startsWith(".") ? !join(f, "..", spec).startsWith(join(SHELL, "../client")) : true;
          if (!ALLOWED(spec) || !inside) out.push(`${relative(SHELL, f)}:${i + 1}: ${spec}`);
        });
    expect(out).toEqual([]);
  });

  it("fails on a planted name and a planted import", () => {
    expect(NAMES.test("// Augie winds up")).toBe(true);
    expect(NAMES.test("const lamp = 1;")).toBe(true);
    expect(NAMES.test("a figure's pose in the scene, in ink")).toBe(false);
    expect(ALLOWED("@yard/content-noir")).toBe(false);
    expect(ALLOWED("@yard/core")).toBe(false);
  });
});
