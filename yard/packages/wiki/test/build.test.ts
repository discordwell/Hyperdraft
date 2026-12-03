// The wiki builds, with every check holding, on the content that exists now.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { buildWiki, report } from "../src/build.ts";
import { checkLinks, collisions } from "../src/checks.ts";
import { slugOf } from "../src/terms.ts";

describe("wiki build", () => {
  const result = buildWiki();

  it("passes every check", () => {
    expect(result.checks.filter((c) => !c.ok).map((c) => `${c.title}: ${c.details.join("; ")}`)).toEqual([]);
    expect(result.ok, report(result)).toBe(true);
  });

  it("has a page for every card, relic and enemy in the content, and the fixed pages", () => {
    const c = noir.content;
    for (const id of Object.keys(c.cards)) expect(result.files.has(`cards/${slugOf(id)}.html`), id).toBe(true);
    for (const id of Object.keys(c.relics)) expect(result.files.has(`relics/${slugOf(id)}.html`), id).toBe(true);
    for (const id of Object.keys(c.enemies)) expect(result.files.has(`enemies/${slugOf(id)}.html`), id).toBe(true);
    for (const p of ["index.html", "order.html", "glossary.html", "checks.html", "cards/index.html", "relics/index.html", "enemies/index.html", "statuses/grit.html", "keywords/exhaust.html", "assets/search-index.js"]) {
      expect(result.files.has(p), p).toBe(true);
    }
  });

  // Regression: the report ran its link check before it existed itself, so it printed "Fails" for the home page's link to it.
  it("reports on its checks page exactly what the build found", () => {
    const page = result.files.get("checks.html")!;
    expect(result.ok).toBe(true);
    expect(page).not.toContain('<span class="stamp">Fails</span>');
  });

  it("prints card text as the engine renders it", () => {
    expect(result.files.get("cards/rough-up.html")).toContain("Deal 9 damage. Apply 1 <a");
  });

  it("uses only relative links, so it works from any path", () => {
    for (const [path, html] of result.files) {
      if (!path.endsWith(".html")) continue;
      expect([...html.matchAll(/\s(?:href|src)="\/(?!\/)/g)].length, path).toBe(0);
    }
  });
});

describe("link check", () => {
  it("catches a missing page and a missing anchor", () => {
    const files = new Map([
      ["index.html", '<a href="cards/x.html">x</a> <a href="a/b.html#gone">b</a> <a href="#top">t</a><p id="top"></p>'],
      ["a/b.html", '<a href="../index.html#top">home</a>'],
    ]);
    expect(checkLinks(files).details).toEqual(["index.html: link to cards/x.html, which does not exist", "index.html: link to a/b.html#gone, whose anchor does not exist"]);
  });
});

describe("text collision check", () => {
  it("flags same text with different effects, and same effects with different text", () => {
    expect(
      collisions([
        { who: "A", text: "Deal 6 damage.", effect: "d6" },
        { who: "B", text: "Deal 6 damage.", effect: "d6" },
        { who: "C", text: "Deal 6 damage.", effect: "d6-twice" },
        { who: "D", text: "Gain 5 Block.", effect: "b5" },
        { who: "E", text: "Gain 5 Block now.", effect: "b5" },
      ]),
    ).toEqual([
      "same text, different effects: “Deal 6 damage.” on A, B / C",
      "same effects, different text: “Gain 5 Block.” (D) vs “Gain 5 Block now.” (E)",
    ]);
  });
});
