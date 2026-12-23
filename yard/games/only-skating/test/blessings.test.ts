// The gods' blessings as data (unit debt-hub; mechanics/debt/blessings.ts; synthesis 3): the twelve, three a
// god, their words at the numbers the game plays, and which module acts on each; and what a player sees of the gods
// (mechanics/debt/observe.ts): the view's eight places, the narration, the events' words, the counts and the rules.

import { describe, expect, it } from "vitest";
import type { Game, Json } from "../../../packages/core/src/index.ts";
import { wordsOf } from "../../../packages/core/src/index.ts";
import { story } from "../bible/story.ts";
import { STARTER } from "../content/keys.ts";
import { blessingDef, blessingsOf } from "../mechanics/debt/blessings.ts";
import { OWNER_LINE, debtCounts, debtHitWords, debtNarrate, debtObserve, debtRules, debtTell } from "../mechanics/debt/observe.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import type { DebtRun, DebtState, DebtTuning, DebtView } from "../mechanics/types.ts";
import { BLESSINGS, DEBT, DEBT_EV, KINDS, LINE, dueFlag } from "../mechanics/types.ts";
import { debtIn, edit, fightOf, read } from "./helpers/fight.ts";
import { FX, fixture } from "./helpers/fixture.ts";

describe("the blessings", () => {
  it("are twelve, three a god, in the contract's order, each named once", () => {
    const all = blessingsOf(DEBT_TUNING);
    expect(all.map((b) => b.id)).toEqual([...BLESSINGS]);
    for (const k of KINDS) expect(all.filter((b) => b.god === k), k).toHaveLength(3);
    expect(new Set(all.map((b) => b.name)).size).toBe(12);
  });

  it("LN637: no blessing is named Grip or says Hold, and the energy blessing is Frenzy, not Speed", () => {
    for (const b of blessingsOf(DEBT_TUNING)) {
      expect(b.name, b.id).not.toMatch(/\bgrip\b/i);
      expect(b.says, b.id).not.toMatch(/\bhold\b/i);
      expect(`${b.name} ${b.says}`, b.id).not.toMatch(/\bspeed\b/i);
    }
    expect(blessingDef("frenzy").says).toBe("1 more energy every turn.");
  });

  it("says its numbers as the game's tuning plays them", () => {
    expect(blessingDef("callus").says).toBe("Start every turn with 5 Block.");
    expect(blessingDef("bloodIn").says).toBe("Your landings hit a third harder. Each landing costs you 1 health.");
    const t = { ...DEBT_TUNING, blessings: { ...DEBT_TUNING.blessings, callus: { block: 7 }, more: { cards: 1 } } };
    expect(blessingDef("callus", t).says).toBe("Start every turn with 7 Block.");
    expect(blessingDef("more", t).says).toBe("Draw 1 more card every turn.");
  });

  it("LN494, LN495: each says what it does in short plain sentences, with no clause stacked on 'and'", () => {
    for (const b of blessingsOf(DEBT_TUNING)) {
      for (const sentence of b.says.split(/(?<=\.)\s+/)) expect(sentence.split(/\band\b/).length, `${b.id}: ${sentence}`).toBeLessThanOrEqual(2);
      expect(b.says.split(/\s+/).length, b.id).toBeLessThanOrEqual(16);
    }
  });

  it("names the module that acts on each: the line for what changes the line, the debt for what touches only the chassis", () => {
    const by = (m: "line" | "debt") => blessingsOf(DEBT_TUNING).filter((b) => b.by === m).map((b) => b.id).sort();
    expect(by("line")).toEqual(["afterglow", "again", "bloodIn", "edge", "foresight", "loophole"]);
    expect(by("debt")).toEqual(["callus", "frenzy", "more", "overgrowth", "regrowth", "upTheSleeve"]);
  });

});

// ---- what a player sees of the gods (mechanics/debt/observe.ts; 11.5) ---------------------------------------------------

