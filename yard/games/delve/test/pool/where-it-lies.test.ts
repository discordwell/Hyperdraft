// The cards that ask which block they lie on (2026-12-24): Hunker Down, Drop Your Guard, Sharpen, Counting Stones, Rocking Stone,
// Bit of Everything, Swinging Gate and Every Weak Spot. Each is laid in a fight at every level, Work is pressed and the foes act
// (helpers/press.ts), and each says what it does at another block, twice in one Work, and laid again.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, GameState } from "../../../../packages/core/src/index.ts";
import { game as pack } from "../../content/index.ts";
import { forecast, preview } from "../../mechanics/course/forecast.ts";
import { lightsLit } from "../../mechanics/course/ops/counts.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { dataFn } from "../../mechanics/course/data.ts";
import { faceOf } from "../../mechanics/course/words.ts";
import { stepsAt } from "../../mechanics/course/tiers.ts";
import type { CourseState } from "../../mechanics/types.ts";
import { courseIn, edit, fixture, read } from "../helpers/course-fixture.ts";
import { BRACE, D, M, TIERS, by, each, end, press, set, wall, words } from "../helpers/press.ts";
import type { Board, Fight, Put } from "../helpers/press.ts";

/** What a raise of Drop Your Guard, Sharpen, Counting Stones and Every Weak Spot gives, by the card's own metal. */
const steps = (at: readonly [number, number, number, number, number]) => (t: number): number => stepsAt(at, t);

describe("the faces", () => {
  it.each([
    ["digin", 0, "Guard 3 per block of the cards you lay to its right. They do not activate.", "Guard 3"],
    ["counterweight", 0, "Guard hits the front foe instead, this turn, when a card to its right gives it.", "Guard hits"],
    ["counterweight", 2, "Guard hits the front foe instead, this turn, when a card to its right gives it. Each hits for 2 more.", "Guard hits"],
    ["drawedge", 0, "Level up the card on its right to the level of the card on its left.", "Level up"],
    ["drawedge", 2, "Level up the 2 cards on its right to the level of the card on its left.", "Level up"],
    ["counting", 0, "What lies on block 4 activates twice each turn. Also a Cairn.", "Block 4"],
    ["counting", 2, "What lies on block 4 activates twice each turn, +1 level. Also a Cairn.", "Block 4"],
    ["counting", 3, "What lies on block 4 activates 3 times each turn, +1 level. Also a Cairn.", "Block 4"],
    ["foot", 0, "Hit every foe for 6 each turn with as many cards left as right. +1 block. Also a Cairn.", "Hit 6"],
    ["kit", 0, "Wall 3, +3 each turn. Give 1 Cracks each turn. Also a Cairn and a light.", "Wall 3"],
    ["hurdle", 0, "Wall 5, +3 each turn. A foe that hits it goes to the end of the line.", "Wall 5"],
    ["weakspot", 0, "Hit for half the health the front foe has lost this turn.", "Hit half"],
    ["weakspot", 2, "Hit for 3/4 of the health the front foe has lost this turn.", "Hit 3/4"],
    ["weakspot", 4, "Hit for 1½ times the health the front foe has lost this turn.", "Hit 1½×"],
  ] as const)("%s at %i", (key, tier, said, first) => {
    expect([words(key, tier), faceOf(words(key, tier)).first]).toEqual([said, first]);
  });
});

