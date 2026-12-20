// The content plan (bible part 1 section 5) and part 4's tables, counted over
// the content the game runs. Every card's and relic's printed text is read
// from part 4's markdown, so a change on either side fails here. The counts
// are one row per source file (the neutral file's drinks and the rest apart),
// so a change to one file moves its own row, and two such changes never meet
// on a line.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CardDef, CaseDef, Content, Effect, LeadDef, Op, Passives, Rarity, RelicDef, Trigger } from "@yard/core";
import { cardId, cardText, leadHints, opsIn, relicId, relicText, upgradeText } from "@yard/core";
import { noir } from "../src/index.ts";
import { bridgeCards, bruiserCards, fixerCards, grifterCards, legworkCards, neutralCards, scholarCards } from "../src/cards/index.ts";
import { archetypeRelics, bossRelics, drinkingRelics, fenceRelics, neutralRelics } from "../src/relics/index.ts";
import { act1SpineCases, act1BossDef, act1ColdOpens } from "../src/act1/spine.ts";
import { inGameWords, nameNow } from "./words-table.ts";

const content = noir.content;
const tc = { game: noir, combat: null };
const bible = readFileSync(new URL("../../../../docs/yard/noir/bible/04-cards-and-relics.md", import.meta.url), "utf8");
const story = readFileSync(new URL("../../../../docs/yard/noir/bible/02-story.md", import.meta.url), "utf8");

/** The heading line of part 4 that starts with `heading`: the words after it (a count in brackets) are the bible's own. */
function headingLine(heading: string): string {
  const at = bible.indexOf(`\n${heading}`);
  if (at < 0) throw new Error(`no heading ${heading}`);
  return bible.slice(at + 1, bible.indexOf("\n", at + 1));
}

/** The rows of the table under the heading that starts with `heading`, as cells, with the vocabulary tags ("**(V18)**") dropped. */
function tableUnder(heading: string): string[][] {
  const line = headingLine(heading);
  const rest = bible.slice(bible.indexOf(`\n${line}\n`) + line.length + 2);
  const end = rest.search(/\n#{2,3} /);
  const lines = (end < 0 ? rest : rest.slice(0, end)).split("\n").filter((l) => l.startsWith("| "));
  // The header row, then the data rows: the |---| row starts "|-".
  return lines.slice(1).map((l) => l.split("|").slice(1, -1).map((c) => c.replace(/\s*\*\*\(V[^)]*\)\*\*/g, "").trim()));
}

const SECTIONS: readonly [string, string][] = [
  ["## 1. Bruiser", "bruiser"],
  ["## 2. Legwork", "legwork"],
  ["## 3. Grifter", "grifter"],
  ["## 4. Fixer", "fixer"],
  ["## 5. Scholar", "scholar"],
  ["## 6. Bridges", "bridge"],
  ["## 7. Neutral", "neutral"],
];

type Row = { readonly section: string; readonly name: string; readonly rarity: string; readonly drink: boolean; readonly cost: number; readonly type: string; readonly symbols: string[]; readonly text: string; readonly upgraded: string };

const ROWS: readonly Row[] = SECTIONS.flatMap(([heading, section]) =>
  tableUnder(heading).map(([name, rarity, cost, type, symbols, text, upgraded]): Row => ({
    section,
    name: name!,
    // The doubled pool's bridges hold a common and a rare too, so their table prints a rarity as the others do, and its
    // pair further along.
    rarity: rarity!.split(",")[0]!.trim().toLowerCase(),
    drink: rarity!.includes("drink"),
    cost: Number(cost),
    type: type!.toLowerCase(),
    symbols: symbols!.split(",").map((s) => s.trim()),
    text: text!,
    upgraded: upgraded!,
  })),
);

type RewardCard = Exclude<CardDef, { type: "junk" }>;
// A "special" card that is not Junk is one an enemy gives (rule 144: Sneaky Pete), never a reward.
const rewardCards = Object.values(content.cards).filter((c): c is RewardCard => c.type !== "junk" && c.rarity !== "starter" && c.rarity !== "special");
const byName = new Map(rewardCards.map((c) => [c.name, c]));
const groupOf = (c: CardDef) => (c.type !== "junk" && c.archetype === "drink" ? "neutral" : c.type === "junk" ? "junk" : c.archetype);
const count = <T,>(xs: readonly T[], f: (x: T) => boolean) => xs.filter(f).length;
const isDrink = (c: CardDef) => c.type !== "junk" && c.archetype === "drink";

/**
 * Part 1 section 5's reward cards by source file: by rarity [common, uncommon, rare], the symbols they show and the wilds
 * among them, and the cards with Pocket (lint 9 allows 4 in all). Extra loose (2026-12-06, BRIEF 5.11; the one tuning
 * since 2026-12-08): each deck's power is uncommon, so it is offered before the boss.
 */
