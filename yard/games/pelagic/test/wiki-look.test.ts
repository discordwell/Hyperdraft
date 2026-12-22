// The hosted wiki as a visitor opens it: every picture on it is one the game draws, it wears the game's colours, and it
// says the game's words.

import { describe, expect, it } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { wikiFrom } from "../../../packages/wiki/bin/which-game.ts";
import { buildWiki } from "../../../packages/wiki/src/build.ts";
import { contrast } from "../../../packages/wiki/src/plan/look.ts";
import { visibleText } from "../../../packages/wiki/src/site/html.ts";
import { game } from "../content/index.ts";
import { foe } from "../wiki/foes.ts";
import { LOOK } from "../wiki/look.ts";

const wiki = (await wikiFrom(readManifest("pelagic"), "a test")).game;
const { files } = buildWiki(wiki, { seeds: 1 });
const pages = [...files].filter(([path]) => path.endsWith(".html"));

describe("the wiki's pages", () => {
  // Regression (the lead, 2026-12-22): "every card, foe and keepsake there is an empty dark frame".
  it("have the game's drawing in every frame", () => {
    const shown = new Set<string>();
    for (const [path, html] of pages) {
      for (const [img, key] of html.matchAll(/<img\b[^>]*data-art="([^"]+)"[^>]*>/g)) {
        const src = /\bsrc="(?:\.\.\/)*([^"]+)"/.exec(img)?.[1];
        const drawing = src === undefined ? "" : (files.get(src) ?? "");
        expect([path, key, /<(?:path|circle|ellipse|use|rect)\b/.test(drawing)]).toEqual([path, key, true]);
        shown.add(key!);
      }
    }
    for (const id of Object.keys(game.content.cards)) expect(shown).toContain(`card/${id}`);
    for (const id of Object.keys(game.content.relics)) expect(shown).toContain(`relic/${id}`);
    for (const id of Object.keys(game.content.enemies)) if (foe(id) !== null) expect(shown).toContain(`enemy/${id}`);
  });

  it("ask the web for nothing, and say practised, never upgraded", () => {
    for (const [path, html] of pages) {
      expect([path, /<(?:link|script|img)\b[^>]*(?:href|src)="https?:/.exec(html)?.[0]]).toEqual([path, undefined]);
      expect([path, /\bupgrad\w*/i.exec(visibleText(html))?.[0]]).toEqual([path, undefined]);
    }
  });

  it("tell a foe in the game's words alone, and only one that comes to a hunt", () => {
    expect(files.get("enemies/index.html")).not.toMatch(/intent/i);
    expect(files.get("enemies/hunter-a1-first-stragglers.html")).toContain("Two light <a");
    expect([files.has("enemies/kin-isopod-3.html"), files.has("enemies/kin-isopod-1.html")]).toEqual([true, false]);
  });
});

describe("the wiki's look", () => {
  it("has every word read on what it stands on", () => {
    for (const [name, on] of Object.entries({ page: LOOK.page, foot: { ...LOOK.page, fill: LOOK.page.foot }, box: LOOK.box, card: LOOK.card }))
      for (const ink of ["text", "head", "mark", "soft"] as const) expect([name, ink, contrast(on[ink], on.fill) >= 4.5]).toEqual([name, ink, true]);
    for (const on of [LOOK.page, LOOK.box]) expect(contrast(LOOK.foe, on.fill)).toBeGreaterThanOrEqual(4.5);
    for (const { ink } of Object.values(LOOK.rarity)) expect(contrast(ink, LOOK.card.fill)).toBeGreaterThanOrEqual(4.5);
  });
});
