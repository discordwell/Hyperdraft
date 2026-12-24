// The Geode (mechanics/course/foes/geode.ts; 2026-12-24): each turn played as it was shown, on Hard, where it comes in with
// 6 ore, throws 5 for each and loses 8 health for each she digs. A level 3 Pick digs 3.

import { describe, expect, it } from "vitest";
import type { EncSim } from "../../../packages/core/src/index.ts";
import { fightsIn } from "../content/act2/fights.ts";
import { game } from "../content/index.ts";
import { DEEP, FULLER, THROWN } from "../mechanics/course/foes/geode.ts";
import type { CourseState } from "../mechanics/types.ts";
import { courseIn, edit, read } from "./helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row, Thing } from "./helpers/foe-fight.ts";
import { asShown, foeFight, nextTurn } from "./helpers/foe-fight.ts";

const ROOM = fightsIn("boss").find((f) => f.foes.includes("geode"))!.id;
const FULL = 500, ORE = 6, FIVE = THROWN[1];
const pick: Thing = { kind: "pick", tier: 2 }, mattock: Thing = { kind: "mattock", tier: 2 };
const filled = (ore: number) => (_: EncSim, c: CourseState): void => void (c.seam.ore = ore);
const fight = (row: Row, put: Partial<FoePut> = {}, before?: (es: EncSim, c: CourseState) => void): FoeFight => foeFight([{ key: "geode", full: FULL, ...put }], row, { hard: true, room: ROOM, ...(before === undefined ? {} : { before }) });
type Turn = ReturnType<typeof asShown>;
const kinds = (t: Turn) => t.signs.map((s) => s.kind);
const oreIn = (t: Turn): number => courseIn(t.next).seam.ore;
const health = (f: FoeFight, t: Turn): number => read(t.next, game).enc.enemies.find((e) => (e.uid as number) === f.foes[0])!.hp;

describe("The Geode", () => {
  it("throws all it holds at a turn that does nothing, and is full again with more each time", () => {
    let f = fight([]);
    for (const ore of [ORE, ORE + FULLER, ORE + 2 * FULLER]) {
      const t = asShown(f);
      expect([t.lost, kinds(t), oreIn(t)]).toEqual([FIVE * ore, ["fills"], ore + FULLER]);
      f = nextTurn(f, edit(t.next, (es) => void (es.run.hp = 70), game), []);
    }
  });

  it("is dug from every block, and stands open for each hit after its last ore", () => {
    const f = fight([pick, pick, "drive", "drive"]), t = asShown(f);
    expect(kinds(t)).toEqual(["empties", "fills"]);
    expect(t.signs[0]!.on).toEqual({ card: f.uids[1] });
    expect(t.bites.map(([, n]) => n)).toEqual([3 * DEEP, 3 * DEEP]);
    expect([t.hits.length, t.lost, courseIn(t.next).dug]).toEqual([2, 0, 6]);
    expect(health(f, t)).toBe(FULL - 6 * DEEP - t.hits.reduce((sum, [, n]) => sum + n, 0));
  });

  it("asks for the order: the same four cards with the hits first do it no harm but what the digging does", () => {
    const f = fight(["drive", "drive", pick, pick]), t = asShown(f);
    // Two ore knocked out, three dug, and the last one dug: the second Pick has only one to dig.
    expect(kinds(t)).toEqual(["knocks", "knocks", "empties", "fills"]);
    expect([t.hits, t.lost, courseIn(t.next).dug]).toEqual([[], 0, 4]);
    expect(health(f, t)).toBe(FULL - 4 * DEEP);
  });

  it("opens to the hit after the one that knocks its last ore out", () => {
    const f = fight(["drive", "drive", "drive"], {}, filled(2)), t = asShown(f);
    expect(kinds(t)).toEqual(["knocks", "knocks", "empties", "fills"]);
    expect(t.hits.length).toBe(1);
  });

  it("makes no noise with the ore a hit knocks out, and gives her none of it", () => {
    const t = asShown(fight(["drive", "drive", "drive"])), c = courseIn(t.next);
    expect([c.dug, c.loose, c.extra ?? 0, t.lost]).toEqual([0, 0, 0, FIVE * (ORE - 3)]);
  });

  it("is dug from any block with a wall on the last one", () => {
    const t = asShown(fight([pick, null, null, null, { stands: { kind: "wall", tier: 3, health: 40 } }]));
    expect(courseIn(t.next).dug).toBe(3);
  });

  it("stands open as it throws, so what a wall strikes back goes in", () => {
    const f = fight([{ stands: "buttress" }, { stands: { kind: "wall", tier: 3, health: 90 } }]), t = asShown(f);
    expect(t.lost).toBe(0);
    expect(t.hits.length).toBe(ORE);
    expect(kinds(t)).toEqual(["fills"]);
  });

  it("loses health to Cracks shut or open", () => {
    const f = fight([], {}, (es) => void (es.enc.enemies[0]!.statuses["cracks" as never] = 9 as never)), t = asShown(f);
    expect(t.bites.map(([, n]) => n)).toEqual([9]);
  });

  it("stays as it is when it loses its move: what is left stays in it, and empty it stays open", () => {
    const left = asShown(fight([pick], { stilled: true }));
    expect([left.lost, kinds(left), oreIn(left)]).toEqual([0, [], 3]);
    const f = fight([pick, pick], { stilled: true }), open = asShown(f);
    expect([open.lost, kinds(open), oreIn(open)]).toEqual([0, ["empties"], 0]);
    const next = nextTurn(f, open.next, ["drive"]), t = asShown(next);
    expect([t.hits.length, kinds(t), oreIn(t)]).toEqual([1, ["fills"], ORE + FULLER]);
  });

  it("digs with a wide digger once, from wherever it lies", () => {
    const t = asShown(fight([mattock, "drive"]));
    expect([courseIn(t.next).dug, kinds(t), t.hits.length]).toEqual([6, ["empties", "fills"], 1]);
  });
});