type CardFile = {
  readonly file: string;
  readonly archetype: string;
  readonly cards: readonly CardDef[];
  readonly rarity: readonly [number, number, number];
  readonly symbols: number;
  readonly wild: number;
  readonly pocket: number;
};
const CARD_FILES: readonly CardFile[] = [
  { file: "cards/bruiser.ts", archetype: "bruiser", cards: bruiserCards, rarity: [4, 7, 2], symbols: 19, wild: 1, pocket: 0 },
  { file: "cards/legwork.ts", archetype: "legwork", cards: legworkCards, rarity: [4, 7, 2], symbols: 19, wild: 2, pocket: 0 },
  { file: "cards/grifter.ts", archetype: "grifter", cards: grifterCards, rarity: [4, 7, 2], symbols: 19, wild: 2, pocket: 0 },
  { file: "cards/fixer.ts", archetype: "fixer", cards: fixerCards, rarity: [4, 7, 2], symbols: 20, wild: 2, pocket: 3 },
  { file: "cards/scholar.ts", archetype: "scholar", cards: scholarCards, rarity: [8, 14, 4], symbols: 49, wild: 6, pocket: 0 },
  { file: "cards/bridges.ts", archetype: "bridge", cards: bridgeCards, rarity: [2, 17, 1], symbols: 40, wild: 0, pocket: 0 },
  { file: "cards/neutral.ts, its drinks", archetype: "drink", cards: neutralCards.filter(isDrink), rarity: [5, 3, 0], symbols: 9, wild: 2, pocket: 0 },
  { file: "cards/neutral.ts, the rest", archetype: "neutral", cards: neutralCards.filter((c) => !isDrink(c)), rarity: [5, 7, 5], symbols: 20, wild: 6, pocket: 0 },
];

describe("reward cards: part 1 section 5's, by source file, as part 4 prints them", () => {
  it("the game runs every source file's cards and no other, each file holding its own group", () => {
    expect(CARD_FILES.flatMap((f) => f.cards.map((c) => c.id)).sort()).toEqual(rewardCards.map((c) => c.id).sort());
    for (const f of CARD_FILES) for (const c of f.cards) expect([c.type !== "junk" && c.archetype, content.cards[c.id]], c.name).toEqual([f.archetype, c]);
  });

  it.each(CARD_FILES.map((f) => [f.file, f] as const))("%s: by rarity, its symbols and wilds, and Pocket", (_file, f) => {
    const symbols = f.cards.flatMap((c) => (c.type === "junk" ? [] : c.symbols));
    const pocket = count(f.cards, (c) => c.type !== "junk" && (c.base.keywords.includes("pocket") || c.upgraded.keywords.includes("pocket")));
    const rarity = (["common", "uncommon", "rare"] as Rarity[]).map((r) => count(f.cards, (c) => c.rarity === r));
    expect([rarity, symbols.length, count(symbols, (s) => s === "wild"), pocket]).toEqual([f.rarity, f.symbols, f.wild, f.pocket]);
  });

  it("part 4's tables hold one row per card, and every card has its row", () => {
    expect(ROWS.map((r) => r.name).sort()).toEqual(rewardCards.map((c) => c.name).sort());
  });

  it.each(ROWS.map((r) => [r.name, r] as const))("%s: group, rarity, cost, type, symbols and text, base and upgraded", (_name, row) => {
    const def = byName.get(row.name)!;
    expect([groupOf(def), def.rarity, def.archetype === "drink", def.base.cost, def.type, [...def.symbols]]).toEqual([row.section, row.rarity, row.drink, row.cost, row.type, row.symbols]);
    expect(cardText(tc, def, false)).toBe(row.text);
    expect(upgradeText(tc, def)).toBe(row.upgraded);
  });

  it("3 Junk cards: Bruise, Hangover, Chalked Palm", () => {
    expect(Object.values(content.cards).filter((c) => c.type === "junk").map((c) => c.name).sort()).toEqual(["Bruise", "Chalked Palm", "Hangover"]);
  });
});

/** Part 1 section 5's relics by source file, each with the part 4 section that prints them: [common, Fence-only, uncommon, rare, boss]. */
type RelicFile = { readonly file: string; readonly heading: string; readonly relics: readonly RelicDef[]; readonly rarity: readonly [number, number, number, number, number] };
const RELIC_FILES: readonly RelicFile[] = [
  { file: "relics/archetype.ts", heading: "### 8.1 Archetype relics", relics: archetypeRelics, rarity: [10, 0, 5, 5, 0] },
  { file: "relics/drinking.ts", heading: "### 8.2 Drinking relics", relics: drinkingRelics, rarity: [4, 0, 3, 1, 0] },
  { file: "relics/neutral.ts", heading: "### 8.3 Case and neutral relics", relics: neutralRelics, rarity: [4, 0, 7, 2, 0] },
  { file: "relics/fence.ts", heading: "### 8.4 Fence-only relics", relics: fenceRelics, rarity: [0, 5, 0, 0, 0] },
  { file: "relics/boss.ts", heading: "### 8.5 Boss relics", relics: bossRelics, rarity: [0, 0, 0, 0, 10] },
];

