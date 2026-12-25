// What Nibs says over a lost run (hindsight.ts): each line from what the run itself holds, the first that is so and no
// other, and nothing where nothing is. What would have kept her up is played by the engine (chance.ts).

import { describe, expect, it } from "vitest";
import { legalActions, step as play } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import { fightOf, read } from "../../test/helpers/fight.ts";
import { plantHand } from "../../test/helpers/fixture.ts";
import { chanceOf } from "../chance.ts";
import type { Road } from "../hindsight.ts";
import { NEW_ROAD, hindsight, roadAfter } from "../hindsight.ts";
import type { SkateObs } from "../shape.tsx";

const run = (x: object = {}) => ({ act: 2, hp: 12, maxHp: 70, gold: 40, ...x });
const foes = [{ uid: 1, name: "The Huntsman", maxHp: 90, hp: 50 }, { uid: 2, name: "Hound", maxHp: 20, hp: 9 }];
const obs = (x: object): SkateObs => x as unknown as SkateObs;
/** The step that lost it: a ride, with what each end of that turn would have taken. */
const fell = (o: { readonly run?: object; readonly ends?: readonly object[]; readonly chance?: object; readonly key?: string } = {}) => ({
  key: o.key ?? "endTurn:ride",
  before: obs({ run: run(o.run), screen: { view: "encounter", enemies: foes }, turn: { ends: o.ends ?? [{ key: "endTurn:ride", kind: "ride", foe: null, after: { takes: 30 } }] } }),
  after: obs({ run: run({ ...o.run, hp: 0 }), screen: { view: "over", result: "lost" }}),
  ...(o.chance === undefined ? {} : { chance: o.chance as never }),
});
const NOTHING = { card: null, block: null };
const ride = (takes: number | null) => ({ key: "endTurn:ride", kind: "ride", foe: null, after: takes === null ? null : { takes } });
const land = (takes: number | null) => ({ key: "endTurn:land:1", kind: "land", foe: 1, after: takes === null ? null : { takes } });

describe("what the page says of a lost run", () => {
  it("names the other end of the turn that would have left her standing", () => {
    expect(hindsight(fell({ ends: [land(4), ride(30)] }), null, NEW_ROAD)).toBe("Landing on the Huntsman was the one. You'd still be up.");
    expect(hindsight(fell({ key: "endTurn:land:1", ends: [land(30), ride(11)] }), null, NEW_ROAD)).toBe("Riding on was the one. You'd still be up.");
  });
  // Regression (the Two Brothers played by hand, 2026-12-25): she had landed on one of them, and the page said that landing on the Two Brothers was the one.
  it("tells the foe she should have landed on from the one she did, where both are called alike", () => {
    const two = (casts: readonly (string | null)[]) => {
      const s = fell({ key: "endTurn:land:2", ends: [land(4), { ...land(30), key: "endTurn:land:2", foe: 2 }] });
      return { ...s, before: obs({ ...s.before, screen: { view: "encounter", enemies: casts.map((cast, i) => ({ uid: i + 1, name: "The Brothers", cast })) } }) };
    };
    expect(hindsight(two(["The Left Brother", "The Right Brother"]), null, NEW_ROAD)).toContain("on the Left Brother was");
    expect(hindsight(two([null, null]), null, NEW_ROAD)).toContain("on another ");
  });
  it("names the card she still had, and else how little Block she was short of", () => {
    expect(hindsight(fell({ chance: { card: "Handrail", block: 3 } }), null, NEW_ROAD)).toBe("You still had Handrail.");
    expect(hindsight(fell({ chance: { card: null, block: 9 } }), null, NEW_ROAD)).toBe("Nine more Block and you're still up.");
  });
  it("leaves the turn alone where the page says she was holding what wins it", () => {
    const left = { name: "The Huntsman", hp: 50, of: 90, held: false, line: 189 };
    expect(hindsight(fell({ ends: [land(4), ride(30)], chance: { card: "Handrail", block: 3 } }), left, NEW_ROAD)).toBeNull();
  });
  it("says nothing of a turn that hid something from her", () => {
    expect(hindsight(fell({ ends: [land(null), ride(null)] }), null, NEW_ROAD)).toBeNull();
  });
  it("names the Rest she went past, the coin she kept, and the fight she never got over", () => {
    const road = (x: Partial<Road>): Road => ({ ...NEW_ROAD, act: 2, ...x });
    expect(hindsight(fell({ chance: NOTHING }), null, road({ rest: 14, shop: true }))).toBe("You went right past a Rest on 14 health.");
    expect(hindsight(fell({ run: { gold: 609 } }), null, road({ shop: true }))).toBe("You went past a Shop with 609 coin.");
    expect(hindsight(fell({ run: { gold: 299 } }), null, road({ shop: true, hard: { name: "The Huntsman", took: 41 } }))).toBe("The Huntsman had 41 health off you.");
  });
  it("claims nothing where nothing is proved, and is silent in Act 1 and on a won run", () => {
    expect(hindsight(fell(), null, NEW_ROAD)).toBeNull();
    expect(hindsight(fell({ run: { act: 1 } }), null, NEW_ROAD)).toBeNull();
    const won = fell();
    expect(hindsight({ ...won, after: obs({ ...won.after, screen: { view: "over", result: "won" } }) }, null, NEW_ROAD)).toBeNull();
  });
});

