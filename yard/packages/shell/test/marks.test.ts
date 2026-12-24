// A mark leads to its page (the kit's GRAMMAR.md rules 1 and 4: a hover explains, a click opens the wiki): in every game the
// shell draws that has a wiki, no thing and no word on a page names a page the wiki does not hold. Such a mark is dead:
// its explanation shows no way to the wiki, and a click on it does nothing.

import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { readManifest } from "../../core/node/manifest.ts";
import type { Entries } from "../../wiki/src/entries.ts";
import { allEntries } from "../../wiki/src/entries.ts";
import type { AskFile } from "../../wiki/src/registry.ts";
import { writeShellAsk } from "../bin/build.ts";
import { loadClientWith, shellGameIds } from "../node/load.ts";
import type { GameClient, GameShape } from "../src/game.ts";
import type { Mark } from "./fixture/marks.tsx";

/** What the test reads of a game's pack: the ids of its cards, relics and foes. */
type Pack = Readonly<Record<string, { readonly content: { readonly cards: object; readonly relics: object; readonly enemies: object } }>>;

const MARKS = join(import.meta.dirname, "fixture/marks.tsx");

/** Games whose pages draw only in a browser. */
const IN_A_BROWSER = ["broadside"];

/** The games, without the shell's own stubs and benches, whose packs are the starter's. */
const games = shellGameIds().filter((id) => !IN_A_BROWSER.includes(id) && !/^(stub|bench)(-|$)/.test(id));

/** The marks whose page is gone. A frame may stand in a thing of its own, which no run gives and the pack lacks. */
const lost = (marks: readonly Mark[], held: ReadonlySet<string>, inPack: (page: string) => boolean): string[] =>
  marks.filter((m) => !held.has(m.page) && (m.played || inPack(m.page))).map((m) => `"${m.says}" leads to ${m.page}, which the wiki does not hold (${m.where})`);

/**
 * How long one game may take. Its client is built for this and some two hundred of its pages are drawn, 5 to 20 s on a
 * machine with nothing else to do; on a crowded one the suite's own minute ran out and nothing was wrong (2026-12-22).
 */
const LIMIT = 300_000;

describe("a mark on a game's pages", () => {
  it.each(games)("names a page its wiki holds: %s", { timeout: LIMIT }, async (id) => {
    const m = readManifest(id);
    const at = await writeShellAsk(m, mkdtempSync(join(tmpdir(), "marks-")));
    // No wiki in the page yet: nothing there offers a way to one.
    if (at === null) return;
    const file = JSON.parse(readFileSync(at, "utf8")) as AskFile;
    const { client, other, also } = await loadClientWith<typeof import("./fixture/marks.tsx"), GameClient<GameShape>, Pack>(m, MARKS, join(m.root, m.pack.module));
    const { cards, relics, enemies } = also![m.pack.export]!.content;
    const things: Readonly<Record<string, object>> = { c: cards, r: relics, e: enemies };
    const inPack = (page: string): boolean => {
      const [kind, thing] = [page.slice(0, 1), page.slice(2)];
      return things[kind] === undefined || thing in things[kind];
    };
    const { marks, drawn } = other.marksOf(client, 40);
    // A game with the frame every game's wiki has is filled from the entries, where an event and a stop have pages too, and a
    // page that another entry tells now leads there.
    const entries = client.wiki?.frame === undefined ? null : (JSON.parse(readFileSync(join(dirname(at), "entries.json"), "utf8")) as Entries);
    const held = new Set<string>(entries === null ? [...file.pages, ...(file.later ?? []), ...(file.met ?? [])].map((p) => p.id) : [...allEntries(entries).map(({ to }) => to), ...Object.keys(entries.moved)]);
    expect(drawn).toBeGreaterThan(50);
    expect(marks.length).toBeGreaterThan(15);
    expect(lost(marks, held, inPack)).toEqual([]);
    // It tells one that goes: each page in turn, taken out of the wiki.
    for (const x of marks.filter((mark) => held.has(mark.page))) expect(lost(marks, new Set([...held].filter((p) => p !== x.page)), inPack)).toHaveLength(1);
  });
});
