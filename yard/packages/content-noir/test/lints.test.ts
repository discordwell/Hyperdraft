// Part 1 section 5's authoring lints over every case, card and relic the game
// holds, lint 12 (loops) included. Lints 1 (a one-symbol deck closes each case) and 2, 4, 6 and 9 run in
// act1-leads.test.ts, act1-enemies-spine.test.ts and content.test.ts, and lint
// 13 (upgrades) in upgrades.test.ts; lint 10 is the wiki's (packages/wiki,
// `pnpm wiki:check`).

import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CardDef, CaseDef, CaseId, Content, Effect, FlagId, Trigger } from "@yard/core";
import { OPS_ALLOWED_IN, cardId, caseId, loopsIn, opsIn, relicId } from "@yard/core";
import { noir } from "../src/index.ts";
import { summon } from "../src/dsl.ts";
import { YARD_BULL } from "../src/act1/enemies.ts";
import { FIRE_UNANSWERED } from "../src/flags.ts";
import { BAND, SEEDS, caseVersions, fastPace, incomingStill, incomingTable } from "./incoming.ts";

const content = noir.content;
const cases = Object.values(content.cases);

/**
 * The owner's encounter (story A1-1: "exactly as mechanics section 7 plays
 * it") is lint 2's stated exception, and lint 8's too: its Scene brings 1 or 2
 * rats a turn, so turn 3 can show 6 rats biting for 12. Changing it would
 * change the bible's own replay.
 */
const OWNERS_ENCOUNTER: CaseId = "wine_cellar" as CaseId;

const incoming = (c: CaseDef, runSeed: number, flags: readonly FlagId[]) => incomingStill(noir, c, runSeed, flags);

describe("lint 8: over the first 3 turns, incoming never exceeds the top of its band and averages at least its bottom", () => {
  const versions = caseVersions(content);
  it.each(versions.map(([c, flags]) => [`${c.name}${flags.length > 0 ? ` with ${flags.join(", ")}` : ""}`, c, flags] as const))("%s", (_name, c, flags) => {
    if (c.id === OWNERS_ENCOUNTER) return;
    const band = BAND[c.tier];
    let max = 0;
    let sum = 0;
    for (const sd of SEEDS) {
      const turns = incoming(c, sd, flags);
      max = Math.max(max, ...turns);
      sum += turns.reduce((a, b) => a + b, 0) / turns.length;
    }
    expect(max, "top").toBeLessThanOrEqual(band.high);
    // A flag may make a case easier than its band (rule 139: cufflink's Hesitate is earned), never harder.
    if (flags.length === 0) expect(sum / SEEDS.length, "average").toBeGreaterThanOrEqual(band.low);
  });

  it("the owner's encounter is the one exception, and still needs it", () => {
    const c = content.cases[OWNERS_ENCOUNTER]!;
    expect(Math.max(...SEEDS.flatMap((sd) => incoming(c, sd, [])))).toBeGreaterThan(BAND.normal.high);
  });

  it("the midpoint's fire_unanswered version is among those measured", () => {
    expect(versions.some(([c, f]) => c.id === "the_jungle_under_the_viaduct" && f.includes(FIRE_UNANSWERED))).toBe(true);
  });
});

/**
 * Lint 8 read with fast fills (incoming.ts `incomingFast`, 2026-12-03, for the
 * Act 1 retuning): the case versions over the top of their band when every
 * step fills at the earliest turn a player could fill it, each with its worst
 * incoming. Empty today. A case that joins or leaves this list fails the
 * reading until the list says so, so a step that brings enemies too early
 * shows here even though lint 8 cannot see it.
 */
const OVER_WITH_FAST_FILLS: Readonly<Record<string, number>> = {};

describe("lint 8 with fast fills: incoming over the first 3 turns when every step fills at the earliest turn", () => {
  it("reads the starting deck's fast pace: Case File and Gumshoe spent; Shot of Rye, Rough Up and two Jabs played", () => {
    expect(fastPace(content)).toEqual({ wilds: 4, kill: 27 });
  });

  // The content diagnosis's wave (its item 3): the yard bulls come when "Dot's bedroll" fills. Lint 8's idle player never fills it.
  it("sees two Yard Bulls that come when a step fills, which lint 8 cannot", () => {
    const jungle = content.cases[caseId("the_jungle_under_the_viaduct")]!;
    const [first, ...rest] = jungle.steps.map((s) => (s.key === "dots_bedroll" ? { ...s, onFill: [summon(YARD_BULL, 2)] } : s));
    const waved: CaseDef = { ...jungle, steps: [first!, ...rest] };
    const game = { ...noir, content: { ...content, cases: { ...content.cases, [jungle.id]: waved } } };
    const [row] = incomingTable(game, [[waved, []]], SEEDS.slice(0, 10));
    expect(row!.still).toBeLessThanOrEqual(BAND.normal.high);
    expect(row!.fast).toBeGreaterThan(BAND.normal.high);
  });

  it("finds over its band only the cases it names", () => {
    const rows = incomingTable(noir, caseVersions(content).filter(([c]) => c.id !== OWNERS_ENCOUNTER));
    // YARD_LINT_REPORT=path writes the table as JSON, one row per case version.
    const report = process.env["YARD_LINT_REPORT"];
    if (report !== undefined) writeFileSync(report, JSON.stringify(rows, null, 1));
    expect(Object.fromEntries(rows.filter((r) => r.fast > r.top).map((r) => [r.version, r.fast]))).toEqual(OVER_WITH_FAST_FILLS);
  }, 300_000);
});