/** The archetype relics of each deck, by the job part 4 prints: [common, uncommon, rare]. */
const DECK_RELICS: Readonly<Record<string, readonly [number, number, number]>> = {
  Bruiser: [2, 1, 1],
  Legwork: [2, 1, 1],
  Grifter: [2, 1, 1],
  Fixer: [2, 1, 1],
  Scholar: [2, 1, 1],
};

describe("relics: part 1 section 5's, by source file, as part 4 prints them", () => {
  it("the game runs every source file's relics and no other", () => {
    expect(RELIC_FILES.flatMap((f) => f.relics.map((r) => r.id)).sort()).toEqual(Object.keys(content.relics).sort());
    for (const f of RELIC_FILES) for (const r of f.relics) expect(content.relics[r.id], r.name).toBe(r);
  });

  it.each(RELIC_FILES.map((f) => [f.file, f] as const))("%s: by rarity", (_file, f) => {
    expect(["common", "fence", "uncommon", "rare", "boss"].map((r) => count(f.relics, (x) => x.rarity === r))).toEqual(f.rarity);
  });

  it("archetype relics by deck, by the job part 4 prints", () => {
    const jobs = tableUnder("### 8.1 Archetype relics");
    expect([...new Set(jobs.map((row) => row[2]))].sort()).toEqual(Object.keys(DECK_RELICS).sort());
    for (const [job, split] of Object.entries(DECK_RELICS)) {
      const mine = jobs.filter((row) => row[2] === job).map((row) => row[1]);
      expect(["Common", "Uncommon", "Rare"].map((r) => count(mine, (x) => x === r)), job).toEqual(split);
    }
  });

  it.each(RELIC_FILES.map((f) => [f.heading.slice(4), f] as const))("%s: every row's relic, in order, with its rarity and text", (_heading, f) => {
    const rows = tableUnder(f.heading);
    // The bible's names and game words through the words table (BUILD-WORDS W1): Little Black Book is Address Book.
    expect(f.relics.map((r) => r.name)).toEqual(rows.map((r) => nameNow(r[0]!, /^content\.relics\[[^\]]+\]\.name$/)));
    for (const [i, r] of f.relics.entries()) {
      expect([r.rarity, relicText(tc, r)], r.name).toEqual([rows[i]![1]!.toLowerCase(), inGameWords(rows[i]![3]!)]);
    }
  });
});