describe("the act as it is remembered", () => {
  const map = (at: string) => ({ at, next: ["r", "f", "s"], stops: [{ id: "r", kind: "rest" }, { id: "f", kind: "fight" }, { id: "s", kind: "shop" }] });
  const goes = (to: string, r: object = {}) => ({ key: "x", before: obs({ run: { ...run(r), map: map("a") }, screen: { view: "board" } }), after: obs({ run: { ...run(r), map: map(to) }, screen: { view: "board" } }) });
  it("holds a Rest gone past at half her health or less, until she takes one, and a shop gone past with coin", () => {
    expect(roadAfter(goes("f", { hp: 14, gold: 250 }), NEW_ROAD)).toMatchObject({ act: 2, rest: 14, shop: true });
    expect(roadAfter(goes("f", { hp: 60, gold: 150 }), NEW_ROAD)).toMatchObject({ rest: null, shop: false });
    expect(roadAfter(goes("r"), { ...NEW_ROAD, act: 2, rest: 14 }).rest).toBeNull();
    expect(roadAfter(goes("s", { act: 3, hp: 60 }), { ...NEW_ROAD, act: 2, rest: 14, shop: true })).toMatchObject({ act: 3, rest: null, shop: false });
  });
  it("holds a fight that took half of her until she is past half again", () => {
    const board = (hp: number) => obs({ run: run({ hp }), screen: { view: "board" } });
    const enc = (hp: number) => obs({ run: run({ hp }), screen: { view: "encounter", enemies: foes } });
    let r = roadAfter({ key: "go", before: board(60), after: enc(60) }, NEW_ROAD);
    r = roadAfter({ key: "land", before: enc(30), after: board(19) }, r);
    expect(r.hard).toEqual({ name: "The Huntsman", took: 41 });
    expect(roadAfter({ key: "rest", before: board(19), after: board(40) }, r).hard).toBeNull();
  });
});

describe("what would have kept her up", () => {
  it("is the card whose Block does it, or the Block she was short by, and is true when played", () => {
    let s = plantHand(game, fightOf(game, fight("a1-first-boots"), ["handrail", "kickflip", "kickflip", "ollie"]), ["handrail"]);
    // Her health is what one ride takes, so that ride ends the run.
    s = structuredClone(s);
    const dies = (hp: number) => {
      s.run.hp = hp;
      const l = legalActions(game, s).find((x) => x.key === "endTurn:ride")!;
      const r = play(game, s, l.action);
      return r.ok && r.state.screen.screen === "over";
    };
    let hp = 1;
    while (dies(hp + 1)) hp += 1;
    expect(dies(hp)).toBe(true);
    expect(chanceOf(game, s, "endTurn:ride")).toBeTruthy();
    s.run.hp = hp;
    expect(chanceOf(game, s, "endTurn:ride")).toEqual({ card: "Handrail", block: 1 });
    read(game, s).enc.piles.hand.length = 0;
    expect(chanceOf(game, s, "endTurn:ride")).toEqual({ card: null, block: 1 });
  });
  // Regression (2026-12-24): "Three more Block and you're still up", said to one who could get none.
  it("is no Block while No Pads makes points of it", () => {
    const s = plantHand(game, fightOf(game, fight("a1-first-boots"), ["no_pads", "handrail", "kickflip", "ollie"]), ["no_pads"]);
    const on = play(game, s, legalActions(game, s).find((x) => x.key.startsWith("play:"))!.action);
    if (!on.ok) throw new Error("No Pads was not played");
    const t = structuredClone(on.state);
    read(game, t).enc.piles.hand.length = 0;
    const ride = legalActions(game, t).find((x) => x.key === "endTurn:ride")!;
    const lost = (hp: number, block: number) => {
      const u = structuredClone(t);
      u.run.hp = hp;
      read(game, u).enc.player.block += block;
      const r = play(game, u, ride.action);
      return r.ok && r.state.screen.screen === "over";
    };
    t.run.hp = [...Array(60).keys()].map((n) => 60 - n).find((hp) => lost(hp, 0))!;
    // One Block would do it, and she can get none.
    expect(lost(t.run.hp, 1)).toBe(false);
    expect(chanceOf(game, t, "endTurn:ride")).toEqual({ card: null, block: null });
  });
});
