// Two faults the compiler does not see, read out of the source of the shell and of what a new game's client starts from.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { expect, it } from "vitest";
import { skinCss, skinVars } from "../src/theme/css.ts";
import { tinySkin } from "./fixture/game.tsx";

const YARD = join(import.meta.dirname, "../../.."), SHELL = "packages/shell/src";
const read = (...dirs: readonly string[]) =>
  dirs.map((d) => join(YARD, d)).filter(existsSync).flatMap((d) => readdirSync(d, { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f) && !f.includes("node_modules")).map((f) => ({ file: relative(YARD, join(d, f)), text: readFileSync(join(d, f), "utf8") })));

// Bug (2026-12-03): a part returned before its useState, and a page with it after one without went blank ("Rendered more hooks
// than during the previous render").
it("no part of a page calls a hook after a return, which blanks the page", () => {
  const HOOK = /\buse(State|Effect|LayoutEffect|Memo|Ref|Callback|SyncExternalStore|Snap|Store|Tip|Parts|Viewport|Glide|FontsIn|GlyphTitle)\(/;
  const late = (text: string): readonly string[] =>
    text.split(/^(?:export )?function (?=[A-Z])/m).slice(1).flatMap((part) => {
      const lines = part.split(/^\}/m)[0]!.split("\n"), left = lines.findIndex((l) => /^ {2}(if \(.*\) )?return\b/.test(l));
      return left < 0 ? [] : lines.slice(left + 1).filter((l) => HOOK.test(l));
    });
  expect(late("export function Panel() {\n  if (shut) return null;\n  const [open] = useState(false);\n  return open;\n}\n")).toHaveLength(1);
  expect(read(SHELL, "harness/scaffold/client", "harness/ground").flatMap(({ file, text }) => late(text).map((l) => `${file}: ${l.trim()}`))).toEqual([]);
});

// A name the skin does not set draws nothing, or the browser's own: a colour, a size or a face goes missing on every game.
it("the shell reads no colour, size or face that no skin sets", () => {
  const files = read(SHELL), set = new Set([...Object.keys(skinVars(tinySkin)), ...files.flatMap(({ text }) => [...text.matchAll(/["'`\s{;(](--[a-z0-9-]+)["']?\s*:/g)].map((m) => m[1]!))]);
  expect(files.flatMap(({ file, text }) => [...text.matchAll(/var\((--[a-z0-9-]+)\)/g)].map((m) => m[1]!).filter((v) => !set.has(v) && !/^--(hp|rarity|game)-/.test(v)).map((v) => `${file}: ${v}`))).toEqual([]);
});

// Bug (ask T7-undo-look, 2026-12-11): UNDO with nothing to take back looked as if it could be pressed.
it("a control that cannot be pressed is drawn fainter than one that can", () => {
  const faint = [...skinCss(tinySkin).matchAll(/^button:disabled[^{]*\{[^}]*opacity: ([\d.]+)/gm)].map((m) => Number(m[1]));
  expect(Math.min(...faint)).toBeLessThan(1);
});
