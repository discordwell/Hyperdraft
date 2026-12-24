// The Gas Toad (mechanics/course/foes/toad.ts; 2026-12-24): each turn played as it was shown, on Hard.

import { describe, expect, it } from "vitest";
import type { EncSim } from "../../../packages/core/src/index.ts";
import { fightsIn } from "../content/act2/fights.ts";
import { BREATH } from "../content/act2/foes.ts";
import { game } from "../content/index.ts";
import { BLINDED, UNDERMINED } from "../content/statuses.ts";
import { hasOf } from "../mechanics/course/foes/index.ts";
import { blastOf } from "../mechanics/course/foes/toad.ts";
import type { CourseState } from "../mechanics/types.ts";
import { courseIn, edit } from "./helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, headOf, nextTurn, press, stateOfFoe } from "./helpers/foe-fight.ts";

const ROOM = fightsIn("boss").find((f) => f.foes.includes("toad"))!.id;
const HARD = { hard: true, room: ROOM } as const;
const FULL = 1000;
/** What the blast strikes her for, by the blocks its gas lies over; the toad takes twice that. */
const HER = [0, 1, 2, 3, 4, 5].map((n) => blastOf(true, n)) as [number, number, number, number, number, number];
/** Its move strikes nobody here, so what she loses is the blast's. */
const STILL: FoePut = { key: "toad", full: FULL, stilled: true };
/** Its gas over the last `n` blocks as her turn starts. */
const gas = (n: number, more?: (es: EncSim, c: CourseState) => void) => (es: EncSim, c: CourseState): void => {
  more?.(es, c);
  c.foes![es.enc.enemies[0]!.uid]!.gas = Array.from({ length: n }, (_, i) => c.len - n + i);
};
const fight = (n: number, row: Row, put: FoePut = STILL) => foeFight([put], row, { ...HARD, before: gas(n) });
const kinds = (t: ReturnType<typeof asShown>) => t.signs.map((s) => s.kind);
const lies = (f: FoeFight, t: ReturnType<typeof asShown>) => stateOfFoe(t.next, f.foes[0]!)!;
const blasts = (f: FoeFight, t: ReturnType<typeof asShown>) => t.hits.filter(([foe, n]) => foe === f.foes[0] && HER.includes(n / 2)).map(([, n]) => n);