describe("Hunker Down", () => {
  it("each card laid to its right gives Guard M a block and does nothing else; what lies left of it goes on", () => {
    const row = (t: number): Board => press([["pick", 0], ["digin", 1, { tier: t }], ["pick", 2], ["mattock", 3], ["brace", 5]]);
    expect(by(row, (b) => [b.hurt[0], b.guard, b.events("hunkered")])).toEqual(TIERS.map((t) => [M(1), 4 * M(t), [M(t), 2 * M(t), M(t)]]));
    expect(row(1).tiers.map((x) => x.length)).toEqual([1, 1, 0, 0, 0]);
  });
  it("what stands to its right goes on, and what is laid there is not set up nor used up: it is in the discard pile", () => {
    const b = press([["digin", 0], ["wall", 1], ["prop", 2]], { standing: [wall(4)] });
    const there = (uid: CardUid): boolean => [...read(b.next).enc.piles.discard, ...read(b.next).enc.piles.unseen, ...read(b.next).enc.piles.hand.map((h) => h.uid)].includes(uid);
    expect([b.health(1), b.health(4), there(b.uids[1]!), there(b.uids[2]!), courseIn(b.next).len]).toEqual([null, 100 + M(1), true, true, 8]);
  });
  it("a card laid on what stands gives its Guard, and what stands goes on alone", () => {
    const b = press([["digin", 0], ["lastjob", 4]], { standing: [wall(4)] });
    expect([b.guard, b.health(4)]).toEqual([M(1), 100 + M(1)]);
  });
  it("going twice, or two of them, gives the Guard twice", () => {
    expect(press([["swing", 0], ["digin", 1], ["pick", 2]]).guard).toBe(2 * M(1));
    // The second is laid to the right of the first, so it does nothing but guard.
    expect(press([["digin", 0], ["digin", 1], ["pick", 2]]).guard).toBe(2 * M(1));
  });
  it("with nothing laid to its right it gives nothing, and says so", () => {
    expect([press([["pick", 0], ["digin", 1]]).guard, press([["pick", 0], ["digin", 1]]).events("alone")]).toEqual([0, [0]]);
  });
  it("the preview gives each card its Guard, and the contract's fires leave them out", () => {
    const { s, uids } = set([["digin", 0], ["cairn", 1], ["mattock", 2]], {});
    const seen = preview(fixture, s, `${uids[0]!}@0,${uids[1]!}@1,${uids[2]!}@2`)!;
    expect(seen.fires.filter((f) => f.guards).map((f) => [f.uid, f.at])).toEqual([[uids[1], 1], [uids[2], 2]]);
    expect(seen.guards.map((g) => [g.card, g.n])).toEqual([[uids[1], M(1)], [uids[2], 2 * M(1)]]);
    expect(forecast(fixture, s, `${uids[0]!}@0,${uids[1]!}@1`)!.length).toBe(2);
  });
});

describe("Drop Your Guard", () => {
  const more = steps([0, 0, 2, 4, 8]);
  it("Guard from a card to its right hits the front foe, and from one to its left is Guard", () => {
    const row = (t: number): Board => press([["brace", 0], ["counterweight", 1, { tier: t }], ["brace", 2]], { on: "fx_three" });
    expect(by(row, (b) => [b.guard, ...b.hurt])).toEqual(TIERS.map((t) => [BRACE, BRACE + more(t), 0, 0]));
  });
  it("each gain is a hit of its own: a Brace's for a dig too, a Hunker Down's cards, and what stands", () => {
    expect(press([["counterweight", 0, { tier: 2 }], ["digin", 1], ["pick", 2], ["mattock", 3]]).hurt[0]).toBe(M(1) + 2 + 2 * M(1) + 2);
    const b = press([["counterweight", 0]], { standing: [["standing", 3], ["standing", 4]] });
    expect([b.guard, b.hurt[0]]).toEqual([0, 2 * M(1)]);
  });
  it("twice, or two of them, turns no Guard twice: the higher one counts", () => {
    expect(press([["swing", 0], ["counterweight", 1], ["brace", 2]]).hurt[0]).toBe(BRACE);
    expect(press([["counterweight", 0, { tier: 3 }], ["counterweight", 1], ["brace", 2]]).hurt[0]).toBe(BRACE + 4);
  });
  it("Cast the Light before the card that gives it has it hit every foe, and a foe it fells leaves the rest to the next", () => {
    expect(press([["counterweight", 0], ["cast", 1], ["brace", 2]], { on: "fx_three" }).hurt).toEqual([BRACE, BRACE, BRACE]);
    const b = press([["counterweight", 0], ["brace", 1], ["brace", 2]], { on: "fx_three", before: (es) => void (es.enc.enemies[0]!.hp = 1) });
    expect(b.hurt).toEqual([1, BRACE, 0]);
  });
  it("the preview marks the hit as Guard, and gives it to the card", () => {
    const { s, uids } = set([["counterweight", 0], ["brace", 1]], {});
    const seen = preview(fixture, s, `${uids[0]!}@0,${uids[1]!}@1`)!;
    expect([seen.dealt.map((d) => [d.card, d.amount, d.guard]), seen.guards]).toEqual([[[uids[1], BRACE, true]], []]);
  });
});

