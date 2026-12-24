// The tool must not know the game it plays: no id or name of a card, relic, enemy, status, case, lead, flag or person
// of any content package appears anywhere in its code, comments included. An id counts in any case. A name counts as the
// game writes it, capitals and all: games name people and cases with everyday words, and "one of each" and `cap` stood
// in the tool's code before a case and a man came to be called that (2026-12-22).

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

type Words = { readonly ids: readonly string[]; readonly names: readonly string[] };

/** Every id and display name the content defines. */
function contentWords(content: Content): Words {
  const ids = new Set<string>();
  const names = new Set<string>();
  for (const table of [content.cards, content.relics, content.enemies, content.cases, content.leads, content.flags, content.people]) {
    for (const def of Object.values(table) as { id: string; name?: string }[]) {
      ids.add(def.id);
      if (def.name !== undefined) names.add(def.name);
    }
  }
  for (const c of Object.values(content.cases)) for (const e of c.enemies) if (e.cast !== null && e.cast.cast === "fixed") names.add(e.cast.name);
  return { ids: [...ids], names: [...names] };
}

/** The engine's own words, which the tool may say: a card's rarity (Harrow has a foe of that id since 2026-12-23) and what an `hp` event names as its cause. */
const ENGINE: readonly string[] = ["special", "bleeding"];

function found({ ids, names }: Words, text: string): string[] {
  const stands = (w: string, flags: string) => new RegExp(`(?<![A-Za-z0-9_])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![A-Za-z0-9_])`, flags).test(text);
  return [...ids.filter((w) => !ENGINE.includes(w) && stands(w, "i")), ...names.filter((w) => stands(w, ""))];
}

const size = (w: Words): number => w.ids.length + w.names.length;
const statuses: Words = { ids: STATUSES, names: [] };

describe("the discovery tool knows no game", () => {
  const files = sourceFiles();
  const texts = files.map((f) => ({ f, text: readFileSync(f, "utf8") }));

  it("reads its own source", () => {
    expect(files.length).toBeGreaterThan(10);
  });

  it("names no card, relic, enemy, case, lead, flag or person of the noir game", () => {
    const words = contentWords(noir.content);
    expect(size(words)).toBeGreaterThan(300);
    for (const { f, text } of texts) expect(found(words, text), f).toEqual([]);
  });

  it("names no status", () => {
    for (const { f, text } of texts) expect(found(statuses, text), f).toEqual([]);
  });

  it("names nothing of the planted game", () => {
    const words = contentWords(plantGame(1).game.content);
    for (const { f, text } of texts) expect(found(words, text), f).toEqual([]);
  });

  it("names nothing of the probe game", () => {
    const words = contentWords(probeGame(1).game.content);
    expect(size(words)).toBeGreaterThan(20);
    for (const { f, text } of texts) expect(found(words, text), f).toEqual([]);
  });

  it("the check itself catches a planted name", () => {
    const words = contentWords(noir.content);
    const card = Object.values(noir.content.cards)[0]!;
    expect(found(words, `const x = "${card.id}";`)).toContain(card.id);
    expect(found(words, `// ${card.name} is strong`)).toContain(card.name);
    expect(found(statuses, `weights.${STATUSES[0]} = 2`)).toEqual([STATUSES[0]]);
  });

  it("an everyday word is a name only where it is written as one", () => {
    const words: Words = { ids: ["lamp_man"], names: ["Lamp", "Two of Each"] };
    expect(found(words, "const lamp = 3; // two of each, lit by a lamp")).toEqual([]);
    expect(found(words, "// Lamp waits a turn, and Two of Each is worth 5; LAMP_MAN = 2")).toEqual(["lamp_man", "Lamp", "Two of Each"]);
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
