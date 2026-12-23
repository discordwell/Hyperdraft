// How the content is laid out: which file holds which card and relic, that the five decks are alike in size, where a
// spend that lasts may come from, and Act 1's cases and leads. What a card or a relic says is its own file's and its wiki
// page's; the tables of the bible's part 4 are the plan it began as, and hold nothing here.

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
const story = readFileSync(new URL("../../../../docs/yard/noir/bible/02-story.md", import.meta.url), "utf8");

type RewardCard = Exclude<CardDef, { type: "junk" }>;
// A "special" card that is not Junk is one an enemy gives (rule 144: Sneaky Pete), never a reward.
const rewardCards = Object.values(content.cards).filter((c): c is RewardCard => c.type !== "junk" && c.rarity !== "starter" && c.rarity !== "special");
const count = <T,>(xs: readonly T[], f: (x: T) => boolean) => xs.filter(f).length;
const isDrink = (c: CardDef) => c.type !== "junk" && c.archetype === "drink";

/** The reward cards by source file, each with the group its cards say they are of. */
const CARD_FILES: readonly { readonly file: string; readonly archetype: string; readonly cards: readonly CardDef[] }[] = [
  { file: "cards/bruiser.ts", archetype: "bruiser", cards: bruiserCards },
  { file: "cards/legwork.ts", archetype: "legwork", cards: legworkCards },
  { file: "cards/grifter.ts", archetype: "grifter", cards: grifterCards },
  { file: "cards/fixer.ts", archetype: "fixer", cards: fixerCards },
  { file: "cards/scholar.ts", archetype: "scholar", cards: scholarCards },
  { file: "cards/bridges.ts", archetype: "bridge", cards: bridgeCards },
  { file: "cards/neutral.ts, its drinks", archetype: "drink", cards: neutralCards.filter(isDrink) },
  { file: "cards/neutral.ts, the rest", archetype: "neutral", cards: neutralCards.filter((c) => !isDrink(c)) },
];
const RARITIES: readonly Rarity[] = ["common", "uncommon", "rare"];

describe("reward cards, by source file", () => {
  it("the game runs every source file's cards and no other, each file holding its own group", () => {
    expect(CARD_FILES.flatMap((f) => f.cards.map((c) => c.id)).sort()).toEqual(rewardCards.map((c) => c.id).sort());
    for (const f of CARD_FILES) for (const c of f.cards) expect([c.type !== "junk" && c.archetype, content.cards[c.id]], c.name).toEqual([f.archetype, c]);
  });

  it("the five decks are alike in size, rarity by rarity", () => {
    const decks = CARD_FILES.slice(0, 5).map((f) => RARITIES.map((r) => count(f.cards, (c) => c.rarity === r)));
    for (const [i, d] of decks.entries()) expect(d, CARD_FILES[i]!.file).toEqual(decks[0]);
  });
});

/** The relics by source file, each with the rarities its file may hold. */
const RELIC_FILES: readonly { readonly file: string; readonly relics: readonly RelicDef[]; readonly of: readonly string[] }[] = [
  { file: "relics/archetype.ts", relics: archetypeRelics, of: RARITIES },
  { file: "relics/drinking.ts", relics: drinkingRelics, of: RARITIES },
  { file: "relics/neutral.ts", relics: neutralRelics, of: RARITIES },
  { file: "relics/fence.ts", relics: fenceRelics, of: ["fence"] },
  { file: "relics/boss.ts", relics: bossRelics, of: ["boss"] },
];

describe("relics, by source file", () => {
  it("the game runs every source file's relics, and beside them only those a case or a caller gives", () => {
    const filed = new Set(RELIC_FILES.flatMap((f) => f.relics.map((r) => r.id)));
    for (const f of RELIC_FILES) for (const r of f.relics) expect(content.relics[r.id], r.name).toBe(r);
    for (const r of Object.values(content.relics)) if (!filed.has(r.id)) expect(r.place, `${r.name} is in no file of relics`).toBeDefined();
  });

  it.each(RELIC_FILES.map((f) => [f.file, f] as const))("%s: each of a rarity that is found there", (_file, f) => {
    expect(f.relics.filter((r) => !f.of.includes(r.rarity)).map((r) => r.name)).toEqual([]);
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
    typewriter: { rarity: "rare" },
    index_box: { rarity: "uncommon" },
    desk_sergeants_ledger: { rarity: "boss" },
    blank_check: { rarity: "boss" },
    two_timer: { rarity: "rare" },
    big_score: { rarity: "rare" },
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

  it("6 pinned, each rare or a boss relic but Index Box", () => {
    expect(Object.keys(LASTING_SPENDS)).toHaveLength(6);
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

  it("7 spine cases: 3 cold opens, the midpoint and 3 boss cases chosen by flags", () => {
    expect(act1SpineCases).toHaveLength(7);
    expect(act.coldOpens.slice(0, 3)).toEqual(act1ColdOpens);
    expect(act1ColdOpens).toHaveLength(3);
    expect(act.boss).toEqual(act1BossDef);
    expect([act.boss.fallback, ...act.boss.variants.map((v) => v.case)]).toHaveLength(3);
    const mid = content.leads[act.midpoint]!;
    expect(mid.kind).toBe("midpoint");
    const spineIds = new Set([...act1ColdOpens, ...leadCases(mid), act.boss.fallback, ...act.boss.variants.map((v) => v.case)]);
    expect([...spineIds].sort()).toEqual(act1SpineCases.map((c) => c.id).sort());
  });

  it("8 street cases, scaled for Act 1, each with one street lead; no Act 1 street case sets a flag", () => {
    const street = cases.filter((c) => c.street);
    expect(street).toHaveLength(8);
    const streetLeads = leads.filter((l) => l.kind === "street");
    expect(streetLeads.flatMap(leadCases).sort()).toEqual(street.map((c) => c.id).sort());
    expect(act.street).toEqual(streetLeads.map((l) => l.id));
    expect(street.every((c: CaseDef) => !JSON.stringify(c).includes('"setFlag"'))).toBe(true);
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