describe("what a player sees of the gods", () => {
  const owing = (r: DebtRun): DebtRun => ({ ...r, blessings: [{ id: "frenzy", god: "spin", act: 1, debt: 1 }, { id: "callus", god: "grind", act: 1, debt: 0 }], owed: [{ id: 1, god: "spin", blessing: "frenzy", act: 1, from: "stash" }], letGo: [7], nextId: 2 });
  const inFight = (game: Game = fixture) => fightOf(game, FX.rail, STARTER, { act: 2, debt: owing });
  const viewOf = (game: Game, s: ReturnType<typeof inFight>) => debtObserve(read(game, s), debtIn(game, s)) as unknown as DebtView;

  it("shows eight places, two an act, each blessing in its act's place, an empty place dark once its act is over", () => {
    const v = viewOf(fixture, inFight());
    expect(v.places).toHaveLength(8);
    expect(v.places.map((p) => p.act)).toEqual([1, 1, 2, 2, 3, 3, 4, 4]);
    expect(v.places[0]!.blessing).toEqual({ id: "frenzy", name: "Frenzy", god: "spin" });
    expect(v.places[1]!.blessing).toEqual({ id: "callus", name: "Callus", god: "grind" });
    expect(v.places.map((p) => p.dark)).toEqual([false, false, false, false, false, false, false, false]);
    expect(viewOf(fixture, fightOf(fixture, FX.rail, STARTER, { act: 3, debt: (r) => r })).places.map((p) => p.dark)).toEqual([true, true, true, true, false, false, false, false]);
  });

  it("shows each debt with its Bailiff on the board, the debts let go and the owner's line once a debt goes (LN264)", () => {
    const s = inFight();
    const v = viewOf(fixture, s);
    expect(v.owed).toEqual([{ id: 1, god: "spin", blessing: "frenzy", bailiff: "standing", asks: "Land 4 spins and one of each other kind in one line." }]);
    expect(v.letGo).toBe(1);
    expect(v.line).toBeNull();
    const said = edit(fixture, s, (es) => void (es.enc.mech![DEBT] as unknown as DebtState).said.push(1));
    expect(viewOf(fixture, said).line).toBe(OWNER_LINE);
    expect(debtNarrate(viewOf(fixture, s) as unknown as Json, wordsOf(fixture))).toEqual(["You owe the gods a debt: the Carver's.", "To pay the Carver: Land 4 spins and one of each other kind in one line.", "The Carver's Bailiff is here for it.", "Your blessings: Frenzy and Callus."]);
  });

  it("LN264: the owner's line is the story's, to the letter, and the gods say it when a debt goes", () => {
    expect(OWNER_LINE).toBe("yeah, consequences are for other people.");
    expect(story.strings?.find((x) => x.path === "gods/let-off")?.text).toBe(OWNER_LINE);
    expect(debtTell({ by: DEBT, ev: DEBT_EV.letGo, n: 1 }, wordsOf(fixture))).toBe(`The gods let a debt go: “${OWNER_LINE}”`);
    expect(debtTell({ by: DEBT, ev: DEBT_EV.seen, n: 1 }, wordsOf(fixture))).toBe("The gods: “we've seen that.”");
    expect(debtTell({ by: LINE, ev: DEBT_EV.letGo, n: 1 }, wordsOf(fixture))).toBeNull();
    for (const ev of Object.values(DEBT_EV)) expect(debtTell({ by: DEBT, ev, n: 2 }, wordsOf(fixture)), ev).not.toBeNull();
  });

  it("keeps two counts, debts and blessings, the gods' own, each read and set as a rule would", () => {
    const counts = debtCounts();
    expect(counts.map((c) => [c.id, c.says, c.mechanic])).toEqual([
      ["debts", "Each crack is a debt they'll come for.", "the gods"],
      ["blessings", "Each one changed me.", "the gods"],
    ]);
    const s = inFight();
    const es = read(fixture, s);
    const d = debtIn(fixture, s);
    expect(counts[0]!.read(es, d)).toBe(1);
    expect(counts[1]!.read(es, d)).toBe(2);
    // Taken away, a debt's Bailiff leaves as he does when a feat lets it go, and its blessing stays hers.
    const after = edit(fixture, s, (x) => counts[0]!.set(x, x.enc.mech![DEBT] as unknown as DebtState, 0));
    expect(debtIn(fixture, after).owed).toEqual([]);
    expect(read(fixture, after).enc.enemies.filter((e) => e.hp > 0).map((e) => e.uid)).not.toContain(d.standing[0]!.uid);
    expect(debtIn(fixture, after).blessings.map((b) => b.id)).toEqual(["frenzy", "callus"]);
    const none = edit(fixture, s, (x) => counts[1]!.set(x, x.enc.mech![DEBT] as unknown as DebtState, 0));
    expect(debtIn(fixture, none).blessings).toEqual([]);
  });

  it("states its rules at the tuning's numbers, and words the Carver's and the Scab's hits", () => {
    expect(debtRules(DEBT_TUNING).map((r) => r.id)).toEqual(expect.arrayContaining(["debt.offer", "debt.debt", "debt.bailiff", "debt.pay", "debt.manners"]));
    const bailiff = (t: DebtTuning) => debtRules(t).find((r) => r.id === "debt.bailiff")!.text;
    expect(bailiff({ ...DEBT_TUNING, bailiff: { ...DEBT_TUNING.bailiff, hp: [30, 60, 120, 180] } })).toContain("30, 60, 120 and 180 health");
    expect(bailiff({ ...DEBT_TUNING, bailiff: { ...DEBT_TUNING.bailiff, hp: [20, 60, 120, 180] } })).toContain("20, 60, 120 and 180 health");
    // LN637: Hold is no rule word any more, and nothing is Speed.
    for (const r of debtRules(DEBT_TUNING)) {
      expect(r.text, r.id).not.toMatch(/\bHold\b/);
      expect(r.text, r.id).not.toMatch(/\bspeed\b/i);
    }
    expect(debtHitWords(fixture, dueFlag("spin"))).toBe("half again as hard");
    expect(debtHitWords(fixture, dueFlag("grind"))).toBe("rots half your Block first");
    expect(debtHitWords(fixture, dueFlag("flip"))).toBeNull();
  });
});
