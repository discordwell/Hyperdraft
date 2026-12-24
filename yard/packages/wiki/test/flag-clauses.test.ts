// Regression (Her Mark 4c's notes, 2026-12-11): the wiki built "If Mr. Ashworth's letter when the fight starts" from a
// flag whose meaning names a thing. A meaning a condition reads must stand as a clause: the builder writes no sentence
// from one that does not, and the build's own check fails it, so no game ships such a sentence.

import { describe, expect, it } from "vitest";
import type { FlagId, Game } from "@yard/core";
import { standsAsClause } from "@yard/core";
import { CUFFLINK, RAGMAN, noir } from "@yard/content-noir";
import { describePattern, plainSentence } from "../src/behaviour.ts";
import { checkFlagClauses } from "../src/checks.ts";
import type { Model } from "../src/model.ts";

/** The first game with one flag's meaning replaced. */
const withMeaning = (flag: FlagId, meaning: string): Game => ({ ...noir, content: { ...noir.content, flags: { ...noir.content.flags, [flag]: { ...noir.content.flags[flag]!, meaning } } } });

describe("a flag's meaning in a condition", () => {
  it("stands as a clause when it is a sentence with a verb, and not when it names a thing", () => {
    for (const m of ["You took a cufflink off Mr. Ashworth's desk.", "The Ragman was warned.", "Walt Pacek is home.", "One more man joins every case.", "Old Tuesday taught you the chalk marks.", "You have Mr. Ashworth's letter.", "you shut it in at the end of the row."]) expect(standsAsClause(m), m).toBe(true);
    for (const m of ["Mr. Ashworth's letter", "C. Ashworth's signature", "Sorkin's pawn tickets", "The special police's pay", "A brass lamp pin"]) expect(standsAsClause(m), m).toBe(false);
  });

  it("makes no sentence from a meaning that names a thing, and the build's check fails it with the fix", () => {
    const ragman = noir.content.enemies[RAGMAN]!;
    const said = (g: Game) => describePattern(g, ragman.pattern).sentences.map(plainSentence);
    expect(said(noir).some((s) => s.startsWith("If you took a cufflink"))).toBe(true);
    const thing = withMeaning(CUFFLINK, "Mr. Ashworth's cufflink");
    expect(said(thing).filter((s) => s.includes("Mr. Ashworth's cufflink"))).toEqual([]);
    const check = (g: Game) => checkFlagClauses({ game: g } as unknown as Model);
    const failed = check(thing);
    expect(failed.ok).toBe(false);
    expect(failed.details.join("\n")).toContain(`${CUFFLINK}: its meaning "Mr. Ashworth's cufflink" names a thing`);
    expect(check(noir).details.some((d) => d.startsWith(`${CUFFLINK}:`))).toBe(false);
  });
});