describe("part 4's headings", () => {
  it.each([...SECTIONS.map(([h]) => h), ...RELIC_FILES.map((f) => f.heading)])("%s: a count in brackets is its table's rows", (heading) => {
    const said = /\((\d+)/.exec(headingLine(heading).slice(heading.length));
    if (said !== null) expect(tableUnder(heading)).toHaveLength(Number(said[1]));
  });
});

describe("T3 (the doubled pool): a spend that lasts past the turn comes only from the items pinned here", () => {
  // The owner's Act 1 break was the fourth spend. A spend lasts past the turn where a spend limit is raised for the
  // encounter or always, or a raise or a Both comes every turn. Each source is rare or a boss relic, but
  // Index Box, an uncommon relic whose Both waits on all 5 symbols in hand. No source: a limit lowered always (Night
  // Shift, Lamp Pin), a spend from the window (V34a), which raises no limit, and a raise for the turn that a kill or a
  // play sets off (Prize Belt's, as a card's own). `built: false` marks an item the plan adds that its file does not
  // hold yet: the change that adds it drops that mark.
  const LASTING_SPENDS: Readonly<Record<string, { readonly rarity: string; readonly built?: false }>> = {
    case_board: { rarity: "rare" },
    typewriter: { rarity: "rare" },
    index_box: { rarity: "uncommon" },
    desk_sergeants_ledger: { rarity: "boss" },
    blank_check: { rarity: "boss" },
    two_timer: { rarity: "rare", built: false },
    big_score: { rarity: "rare", built: false },
  };
  const raises = (op: Op) => (op.op === "spendLimit" && op.delta > 0) || op.op === "giveBoth";
  const forTheEncounter = (op: Op) => op.op === "spendLimit" && op.delta > 0 && op.lasts === "encounter";
  /** The operations a trigger at the start or end of every turn does every turn: not those inside an `if` on one turn. */
  const everyTurnOps = (e: Effect): Op[] =>
    e.flatMap((op) => (op.op === "if" ? [op, ...(op.cond.cond === "turnIs" ? [] : everyTurnOps(op.then)), ...everyTurnOps(op.else)] : op.op === "delay" ? [op, ...everyTurnOps(op.effect)] : [op]));
  const everyTurn = (t: Trigger) => (t.on === "turnStart" || t.on === "turnEnd") && t.when?.cond !== "turnIs";
  const lasts = (p: Passives) =>
    p.statics.some((s) => s.mod === "spendLimitAlways" && s.delta > 0) || p.triggers.some((t) => opsIn(t.effect).some(forTheEncounter) || (everyTurn(t) && everyTurnOps(t.effect).some(raises)));
  /** Every card and relic that gives a spend lasting past the turn, by id, with its rarity. */
  const sources = (c: Content): Record<string, string> =>
    Object.fromEntries([
      ...Object.values(c.cards).flatMap((d) => {
        if (d.type === "junk") return [];
        const played = [d.base, d.upgraded].some((f) => [f.effect, f.spent ?? []].some((e) => opsIn(e).some(forTheEncounter)));
        return played || (d.type === "habit" && [d.base, d.upgraded].some((f) => lasts(f.passives))) ? [[d.id, d.rarity]] : [];
      }),
      ...Object.values(c.relics).flatMap((r) => (lasts(r.passives) ? [[r.id, r.rarity]] : [])),
    ]);
  const built = Object.fromEntries(Object.entries(LASTING_SPENDS).flatMap(([id, x]) => (x.built === false ? [] : [[id, x.rarity]])));

  it("7 pinned, each rare or a boss relic but Index Box", () => {
    expect(Object.keys(LASTING_SPENDS)).toHaveLength(7);
    expect(Object.entries(LASTING_SPENDS).filter(([, x]) => x.rarity !== "rare" && x.rarity !== "boss").map(([id]) => id)).toEqual(["index_box"]);
  });

  it("the game holds the pinned items it has built, each at its rarity, and no other", () => {
    expect(sources(content)).toEqual(built);
  });

  it("catches a relic, a Habit and a card that each give a lasting spend, and passes a limit lowered, a raise on one turn or on a kill, and a card's raise", () => {
    const relic = (id: string, rarity: RelicDef["rarity"], passives: Passives): RelicDef => ({ id: relicId(id), name: id, rarity, passives });
    const card = (id: string, type: "skill" | "habit", effect: Effect, passives: Passives = { triggers: [], statics: [] }): CardDef => {
      const f = { cost: 1, keywords: [], effect, passives };
      return type === "habit"
        ? { id: cardId(id), name: id, rarity: "uncommon", archetype: "neutral", type, symbols: ["key"], base: f, upgraded: f }
        : { id: cardId(id), name: id, rarity: "common", archetype: "neutral", type, symbols: ["key"], base: { cost: 1, keywords: [], effect }, upgraded: { cost: 1, keywords: [], effect } };
    };
    const none = { triggers: [], statics: [] };
    const both: Effect = [{ op: "giveBoth" }];
    const turn: Effect = [{ op: "spendLimit", delta: 1, lasts: "turn" }];
    const planted: Content = {
      ...content,
      relics: {
        ...content.relics,
        ...Object.fromEntries([
          relic("t3_raised", "common", { triggers: [], statics: [{ mod: "spendLimitAlways", delta: 1 }] }),
          relic("t3_lowered", "boss", { triggers: [], statics: [{ mod: "spendLimitAlways", delta: -1 }] }),
          relic("t3_first_turn", "common", { triggers: [{ on: "turnStart", when: { cond: "turnIs", turn: 1 }, effect: both }, { on: "encounterStart", when: null, effect: [{ op: "delay", effect: turn }] }], statics: [] }),
          relic("t3_on_a_kill", "rare", { triggers: [{ on: "enemyDefeated", when: null, effect: turn }], statics: [] }),
          relic("t3_each_night", "rare", { triggers: [{ on: "turnEnd", when: null, effect: [{ op: "delay", effect: both }] }], statics: [] }),
        ].map((r) => [r.id, r])),
      },
      cards: {
        ...content.cards,
        ...Object.fromEntries([
          card("t3_every_turn", "habit", [], { triggers: [{ on: "turnStart", when: null, effect: turn }], statics: [] }),
          card("t3_on_one_turn", "habit", both, { triggers: [{ on: "turnStart", when: null, effect: [{ op: "if", cond: { cond: "turnIs", turn: 2 }, then: both, else: [] }] }], statics: [] }),
          card("t3_encounter", "skill", [{ op: "spendLimit", delta: 1, lasts: "encounter" }], none),
          card("t3_this_turn", "skill", [...turn, ...both]),
        ].map((d) => [d.id, d])),
      },
    };
    expect(sources(planted)).toEqual({ ...built, t3_raised: "common", t3_each_night: "rare", t3_every_turn: "uncommon", t3_encounter: "common" });
  });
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
