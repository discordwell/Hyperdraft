// The content plan (bible part 1 section 5) and part 4's tables, counted over
// the content the game runs. Every card's and relic's printed text is read
// from part 4's markdown, so a change on either side fails here.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CardDef, CaseDef, LeadDef, Rarity, RelicDef } from "@yard/core";
import { cardText, leadHints, relicText, upgradeText } from "@yard/core";
import { noir } from "../src/index.ts";
import { archetypeRelics, bossRelics, drinkingRelics, fenceRelics, neutralRelics } from "../src/relics/index.ts";
import { act1SpineCases, act1BossDef, act1ColdOpens } from "../src/act1/spine.ts";
import { inGameWords, nameNow } from "./words-table.ts";

const content = noir.content;
const tc = { game: noir, combat: null };
const bible = readFileSync(new URL("../../../../docs/yard/noir/bible/04-cards-and-relics.md", import.meta.url), "utf8");
const story = readFileSync(new URL("../../../../docs/yard/noir/bible/02-story.md", import.meta.url), "utf8");

/** The rows of the table under a heading, as cells, with the vocabulary tags ("**(V18)**") dropped. */
function tableUnder(heading: string): string[][] {
  const at = bible.indexOf(`\n${heading}`);
  if (at < 0) throw new Error(`no heading ${heading}`);
  const rest = bible.slice(at + heading.length + 1);
  const end = rest.search(/\n#{2,3} /);
  const lines = (end < 0 ? rest : rest.slice(0, end)).split("\n").filter((l) => l.startsWith("| "));
  // The header row, then the data rows: the |---| row starts "|-".
  return lines.slice(1).map((l) => l.split("|").slice(1, -1).map((c) => c.replace(/\s*\*\*\(V[^)]*\)\*\*/g, "").trim()));
}

const SECTIONS: readonly [string, string][] = [
  ["## 1. Bruiser (boot)", "bruiser"],
  ["## 2. Legwork (lens)", "legwork"],
  ["## 3. Grifter (lips)", "grifter"],
  ["## 4. Fixer (key)", "fixer"],
  ["## 5. Scholar (book)", "scholar"],
  ["## 6. Bridges (10 uncommons, one per pair)", "bridge"],
  ["## 7. Neutral (25: 10 common, 10 uncommon, 5 rare; 8 drinks)", "neutral"],
];

type Row = { readonly section: string; readonly name: string; readonly rarity: string; readonly drink: boolean; readonly cost: number; readonly type: string; readonly symbols: string[]; readonly text: string; readonly upgraded: string };

const ROWS: readonly Row[] = SECTIONS.flatMap(([heading, section]) =>
  tableUnder(heading).map(([name, rarity, cost, type, symbols, text, upgraded]): Row => ({
    section,
    name: name!,
    // Bridges print their pair where the others print a rarity: every bridge is uncommon.
    rarity: section === "bridge" ? "uncommon" : rarity!.split(",")[0]!.trim().toLowerCase(),
    drink: rarity!.includes("drink"),
    cost: Number(cost),
    type: type!.toLowerCase(),
    symbols: symbols!.split(",").map((s) => s.trim()),
    text: text!,
    upgraded: upgraded!,
  })),
);

// A "special" card that is not Junk is one an enemy gives (rule 144: Sneaky Pete), never a reward.
const rewardCards = Object.values(content.cards).filter((c): c is Exclude<CardDef, { type: "junk" }> => c.type !== "junk" && c.rarity !== "starter" && c.rarity !== "special");
const byName = new Map(rewardCards.map((c) => [c.name, c]));
const groupOf = (c: CardDef) => (c.type !== "junk" && c.archetype === "drink" ? "neutral" : c.type === "junk" ? "junk" : c.archetype);
const count = <T,>(xs: readonly T[], f: (x: T) => boolean) => xs.filter(f).length;

