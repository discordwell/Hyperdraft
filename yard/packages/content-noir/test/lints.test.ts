// Part 1 section 5's authoring lints over every case, card and relic the game
// holds: lints 3, 8, 11, 12 and 14 to 20 here (encounter v2's 15 to 20 read by
// encounter-lints.ts), with the doubled pool's T1, T2 and T5. Lint 1 (a
// one-symbol deck closes each case) and 2, 4, 6 and 9 run in act1-leads.test.ts,
// act1-enemies-spine.test.ts and content.test.ts, lint 1's Tier 0 bots in
// sim/test/stalemate.test.ts, lint 13 (upgrades) in upgrades.test.ts, and T3 in
// content-plan.test.ts; lint 10 is the wiki's (packages/wiki, `pnpm wiki:check`).
//
// Encounter v2's lints ask for things only a case staged by hand can have (an
// opening line, a bystander, a last wave that is harder). Batches B1 to B4
// (2026-12-04) staged every Act 1 case by hand, so no lint keeps a waiting
// list: each holds for every case.

import { describe, expect, it } from "vitest";
import type { CaseDef, Content, Effect, Line, Mark, Person, Trigger } from "@yard/core";
import { loopsIn, opsIn, triggerRings } from "@yard/core";
import { noir } from "../src/index.ts";
import { oldPlan } from "./old-plan.ts";
import { optionalsWithNoPay, uncappedGrowth } from "./encounter-lints.ts";

const content = noir.content;
const cases = Object.values(content.cases);
/** The content without the fights whose waves, first turns, steps and growth are their own odd rule's (old-plan.ts). */
const plain: Content = oldPlan(content);

/**
 * Lint 20's staging clauses (encounter v2 2.6 and 3.4), as far as content can say them: every person a picture stands
 * or a line names is one the game knows (a beat has at most one line, which the type holds); every spot lies on the
 * picture; and a wave comes in by one of its picture's ways. The words build (BUILD-WORDS W1, 2026-12-09) retired the
 * clause "a line has at most 12 words": WORDS.md rule 6 budgets a screen, not a sentence. That Augie's spots lie left of the
 * largest row of enemies by his width (audit item 20) reads the screen's layout, so the redraw holds it.
 */
function stagingFaults(c: Content, def: CaseDef): string[] {
  const out: string[] = [];
  const known = (who: string) => c.people[who as never] !== undefined;
  const onPicture = (m: Mark) => {
    const x = typeof m === "number" ? m : m.x;
    return x >= 0 && x <= 1 && (typeof m === "number" || (m.lift >= 0 && m.lift <= 1));
  };
  const line = (l: Line | null | undefined, where: string) => {
    if (l === null || l === undefined) return;
    if (l.who.by === "person" && !known(l.who.person)) out.push(`${where}: the line's speaker ${l.who.person} is no person`);
    if (l.who.by === "enemy" && c.enemies[l.who.enemy] === undefined) out.push(`${where}: the line's speaker ${l.who.enemy} is no enemy`);
  };
  const people = (ps: readonly Person[] | undefined, where: string) => {
    for (const p of ps ?? []) {
      if (!known(p.who)) out.push(`${where}: ${p.who} is no person`);
      if (!onPicture(p.at)) out.push(`${where}: ${p.who} stands off the picture`);
    }
  };
  line(def.opening, `${def.id} opening`);
  people(def.people, def.id);
  const steps = def.beats.flatMap((b) => b.steps.map((s) => s.key as string));
  // Rule 184 (story v2 C5): a person who leaves when a step fills names a step of her own case.
  for (const p of [...def.people, ...def.beats.flatMap((b) => b.people ?? [])]) if (p.until !== undefined && !steps.includes(p.until)) out.push(`${def.id}: ${p.who} leaves on ${p.until}, which is no step of the case`);
  def.beats.forEach((b, i) => {
    line(b.line, `${def.id} beat ${i + 1}`);
    people(b.people, `${def.id} beat ${i + 1}`);
    for (const s of b.steps) if (!onPicture(s.at)) out.push(`${def.id} ${s.key}: Augie's spot is off the picture`);
    // Rule 175 (story v2 C4 and C5): a step's line, said as it fills, names a person or enemy of the game.
    for (const s of b.steps) line(s.line, `${def.id} ${s.key}`);
  });
  def.waves.forEach((w, i) => {
    if (w.waits !== undefined && !onPicture(w.waits)) out.push(`${def.id} wave ${i + 1} waits off the picture`);
    const ways = [def.place, ...def.beats.flatMap((b) => (b.place === undefined ? [] : [b.place]))].flatMap((p) => p.ways.map((x) => x.id));
    if (w.via !== undefined && !ways.includes(w.via)) out.push(`${def.id} wave ${i + 1} comes in by ${w.via}, which no picture of its case has`);
  });
  return out;
}

