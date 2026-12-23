// The bosses (mechanics/line/spots-bosses.ts), one by one: what each of them does is on the page before she does it, and
// is what then happens.

import { describe, expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { fight, foe } from "../content/keys.ts";
import type { FoeKey } from "../content/keys.ts";
import { edit, endTurn, fightOf, lineIn, read } from "./helpers/fight.ts";
import { viewOf } from "./helpers/spots.ts";

const start = (key: string, difficulty: Difficulty = "hard"): GameState => fightOf(game, fight(key), Array.from({ length: 12 }, () => "brace"), { hp: 90, difficulty });
const foes = (s: GameState, k: FoeKey) => read(game, s).enc.enemies.filter((e) => e.enemy === foe(k));
const one = (s: GameState, k: FoeKey) => foes(s, k)[0]!;
/** Her Block, over what it takes to stop them closing in; and a line worth so many points, of one plain card. */
const having = (s: GameState, block: number, points = 0): GameState =>
  edit(game, s, (es) => {
    es.enc.player.block = block + viewOf(s).closing.next;
    const l = es.enc.mech!["line"] as unknown as ReturnType<typeof lineIn>;
    if (points === 0) return;
    const uid = es.enc.piles.hand[0]!.uid as number;
    l.cards.push({ uid, key: "brace", tier: 0, points, plain: true, put: { spin: 0, grind: 0, hands: 0, flip: 0 } });
    l.plainPoints = points;
  });
const ride = (s: GameState) => endTurn(game, s, "ride").state;

describe("the Pay Wagon", () => {
  it("lets no landing on it while a man stands before it, and a landing on the men runs on into it", () => {
    const s = having(start("a1-boss"), 0, 100);
    expect(foes(s, "unpaid").map((e) => e.hp)).toEqual([18, 18]);
    expect(viewOf(s).lands.map((l) => l.foe)).toEqual(foes(s, "unpaid").map((e) => e.uid));
    const after = endTurn(game, s, `land:${one(s, "unpaid").uid}`).state;
    expect(one(after, "pay_wagon").hp).toBe(430 - 64);
  });
  it("loses a plate to each man she stops, and each man goes home paid or not: the ride says how many before she takes it", () => {
    for (const [block, off] of [[0, 0], [2, 1], [9, 2]] as const) {
      const s = having(start("a1-boss"), block);
      const { trick, signs } = viewOf(s).ride;
      expect([trick?.n ?? 0, (signs ?? []).map((x) => x.foe)]).toEqual([off * 40, foes(s, "unpaid").slice(0, off).map((e) => e.uid)]);
      const after = ride(s);
      expect(one(after, "pay_wagon").hp).toBe(430 - off * 40);
      expect(foes(after, "unpaid").map((e) => e.uid).filter((u) => foes(s, "unpaid").some((e) => e.uid === u))).toEqual([]);
    }
  });
  it("shuts its doors as turn 1 ends and the Block stays, less the plates; more men come each turn, before it in the row", () => {
    let s = start("a1-boss");
    const seen: number[][] = [];
    for (let i = 0; i < 4; i++) {
      s = ride(having(s, 99));
      seen.push([foes(s, "unpaid").length, one(s, "pay_wagon").block]);
      expect(read(game, s).enc.enemies.at(-1)!.enemy).toBe(foe("pay_wagon"));
    }
    expect(seen).toEqual([[3, 270], [4, 150], [5, 0], [5, 0]]);
  });
  it("is a plate worth more to a new player: on Regular her little Block stops a man who hits for 1", () => {
    const s = having(start("a1-boss", "regular"), 2);
    expect([one(s, "pay_wagon").hp, one(s, "unpaid").hp, viewOf(s).ride.trick?.n]).toEqual([280, 12, 140]);
  });
  it("is the end of the fight when it is down, whoever still stands; and the landing says so first", () => {
    const s = edit(game, having(start("a1-boss"), 0, 30), (es) => void (es.enc.enemies.at(-1)!.hp = 10));
    const last = foes(s, "unpaid").at(-1)!;
    const says = viewOf(s).lands.find((l) => l.foe === last.uid)!;
    expect([says.landing.endsFight, says.words.includes("goes home")]).toEqual([true, true]);
    expect(endTurn(game, s, `land:${last.uid}`).state.run.lastEncounter?.result).toBe("victory");
  });
  it("can be taken apart by its own men", () => {
    const s = edit(game, having(start("a1-boss"), 9), (es) => void (es.enc.enemies.at(-1)!.hp = 80));
    expect(ride(s).run.lastEncounter?.result).toBe("victory");
  });
  it("calls a man who doesn't wait for her for each one she sent home at Pressed Men", () => {
    const s = edit(game, start("a1-boss"), (es) => {
      const l = es.enc.mech!["line"] as unknown as ReturnType<typeof lineIn>;
      l.marks = { act: 1, of: { home: 2 } };
    });
    const after = ride(s);
    expect([foes(after, "unpaid").length, one(after, "pay_wagon").block, lineIn(game, after).marks.of.home ?? 0]).toEqual([1, 270 - 80, 0]);
  });
});

describe("Suet the Cook", () => {
  const cook = (s: GameState) => one(s, "cook");
  const heat = (s: GameState) => viewOf(s).spot.trick!.chalked[0] ?? null;
  /** As many of his pots tipped, one a turn, each by a landing of just its heat. */
  const tipped = (s0: GameState, times: number): GameState => {
    let s = s0;
    for (let i = 0; i < times; i++) s = endTurn(game, having(s, 200, heat(s)!), "thing").state;
    return s;
  };
  it("can't be landed on past a pot, and the pot takes a landing of its heat and no less: over it goes, on each of them and a little on her", () => {
    const s = start("a2-boss");
    expect(heat(s)).toBe(150);
    expect(viewOf(having(s, 0, 149)).thing).toBeNull();
    expect(viewOf(having(s, 0, 149)).lands.map((l) => l.foe)).toEqual(foes(s, "brute").map((e) => e.uid));
    const full = having(s, 200, 5000);
    expect([viewOf(full).thing!.each, viewOf(full).thing!.words.includes("It splashes: you lose 1 health.")]).toEqual([150, true]);
    const after = endTurn(game, full, "thing").state;
    expect([cook(after).hp, after.run.hp]).toEqual([2197 - 150, 90 - 1]);
  });
  it("has the next pot brought as her turn ends, hotter, by a Greedygut who stands before him and hits her as he comes", () => {
    const s = having(start("a2-boss"), 0, 150);
    const after = endTurn(game, s, "thing").state;
    expect([heat(after), read(game, after).enc.enemies.map((e) => e.enemy)]).toEqual([300, [foe("brute"), foe("cook")]]);
    // The splash, whoever brings it, and Suet's own cleaver, less the Block she had: the two who stood there are gone.
    expect(after.run.hp).toBe(90 - 1 - (6 + 8 - viewOf(s).closing.next));
  });
  it("gets hotter for each turn she leaves it", () => {
    expect(heat(ride(having(start("a2-boss"), 99)))).toBe(200);
  });
  it("lets go of her when it goes over, whoever had hold of her", () => {
    const held = ride(having(start("a2-boss"), 200));
    expect(viewOf(held).grabbedBy).not.toBeNull();
    const s = having(held, 200, 200);
    expect(viewOf(s).thing?.each).toBe(200);
    expect(foes(endTurn(game, s, "thing").state, "cook")).toHaveLength(1);
  });
  it("cooks four and no more: after the last he stands in the open", () => {
    const s = tipped(start("a2-boss"), 4);
    expect([heat(s), viewOf(s).spot.trick!.note]).toEqual([null, "The last one is over"]);
    expect(viewOf(having(s, 0, 10)).lands.map((l) => l.foe)).toContain(cook(s).uid);
  });
});