describe("Sharpen", () => {
  const cards = steps([1, 1, 2, 3, 4]);
  it("the next card, tool or not, goes at the level the card just left of it went at; raised, the next few", () => {
    const row = (t: number): Board => press([["pick", 0, { tier: 3 }], ["drawedge", 1, { tier: t }], ...[2, 3, 4, 5, 6].map((at): Put => ["brace", at, { tier: 0 }])]);
    expect(by(row, (b) => b.tiers.slice(2).map((x) => x[0]))).toEqual(TIERS.map((t) => [0, 1, 2, 3, 4].map((i) => (i < cards(t) ? 3 : 0))));
  });
  it("it reads the level the left card went at, what lifted it among it", () => {
    expect(press([["heaped", 0], ["pick", 1], ["drawedge", 2], ["pick", 3, { tier: 0 }]]).tiers[3]).toEqual([2]);
  });
  it("it never lowers, and says that it changed nothing; nor does it with nothing on its left", () => {
    const low = press([["pick", 0, { tier: 0 }], ["drawedge", 1], ["brace", 2, { tier: 3 }]]);
    expect([low.tiers[2], low.events("alone")]).toEqual([[3], [1]]);
    const none = press([["pick", 0, { tier: 3 }], ["drawedge", 2], ["brace", 3]]);
    expect([none.tiers[2], none.events("alone")]).toEqual([[1], [1]]);
  });
  it("going again it changes nothing more", () => {
    expect(press([["pick", 2, { tier: 3 }], ["drawedge", 3], ["brace", 4, { tier: 0 }]], { standing: [["counting", 7]] }).tiers).toEqual([[3], [1, 1], [3], [1]]);
  });
});

