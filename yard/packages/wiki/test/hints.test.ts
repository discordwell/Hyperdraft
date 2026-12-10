// HG (ask T5-wiki-hint): the wiki read core's hintSymbol, which falls back to boot for a case whose steps name no symbol,
// so every case of a game with no steps showed a boot hint. It reads core's caseHint and draws no hint for such a case;
// and a run example's lead check names an elite's tag by the game's word (Words.eliteLead), the first game's red
// pencil ring as before.

import { describe, expect, it } from "vitest";
import type { CaseId, Game, LeadId, WikiData } from "@yard/core";
import { caseHint } from "@yard/core";
import { noir } from "@yard/content-noir";
import { fixture } from "../../sim/test/contract/fixture.ts";
import type { GameArt } from "../src/art.ts";
import { caseFacts } from "../src/cases.ts";
import { checkSentence } from "../src/examples.ts";
import { buildManual } from "../src/manual.ts";
import { ownOf } from "../src/pack.ts";
import { buildModel } from "../src/model.ts";
import { buildPages } from "../src/site/pages.ts";

const wiki: WikiData = { title: "Fixture", tagline: "", terms: [], rules: {}, sectionTitles: {}, people: [], differ: { lede: "", standard: [], different: [] } };
const blank = () => "";
const art = { glyphs: {}, partGlyph: blank, glyphWords: () => null, card: blank, relic: blank, enemy: () => ({ art: "", figures: [], sharesWith: null, shade: null }), place: blank, person: () => null, paintedIn: {}, castBust: () => null } as unknown as GameArt;

/** Every page of the wiki built for `game` with no wiki data of its own, as one string. */
function site(game: Game): string {
  const model = buildModel({ game, wiki, art, own: ownOf(game) }, { source: "", sections: [], rules: [] }, []);
  const pages = buildPages(model, buildManual(model)) as unknown as { readonly files?: ReadonlyMap<string, string> } & Record<string, unknown>;
  const files = pages.files instanceof Map ? [...pages.files.values()] : Object.values(pages).filter((v): v is string => typeof v === "string");
  return files.join("\n");
}

describe("the wiki's case hints", () => {
  it("draws no hint for a case whose steps name no symbol, where core's caseHint gives none", () => {
    const facts = caseFacts(fixture);
    expect(facts.length).toBeGreaterThan(0);
    for (const c of facts) expect(c.hint).toBe(caseHint(c.def));
    expect(facts.every((c) => c.hint === null)).toBe(true);
    expect(site(fixture)).not.toContain("<dt>Hint symbol</dt>");
  });

  it("keeps the first game's hints, each its case's own", () => {
    const facts = caseFacts(noir);
    expect(facts.filter((c) => c.hint !== null).length).toBeGreaterThan(0);
    for (const c of facts) expect(c.hint).toBe(caseHint(c.def));
  });
});

describe("an elite's lead in a run example", () => {
  const lead = Object.values(noir.content.leads)[0]!.id as LeadId;
  const sentence = (game: Game, redPencil: boolean) => checkSentence(game, { card: () => "" } as never, null as CaseId | null, { check: "lead", lead, redPencil } as never);

  it("is named by the game's word for its tag; the first game's is its red pencil ring", () => {
    expect(sentence(noir, true)).toContain("carries a red pencil ring");
    expect(sentence(noir, false)).toContain("has no red pencil ring");
    const elite: Game = { ...noir, words: { ...noir.words, eliteLead: "elite" } };
    expect(sentence(elite, true)).toContain("is tagged elite");
    expect(sentence(elite, false)).toContain("is not tagged elite");
    expect(sentence(elite, true)).not.toContain("red pencil");
  });
});
