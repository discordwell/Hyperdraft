// The pattern check (checks.ts checkPatterns) reads an enemy's "What it does" as the screen prints each move. The
// wiki's pages link terms inside words ("Its <a>case</a>'s step") and draw symbols as glyphs with hidden names; read
// with every tag as a space, seven enemies and a Scene failed though their pages print every move (the trunk merge,
// 2026-12-07).

import { describe, expect, it } from "vitest";
import { sectionText } from "../src/checks.ts";

describe("a page section as plain text", () => {
  it("reads a term linked inside a word as the word, and a symbol drawn as a glyph by its name", () => {
    const html = `<h2>What it does</h2><p class="behaviour">Always opens with <span class="intent">Bar the Door: Its <a href="../glossary.html#t-case" class="kw">case</a>'s <a href="../glossary.html#t-step">step</a> asks 1 more</span>, then <span class="intent">Opens the <a class="kw kw-symbol"><svg viewBox="0 0 24 24"><use href="#g-book"></use></svg><span class="vh">Book</span></a>: Advance 1</span>.</p><p>Second.</p><h2>Cases</h2><p>Not this.</p>`;
    expect(sectionText(html, /<h2>What it does<\/h2>/)).toBe("Always opens with Bar the Door: Its case's step asks 1 more, then Opens the Book: Advance 1. Second.");
  });

  it("is null for a page without the heading", () => {
    expect(sectionText("<h2>Other</h2>", /<h2>What it does<\/h2>/)).toBeNull();
  });
});
