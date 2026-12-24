// The determinism lint (bible part 3 section 2; tech-core rec 5): core/src may
// not use Math.random, Date or other clocks, floating-point division, float
// literals, rounding outside math.ts, sorts without a comparator, or Node and
// DOM globals; and core has no dependencies. TypeScript 7 has no compiler API,
// so this strips comments and strings with a small scanner and matches tokens.

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const CORE = join(import.meta.dirname, "..");
const SRC = join(CORE, "src");
/** The one file allowed to divide and round. */
const MATH_FILE = "math.ts";

/** What stands before a slash that opens a pattern. After a value (a name, a number, a closing bracket) a slash divides. */
const BEFORE_PATTERN = /(?:^|[(,=:[&|?{;>]|\breturn)\s*!*$/;

/** Replaces comments, patterns, string and template text with spaces, keeping line breaks and `${}` code. */
export function codeOnly(src: string): string {
  let out = "";
  let i = 0;
  const braceStack: ("code" | "template")[] = [];
  let mode: "code" | "line" | "block" | "single" | "double" | "template" | "pattern" = "code";
  let inClass = false;
  const blank = (c: string) => (c === "\n" ? "\n" : " ");
  while (i < src.length) {
    const c = src[i]!;
    const next = src[i + 1] ?? "";
    switch (mode) {
      case "code":
        if (c === "/" && next === "/") { mode = "line"; out += "  "; i += 2; continue; }
        if (c === "/" && next === "*") { mode = "block"; out += "  "; i += 2; continue; }
        if (c === "/" && BEFORE_PATTERN.test(out)) { mode = "pattern"; inClass = false; out += " "; break; }
        if (c === "'") { mode = "single"; out += " "; break; }
        if (c === '"') { mode = "double"; out += " "; break; }
        if (c === "`") { mode = "template"; out += " "; break; }
        if (c === "{") braceStack.push("code");
        if (c === "}") {
          const top = braceStack.pop();
          if (top === "template") { mode = "template"; out += " "; break; }
        }
        out += c;
        break;
      case "line":
        if (c === "\n") { mode = "code"; out += "\n"; } else out += " ";
        break;
      case "block":
        if (c === "*" && next === "/") { mode = "code"; out += "  "; i += 2; continue; }
        out += blank(c);
        break;
      case "single":
      case "double":
        if (c === "\\") { out += "  "; i += 2; continue; }
        if ((mode === "single" && c === "'") || (mode === "double" && c === '"')) mode = "code";
        out += blank(c);
        break;
      case "pattern":
        if (c === "\\") { out += "  "; i += 2; continue; }
        if (c === "[") inClass = true;
        if (c === "]") inClass = false;
        if (c === "/" && !inClass) mode = "code";
        out += blank(c);
        break;
      case "template":
        if (c === "\\") { out += "  "; i += 2; continue; }
        if (c === "`") { mode = "code"; out += " "; break; }
        if (c === "$" && next === "{") { braceStack.push("template"); mode = "code"; out += "  "; i += 2; continue; }
        out += blank(c);
        break;
    }
    i += 1;
  }
  return out;
}

type Rule = { readonly name: string; readonly pattern: RegExp; readonly exceptMath: boolean };

const RULES: readonly Rule[] = [
  { name: "Math.random", pattern: /\bMath\s*\.\s*random\b/, exceptMath: false },
  { name: "clock (Date, performance, process.hrtime)", pattern: /\b(Date|performance|hrtime)\b/, exceptMath: false },
  { name: "division (use math.ts idiv / mulBps)", pattern: /(?<![/*])\/(?![/*=])|\/=/, exceptMath: true },
  { name: "float literal (use integers or basis points)", pattern: /(?<![\w.])\d+\.\d+|(?<![\w.)\]])\.\d+\b|\d[eE]-\d/, exceptMath: false },
  { name: "rounding or float Math (only math.ts)", pattern: /\bMath\s*\.\s*(floor|ceil|round|trunc|pow|sqrt|log|exp|sin|cos|tan|atan2?|hypot|cbrt|fround)\b|\*\*/, exceptMath: true },
  { name: "sort without a comparator", pattern: /\.sort\s*\(\s*\)/, exceptMath: false },
  // core's tsconfig has lib es2023 and no types, so `process`, `window`, timers and the like
  // already fail the typecheck. globalThis is in es2023, so it is caught here.
  { name: "platform global", pattern: /\bglobalThis\b/, exceptMath: false },
  { name: "Node or package import", pattern: /\bfrom\s+(?!["']\.)["'][^"']*["']|\bimport\s*\(/, exceptMath: false },
];

/** Import specifiers survive as blanked strings, so the import rule reads the raw line. */
function violations(file: string, src: string): string[] {
  const code = codeOnly(src);
  const codeLines = code.split("\n");
  const rawLines = src.split("\n");
  const found: string[] = [];
  codeLines.forEach((line, n) => {
    for (const rule of RULES) {
      if (rule.exceptMath && file === MATH_FILE) continue;
      // Specifiers are blanked like any string, so an import line is checked raw.
      const isImport = rule.name === "Node or package import";
      if (isImport && !/\bfrom\b|\bimport\s*\(/.test(line)) continue;
      const text = isImport ? stripComment(rawLines[n] ?? "") : line;
      if (rule.pattern.test(text)) found.push(`${file}:${n + 1}: ${rule.name}: ${(rawLines[n] ?? "").trim()}`);
    }
  });
  return found;
}

function stripComment(line: string): string {
  const at = line.indexOf("//");
  return at === -1 ? line : line.slice(0, at);
}

function tsFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return tsFiles(path);
    return name.endsWith(".ts") ? [path] : [];
  });
}

describe("determinism lint", () => {
  it("core/src has no randomness, clocks, float math, unordered sorts or platform access", () => {
    const found = tsFiles(SRC).flatMap((path) => violations(relative(SRC, path), readFileSync(path, "utf8")));
    expect(found).toEqual([]);
  });

  it("core has no dependencies", () => {
    const pkg = JSON.parse(readFileSync(join(CORE, "package.json"), "utf8")) as Record<string, unknown>;
    for (const field of ["dependencies", "peerDependencies", "optionalDependencies"]) {
      const deps = pkg[field];
      expect(deps === undefined || Object.keys(deps as object).length === 0, `${field} must be empty`).toBe(true);
    }
  });

  // The lint must fail on the mistakes it exists for.
  it.each([
    ["const r = Math.random();", "Math.random"],
    ["const t = Date.now();", "clock"],
    ["const half = hp / 2;", "division"],
    ["x /= 2;", "division"],
    ["const half = (hp + block) / 2;", "division"],
    ["const half = hits[0]! / 2;", "division"],
    ["const half = s.search(/[/']/) / 2;", "division"],
    ["const exposed = dmg * 1.5;", "float literal"],
    ["const shaken = dmg * .75;", "float literal"],
    ["const d = Math.floor(dmg * 3);", "rounding"],
    ["const sq = n ** 2;", "rounding"],
    ["hand.sort();", "sort without a comparator"],
    ["const g = globalThis.foo;", "platform global"],
    ['import { readFileSync } from "node:fs";', "Node or package import"],
  ])("catches %s", (line, rule) => {
    expect(violations("engine/example.ts", line).join("\n")).toContain(rule);
  });

  it.each([
    ["// halve it: hp / 2", "a comment"],
    ['const s = "a/b 1.5";', "a string"],
    ["const s = `rng/${key}/${n}`;", "a template"],
    ['const s = meaning.replace(/^You have /, "");', "a pattern"],
    ["return !/[/'] 1.5/.test(s);", "a pattern with a slash and a quote in it"],
    ["const v = idiv(hp, 2) + mulBps(x, 15000);", "integer helpers"],
    ['import type { Seed } from "./ids.ts";', "a relative import"],
    ["hand.sort((a, b) => a.uid - b.uid);", "a sort with a comparator"],
  ])("allows %s (%s)", (line) => {
    expect(violations("engine/example.ts", line)).toEqual([]);
  });

  it("allows division and rounding in math.ts only", () => {
    expect(violations(MATH_FILE, "return Math.floor(a / b);")).toEqual([]);
  });
});
