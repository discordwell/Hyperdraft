// A mark leads to its page (the kit's GRAMMAR.md rules 1 and 4: a hover explains, a click opens the wiki): in every game the
// shell draws that has a wiki, no thing and no word on a page names a page the wiki does not hold. Such a mark is dead:
// its explanation shows no way to the wiki, and a click on it does nothing.

import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readManifest } from "../../core/node/manifest.ts";
import { askFor, packGame } from "../../wiki/bin/ask.ts";
import { loadClientWith, shellGameIds } from "../node/load.ts";
import type { GameClient, GameShape } from "../src/game.ts";
import type { Mark } from "./fixture/marks.tsx";

const MARKS = join(import.meta.dirname, "fixture/marks.tsx");

/** Games whose pages draw only in a browser. */
const IN_A_BROWSER = ["broadside"];

/** The games, without the shell's own stubs and benches, whose packs are the starter's. */
const games = shellGameIds().filter((id) => !IN_A_BROWSER.includes(id) && !/^(stub|bench)(-|$)/.test(id));

/** The marks whose page is gone. A frame may stand in a thing of its own, which no run gives and the pack lacks. */
const lost = (marks: readonly Mark[], held: ReadonlySet<string>, inPack: (page: string) => boolean): string[] =>
  marks.filter((m) => !held.has(m.page) && (m.played || inPack(m.page))).map((m) => `"${m.says}" leads to ${m.page}, which the wiki does not hold (${m.where})`);

describe("a mark on a game's pages", () => {
  it.each(games)("names a page its wiki holds: %s", async (id) => {
    const m = readManifest(id);
    const file = await askFor(m);
    // No wiki in the page yet: nothing there offers a way to one.
    if (file === null) return;
    const { cards, relics, enemies } = (await packGame(m)).content;
    const things: Readonly<Record<string, object>> = { c: cards, r: relics, e: enemies };
    const inPack = (page: string): boolean => {
      const [kind, thing] = [page.slice(0, 1), page.slice(2)];
      return things[kind] === undefined || thing in things[kind];
    };
    const { client, other } = await loadClientWith<typeof import("./fixture/marks.tsx"), GameClient<GameShape>>(m, MARKS);
    const { marks, drawn } = other.marksOf(client, 40);
    const held = new Set([...file.pages, ...(file.later ?? [])].map((p) => p.id));
    expect(drawn).toBeGreaterThan(50);
    expect(marks.length).toBeGreaterThan(20);
    expect(lost(marks, held, inPack)).toEqual([]);
    // It tells one that goes: each page in turn, taken out of the wiki.
    for (const x of marks.filter((mark) => held.has(mark.page))) expect(lost(marks, new Set([...held].filter((p) => p !== x.page)), inPack)).toHaveLength(1);
  });
});
