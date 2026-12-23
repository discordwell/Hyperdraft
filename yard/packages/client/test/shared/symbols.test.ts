// The combat screen's symbol table (theme/symbols.ts): no symbol without a
// name and its tooltip's words, every template filled with no brace left, and
// every thing the observation names (a weapon, a status, a card symbol, every
// kind of intent part) drawn by one of them. That they look apart is checked
// in the browser (e2e/symbols.spec.ts), where they are drawn.

import { describe, expect, it } from "vitest";
import type { PartView } from "@yard/core";
import { STATUSES } from "@yard/core";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { symbolGlyphs } from "../../src/shared/theme/glyphs.ts";
import type { SymbolName } from "../../src/shared/theme/symbols.ts";
import { CARD_SYMBOL, HOW_SYMBOL, SHARED_MARKS, SLOTS, STATUS_SYMBOL, SYMBOLS, SYMBOL_NAMES, SYMBOL_PAGE, partSymbol, slots, words } from "../../src/shared/theme/symbols.ts";
import { Sym } from "../../src/shared/ui/Sym.tsx";
import { hasPage } from "../../src/shared/wiki/pages.ts";

const filled = (name: SymbolName) => words(name, Object.fromEntries(slots(name).map((k) => [k, k === "names" ? "1 Ragpicker" : 2])));

describe("the symbol table", () => {
  // The words table (2026-12-09) cut the line where the title says it: the same "{n} damage to you, before your Block."
  // under eight weapons' titles, a relic among the pay, the Log (chrome.words.json; BUILD-WORDS W7).
  const TITLE_ONLY = new Set<string>(["fist", "knife", "club", "hook", "bite", "bottle", "gun", "hatchet", "reach", "relic", "log"]);

  it("gives every symbol a name, a title and one line (or the title alone where it says it all), and fills every template", () => {
    for (const name of SYMBOL_NAMES) {
      const d = SYMBOLS[name];
      expect(d.name.trim(), name).not.toBe("");
      const w = filled(name);
      expect(w.title.trim(), name).not.toBe("");
      if (TITLE_ONLY.has(name)) expect(w.line, name).toBe("");
      else expect(w.line.trim(), name).not.toBe("");
      expect(`${w.title} ${w.line}`, name).not.toMatch(/[{}]/);
      // "A slight tooltip" (BRIEF 5.4): a title and one line, never a paragraph.
      expect(w.line.split(/\s+/).length, `${name}: ${w.line}`).toBeLessThanOrEqual(30);
    }
  });

  // Screen look 1, defect 10: arrive and flee were the same door with the arrow turned round, and arrive and again
  // the same door with a smudge in place of the arrow; read side by side at fight size they were taken for one
  // another. Two symbols that can stand in one slot never share a drawn part: each is its own object.
  it("never lets two symbols that stand in one slot share a drawn part", () => {
    const marks = new Set(SHARED_MARKS);
    const parts = (name: SymbolName): Set<string> => new Set((SYMBOLS[name].svg.match(/<(path|rect|circle|ellipse)\b[^>]*>/g) ?? []).filter((x) => !marks.has(x)));
    const shared: string[] = [];
    for (const [slot, names] of Object.entries(SLOTS))
      for (let i = 0; i < names.length; i++)
        for (let j = i + 1; j < names.length; j++) {
          const a = parts(names[i]!);
          const both = [...parts(names[j]!)].filter((x) => a.has(x));
          if (both.length > 0) shared.push(`${names[i]} and ${names[j]} (${slot}): ${both.join(" ")}`);
        }
    expect(shared).toEqual([]);
  });

  it("refuses to show a template with a name it was not given", () => {
    expect(() => words("hook")).toThrow(/\{n\}/);
    expect(words("hook", { n: 5 })).toEqual({ title: "Hook 5", line: "", page: "t:attack" });
  });

  it("has a page of the game's wiki for every symbol but the undo's and the log's", () => {
    const none = SYMBOL_NAMES.filter((n) => SYMBOL_PAGE[n] === null);
    expect(none).toEqual(["undo", "log"]);
    expect(SYMBOL_NAMES.filter((n) => SYMBOL_PAGE[n] !== null && !hasPage(SYMBOL_PAGE[n]))).toEqual([]);
  });

  it("draws every weapon, status and card symbol the observation names", () => {
    for (const s of Object.values(HOW_SYMBOL)) expect(SYMBOL_NAMES).toContain(s);
    for (const s of STATUSES) expect(SYMBOL_NAMES).toContain(STATUS_SYMBOL[s]);
    for (const [card, s] of Object.entries(CARD_SYMBOL)) {
      expect(SYMBOL_NAMES).toContain(s);
      // A card, a step tile and a tooltip draw the card's own silhouette (ui-v2 12.5).
      expect(SYMBOLS[s].svg).toContain(symbolGlyphs[card as keyof typeof symbolGlyphs].solid!);
    }
  });

  it("draws every kind of intent and on-fill part", () => {
    const parts: readonly PartView[] = [
      { part: "hit", how: "hook", hits: 1, perHit: 5, byThen: [] },
      { part: "hit", how: null, hits: 1, perHit: 5, byThen: [] },
      { part: "block", amount: 6, to: "self" },
      { part: "status", status: "exposed", stacks: 2, on: "you" },
      { part: "arrives", arrivals: [] },
      { part: "flees", who: "self", count: 1 },
      { part: "junk", card: "bruise" as never, name: "Bruise", to: "discard" },
      { part: "card", card: "jab" as never, name: "Jab" },
      { part: "drinks", n: 1 },
      { part: "advance", n: 1 },
      { part: "rewrite", step: "s" as never, name: "S", goals: [] },
      { part: "swap", actor: null, from: "a", to: "b" },
      { part: "call", arrivals: [] },
      { part: "flag", flag: "f" as never, meaning: "F." },
      { part: "reward", grant: { grant: "gold", amount: 10 }, says: "gold" },
      { part: "reward", grant: { grant: "card", tier: "normal" }, says: "a card" },
      { part: "heal", amount: 4 },
    ];
    const kinds = new Set(parts.map((p) => p.part));
    expect(kinds.size).toBe(15);
    for (const p of parts) expect(SYMBOL_NAMES, p.part).toContain(partSymbol(p));
  });

  it("puts every symbol a slot names in the table, and every symbol in at least one slot", () => {
    const inSlots = new Set(Object.values(SLOTS).flat());
    for (const n of inSlots) expect(SYMBOL_NAMES).toContain(n);
    expect(SYMBOL_NAMES.filter((n) => !inSlots.has(n))).toEqual([]);
  });

  it("draws a symbol with its accessible name, and the pulp copy under it in skin B", () => {
    const html = renderToStaticMarkup(createElement(Sym, { name: "exposed", size: 19, label: "Exposed 2" }));
    expect(html).toContain('aria-label="Exposed 2"');
    expect(html).toContain('role="img"');
    expect(html.match(/<circle/g)?.length).toBe(4);
    const bare = renderToStaticMarkup(createElement(Sym, { name: "exposed", size: 19 }));
    expect(bare).toContain('aria-hidden="true"');
  });
});