describe("The Gas Toad", () => {
  it("lies over the last block as the fight opens, and over one more after each of its turns", () => {
    let f = foeFight([{ key: "toad" }], [], HARD);
    expect(stateOfFoe(f.s, f.foes[0]!)).toMatchObject({ gas: [4], n: HER[1], next: 3 });
    for (const [blocks, due] of [[[3, 4], undefined], [[2, 3, 4], undefined], [[1, 2, 3, 4], 2], [[0, 1, 2, 3, 4], 1]] as const) {
      const n = HER[blocks.length];
      const t = asShown(f);
      expect(kinds(t)).toEqual(due === 1 ? ["spreads", "looms"] : ["spreads"]);
      expect(t.signs.map((x) => x.n)).toEqual(due === 1 ? [n, n] : [n]);
      expect(lies(f, t)).toMatchObject({ gas: blocks, n });
      expect(lies(f, t).due).toBe(due);
      f = nextTurn(f, edit(t.next, (es) => void (es.run.hp = 70), game), []);
    }
  });

  it("strikes in a turn that starts with gas over one block or none, and breathes out past her walls in one that starts with more, for each block it lies over", () => {
    const blow = (n: number, row: Row = []) => {
      const f = fight(n, row, { key: "toad", full: FULL, move: "Belly Flop" }), t = asShown(f), went = kinds(t).some((k) => k === "sparks" || k === "blows");
      return [/^[A-Z]\w+ [A-Z]\w+/.exec(headOf(f)!.text)![0], t.lost - (went ? HER[n]! : 0)];
    };
    const [name, hard] = blow(1);
    expect(name).toBe("Belly Flop");
    expect(hard).toBeGreaterThan(0);
    expect(blow(0)).toEqual([name, hard]);
    for (const n of [2, 3, 4]) expect(blow(n)).toEqual(["Breathe Out", BREATH[1] * n]);
    expect(blow(3, [{ stands: { kind: "wall", health: 60 } }])).toEqual(["Breathe Out", BREATH[1] * 3]);
    // Which of the two is settled as the turn starts, and the breath's number as it comes: a light takes a block of it, a blast all of it.
    expect(blow(1, [null, null, null, null, "drive"])).toEqual([name, hard]);
    expect(blow(3, [null, null, null, null, "lamp"])).toEqual(["Breathe Out", BREATH[1] * 2]);
    for (const n of [2, 3, 4]) expect(blow(n, [null, null, null, null, "drive"])).toEqual(["Breathe Out", 0]);
    // With every block it goes off before the toad's move, and no breath is left.
    expect(blow(5)).toEqual(["Breathe Out", 0]);
  });

  it("shows the breath over its head as it will be once her cards have activated, and none once one of them sets the gas off", () => {
    const over = (row: Row) => headOf(fight(3, row, { key: "toad", full: FULL }))!.parts.map((p) => (p.part === "hit" ? p.perHit * p.hits : null));
    expect(over([])).toEqual([BREATH[1] * 3]);
    expect(over([null, null, null, null, "lamp"])).toEqual([BREATH[1] * 2]);
    expect(over([null, null, null, null, "drive"])).toEqual([0]);
  });

  it("goes off by itself in the turn after it has every block, before its move, and starts again at the last one", () => {
    const f = fight(5, [], { key: "toad", full: FULL, move: "Tongue Lash" });
    const t = asShown(f);
    expect(kinds(t)).toEqual(["blows", "spreads"]);
    expect([t.lost, blasts(f, t)]).toEqual([HER[5], [2 * HER[5]]]);
    expect(lies(f, t)).toMatchObject({ gas: [4], n: HER[1] });
  });

  it.each([1, 2, 3, 4, 5])("the first card that hits from %i blocks of gas sets all of it off before it lands, and the next finds none", (n) => {
    const f = fight(n, [null, null, null, "drive", "drive"]);
    const t = asShown(f);
    expect(t.signs).toEqual([{ foe: f.foes[0], kind: "sparks", on: { card: f.uids[n > 1 ? 3 : 4] }, n: blastOf(true, n) }]);
    expect(t.lost).toBe(blastOf(true, n));
    expect(t.hits[n > 1 ? 0 : 1]).toEqual([f.foes[0], 2 * blastOf(true, n)]);
    expect(lies(f, t).gas).toEqual([]);
  });

  it("is not set off from a block it does not lie over, or by what neither hits nor digs", () => {
    const f = fight(2, [{ stands: "cairn" }, "drive", "chisel", "brace", "wall"]);
    const t = asShown(f);
    expect([t.signs, t.lost]).toEqual([[], 0]);
    expect(lies(f, t)).toMatchObject({ gas: [3, 4], n: HER[2] });
  });

  it("is set off by a wide card with one of its blocks in the gas", () => {
    expect(kinds(asShown(fight(2, [null, null, "mattock"])))).toEqual(["sparks"]);
  });

  it("is set off by a dig on the face, which then digs", () => {
    const f = fight(3, [null, null, null, null, { kind: "pick", tier: 3 }]);
    const t = asShown(f);
    expect([kinds(t), t.lost, blasts(f, t)]).toEqual([["sparks"], HER[3], [2 * HER[3]]]);
    expect(courseIn(t.next, game).dug).toBeGreaterThan(0);
  });

  it("meets the Guard and the walls that are up by then, and none laid to the right of what sets it off", () => {
    const guard = (row: Row) => asShown(fight(4, row)).lost;
    const before = guard(["brace", "drive"]), after = guard([null, "drive", "brace"]);
    expect(after).toBe(HER[4]);
    expect(before).toBeLessThan(HER[4]);
    expect(guard(["wall", "drive"])).toBeLessThan(HER[4]);
    expect(guard([null, "drive", "wall"])).toBe(HER[4]);
    // All of it, by a wall with the health for it.
    const f = fight(4, [{ stands: { kind: "wall", health: 60 } }, "drive"]), t = asShown(f);
    // It mends 5 as it fires.
    expect([t.lost, blasts(f, t), courseIn(t.next, game).built[0]!.health]).toEqual([0, [2 * HER[4]], 60 + 5 - HER[4]]);
  });

  it("strikes the toad first, and her not at all where that fells it", () => {
    const f = fight(4, [null, "drive"], { ...STILL, hp: 2 * HER[4] });
    const t = press(f);
    expect([t.lost, t.next.screen.screen === "encounter"]).toEqual([0, false]);
  });

  it("takes twice what she takes whatever makes hits on it harder", () => {
    const f = foeFight([STILL], [null, null, null, null, "drive"], { ...HARD, before: gas(3, (es) => void (es.enc.enemies[0]!.statuses = { ...es.enc.enemies[0]!.statuses, [UNDERMINED]: 3, [BLINDED]: 3 })) });
    const t = asShown(f);
    expect([t.lost, t.hits[0]![1]]).toEqual([HER[3], 2 * HER[3]]);
  });

  it("a light burns its own block clean as it is lit, before what lies to its right sets the rest off", () => {
    const f = fight(3, [null, null, null, "lamp", "drive"]);
    const t = asShown(f);
    expect(t.signs).toEqual([
      { foe: f.foes[0], kind: "burns", on: { block: 3 }, n: HER[2], by: f.uids[3] },
      { foe: f.foes[0], kind: "sparks", on: { card: f.uids[4] }, n: HER[2] },
    ]);
    expect(t.lost).toBe(HER[2]);
  });

  it("does not spread over a block where a light stands, and goes on past it", () => {
    const f = foeFight([{ key: "toad", full: FULL }], [null, null, null, { stands: "waymark" }], { ...HARD, before: gas(1) });
    expect(stateOfFoe(f.s, f.foes[0]!)).toMatchObject({ gas: [4], next: 2 });
    expect(lies(f, asShown(f))).toMatchObject({ gas: [2, 4], next: 1 });
  });

  it("goes off a turn after a light took the last block it could spread over, and not in that one", () => {
    const f = foeFight([{ key: "toad", full: FULL, move: "Tongue Lash" }], ["waymark"], { ...HARD, before: gas(4) });
    const t = asShown(f);
    expect([kinds(t), t.lost, lies(f, t).due]).toEqual([["looms"], BREATH[1] * 4, 1]);
    expect(kinds(asShown(nextTurn(f, edit(t.next, (es) => void (es.run.hp = 70), game), [])))).toEqual(["blows", "spreads"]);
  });

  it("stays as it is while the toad loses its move, with every block too, and a card still sets it off", () => {
    const t = asShown(fight(5, []));
    expect([t.signs, t.lost]).toEqual([[], 0]);
    expect(kinds(asShown(fight(5, ["drive"])))).toEqual(["sparks"]);
  });

  it("says where it lies, what it would do now, and when it goes off by itself", () => {
    const says = (n: number): string | null => {
      let heard: string | null = null;
      const f = fight(n, []);
      edit(f.s, (es, c) => void (heard = hasOf(es, c, f.foes[0]!)), game);
      return heard;
    };
    expect(says(0)).toBeNull();
    expect(says(1)).toBe(`Its gas lies over block 5. Set off now, it takes ${HER[1]} from you and ${2 * HER[1]} from it.`);
    expect(says(4)).toBe(`Its gas lies over blocks 2 to 5. Set off now, it takes ${HER[4]} from you and ${2 * HER[4]} from it. It goes off by itself next turn.`);
    expect(says(5)).toBe(`Its gas lies over blocks 1 to 5. Set off now, it takes ${HER[5]} from you and ${2 * HER[5]} from it. It goes off by itself this turn.`);
  });
});
