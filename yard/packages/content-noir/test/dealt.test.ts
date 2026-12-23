// Cards a case puts in your hand, and money as a symbol (docs/yard/four-dollars/fights.md, parts 9 and 11; core
// engine/deals.ts and held.ts, mechanics case/buy.ts and rival.ts), in the two Act 2 fights built on them.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { legalActions, observe } from "@yard/core";
import { act, edit, enc, end, noir, start } from "./verify/helpers.ts";

const JABS = Array<string>(12).fill("jab");
const view = (s: GameState) => {
  const v = observe(noir, s).screen;
  if (v.view !== "encounter") throw new Error("not in a fight");
  return v;
};
const held = (s: GameState, card: string): number[] => view(s).hand.filter((h) => h.card === card).map((h) => h.uid as number);
const press = (s: GameState, key: string): GameState => {
  const l = legalActions(noir, s).find((x) => x.key === key);
  if (l === undefined) throw new Error(`${key} is not open`);
  return act(noir, s, l.action).state;
};
/** Him by himself, and nobody still to come. */
const alone = (s: GameState, enemy: number): GameState =>
  edit(s, (x) => {
    enc(x).enemies = enc(x).enemies.filter((e) => e.uid === enemy);
    for (const w of enc(x).waves) w.came = 1;
  });

describe("The Powder Shed", () => {
  // Halfhand Rusk is enemy 1; with the Miner out of the room nobody swings.
  const s = alone(start(noir, { case: "the_powder_shed", deck: JABS }), 1);

  it("puts a Lit Stick in your hand each turn, two from turn 3, and none once Rusk is down", () => {
    const [stick] = held(s, "lit_stick");
    expect(held(s, "lit_stick")).toHaveLength(1);
    let t = press(s, `play:${stick}:e1`);
    expect(enc(t).enemies[0]!.hp).toBe(50 - 18);
    const counts = [1];
    for (let turn = 2; turn <= 3; turn++) counts.push(held((t = end(noir, t)), "lit_stick").length);
    expect(counts).toEqual([1, 1, 2]);
    const two = edit(start(noir, { case: "the_powder_shed", deck: JABS }), (x) => void (enc(x).enemies[0]!.hp = 1));
    expect(held(end(noir, press(two, `play:${held(two, "lit_stick")[0]}:e1`)), "lit_stick")).toEqual([]);
  });

  // The stick leaves with the fight in the middle of its own play, and the close read it as a card of yours.
  it("closes the case when the last man falls to one", () => {
    const last = edit(s, (x) => void (enc(x).enemies[0]!.hp = 1));
    const t = press(last, `play:${held(last, "lit_stick")[0]}:e1`);
    expect(t.run.lastEncounter?.result).toBe("victory");
  });

  it("does 18 to you for one still in your hand, as the screen says, and the stick is used up", () => {
    const v = view(s);
    expect([v.incoming.total, v.incoming.fromHand?.map((x) => x.total)]).toEqual([18, [18]]);
    const t = end(noir, s);
    expect(s.run.hp - t.run.hp).toBe(18);
    expect(enc(t).piles.exhausted.map(Number)).toEqual(held(s, "lit_stick"));
  });

  it("throws your Grit at them and not at you, in its words and in its hits", () => {
    const strong = edit(s, (x) => void (enc(x).player.statuses["grit"] = 2));
    const text = view(strong).hand.find((c) => c.name === "Lit Stick")!.text;
    expect(text.match(/\d+ damage/g)).toEqual(["20 damage", "18 damage"]);
    expect(strong.run.hp - end(noir, strong).run.hp).toBe(18);
  });

  it("is a boot at the wall, and never comes round again", () => {
    const stick = held(s, "lit_stick")[0]!;
    const t = end(noir, s, [stick]);
    expect(t.run.hp).toBe(s.run.hp);
    expect(enc(t).progress.beats[0]!.steps[0]!.placed).toBe(1);
    expect(enc(t).piles.exhausted.map(Number)).toEqual([stick]);
  });
});

describe("On the Book", () => {
  // Mr. Pope is enemy 1; the clerk is out of the room.
  const s = alone(start(noir, { case: "on_the_book", deck: ["snoop", "snoop", "snoop", ...JABS] }), 1);
  const sign = (x: GameState): GameState => press(x, `play:${held(x, "company_credit")[0]}`);

  it("two are free, and the third calls in all three and starts a new page", () => {
    let t = sign(s);
    expect([view(t).energy - view(s).energy, view(t).meter?.filled]).toEqual([2, 1]);
    t = sign(end(noir, t));
    const owedTwo = end(noir, t);
    expect(owedTwo.run.hp).toBe(s.run.hp);
    const three = sign(owedTwo);
    expect(view(three).incoming.total).toBe(24);
    const paid = end(noir, three);
    expect([s.run.hp - paid.run.hp, view(paid).meter?.filled]).toEqual([24, 0]);
    expect(view(sign(paid)).meter?.filled).toBe(1);
  });

  it("is gone unsigned as the turn ends, and owes nothing", () => {
    const t = end(noir, s);
    expect([held(t, "company_credit").length, view(t).meter?.filled, t.run.hp]).toEqual([1, 0, s.run.hp]);
  });

  it("with the big book read there is no page, and credit goes on", () => {
    let t = edit(s, (x) => void (enc(x).progress.beats[0]!.steps[1]!.placed = 4));
    t = end(noir, sign(t), [1]);
    expect(view(t).meter).toBeNull();
    t = sign(t);
    expect(view(t).energy).toBeGreaterThan(3);
    expect(end(noir, t).run.hp).toBe(s.run.hp);
  });

  it("sells a quarter of the flour for 15 gold, once a turn, and fills the step at once with the last of it", () => {
    const rich = edit(s, (x) => void (x.run.gold = 65));
    const buy = "mech:case:buy:the_flour";
    const sold = (x: GameState): boolean => !legalActions(noir, x).some((l) => l.key === buy);
    const t = press(rich, buy);
    expect([t.run.gold, enc(t).progress.beats[0]!.steps[0]!.placed, sold(t)]).toEqual([50, 1, true]);
    expect(sold(end(noir, t))).toBe(false);
    const last = press(edit(rich, (x) => void (enc(x).progress.beats[0]!.steps[0]!.placed = 3)), buy);
    expect(enc(last).progress.beats[0]!.steps[0]!.filled).toBe(true);
    expect(sold(edit(s, (x) => void (x.run.gold = 14)))).toBe(true);
  });
});