describe("Counting Stones", () => {
  const times = steps([2, 2, 2, 3, 3]), up = steps([0, 0, 1, 1, 2]);
  // 2026-12-24, as asked: the first raise lifts what lies there and the second has it go a third time. Three times from the
  // first felled a hard fight on turn one.
  it("what is laid on block 4 activates twice, raised a level higher, and raised again 3 times", () => {
    expect(by((t) => press([["counting", 0, { tier: t }], ["brace", 2], ["brace", 3], ["brace", 4]]), (b) => b.tiers.slice(1))).toEqual(TIERS.map((t) => [[1], new Array(times(t)).fill(1 + up(t)), [1]]));
  });
  it("lifts it each time it goes, from the right of it too and at every Work, and twice as much with two", () => {
    expect(press([["brace", 3], ["counting", 5, { tier: 2 }]]).tiers[0]).toEqual([2, 2]);
    expect(press([], { standing: [wall(3), ["counting", 6, { tier: 2 }]] }).health(3)).toBe(100 + 2 * M(2));
    expect(press([["brace", 3]], { standing: [["counting", 5, { tier: 2 }], ["counting", 6, { tier: 2 }]] }).tiers[0]).toEqual([3, 3, 3]);
    expect(press([["counting", 3, { tier: 2 }], ["brace", 4]]).tiers).toEqual([[2], [1]]);
    expect(press([["counting", 0, { tier: 2 }], ["digin", 1], ["pick", 3]]).guard).toBe(M(1));
  });
  it("spent on a foe's stone it lifts nothing", () => {
    expect(press([["counting", 0, { tier: 2 }], ["brace", 3]], { before: (es, c) => void (c.stones = { 0: es.enc.enemies[0]!.uid as unknown as number }) }).tiers[1]).toEqual([1]);
  });
  it("right of block 4 it has it go again, a wide card and a thing that stands too, at every Work", () => {
    expect(press([["brace", 3]], { standing: [["counting", 6]] }).tiers[0]!.length).toBe(2);
    expect(press([["mattock", 2]], { standing: [["counting", 6]] }).tiers[0]!.length).toBe(2);
    expect(press([], { standing: [wall(3), ["counting", 6]] }).health(3)).toBe(100 + 2 * M(1));
  });
  it("on block 4 itself, or with nothing there, it gives nothing", () => {
    for (const row of [[["counting", 3], ["brace", 4]], [["counting", 0], ["brace", 4]]] as const) expect([press(row).events("counted"), press(row).tiers.map((x) => x.length)]).toEqual([[], [1, 1]]);
  });
  it("once a turn however often it activates, and two of them end: one lies on block 4 and goes twice, and gives nothing", () => {
    expect(press([["swing", 0], ["counting", 1], ["brace", 3]]).tiers[2]!.length).toBe(2);
    expect(press([], { standing: [["counting", 3], ["counting", 5]] }).tiers.map((x) => x.length)).toEqual([2, 1]);
    expect(press([["brace", 3]], { standing: [["counting", 5], ["counting", 6]] }).tiers[0]!.length).toBe(3);
  });
  it("a card a Hunker Down has guard there does so once", () => {
    const b = press([["counting", 0], ["digin", 1], ["pick", 3]]);
    expect([b.guard, b.events("counted")]).toEqual([M(1), []]);
  });
});

describe("Rocking Stone", () => {
  const long = (s: GameState): number => courseIn(s).len;
  it("hits every foe for 2M with as many cards left as right, laid or standing, a wide card as one", () => {
    expect(by((t) => press([["brace", 0], ["foot", 1, { tier: t }], ["brace", 4]], { on: "fx_three" }), (b) => b.hurt)).toEqual(TIERS.map((t) => [2 * M(t), 2 * M(t), 2 * M(t)]));
    expect(press([["foot", 3]]).hurt[0]).toBe(2 * M(1));
    expect(press([["mattock", 0]], { standing: [["foot", 3], wall(5)] }).hurt[0]).toBe(2 * M(1) + 2 * M(1) + 2);
  });
  it("hits nobody where one side has more", () => {
    expect([press([["foot", 0], ["brace", 1]]).hurt[0], press([["brace", 0], ["brace", 1], ["foot", 2], ["brace", 3]]).hurt[0]]).toEqual([0, 0]);
  });
  it("the preview says what lies on each side", () => {
    const { s, uids } = set([["brace", 0], ["brace", 1], ["foot", 2], ["mattock", 3]], {});
    expect(preview(fixture, s, [0, 1, 2, 3].map((i) => `${uids[i]!}@${i}`).join(","))!.weighed[uids[2]!]).toEqual([2, 1]);
  });
  it("brings a block as it is laid, and the draw a card", () => {
    const b = press([["foot", 0]]);
    expect([long(b.worked), long(end(b.next, "", b.uids).next)]).toEqual([9, 9]);
    const short: Fight = { before: (_: EncSim, c: CourseState) => void ((c as { len: number }).len = 2) };
    const hand = (k: "foot" | "cairn"): number => read(press([[k, 0]], short).next).enc.piles.hand.length;
    expect([hand("cairn"), hand("foot")]).toEqual([4, 5]);
  });
  // Found on paper: Landslide threw it down, and each time it was laid again the course was a block longer, with no end.
  it("thrown down and laid again it brings no second block, and another one does", () => {
    const b = press([["foot", 0], ["landslide", 1]]);
    const back = edit(b.next, (es) => {
      const p = es.enc.piles;
      for (const pile of ["discard", "unseen", "window"] as const) p[pile] = p[pile].filter((u) => u !== b.uids[0]);
      p.hand = [{ uid: b.uids[0]!, paired: false }];
    });
    expect([long(b.next), long(end(back, `${b.uids[0]!}@0`, b.uids).next)]).toEqual([9, 9]);
    expect(long(press([["foot", 0], ["foot", 1]]).worked)).toBe(10);
  });
  it("is a Cairn", () => expect(press([["brace", 0], ["foot", 1], ["drive", 2]]).hurt[0]).toBe(2 * M(1) + 2 * M(1)));
});

