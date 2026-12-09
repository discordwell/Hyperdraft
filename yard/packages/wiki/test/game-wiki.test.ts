// The wiki's check takes a game (harness unit HC, the loops): `pnpm wiki:check --game <id>` builds the wiki the game's
// manifest names, from the module's `wikiGame` (build.ts WikiGame), and reads that game's rules, its rules without an
// example and its coverage floor, never the first game's files in their place. A game whose wiki module exports none is
// refused by name.

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { readManifest } from "../../core/node/manifest.ts";
import { wikiFrom } from "../bin/which-game.ts";
import { checkRulesCurrent, readBaseline } from "../src/checks.ts";
import { wikiGame } from "../src/game.ts";
import { BIBLE_PATH, NO_EXAMPLE_PATH, RULES_JSON_PATH, loadNoExample, loadRules } from "../src/rules.ts";

let dir: string;
beforeEach(() => void (dir = mkdtempSync(join(tmpdir(), "yard-wiki-"))));
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe("a game's wiki", () => {
  it("is the module its manifest names, by its wikiGame", async () => {
    const m = readManifest("four-dollars");
    expect((await wikiFrom(m, "pnpm wiki:check")).game).toBe(wikiGame);
  });

  it("refuses a game with no wiki, and a wiki module that exports none", async () => {
    await expect(wikiFrom(readManifest("probe"), "pnpm wiki:check")).rejects.toThrow("probe has no wiki: yard/games/probe/game.json names none, and pnpm wiki:check needs one");
    const module = join(dir, "wiki.ts");
    writeFileSync(module, "export const notAWiki = 1;\n");
    const m = { ...readManifest("probe"), root: "/", wiki: module.slice(1) };
    await expect(wikiFrom(m, "pnpm wiki:check")).rejects.toThrow(/exports no `wikiGame`/);
  });

  it("reads the game's own rules, its rules without an example and its floor", () => {
    // Rule 1 rewritten in the game's copy of the rules: the check holds that copy to the bible and fails it.
    const book = loadRules();
    const changed = { ...book, rules: book.rules.map((r, i) => (i === 0 ? { ...r, text: `${r.text} (planted)` } : r)) };
    const rules = join(dir, "rules.json");
    writeFileSync(rules, JSON.stringify(changed));
    expect(checkRulesCurrent(loadRules(rules), BIBLE_PATH).ok).toBe(false);
    expect(checkRulesCurrent(loadRules(RULES_JSON_PATH), BIBLE_PATH).ok).toBe(true);
    // A game whose rules data is its own source has no bible: only the numbering is held.
    expect(checkRulesCurrent(loadRules(rules), null).ok).toBe(true);
    const none = join(dir, "no-example.json");
    writeFileSync(none, JSON.stringify({ rules: { 7: { kind: "definition", why: "planted" } } }));
    expect([...loadNoExample(none).keys()]).toEqual([7]);
    expect(loadNoExample(NO_EXAMPLE_PATH).size).toBeGreaterThan(1);
    const floor = join(dir, "baseline.json");
    writeFileSync(floor, JSON.stringify({ covered: [3, 4] }));
    expect(readBaseline(floor)).toEqual([3, 4]);
    expect(readBaseline(wikiGame.baseline)).toEqual((JSON.parse(readFileSync(wikiGame.baseline, "utf8")) as { covered: number[] }).covered);
  });
});
