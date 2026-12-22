// What holds for every fight, that nobody swings on turn 1, and what the odd rule of each Act 1 fight that has one does
// (fights.md). Each test plays the real game through the real `step`.

import { describe, expect, it } from "vitest";
import type { EncounterView, GameState } from "@yard/core";
import { enemyDef, enemyId, enemyMaxHp, caseDef, caseId, observe, progressSteps } from "@yard/core";
import { noir } from "../src/index.ts";
import { edit, enc, end, play, start } from "./verify/helpers.ts";

const DUCKS = Array<string>(12).fill("duck");
const see = (s: GameState): EncounterView => {
  const o = observe(noir, s);
  if (o.screen.view !== "encounter") throw new Error("not in the fight");
  return o.screen;
};
const at = (id: string, deck: string[], hp = 70) => start(noir, { case: id, deck, hp });
/** Every step that takes symbols one short of full. */
const nearlyDone = (s: GameState): GameState =>
  edit(s, (c) => {
    for (const st of progressSteps(enc(c).progress)) for (const g of st.def.goals) if (g.goal === "symbols") st.placed = g.count - 1;
  });

describe("nobody swings on turn 1", () => {
  it.each(Object.values(noir.content.cases).map((c) => [c.name, c.id] as const))("%s", (_name, id) => {
    const s = at(id, DUCKS);
    // A card that hurts whoever holds it is no swing: it is in your hand to be played first (The Powder Shed's Lit Stick).
    const { total, fromHand = [] } = see(s).incoming;
    const held = fromHand.reduce((n, x) => n + x.total, 0);
    expect(total - held).toBe(0);
    expect(end(noir, s, []).run.hp).toBe(70 - held);
  });

  it("shows what they will do on turn 2, and they do it then", () => {
    const s = at("three_minutes_with_victor", DUCKS);
    expect(see(s).enemies.map((e) => [e.intent?.text, e.justIn])).toEqual([["The Paw 14", true]]);
    const two = end(noir, s, []);
    expect([see(two).enemies[0]!.intent?.text, see(two).incoming.total]).toEqual(["The Paw 14", 14]);
    expect(end(noir, two, []).run.hp).toBe(56);
  });
});

describe("Two Undertakers", () => {
  const CASE = "two_undertakers";
  // Snoop shows a lens and Sweet Talk lips: the two together close the case from one short.
  const deck = ["snoop", "sweet_talk", ...DUCKS];
  /** The case closed by its steps with only `standing` left in the room: the pay it said, and what it paid. */
  const closedWith = (standing: readonly string[]) => {
    const s = edit(nearlyDone(at(CASE, deck)), (c) => {
      const e = enc(c) as { enemies: { enemy: string }[] };
      e.enemies = e.enemies.filter((x) => standing.includes(x.enemy));
    });
    const said = see(s).paying!.now;
    const after = end(noir, s, [1, 2]);
    expect(after.run.lastEncounter?.way).toBe("cracked");
    return { says: said.says, gold: after.run.gold - s.run.gold, card: observe(noir, after).screen.view === "reward" };
  };

  it("each turn one swings at the other and the other at you, and the last one standing has only you", () => {
    const two = end(noir, at(CASE, DUCKS), []);
    expect(see(two).incoming.total).toBe(10);
    const three = end(noir, two, []);
    expect([three.run.hp, enc(three).enemies.map((e) => e.hp)]).toEqual([60, [28, 28]]);
    const four = end(noir, three, []);
    expect([four.run.hp, enc(four).enemies.map((e) => e.hp)]).toEqual([50, [20, 28]]);
    const alone = edit(four, (c) => { const e = enc(c) as { enemies: unknown[] }; e.enemies = e.enemies.slice(0, 1); });
    expect(see(alone).incoming.total).toBe(10);
    expect(end(noir, end(noir, alone, []), []).run.hp).toBe(50 - 20);
  });

  it("whoever is standing as it closes pays: Plumb gold and a card, Osgood 30 to 40 gold, both the gold alone", () => {
    const plumb = closedWith(["mr_plumb"]);
    expect([plumb.says, plumb.card, plumb.gold >= 12 && plumb.gold <= 20]).toEqual(["Only Plumb standing", true, true]);
    const osgood = closedWith(["mr_osgood"]);
    expect([osgood.says, osgood.card]).toEqual(["Only Osgood standing", false]);
    expect(osgood.gold).toBeGreaterThanOrEqual(30);
    expect(osgood.gold).toBeLessThanOrEqual(40);
    const both = closedWith(["mr_plumb", "mr_osgood"]);
    expect([both.says, both.card]).toEqual(["Both", false]);
    expect(both.gold).toBeGreaterThanOrEqual(12);
    expect(both.gold).toBeLessThanOrEqual(20);
  });

  it("they are a quarter bigger from day 7", () => {
    const hp = (day: number) => {
      const s = at(CASE, DUCKS);
      return enemyMaxHp(noir, { ...s.run, day }, enemyDef(noir.content, enemyId("mr_plumb")), caseDef(noir.content, caseId(CASE)));
    };
    expect([hp(6), hp(7)]).toEqual([28, 35]);
  });
});

describe("Three Minutes with Victor", () => {
  const CASE = "three_minutes_with_victor";
  const toTheHug = () => end(noir, end(noir, at(CASE, DUCKS), []), []);

  it("the hug is 6 and twice your Block, and shows the sum as you Block", () => {
    const s = toTheHug();
    expect(see(s).incoming.total).toBe(6);
    // One Duck is 5 Block: 6 + 10 = 16, less the 5.
    const ducked = play(noir, s, enc(s).piles.hand[0]!.uid);
    expect([see(ducked).incoming.total, see(ducked).incoming.afterBlock]).toEqual([16, 11]);
    expect(s.run.hp - end(noir, ducked, []).run.hp).toBe(11);
    expect(s.run.hp - end(noir, s, []).run.hp).toBe(6);
  });

  it("the honey cake keeps him still for the turn", () => {
    const s = edit(at(CASE, ["sweet_talk", ...DUCKS]), (c) => { enc(c).progress.optional!.placed = 2; });
    const two = end(noir, s, []);
    const fed = end(noir, two, [enc(two).piles.hand.find((h) => two.run.deck[h.uid]!.card === "duck")!.uid], true);
    expect(fed.run.hp).toBe(70);
  });
});