describe("lint 20, staging: the picture holds who it names, every spot is on the picture", () => {
  it("holds for every case", () => {
    expect(cases.flatMap((c) => stagingFaults(content, c))).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// Encounter v2's lints 15 to 21 (encounter-lints.ts)

// R7 (story v2 BUILD R7; story v3 10.3; Her Mark stage 4, wave a, 2026-12-09): optionalPays. Every optional step pays
// something small when it fills: gold, a heal, a card grant or a hot tip. The last three that paid nothing waited on
// Act 3's wave (Her Mark 4c): Read one more page pays a second card choice (C8), and Talk Dot down retired with both of
// the old boss's forms (C10). None is excepted now.
describe("optionalPays: every optional step pays gold, a heal, a card grant or a hot tip", () => {
  it("holds for every case", () => {
    expect(optionalsWithNoPay(plain)).toEqual([]);
  });
});

// The maintainer's ruling 13 (2026-12-04), narrowed on 2026-12-06 (BRIEF 5.10, the owner: "games are meant to feel like
// you're breaking the game a little bit"): the constraint keeps its anti-farm job. Nothing that outlasts the encounter
// (healing, rewards) is earned without limit inside it; Grit and statuses, which end with it, grow without limit.
describe("lint 22, the standing constraint: nothing that outlasts the encounter is earned without limit inside it", () => {
  it("holds for every relic and Habit", () => {
    expect(uncappedGrowth(content)).toEqual([]);
  });
});

// Encounter v2 3.4's standing constraint, lingering earns nothing, kept by its anti-farm job (2026-12-06, BRIEF 5.10):
// a turn's growth that ends with the encounter (Bad Temper's Grit, The Long Con's Bleeding) is allowed; healing is not.
describe("the standing constraint: no card or relic heals you by the turn inside an encounter", () => {
  it("no relic or Habit heals you at the start of each turn", () => {
    const heals = (e: Effect) => opsIn(e).some((op) => op.op === "heal");
    const habits = Object.values(content.cards).flatMap((c) => (c.type === "habit" ? [c.base, c.upgraded].map((f) => [c.name, f.passives.triggers] as const) : []));
    const relics = Object.values(content.relics).map((r) => [r.name, r.passives.triggers] as const);
    const bad = [...habits, ...relics].flatMap(([name, ts]) => ts.filter((t) => t.on === "turnStart" && heals(t.effect)).map(() => name));
    expect(bad).toEqual([]);
  });
});

/** Every relic's and Habit's trigger, both faces of a Habit, each with the item that holds it. */
const passiveTriggers = (c: Content): { readonly name: string; readonly trigger: Trigger }[] => [
  ...Object.values(c.cards).flatMap((d) => (d.type === "habit" ? [d.base, d.upgraded].flatMap((f) => f.passives.triggers.map((trigger) => ({ name: d.name, trigger }))) : [])),
  ...Object.values(c.relics).flatMap((r) => r.passives.triggers.map((trigger) => ({ name: r.name, trigger }))),
];

describe("T1 (the doubled pool): no status triggers set each other off in a ring", () => {
  // V28 checks one trigger alone, and a status's hook fires even at its cap, so two triggers that each apply the status
  // the other listens for never end. The four designs merged held one such ring (Billy Club beside Nowhere to Run+).
  const rings = (c: Content): string[] => {
    // Triggers written alike fire alike, so each is read once, under every item that holds it.
    const alike = new Map<string, { readonly trigger: Trigger; readonly names: Set<string> }>();
    for (const { name, trigger } of passiveTriggers(c)) {
      const key = JSON.stringify(trigger);
      (alike.get(key) ?? alike.set(key, { trigger, names: new Set() }).get(key)!).names.add(name);
    }
    const all = [...alike.values()];
    return triggerRings(all.map((x) => x.trigger)).map((ring) => ring.flatMap((i) => [...all[i]!.names]).sort().join(" + "));
  };

  it("every relic and Habit, both faces", () => {
    expect(rings(content)).toEqual([]);
  });
});

describe("lint 12: no loop of 3 or fewer distinct cards and relics gives back more energy and more cards than it uses", () => {
  const named = (c: Content) => loopsIn(c, 3).map((l) => `${[...l.pieces].sort().join(" + ")}: ${l.cycle.join(", ")}`);

  it("every card, Habit and relic", () => {
    expect(named(content)).toEqual([]);
  });

  // Free scryers go round beside the Habit that draws for each scry, as free cards that draw one for one do alone: they are played once a turn (2026-12-23).
  it("no two pieces so much as break even, but for a favor called in, which is gone after it", () => {
    const even = loopsIn(content, 2, true).map((l) => [...l.pieces].sort().join(" + "));
    expect(even.sort()).toEqual(["long_way_round + owed_old_tuesday", "owed_sparrow_quinn"]);
  });

  // Two copies of such a card, or any two of them, draw a thin deck round and round for nothing, and whatever pays for a draw or a free blow is in it with them (2026-12-23).
  it("a card that gives back what it costs and draws itself again is played once a turn, but for one", () => {
    const more = loopsIn(content, 1, true).flatMap((l) => l.pieces);
    // Sparrow Quinn's favor is one card, for the turn it is called in.
    expect(more).toEqual(["owed_sparrow_quinn"]);
  });

  // What was spent last turn stays what was spent last turn, so a second play in the turn brings it all back again (2026-12-23).
  it("a card that brings back what you spent is played once a turn", () => {
    const back = Object.values(content.cards).flatMap((c) => (c.type === "junk" ? [] : [c.base, c.upgraded].filter((f) => f.effect.some((o) => o.op === "takeBack")).map((f) => [c.id, f.keywords.includes("onceATurn")])));
    expect(back).toEqual([["jimmy", true], ["jimmy", true]]);
  });
});
