// The wiki's credits page (asks T2-credit-wiki, T1-credits; B5.26-licence): a game's wiki data that credits what the
// game takes gets a credits page, linked from the front page, each line in whole sentences with a link to the page that
// states it; a wiki with no credits has no such page. A share-alike work's line says what is made from it is shared
// under the same licence.

import { describe, expect, it } from "vitest";
import type { Game } from "@yard/core";
import { CHASSIS_WORDS } from "@yard/core";
import { creditOf } from "@yard/protocol";
import { fixture } from "../../sim/test/contract/fixture.ts";
import { buildWiki } from "../src/build.ts";
import { slugOf } from "../src/glossary.ts";
import { packWiki } from "../src/pack.ts";
import { visibleText } from "../src/site/html.ts";

const keep: Game = { ...fixture, words: { ...CHASSIS_WORDS, hero: "Tamsin", fight: "bout" } };
const ENTRY = creditOf({ title: "SCP-0000", by: "an author", from: "the SCP Wiki", licence: "CC BY-SA 3.0", page: "https://example.org/scp-0000", use: "A boss is based on it." });

describe("the wiki's credits page", () => {
  it("draws every line with its page, and the front page links to it", () => {
    const built = buildWiki(packWiki({ title: "The Cairn", game: keep }, { credits: [{ title: "Story", lines: [ENTRY] }] }), { seeds: 4 });
    const page = built.files.get("credits.html");
    expect(page).toBeDefined();
    expect(visibleText(page!)).toContain(ENTRY.line);
    expect(page!).toContain('href="https://example.org/scp-0000"');
    expect(built.files.get("index.html")!).toContain('href="credits.html"');
    expect(ENTRY.line).toMatch(/shared under the same licence/);
  }, 120_000);

  it("is not built for a wiki with nothing to credit", () => {
    const built = buildWiki(packWiki({ title: "The Cairn", game: keep }, {}), { seeds: 4 });
    expect(built.files.has("credits.html")).toBe(false);
  }, 120_000);
});

// The licence and what a thing is based on (B5.26-licence; asks S1-notice-write, T2-credit-wiki): every page's foot
// says the licence the wiki is shared under and links the credits page, and the page of a thing based on a credited
// work says so beside the same link; both only where the credits page is built.
describe("the licence line and a thing's credit", () => {
  const LICENCE = "This wiki is shared under CC BY-SA 4.0.";
  const foe = Object.keys(keep.content.enemies)[0]!;
  const BASED = "It is based on an entry of the SCP Wiki.";
  const built = buildWiki(packWiki({ title: "The Cairn", game: keep }, { credits: [{ title: "Story", lines: [ENTRY] }], licence: LICENCE, basedOn: { [foe]: BASED } }), { seeds: 4 });
  const pages = [...built.files].filter(([p]) => p.endsWith(".html"));

  it("ends every page with the licence and a link to the credits page from where it stands", () => {
    for (const [p, html] of pages) {
      expect(visibleText(html), p).toContain(`${LICENCE} Credits`);
      const up = "../".repeat(p.split("/").length - 1);
      expect(html, p).toContain(`<footer class="foot"><p><small>${LICENCE} <a href="${up}credits.html">Credits</a></small></p></footer>`);
    }
    expect(built.checks.filter((c) => !c.ok).map((c) => c.id)).toEqual([]);
  }, 120_000);

  it("says what a thing is based on, on its page alone, linking the credits", () => {
    const on = pages.filter(([, html]) => visibleText(html).includes(BASED)).map(([p]) => p);
    expect(on).toHaveLength(1);
    expect(on[0]!).toMatch(/^enemies\//);
    expect(built.files.get(on[0]!)!).toContain(`${BASED} <a href="../credits.html"`);
  }, 120_000);

  it("shows neither without a credits page to link", () => {
    const bare = buildWiki(packWiki({ title: "The Cairn", game: keep }, { licence: LICENCE, basedOn: { [foe]: BASED } }), { seeds: 4 });
    for (const [p, html] of bare.files) if (p.endsWith(".html")) expect(html, p).not.toMatch(/class="foot"|It is based on/);
  }, 120_000);
});

// The picture table: a thing's picture is the art run's final the table names for its key, and every other key its own.
describe("the picture table", () => {
  it("draws a card by the final the table names, and another card by its own key", () => {
    const [named, other] = Object.keys(keep.content.cards) as [string, string];
    const built = buildWiki(packWiki({ title: "The Cairn", game: keep }, { pictures: { [`card/${named}`]: "card/painted" } }), { seeds: 4 });
    const page = (id: string) => built.files.get(`cards/${slugOf(id)}.html`);
    expect(page(named)).toContain('data-art="card/painted"');
    expect(page(other)).toContain(`data-art="card/${other}"`);
  }, 120_000);
});
