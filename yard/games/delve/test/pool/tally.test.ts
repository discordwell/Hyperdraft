// The tally (2026-12-22, the foes' rule 11): each card laid and each thing that stands is credited with the health it took
// from foes this Work and the Guard it struck off. The King, the Shield-bearer and the Lamp-thief read it.

import { describe, expect, it } from "vitest";
import { harmOf, rightOverLeft } from "../../mechanics/course/tally.ts";
import { FROM_HAND } from "../../mechanics/types.ts";
import type { Fight } from "../helpers/pack-fight.ts";
import { fight } from "../helpers/pack-fight.ts";
import { courseIn, read } from "../helpers/course-fixture.ts";

/** No face on the course, so a digger in the last block hits. */
const NO_ORE = { metal: 1, ore: 0 };

/** What the deck's card `i` took in the last Work, and from where. */
const of = (f: Fight, i: number) => f.course.tally!.of.find((x) => x.uid === f.uid(i))!;
const harm = (f: Fight, i: number): number => harmOf(of(f, i));

describe("the tally of a Work", () => {
  it("counts the health a card took and the Guard it struck off, and nothing past the foe's last health", () => {
    const guarded = fight(["pick", "pick"], { foes: [{}] }).change((_c, es) => void (es.enc.enemies[0]!.block = 3)).work("0@0");
    expect([harm(guarded, 0), guarded.hurt()]).toEqual([5, 2]);
    const weak = fight(["pick", "pick"], { foes: [{ hp: 7 }, {}] }).work("0@0 1@1");
    expect([harm(weak, 0), harm(weak, 1)]).toEqual([5, 2]);
  });

  it("counts the Guard Break Guard takes off, with its hit", () => {
    const f = fight(["breakguard"], { foes: [{}] }).change((_c, es) => void (es.enc.enemies[0]!.block = 30)).work("0@0");
    expect(harm(f, 0)).toBe(30 + f.hurt());
  });

  it("keeps each foe's part of it, so one card's harm to one foe can be read", () => {
    const f = fight(["hail"], { foes: [{}, {}] }).work("0@0");
    const [front, back] = read(f.s, f.game).enc.enemies.map((e) => e.uid);
    expect([harmOf(of(f, 0), front), harmOf(of(f, 0), back)]).toEqual([f.hurt(0), f.hurt(1)]);
    expect(harm(f, 0)).toBe(f.hurt(0) + f.hurt(1));
  });

  it("gives what Cracks do to no card", () => {
    const f = fight(["split"], { foes: [{ holds: { cracks: 9 } }] }).work("0@0");
    expect(f.hurt()).toBeGreaterThan(harm(f, 0));
  });

  it("counts a thing that stands, in its block, for what it does in another card's fire", () => {
    const f = fight(["lode", "pick"], { foes: [{}], seam: { metal: 1, ore: 9 } }).work("0@0").work("1@3");
    expect(of(f, 0).at).toBe(0);
    expect(harm(f, 0) + harm(f, 1)).toBe(f.hurt() - before(f));
  });

  it("holds a card fired from the hand and a thing beside the course with no block", () => {
    const f = fight(["noon", "pick", "lamp"], { foes: [{}] }).work("2@0").work("0@0");
    expect([of(f, 1).at, of(f, 1).width, of(f, 2).at, of(f, 2).width]).toEqual([FROM_HAND, 0, -1, 0]);
    expect(harm(f, 1)).toBeGreaterThan(0);
  });

  it("is gone as the next turn starts", () => {
    const f = fight(["pick"], { foes: [{ hit: 5 }] }).work("0@0");
    expect(harm(f, 0)).toBe(5);
    expect(courseIn(f.s, f.game).tally).toBe(undefined);
  });
});

describe("which half did more", () => {
  const half = (row: string): number => rightOverLeft(fight(["pick", "pick", "mattock"], { foes: [{}], seam: NO_ORE }).work(row).course);

  it("is the harm of the right half's blocks over the left's", () => {
    expect([half("0@0"), half("0@3"), half("0@0 1@3")]).toEqual([-5, 5, 0]);
  });

  it("shares a wide card's harm evenly between its blocks", () => {
    const whole = half("2@0");
    expect(half("2@1")).toBe(0);
    expect(half("2@2")).toBe(-whole);
  });

  it("leaves the middle block of an odd course out of both", () => {
    const odd = (row: string): number => rightOverLeft(fight(["pick", "mattock"], { foes: [{}], place: "salt", seam: NO_ORE }).work(row).course);
    expect(odd("0@2")).toBe(0);
    expect(odd("1@1") * 2).toBe(odd("1@0"));
  });
});

/** What the foe had lost before the last Work, read off its health then. */
function before(f: Fight): number {
  return f.hurt() - f.told.reduce((n, e) => n + (e.e === "hp" && e.unit.unit === "enemy" ? -e.delta : 0), 0);
}