describe("reward cards: part 1 section 5's 100, as part 4 prints them", () => {
  // Extra loose (2026-12-06, BRIEF 5.11; the one tuning since 2026-12-08): each deck's power is uncommon, so it is offered
  // before the boss: 55 uncommon and 15 rare, where the plan wrote 50 and 20.
  it("100 cards: 30 common, 55 uncommon, 15 rare", () => {
    expect(rewardCards).toHaveLength(100);
    expect(["common", "uncommon", "rare"].map((r) => count(rewardCards, (c) => c.rarity === r))).toEqual([30, 55, 15]);
  });

  it("5 archetypes of 13 (4 common, 7 uncommon, 2 rare), 10 bridge uncommons, 25 neutral (10/10/5) with 8 drinks", () => {
    const split = (group: string) => (["common", "uncommon", "rare"] as Rarity[]).map((r) => count(rewardCards, (c) => groupOf(c) === group && c.rarity === r));
    for (const a of ["bruiser", "legwork", "grifter", "fixer", "scholar"]) expect(split(a), a).toEqual([4, 7, 2]);
    expect(split("bridge")).toEqual([0, 10, 0]);
    expect(split("neutral")).toEqual([10, 10, 5]);
    expect(count(rewardCards, (c) => c.archetype === "drink")).toBe(8);
  });

  it("part 4's tables hold 100 rows, one per card, and every card has its row", () => {
    expect(ROWS).toHaveLength(100);
    expect(ROWS.map((r) => r.name).sort()).toEqual(rewardCards.map((c) => c.name).sort());
  });

  it.each(ROWS.map((r) => [r.name, r] as const))("%s: group, rarity, cost, type, symbols and text, base and upgraded", (_name, row) => {
    const def = byName.get(row.name)!;
    expect([groupOf(def), def.rarity, def.archetype === "drink", def.base.cost, def.type, [...def.symbols]]).toEqual([row.section, row.rarity, row.drink, row.cost, row.type, row.symbols]);
    expect(cardText(tc, def, false)).toBe(row.text);
    expect(upgradeText(tc, def)).toBe(row.upgraded);
  });

  it("149 symbols, 18 of them wild; Pocket on 3 cards (lint 9 allows 4)", () => {
    const symbols = rewardCards.flatMap((c) => c.symbols);
    expect([symbols.length, count(symbols, (s) => s === "wild")]).toEqual([149, 18]);
    expect(count(rewardCards, (c) => c.base.keywords.includes("pocket") || c.upgraded.keywords.includes("pocket"))).toBe(3);
  });

  it("3 Junk cards: Bruise, Hangover, Chalked Palm", () => {
    expect(Object.values(content.cards).filter((c) => c.type === "junk").map((c) => c.name).sort()).toEqual(["Bruise", "Chalked Palm", "Hangover"]);
  });
});

const RELIC_SECTIONS: readonly [string, readonly RelicDef[]][] = [
  ["### 8.1 Archetype relics (20)", archetypeRelics],
  ["### 8.2 Drinking relics (8)", drinkingRelics],
  ["### 8.3 Case and neutral relics (13)", neutralRelics],
  ["### 8.4 Fence-only relics (5)", fenceRelics],
  ["### 8.5 Boss relics (10)", bossRelics],
];

describe("relics: part 1 section 5's 56, as part 4 prints them", () => {
  it("56 relics: 18 common and 5 Fence-only (the plan's 23 commons), 15 uncommon, 8 rare, 10 boss", () => {
    const relics = Object.values(content.relics);
    expect(relics).toHaveLength(56);
    expect(["common", "fence", "uncommon", "rare", "boss"].map((r) => count(relics, (x) => x.rarity === r))).toEqual([18, 5, 15, 8, 10]);
  });

  it("by job: 20 archetype (4 each, 2/1/1), 8 drinking, 13 case and neutral, 5 Fence-only, 10 boss, all in the game", () => {
    expect(RELIC_SECTIONS.map(([, rs]) => rs.length)).toEqual([20, 8, 13, 5, 10]);
    for (const [, rs] of RELIC_SECTIONS) for (const r of rs) expect(content.relics[r.id]).toBe(r);
    const jobs = tableUnder("### 8.1 Archetype relics (20)");
    for (const job of ["Bruiser", "Legwork", "Grifter", "Fixer", "Scholar"]) {
      const mine = jobs.filter((row) => row[2] === job).map((row) => row[1]);
      expect([count(mine, (r) => r === "Common"), count(mine, (r) => r === "Uncommon"), count(mine, (r) => r === "Rare")], job).toEqual([2, 1, 1]);
    }
  });

  for (const [heading, relics] of RELIC_SECTIONS) {
    it(`${heading.slice(4)}: every row's relic, in order, with its rarity and text`, () => {
      const rows = tableUnder(heading);
      // The bible's names and game words through the words table (BUILD-WORDS W1): Little Black Book is Address Book.
      expect(relics.map((r) => r.name)).toEqual(rows.map((r) => nameNow(r[0]!, /^content\.relics\[[^\]]+\]\.name$/)));
      for (const [i, r] of relics.entries()) {
        expect([r.rarity, relicText(tc, r)], r.name).toEqual([rows[i]![1]!.toLowerCase(), inGameWords(rows[i]![3]!)]);
      }
    });
  }
});

// ---------------------------------------------------------------------------
// Act 1 (part 1 section 5's tables, story part 2 sections 5, 8 and 10)

const act = content.acts[0];
const enemies = Object.values(content.enemies).filter((e) => e.acts.includes(1));
const cases = Object.values(content.cases).filter((c) => c.act === 1);
const leads = Object.values(content.leads).filter((l) => l.act === 1);
const leadCases = (l: LeadDef) => (l.target.kind === "case" ? [l.target.case] : l.target.routes.map((r) => r.case));

