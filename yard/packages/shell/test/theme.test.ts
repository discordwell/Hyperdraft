// The skins' rules (SPEC §9; game.ts `Skin`): no literal colour anywhere in the shell's sources, the client template or
// a game's client folder outside its skin files, so a palette is reset in a skin and no component; no custom property
// read that the skin does not define; and every token of a skin written into its stylesheet.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { skinCss, skinVars } from "../src/theme/css.ts";
import { tinySkin } from "./fixture/game.tsx";

const YARD = join(import.meta.dirname, "../../..");
const SHELL_SRC = join(YARD, "packages/shell/src");
const TEMPLATE = join(YARD, "harness/scaffold/client");
const GAMES = join(YARD, "games");

function files(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (f === "node_modules" || f === "dist") return [];
    return statSync(p).isDirectory() ? files(p) : /\.(ts|tsx)$/.test(f) ? [p] : [];
  });
}

/** A game's colours live in its skin files: a file named skin*, or any file in a folder named skin. */
const isSkinFile = (p: string): boolean => /(^|\/)skin[^/]*\.tsx?$/.test(p) || /(^|\/)skin\//.test(p);
/** A client's own tests, which are no page and may name the colour they look for. */
const isTest = (p: string): boolean => /\/client\/test\//.test(p);

/**
 * Every client folder the lint covers: the shell's sources, the template and each game's client that keeps skin files. A
 * game that draws its pages in a style sheet of its own (Broadside's) has no skin to reset.
 */
function clientFiles(): { readonly f: string; readonly rel: string; readonly text: string }[] {
  const games = existsSync(GAMES) ? readdirSync(GAMES).map((g) => join(GAMES, g, "client")) : [];
  return [SHELL_SRC, TEMPLATE, ...games].map(files).filter((fs, i) => i < 2 || fs.some((f) => isSkinFile(relative(YARD, f)))).flat().map((f) => ({ f, rel: relative(YARD, f), text: readFileSync(f, "utf8") }));
}

const COLOUR = /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![\w-])|\brgba?\(|\bhsla?\(/;
/** A colour by its name in a string or a style sheet; `red` with a comma or a brace after it is a value the code holds (`${red}`). */
const KEYWORD = /\b(?:color|background|fill|stroke|border(?:-[a-z]+)?|outline|accentColor|borderColor|backgroundColor)["']?\s*:\s*["'`]?[^;"'`}\n]*(?<![\w.-])(white|black|red|blue|green|yellow|orange|gr[ae]y|purple|pink|brown|navy|maroon|gold)\b(?!\s*[,}])/;

/** Every line of the client files outside skin files that matches `re`. */
function linesMatching(re: RegExp, fs = clientFiles()): string[] {
  return fs.filter((x) => !isSkinFile(x.rel) && !isTest(x.rel)).flatMap((x) => x.text.split("\n").flatMap((line, i) => (re.test(line) ? [`${x.rel}:${i + 1}: ${line.trim()}`] : [])));
}

describe("the skins' tokens", () => {
  it("keeps every colour literal in a skin file", () => {
    expect(linesMatching(COLOUR)).toEqual([]);
  });

  it("names no colour by keyword outside a skin file", () => {
    expect(linesMatching(KEYWORD)).toEqual([]);
  });

  it("finds a colour planted outside a skin file, and none in one", () => {
    const planted = [{ f: "x", rel: "games/x/client/views/Fight.tsx", text: 'const s = { color: "#ff0000" };' }];
    expect(linesMatching(COLOUR, planted)).toHaveLength(1);
    expect(linesMatching(COLOUR, [{ ...planted[0]!, rel: "games/x/client/skin.ts" }])).toEqual([]);
    expect(linesMatching(COLOUR, [{ ...planted[0]!, rel: "games/x/client/test/fight.test.tsx" }])).toEqual([]);
    expect(linesMatching(KEYWORD, [{ f: "x", rel: "a.tsx", text: 'style={{ background: "black" }}' }])).toHaveLength(1);
    // A colour of the skin's own by its name there is no keyword (the Beast's `PALETTE.pink`, 2026-12-22).
    expect(linesMatching(KEYWORD, [{ f: "x", rel: "a.tsx", text: "style={{ background: held ? PALETTE.pink : PALETTE.ink }}" }])).toEqual([]);
  });

  // A component reads its colours, sizes and faces through var(--...). A name the skin does not define would draw
  // nothing (or the browser's default), and a palette reset could never reach it.
  it("reads no custom property in the shell that the skin does not define", () => {
    const defined = new Set(Object.keys(skinVars(tinySkin)));
    const fs = files(SHELL_SRC).map((f) => ({ rel: relative(YARD, f), text: readFileSync(f, "utf8") }));
    const local = new Set<string>();
    for (const { text } of fs) for (const m of text.matchAll(/["'`\s{;(](--[a-z0-9-]+)["']?\s*:/g)) local.add(m[1]!);
    const bad = fs.flatMap(({ rel, text }) => [...text.matchAll(/var\((--[a-z0-9-]+)/g)].map((m) => m[1]!).filter((v) => !defined.has(v) && !local.has(v) && !/^--(hp|rarity|game)-/.test(v)).map((v) => `${rel}: ${v}`));
    expect(bad).toEqual([]);
  });

  it("writes every token of a skin into its stylesheet, the game's own as --game-*", () => {
    const css = skinCss(tinySkin);
    for (const [k, v] of Object.entries(skinVars(tinySkin))) expect(css, k).toContain(`${k}: ${v}`);
    expect(css).toContain(`--game-felt: ${tinySkin.game["felt"]}`);
    for (const owner of Object.keys(tinySkin.tokens.plate.health)) expect(css).toContain(`--hp-${owner}:`);
    expect(() => skinVars({ ...tinySkin, game: { "Not A Name": "x" } })).toThrow(/lower-case/);
  });

  it("prints a card's rules in one face wherever the card stands, for a skin that names it, and says nothing for one that does not", () => {
    const fonts = { ...tinySkin.fonts, faces: { ...tinySkin.fonts.faces, card: '"A Face", serif' } };
    expect(skinCss({ ...tinySkin, fonts })).toContain('.card-text { font-family: "A Face", serif; letter-spacing: normal; }');
    expect(skinCss(tinySkin)).not.toContain(".card-text");
  });
});

// Regression (ask T7-undo-look, the third game's slice, T7 r1): a disabled Undo kept its fill, its words and opacity 1
// and differed from a live one only by a faint dashed edge. A disabled control is drawn faded; one that holds a card
// keeps the card whole, since a card in reach is never veiled (screen.hand-veiled).
describe("a disabled control", () => {
  it("is drawn faded, unless it holds a card", () => {
    const css = skinCss(tinySkin);
    expect(css).toMatch(/button:disabled:not\(:has\(\[data-card\]\)\) \{ opacity: 0\.45; \}/);
    expect(css).toMatch(/button:disabled \{[^}]*opacity: 1;/);
  });
});
