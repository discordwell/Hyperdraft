// Part 1 section 5's authoring lints over every case, card and relic the game
// holds, lint 12 (loops) included. Lints 1 (a one-symbol deck closes each case) and 2, 4, 6 and 9 run in
// act1-leads.test.ts, act1-enemies-spine.test.ts and content.test.ts, and lint
// 13 (upgrades) in upgrades.test.ts; lint 10 is the wiki's (packages/wiki,
// `pnpm wiki:check`).

import { describe, expect, it } from "vitest";
import type { CardDef, CaseDef, CaseId, CaseTier, Content, Effect, FlagId, GameState, Trigger } from "@yard/core";
import { OPS_ALLOWED_IN, SCHEMA, cardId, contentHash, createLog, encSim, finishEncounter, initialRun, loopsIn, observe, opsIn, relicId, seed, startEncounter, step } from "@yard/core";
import { noir } from "../src/index.ts";
import { FIRE_UNANSWERED } from "../src/flags.ts";

const content = noir.content;
const cases = Object.values(content.cases);

/** Part 1 section 3.3's incoming bands, Act 1. */
const BAND: Record<CaseTier, { readonly low: number; readonly high: number }> = {
  normal: { low: 4, high: 8 },
  elite: { low: 9, high: 14 },
  boss: { low: 10, high: 16 },
};

/**
 * The owner's encounter (story A1-1: "exactly as mechanics section 7 plays
 * it") is lint 2's stated exception, and lint 8's too: its Scene brings 1 or 2
 * rats a turn, so turn 3 can show 6 rats biting for 12. Changing it would
 * change the bible's own replay.
 */
const OWNERS_ENCOUNTER: CaseId = "wine_cellar" as CaseId;

/** Incoming on the screen (rule 154) at the start of each of the first 3 turns, the player spending nothing. */
function incoming(c: CaseDef, runSeed: number, flags: readonly FlagId[]): number[] {
  const run = initialRun(noir, {
    seed: seed(runSeed), difficulty: "regular", forced: {},
    deck: content.starterDeck.map((card) => ({ card, upgraded: false })),
    hp: 70, gold: 99, relics: [], flags: [...flags],
  });
  let state: GameState = { schema: SCHEMA, contentHash: contentHash(content), run, screen: { screen: "board" } };
  const sim = { game: noir, state, log: createLog(false) };
  startEncounter(sim, { caseId: c.id, soured: false, street: c.street ? { act: 1, day: 2 } : null });
  if (state.screen.screen === "encounter" && state.screen.enc.outcome !== null) finishEncounter(encSim(sim));
  const out: number[] = [];
  for (let t = 1; t <= 3 && state.screen.screen === "encounter"; t++) {
    const o = observe(noir, state);
    if (o.screen.view !== "encounter") break;
    out.push(o.screen.incoming.total);
    const r = step(noir, state, { t: "endTurn", spend: [], optionalFirst: false });
    if (!r.ok) throw new Error("rejected");
    state = r.state;
  }
  return out;
}

const SEEDS = Array.from({ length: 120 }, (_, i) => 1 + i);

/** Every flag a case's start reads (Scene and enemy swaps, enemy slots, start progress), so lint 8 measures each version of the case. */
function startFlags(c: CaseDef): FlagId[] {
  const flags = new Set<FlagId>();
  for (const p of [c.scene.pattern, ...c.enemies.map((s) => content.enemies[s.enemy]!.pattern)]) for (const sw of p?.swaps ?? []) if (sw.when.swap === "flag") flags.add(sw.when.flag);
  for (const s of c.enemies) if (s.ifFlag !== undefined) flags.add(s.ifFlag);
  return [...flags];
}

describe("lint 8: over the first 3 turns, incoming never exceeds the top of its band and averages at least its bottom", () => {
  const versions = cases.flatMap((c) => [[c, [] as FlagId[]] as const, ...startFlags(c).map((f) => [c, [f]] as const)]);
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