describe("lint 3: no card has Drink above 2", () => {
  it("every face of every card", () => {
    for (const c of Object.values(content.cards)) {
      if (c.type === "junk") continue;
      for (const f of [c.base, c.upgraded]) for (const op of opsIn(f.effect)) if (op.op === "drink") expect(op.n, c.name).toBeLessThanOrEqual(2);
    }
  });
});

describe("lint 11: only a card's own text scries", () => {
  const triggerEffects = (ts: readonly Trigger[]): Effect[] => ts.map((t) => t.effect);
  it("no trigger, intent, on-fill effect, reward or rival result holds a scry", () => {
    const effects: [string, Effect][] = [
      ...Object.values(content.relics).flatMap((r) => triggerEffects(r.passives.triggers).map((e): [string, Effect] => [r.name, e])),
      ...Object.values(content.cards).flatMap((c) => (c.type === "habit" ? [c.base, c.upgraded].flatMap((f) => triggerEffects(f.passives.triggers).map((e): [string, Effect] => [c.name, e])) : [])),
      ...Object.values(content.cards).flatMap((c) => (c.type === "junk" ? [] : [c.base.spent, c.upgraded.spent].flatMap((e): [string, Effect][] => (e === undefined ? [] : [[c.name, e]])))),
      ...Object.values(content.enemies).flatMap((e) => [...e.pattern.actions.map((a) => a.effect), ...triggerEffects(e.triggers)].map((x): [string, Effect] => [e.name, x])),
      ...cases.flatMap((c) => [
        ...(c.scene.pattern?.actions.map((a) => a.effect) ?? []),
        ...c.steps.map((s) => s.onFill),
        ...(c.optional === null ? [] : [c.optional.reward]),
        ...(c.rival === null ? [] : [c.rival.result]),
        c.onClose,
      ].map((x): [string, Effect] => [c.name, x])),
    ];
    const bad = effects.filter(([, e]) => opsIn(e).some((op) => op.op === "scry")).map(([n]) => n);
    expect(bad).toEqual([]);
    for (const slot of ["passive", "spent", "intent", "caseEffect", "run"] as const) expect(OPS_ALLOWED_IN[slot] as readonly string[], slot).not.toContain("scry");
  });
});

describe("lint 12: no loop of 3 or fewer distinct cards and relics gives back more energy and more cards than it uses", () => {
  const named = (c: Content) => loopsIn(c, 3).map((l) => `${[...l.pieces].sort().join(" + ")}: ${l.cycle.join(", ")}`);

  it("every card, Habit and relic", () => {
    expect(named(content)).toEqual([]);
  });

  it("finds the loops the loop finder found before Black Coffee and Under the Table took Exhaust", () => {
    const noExhaust = (c: CardDef): CardDef => {
      if (c.type !== "skill") throw new Error(`${c.id} is not a skill`);
      const strip = (f: typeof c.base) => ({ ...f, keywords: f.keywords.filter((k) => k !== "exhaust") });
      return { ...c, base: strip(c.base), upgraded: strip(c.upgraded) };
    };
    const cards = { ...content.cards };
    for (const id of [cardId("black_coffee"), cardId("under_the_table")]) cards[id] = noExhaust(content.cards[id]!);
    // The texts of that time: Black Coffee drew 2 (3 upgraded) and Hair of the Dog gave 1 energy a drink. The
    // bill (2026-12-03) cut Black Coffee to 1 card and rewrote Hair of the Dog, so neither loops today.
    const coffee = cards[cardId("black_coffee")]!;
    if (coffee.type !== "skill") throw new Error("Black Coffee is not a skill");
    const drawing = (f: typeof coffee.base, n: number) => ({ ...f, effect: [{ op: "setDrunk", n: 0 }, { op: "draw", n }] as Effect });
    cards[cardId("black_coffee")] = { ...coffee, base: drawing(coffee.base, 2), upgraded: drawing(coffee.upgraded, 3) };
    const hair = content.relics[relicId("hair_of_the_dog")]!;
    const oldHair = { ...hair, passives: { triggers: [{ on: "drinkPlayed", when: null, effect: [{ op: "gainEnergy", n: 1 }] }] as Trigger[], statics: [] } };
    const before: Content = { ...content, cards, relics: { ...content.relics, [hair.id]: oldHair } };
    const found = loopsIn(before, 3).map((l) => [...l.pieces].sort().join(" + "));
    expect(found).toEqual(expect.arrayContaining(["under_the_table", "black_coffee + bourbon", "black_coffee + shot_of_rye", "absinthe + black_coffee + hair_of_the_dog"]));
  });

  it("leaves loops that only break even to rule 160: the free draw cards", () => {
    const even = loopsIn(content, 3, true).map((l) => [...l.pieces].sort().join(" + "));
    expect(even).toEqual(expect.arrayContaining(["pick_the_lock", "night_owl", "loose_thread"]));
    expect(loopsIn(content, 3, true).every((l) => l.energy === 0 || l.cards === 0)).toBe(true);
  });
});