describe("Bit of Everything", () => {
  it("a wall of M that gains M, Cracks on the front foe at every Work, a light and a Cairn", () => {
    const b = press([["kit", 0]], { game: pack, lit: false });
    const cracks = (s: GameState): number => Object.values(read(s, pack).enc.enemies[0]!.statuses).reduce<number>((n, x) => n + (x as number), 0);
    expect([b.health(0), cracks(b.worked), lightsLit(courseIn(b.worked, pack), dataFn(pack))]).toEqual([M(1), D(1), 1]);
    expect(by((t) => press([], { game: pack, standing: [["kit", 0, { tier: t, health: 50 }]] }), (x) => x.health(0))).toEqual(each((t) => 50 + M(t)));
  });
  it("Drive Home counts it as a Cairn and Ring Wall as a wall", () => {
    expect(press([["kit", 0], ["drive", 1]], { game: pack }).hurt[0]).toBe(2 * M(1));
    const ring = (k: "kit" | "standing"): number => press([["brace", 4]], { game: pack, standing: [[k, 0, { health: 20 }], ["wall", 1, { health: 20 }], ["fold", 3, { health: 20 }]] }).hurt[0]!;
    expect(ring("kit")).toBeGreaterThan(ring("standing"));
  });
});

describe("Swinging Gate", () => {
  const THREE: Fight = { on: "fx_three" };
  const line = (s: GameState): number[] => read(s).enc.enemies.map((e) => e.uid as number);
  it("each foe whose hit it takes goes to the end of the line, and acts no second time that turn", () => {
    const b = press([], { ...THREE, standing: [["hurdle", 0, { health: 100 }]] });
    const [digger, mender, watch] = line(b.worked);
    // The third reaches past walls, so it hits none of them and keeps its place, now the first.
    expect([line(b.next), b.events("sentBack")]).toEqual([[watch, digger, mender], [1, 1]]);
    expect(b.lost).toBe(press([], { ...THREE, standing: [wall(0)] }).lost);
  });
  it("a foe whose hit Guard stops keeps its place, and so does one alone or last already", () => {
    const b = press([], { ...THREE, standing: [["hurdle", 0, { health: 100 }]], before: (es) => void (es.enc.player.block = 99) });
    expect([line(b.next), b.events("sentBack")]).toEqual([line(b.worked), []]);
    expect(press([], { on: "fx_wolf", standing: [["hurdle", 0, { health: 100 }]] }).events("sentBack")).toEqual([]);
  });
  it("it stands with M and 2, gains M, and sends back a foe that breaks it too", () => {
    expect(by((t) => press([["hurdle", 0, { tier: t }]]), (b) => b.health(0))).toEqual(each((t) => M(t) + 2));
    const b = press([], { ...THREE, standing: [["hurdle", 0, { tier: 0, health: 1 }]] });
    expect([line(b.next)[2], b.then(0)]).toEqual([line(b.worked)[0], null]);
  });
});

