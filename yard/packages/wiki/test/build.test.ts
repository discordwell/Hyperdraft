// The wiki builds, with every check holding, on the content that exists now.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { buildWiki, report } from "../src/build.ts";
import { checkLinks, checkOnFill, collisions } from "../src/checks.ts";
import { buildModel } from "../src/model.ts";
import { loadRules } from "../src/rules.ts";
import { slugOf } from "../src/terms.ts";

const result = buildWiki();

describe("wiki build", () => {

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

  // Regression (teeth-check, 2026-12-07): the Tunings page showed the loft's interest and the elites' and the Ragman's
  // Grit as content paths ("cases.the_ledger_cage.scene.pattern.actions.5.effect.0.stacks 1 2"), not as what they do.
  it("shows each tuning's changed actions as the game prints them, never as a content path", () => {
    const page = result.files.get("tunings.html")!;
    expect(page).toContain("Scene: The Ragman's Loft (The Ledger Cage, Sorkin's Vault, The Roofs)");
    expect(page).toContain("Interest: the Ragman gains 2 Grit");
    expect(page).toContain("Count It Twice: 7 damage twice and gains 2 Grit");
    expect(page).not.toMatch(/pattern\.actions\.\d/);
  });

  it("uses only relative links, so it works from any path", () => {
    for (const [path, html] of result.files) {
      if (!path.endsWith(".html")) continue;
      expect([...html.matchAll(/\s(?:href|src)="\/(?!\/)/g)].length, path).toBe(0);
    }
  });
});

// Regression (review R33): a step's on-fill effect (rule 138) was on no page, and nothing checked that it was.
describe("on-fill check", () => {
  const model = buildModel(noir, loadRules(), []);
  const page = "cases/the-ledger-cage.html";
  const withPage = (html: string) => new Map([...result.files, [page, html]]);
  const html = result.files.get(page)!;

  it("fails a case page that leaves out what a step does when it fills", () => {
    expect(checkOnFill(model, withPage(html.replace(/<br><span class="on-fill">.*?<\/span>/s, ""))).details).toEqual([
      "The Ledger Cage, step “Read the debts”: it does something when it fills, and its page says nothing",
    ]);
  });

  it("fails one that words it apart from the screen, as the wiki once did", () => {
    expect(checkOnFill(model, withPage(html.replace(/(<span class="on-fill">).*?(<\/span>)/s, "$1When it fills: Every Debtor flees$2"))).details).toEqual([
      "The Ledger Cage, step “Read the debts”: its page says “When it fills: Every Debtor flees”, the screen “When it fills, every Debtor flees, the Ragman's Call in a Debt becomes Count It Twice and the Ragman's Foreclose becomes Hooked Pole.”",
    ]);
  });

  it("fails one that gives an on-fill effect to a step that has none", () => {
    const wire = /(<li data-step="the_wire_cage">.*?)(<\/li>)/s;
    expect(checkOnFill(model, withPage(html.replace(wire, '$1<br><span class="on-fill">When it fills, the Ragman leaves.</span>$2'))).details).toEqual([
      "The Ledger Cage, step “The wire cage”: it does nothing when it fills, and its page says “When it fills, the Ragman leaves.”",
    ]);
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
