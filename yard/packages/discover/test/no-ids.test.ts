// The tool must not know the game it plays: no id or name of a card, relic, enemy, status, case, lead, flag or person
// of any content package appears anywhere in its code, comments included.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Content } from "@yard/core";
import { STATUSES } from "@yard/core";
import { noir } from "@yard/content-noir";
import { plantGame } from "@yard/content-plant";
import { probeGame } from "@yard/content-probe";

const ROOT = join(import.meta.dirname, "..");

function sourceFiles(): string[] {
  return ["src", "bin"].flatMap((dir) => readdirSync(join(ROOT, dir)).filter((f) => f.endsWith(".ts")).map((f) => join(ROOT, dir, f)));
}

/** Every id and display name the content defines, lower case. */
function contentWords(content: Content): string[] {
  const out = new Set<string>();
  for (const table of [content.cards, content.relics, content.enemies, content.cases, content.leads, content.flags, content.people]) {
    for (const def of Object.values(table) as { id: string; name?: string }[]) {
      out.add(def.id.toLowerCase());
      if (def.name !== undefined) out.add(def.name.toLowerCase());
    }
  }
  for (const c of Object.values(content.cases)) for (const e of c.enemies) if (e.cast !== null && e.cast.cast === "fixed") out.add(e.cast.name.toLowerCase());
  return [...out];
}

function found(words: readonly string[], text: string): string[] {
  const lower = text.toLowerCase();
  return words.filter((w) => new RegExp(`(?<![a-z0-9_])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z0-9_])`).test(lower));
}

describe("the discovery tool knows no game", () => {
  const files = sourceFiles();
  const texts = files.map((f) => ({ f, text: readFileSync(f, "utf8") }));

  it("reads its own source", () => {
    expect(files.length).toBeGreaterThan(10);
  });

  it("names no card, relic, enemy, case, lead, flag or person of the noir game", () => {
    const words = contentWords(noir.content);
    expect(words.length).toBeGreaterThan(300);
    for (const { f, text } of texts) expect(found(words, text), f).toEqual([]);
  });

  it("names no status", () => {
    for (const { f, text } of texts) expect(found(STATUSES, text), f).toEqual([]);
  });

  it("names nothing of the planted game", () => {
    const words = contentWords(plantGame(1).game.content);
    for (const { f, text } of texts) expect(found(words, text), f).toEqual([]);
  });

  it("names nothing of the probe game", () => {
    const words = contentWords(probeGame(1).game.content);
    expect(words.length).toBeGreaterThan(20);
    for (const { f, text } of texts) expect(found(words, text), f).toEqual([]);
  });

  it("the check itself catches a planted name", () => {
    const words = contentWords(noir.content);
    const card = Object.values(noir.content.cards)[0]!;
    expect(found(words, `const x = "${card.id}";`)).toContain(card.id);
    expect(found(words, `// ${card.name} is strong`)).toContain(card.name.toLowerCase());
    expect(found(STATUSES, `weights.${STATUSES[0]} = 2`)).toEqual([STATUSES[0]]);
  });

  // Regression (trunk check A, 2026-12-07): the bins loaded the planted and probe games by a joined string
  // ("@yard/content-" + "plant"), which a check for `from "@yard/content-` did not see. Any spelling of a content
  // package counts now, an import, a dynamic import or a string: the tool's src names none, and a bin, an acceptance
  // driver, names only the games built to test it.
  it("names no content package in its src, and in its bins only the planted and probe games", () => {
    const TEST_GAMES = ["@yard/content-plant", "@yard/content-probe"];
    for (const { f, text } of texts) {
      const named = [...text.matchAll(/@yard\/content-[\w-]*/g)].map((m) => m[0]);
      const inSrc = f.startsWith(join(ROOT, "src"));
      expect(named.filter((n) => inSrc || !TEST_GAMES.includes(n)), f).toEqual([]);
    }
  });

  it("the package check sees a joined name and a noir import", () => {
    const named = (text: string) => [...text.matchAll(/@yard\/content-[\w-]*/g)].map((m) => m[0]);
    expect(named(`const P = "@yard/content-" + "plant";`)).toEqual(["@yard/content-"]);
    expect(named(`import { noir } from "@yard/content-noir";`)).toEqual(["@yard/content-noir"]);
  });
});
