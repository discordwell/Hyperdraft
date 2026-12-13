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
