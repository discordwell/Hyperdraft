// The wiki's frame stands in every game's client, the ones that are not on the shell too (src/wiki/frame/draw.ts). So it
// hangs on nothing of the shell's but a few small files that hang on nothing themselves, its types included: such a client's
// type checker would read whatever they lead to. And what it writes on the page is its own, for a game has sheets of its
// own over the same page: one had `[data-say]` for what its people say, and laid the ground of a speech bubble over every
// sign of the frame's (2026-12-24).

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { FRAME_CSS } from "../src/wiki/frame/css.ts";

const YARD = join(import.meta.dirname, "../../..");
const FRAME = join(YARD, "packages/shell/src/wiki/frame");
/** The shell's own hand to the frame: it takes what it wants of the shell. */
const OF_THE_SHELL = join(FRAME, "Frame.tsx");

const under = (dir: string): string[] => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? under(join(dir, f)) : [join(dir, f)]));
const FILES = under(FRAME).filter((f) => f !== OF_THE_SHELL);
/** What a file imports and exports again, a type's too, and what it fetches later. */
const importsOf = (file: string): string[] => [...readFileSync(file, "utf8").matchAll(/^(?:import|export)\b[^"'=(;]*\sfrom "([^"]+)"|^import "([^"]+)"|\bimport\("([^"]+)"\)/gm)].map((m) => (m[1] ?? m[2] ?? m[3])!);

function hangsOn(from: readonly string[]): { readonly files: readonly string[]; readonly packages: readonly string[] } {
  const files = new Set<string>(), packages = new Set<string>();
  const walk = (file: string): void => {
    if (files.has(file)) return;
    files.add(file);
    for (const x of importsOf(file)) {
      if (!x.startsWith(".")) packages.add(x);
      else walk(resolve(file, "..", x));
    }
  };
  from.forEach(walk);
  return { files: [...files], packages: [...packages] };
}

describe("the wiki's frame by itself", () => {
  const all = hangsOn(FILES);

  it("takes from outside its folder only these, and React", () => {
    expect(all.files.filter((f) => !existsSync(f))).toEqual([]);
    expect(all.packages).toEqual(["react"]);
    expect(all.files.filter((f) => !FILES.includes(f)).map((f) => relative(join(YARD, "packages"), f)).sort()).toEqual([
      "shell/src/layout/screens.ts",
      "shell/src/page.ts",
      "shell/src/theme/text.ts",
      "shell/src/ui/struck-out.tsx",
      "shell/src/wiki/ask-site.ts",
      "shell/src/wiki/lit-thing.ts",
      "shell/src/wiki/places.ts",
      "shell/src/wiki/room.ts",
      "shell/src/wiki/signs.tsx",
      "wiki/src/entries.ts",
      "wiki/src/find.ts",
    ]);
  });

  it("marks what is its own by names of its own", () => {
    /** Marks the whole page shares: the form, the kind of pointer, a region, a word that is explained, what a press does at once, which page of the wiki is open. */
    const shared = ["data-form", "data-input", "data-region", "data-term", "data-at-once", "data-wiki-page"];
    const marks = FILES.flatMap((f) => [...readFileSync(f, "utf8").matchAll(/\bdata-[a-z][a-z-]*/g)].map((m) => m[0]));
    expect([...new Set(marks)].filter((m) => !m.startsWith("data-wk-") && !shared.includes(m))).toEqual([]);
    expect(marks.filter((m) => m.startsWith("data-wk-")).length).toBeGreaterThan(10);
    const classes = new Set([...FRAME_CSS.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\{[^{}]*\}/g, "{}").matchAll(/\.([a-z][\w-]*)/g)].map((m) => m[1]!));
    expect([...classes].filter((c) => !/^wk(-|$)/.test(c))).toEqual([]);
  });

  // Regression (2026-12-24): a game draws every plain button of its pages as a ticket of its own, and "Let go" stood in the
  // ticket's own colour under the cards held. Such a rule leaves out what has a class.
  it("gives each of its buttons a class, so that no game's look for a plain button is laid on it", () => {
    const buttons = FILES.flatMap((f) => {
      const text = readFileSync(f, "utf8");
      return [...text.matchAll(/<button\b/g)].map((m) => text.slice(m.index, text.indexOf(">\n", m.index)));
    });
    expect(buttons.length).toBeGreaterThan(8);
    expect(buttons.filter((b) => !b.includes("className="))).toEqual([]);
  });
});