describe("Every Weak Spot", () => {
  const share = steps([50, 50, 75, 100, 150]);
  it("hits for a part of what the other cards took of the front foe this turn, rounded down", () => {
    expect(by((t) => press([["pick", 0], ["mattock", 1], ["weakspot", 3, { tier: t }]]), (b) => b.hurt[0])).toEqual(each((t) => 3 * M(1) + 2 + Math.floor(((3 * M(1) + 2) * share(t)) / 100)));
  });
  it("first in the row it hits for nothing, and nothing for what another foe lost", () => {
    expect(press([["weakspot", 0], ["pick", 1]]).hurt[0]).toBe(M(1));
    expect(press([["pick", 0], ["weakspot", 1]], { on: "fx_three", before: (es) => void (es.enc.enemies[0]!.hp = 1) }).hurt).toEqual([1, 0, 0]);
  });
  // Found on paper: going twice, it hit for half of its own hit too, and so on with each Once More.
  it("going twice it does not count its own hits, and it does count Cracks that bite in the Work", () => {
    expect(press([["mattock", 0], ["swing", 2], ["weakspot", 3]]).hurt[0]).toBe(2 * M(1) + 2 + 2 * Math.floor((2 * M(1) + 2) / 2));
    const bit = press([["split", 0]], { game: pack }).hurt[0]!;
    expect(bit).toBeGreaterThan(0);
    expect(press([["split", 0], ["weakspot", 1]], { game: pack }).hurt[0]).toBe(bit + Math.floor(bit / 2));
  });
});

describe("beside Is That All?, Put It Back and Burn That Bridge", () => {
  const THREE: Fight = { on: "fx_three", standing: [["hurdle", 0, { health: 100 }]] };
  const line = (s: GameState): number[] => read(s).enc.enemies.map((e) => e.uid as number);
  it("right of a Hunker Down none of them does what it is for: the bridge stays, the ore stays hers, a wall loses what a hit takes", () => {
    const bridge = press([["digin", 1], ["bridge", 2]], THREE), plain = press([["digin", 1], ["pick", 2]], THREE);
    expect([bridge.guard, courseIn(bridge.next).len, bridge.lost, bridge.back]).toEqual([M(1), 8, plain.lost, plain.back]);
    const all = press([["digin", 1], ["isthatall", 2]], THREE);
    expect([all.then(0), all.guard]).toEqual([plain.then(0), M(1)]);
    const ore = press([["digin", 1], ["putback", 2]], { ...THREE, before: (_, c) => void Object.assign(c, { dug: 2, seam: { ...c.seam, ore: 2 } }) });
    expect([ore.guard, ore.events("putBack"), read(ore.next).enc.piles.exhausted.includes(ore.uids[1]!)]).toEqual([M(1), [], false]);
  });
  it("a Swinging Gate that a hit makes higher sends the foe back too, and a hit that falls into the gap sends nobody", () => {
    const b = press([["isthatall", 1]], THREE), gap = press([["bridge", 1]], THREE);
    expect(b.then(0)!).toBeGreaterThan(b.health(0)!);
    expect([line(b.next)[0], b.events("sentBack")]).toEqual([line(b.worked)[2], [1, 1]]);
    expect([line(gap.next), gap.events("sentBack")]).toEqual([line(gap.worked), []]);
  });
  it("right of a Drop Your Guard the Guard of a Put It Back hits the front foe", () => {
    const b = press([["counterweight", 0], ["putback", 1]], { before: (_, c) => void Object.assign(c, { dug: 2, seam: { ...c.seam, ore: 2 } }) });
    expect([b.guard, b.hurt[0]]).toEqual([0, 2 * M(1)]);
  });
});

it("a fight saved with one of them standing goes on by the new rule", () => {
  // Counting Stones of before had counted three cards (`Built.n`), and that number gives nothing now.
  const b = press([["brace", 1], ["brace", 3]], { standing: [["counting", 0, { n: 3 }]] });
  expect([b.tiers[0]!.length, b.tiers[1]!.length]).toEqual([1, 2]);
  expect(kindId("counting")).toBe("delve_counting");
});