describe("Act 1: part 1 section 5's counts", () => {
  it("10 regular enemy types, 3 elites and 1 boss, whose Debtor counts with him; Sorkin's runner counts with the Pickpocket, whose build he wears", () => {
    const regular = enemies.filter((e) => e.role !== "elite" && e.role !== "boss" && e.id !== "debtor" && e.id !== "runner");
    expect(regular.map((e) => e.name).sort()).toEqual(["Goon", "Jungle Buzzard", "Mack", "Mugger", "Nightbird", "Pickpocket", "Ragpicker", "Sewer Rat", "The Butler", "Yard Bull"]);
    expect(enemies.filter((e) => e.role === "elite").map((e) => e.name).sort()).toEqual(["Big Sal", "The Peacoat", "The Professor"]);
    expect(enemies.filter((e) => e.role === "boss").map((e) => e.name)).toEqual(["The Ragman"]);
  });

  it("7 spine cases: 3 cold opens, the midpoint and 3 boss cases chosen by flags", () => {
    expect(act1SpineCases).toHaveLength(7);
    expect(act.coldOpens).toEqual(act1ColdOpens);
    expect(act1ColdOpens).toHaveLength(3);
    expect(act.boss).toEqual(act1BossDef);
    expect([act.boss.fallback, ...act.boss.variants.map((v) => v.case)]).toHaveLength(3);
    const mid = content.leads[act.midpoint]!;
    expect(mid.kind).toBe("midpoint");
    const spineIds = new Set([...act1ColdOpens, ...leadCases(mid), act.boss.fallback, ...act.boss.variants.map((v) => v.case)]);
    expect([...spineIds].sort()).toEqual(act1SpineCases.map((c) => c.id).sort());
  });

  it("12 variant cases, 3 of them elites, each reached from 1 or 2 lead texts", () => {
    const spine = new Set(act1SpineCases.map((c) => c.id));
    const variants = cases.filter((c) => !c.street && !spine.has(c.id));
    expect(variants).toHaveLength(12);
    expect(variants.filter((c) => c.tier === "elite").map((c) => c.name).sort()).toEqual(["Big Sal's Back Office", "The School on Cable Street", "Twelve Dollars and a Watch"]);
    const variantLeads = leads.filter((l) => l.kind !== "street" && l.kind !== "midpoint");
    for (const c of variants) expect([1, 2], c.name).toContain(count(variantLeads, (l) => leadCases(l).includes(c.id)));
  });

  it("8 street cases, scaled for Act 1, each with one street lead; no Act 1 street case sets a flag", () => {
    const street = cases.filter((c) => c.street);
    expect(street).toHaveLength(8);
    const streetLeads = leads.filter((l) => l.kind === "street");
    expect(streetLeads.flatMap(leadCases).sort()).toEqual(street.map((c) => c.id).sort());
    expect(act.street).toEqual(streetLeads.map((l) => l.id));
    expect(street.every((c: CaseDef) => !JSON.stringify(c).includes('"setFlag"'))).toBe(true);
  });

  it("lead texts: 16 for the variant cases, the midpoint's, and 8 on the street (plan: about 22 for the act)", () => {
    expect(["pool", "followUp", "elite", "midpoint", "street"].map((k) => count(leads, (l) => l.kind === k))).toEqual([10, 3, 3, 1, 8]);
    expect(act.pool).toHaveLength(10);
    expect(act.elites).toHaveLength(3);
  });

  it("at most 2 chains (counted by the case that starts one, whose 2 lead texts start the same chain) and at most 2 consequence leads", () => {
    const starts = new Set(leads.filter((l) => l.kind !== "followUp").flatMap(leadCases).filter((c) => content.cases[c]!.followUps.length > 0));
    expect([...starts].sort()).toEqual(["chalk_on_the_water_tower", "wine_cellar"]);
    expect(count(leads, (l) => l.cold.cold === "consequence")).toBeLessThanOrEqual(2);
  });

  it("every lead and route story part 2 prints a hint for shows that hint (rule 113)", () => {
    // "**A1-3. Chalk on the Water Tower.** Chain 1 of 3, open 4, vanishes with the chain, hint lens." and "- *The Ashworth Study* (hint key)."
    const printed = new Map<string, string>();
    for (const m of story.matchAll(/\*\*(?:A\d-\d+\. |Midpoint \(day 4\), )([^*]+?)\.\*\*[^\n]*?\b[Hh]int (\w+)/g)) printed.set(m[1]!, m[2]!);
    for (const m of story.matchAll(/^- \*([^*]+)\* \(hint (\w+)\)/gm)) printed.set(m[1]!, m[2]!);
    const shown = leads.flatMap((l) => (l.target.kind === "case" ? [[l.title, leadHints(noir, l)[0]!] as const] : l.target.routes.map((r, i) => [r.name, leadHints(noir, l)[i]!] as const)));
    // The story's titles through the words table (BUILD-WORDS W1): A Clean Pair of Hands is No Name on the Tag.
    for (const [title, hint] of [...printed]) printed.set(nameNow(title, /^content\.(leads\[[^\]]+\]\.title|cases\[[^\]]+\]\.name)$/), hint);
    const compared = shown.filter(([title]) => printed.has(title));
    // The midpoint, A1-1, A1-2's two routes and A1-3 to A1-11: every Act 1 lead the story prints.
    expect(compared.map(([title]) => title)).toHaveLength(13);
    for (const [title, hint] of compared) expect(hint, title).toBe(printed.get(title));
  });
});
