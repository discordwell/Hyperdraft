// The wiki builds, with every check holding, on the content that exists now.

import { describe, expect, it } from "vitest";
import type { CardDef } from "@yard/core";
import { isFavorCard } from "@yard/core";
import { noir } from "@yard/content-noir";
import { loadSource, wikiGame } from "../src/game.ts";
import { buildWiki, report } from "../src/build.ts";
import { checkLinks, checkOnFill, collisions, effectKey } from "../src/checks.ts";
import { buildModel } from "../src/model.ts";
import { loadRules } from "../src/rules.ts";
import { slugOf } from "../src/glossary.ts";

const result = buildWiki(wikiGame);

describe("wiki build", () => {

  it("passes every check", () => {
    expect(result.checks.filter((c) => !c.ok).map((c) => `${c.title}: ${c.details.join("; ")}`)).toEqual([]);
    expect(result.ok, report(result)).toBe(true);
  });

  it("has a page for every card, relic and enemy in the content, and the fixed pages", () => {
    const c = noir.content;
    // A card no run is offered any more has no page (plan/core.ts).
    for (const [id, def] of Object.entries(c.cards)) if (!isFavorCard(def) && c.notOffered?.includes(id) !== true) expect(result.files.has(`cards/${slugOf(id)}.html`), id).toBe(true);
    for (const id of Object.keys(c.relics)) expect(result.files.has(`relics/${slugOf(id)}.html`), id).toBe(true);
    for (const id of Object.keys(c.enemies)) expect(result.files.has(`enemies/${slugOf(id)}.html`), id).toBe(true);
    for (const p of ["index.html", "differ.html", "order.html", "glossary.html", "people.html", "cards/index.html", "relics/index.html", "enemies/index.html", "rules/index.html", "assets/search-index.js", "assets/tips.js"]) {
      expect(result.files.has(p), p).toBe(true);
    }
  });

  // Regression: the report ran its link check before it existed itself, so it printed "Fails" for the home page's link to it.
  it("reports on its checks page exactly what the build found", () => {
    expect(result.ok).toBe(true);
    expect(result.report).not.toContain('<span class="stamp">Fails</span>');
  });

  // Regression (wiki-v2 look, defect 10): the build's report, with its retired rules, dates and seeds, shipped in the
  // player's site at checks.html.
  it("keeps its report out of the player's site", () => {
    expect(result.files.has("checks.html")).toBe(false);
    expect(result.report).toContain("How this wiki is checked");
    for (const [path, html] of result.files) expect(html.includes("checks.html"), path).toBe(false);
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

// Regression (review R33): a step's on-fill effect (rule 138) was on no page, and nothing checked that it was. The case
// and its steps by the words table's names (2026-12-09): the Ledger Cage is the Ragman's Loft.
describe("on-fill check", () => {
  const model = buildModel(loadSource(), loadRules(), []);
  const page = "cases/the-ledger-cage.html";
  const withPage = (html: string) => new Map([...result.files, [page, html]]);
  const html = result.files.get(page)!;

  it("fails a case page that leaves out what a step does when it fills", () => {
    expect(checkOnFill(model, withPage(html.replace(/<br><span class="on-fill">.*?<!--\/on-fill--><\/span>/s, ""))).details).toEqual([
      "The Ragman's Loft, step “Read out their debts”: it does something when it fills, and its page says nothing",
    ]);
  });

  it("fails one that words it apart from the screen, as the wiki once did", () => {
    expect(checkOnFill(model, withPage(html.replace(/(<span class="on-fill">).*?(<!--\/on-fill--><\/span>)/s, "$1When it fills: Every Debtor flees$2"))).details).toEqual([
      "The Ragman's Loft, step “Read out their debts”: its page says “When it fills: Every Debtor flees”, the screen “When it fills, every Debtor flees and the Ragman fights another way.”",
    ]);
  });

  it("fails one that gives an on-fill effect to a step that has none", () => {
    const wire = /(<li data-step="the_wire_cage">.*?)(<\/li>)/s;
    expect(checkOnFill(model, withPage(html.replace(wire, '$1<br><span class="on-fill">When it fills, the Ragman leaves.<!--/on-fill--></span>$2'))).details).toEqual([
      "The Ragman's Loft, step “The wire cage”: it does nothing when it fills, and its page says “When it fills, the Ragman leaves.”",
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

  // Regression (2026-12-22): a row of the page a run is planned from has a colon in its id, and a link to it that writes
  // the colon as an address may was counted as missing.
  it("reads an anchor as a browser does, its escapes and all", () => {
    const files = new Map([["index.html", '<a href="plan.html#c%3Apick">Pick</a> <a href="plan.html#c:pick">Pick</a> <a href="plan.html#c%3Agone">x</a> <a href="plan.html#50%">x</a>'], ["plan.html", '<li id="c:pick"></li>']]);
    expect(checkLinks(files).details).toEqual(["index.html: link to plan.html#c%3Agone, whose anchor does not exist", "index.html: link to plan.html#50%, whose anchor does not exist"]);
  });

  it("reads no link in a script's text, and the file the script comes from", () => {
    const files = new Map([["index.html", '<script>draw(`<use href="#m-${kind}"/> <a href="gone.html">`);</script><a href="#top">t</a><script src="x.js"></script>']]);
    expect(checkLinks(files).details).toEqual(["index.html: link to #top, whose anchor does not exist", "index.html: link to x.js, which does not exist"]);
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

  // Regression (2026-12-22): Closing In comes back to the hand whenever a step fills, and was taken for a card that does
  // nothing more than Jab.
  it("reads everything a face does, and not what it costs or shows", () => {
    const face = { cost: 1, keywords: [], effect: [] };
    const key = (more: object): string => effectKey({ type: "attack", base: { ...face, ...more }, upgraded: face } as unknown as CardDef, false);
    for (const more of [{ returns: "stepFilled" }, { held: [] }, { once: true }]) expect(key(more), JSON.stringify(more)).not.toBe(key({}));
    expect(key({ cost: 2, symbols: ["key"], spent: [] })).toBe(key({}));
  });
});
