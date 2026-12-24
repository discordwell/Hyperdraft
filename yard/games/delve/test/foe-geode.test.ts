// The Geode (mechanics/course/foes/geode.ts; 2026-12-24): each turn played as it was shown, on Hard. A level 3 Pick digs 3,
// which is all the ore it comes in with.

import { describe, expect, it } from "vitest";
import type { EncSim } from "../../../packages/core/src/index.ts";
import { fightsIn } from "../content/act2/fights.ts";
import { game } from "../content/index.ts";
import { GEODE } from "../mechanics/course/foes/geode.ts";
import type { CourseState } from "../mechanics/types.ts";
import { courseIn, edit, read } from "./helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row, Thing } from "./helpers/foe-fight.ts";
import { asShown, foeFight, nextTurn } from "./helpers/foe-fight.ts";

const ROOM = fightsIn("boss").find((f) => f.foes.includes("geode"))!;
const FULL = 100 * GEODE.parts, ORE = ROOM.seam!.ore, EACH = GEODE.throws[1], DUG = GEODE.dug[1], KNOCKED = GEODE.knocked[1];
/** What its lid snaps for after it has shut so many times. */
const snap = (shut: number): number => GEODE.snaps[1] + shut * GEODE.harder[1];
const pick: Thing = { kind: "pick", tier: 2 }, mattock: Thing = { kind: "mattock", tier: 2 };
const filled = (ore: number) => (_: EncSim, c: CourseState): void => void (c.seam.ore = ore);
const fight = (row: Row, put: Partial<FoePut> = {}, before?: (es: EncSim, c: CourseState) => void): FoeFight => foeFight([{ key: "geode", full: FULL, ...put }], row, { hard: true, room: ROOM.id, ...(before === undefined ? {} : { before }) });
type Turn = ReturnType<typeof asShown>;
const kinds = (t: Turn) => t.signs.map((s) => s.kind);
const oreIn = (t: Turn): number => courseIn(t.next).seam.ore;
const health = (f: FoeFight, t: Turn): number => read(t.next, game).enc.enemies.find((e) => (e.uid as number) === f.foes[0])!.hp;

describe("The Geode", () => {
  it("throws all it holds and snaps shut at a turn that does nothing, a little harder each time", () => {
    let f = fight([]);
    for (const shut of [0, 1, 2]) {
      const t = asShown(f);
      expect([t.lost, kinds(t), oreIn(t)]).toEqual([EACH * ORE + snap(shut), ["fills"], ORE]);
      f = nextTurn(f, edit(t.next, (es) => void (es.run.hp = es.run.maxHp = 200), game), []);
    }
  });

  it("grows one more ore for good at each notch its health comes past, from the next time it shuts", () => {
    // What three ore dug take brings it to its first notch, or leaves it one health over it.
    const NOTCH = FULL - 100;
    const at = (over: number): FoeFight => fight([pick], {}, (es, c) => void ([es.enc.enemies[0]!.hp, c.seam.ore] = [NOTCH + 3 * DUG + over, 4]));
    expect(oreIn(asShown(at(1)))).toBe(ORE);
    const f = at(0), past = asShown(f);
    expect(oreIn(past)).toBe(ORE + 1);
    // It has more in it each time from then on, and no more for the same notch.
    const again = asShown(nextTurn(f, edit(past.next, (es) => void (es.run.hp = es.run.maxHp = 200), game), []));
    expect(oreIn(again)).toBe(ORE + 1);
  });

  it("is dug from every block, and stands open for each hit after its last ore", () => {
    const f = fight([pick, pick, "drive", "drive"], {}, filled(6)), t = asShown(f);
    expect(kinds(t)).toEqual(["empties", "fills"]);
    expect(t.signs[0]!.on).toEqual({ card: f.uids[1] });
    expect(t.bites.map(([, n]) => n)).toEqual([3 * DUG, 3 * DUG]);
    expect([t.hits.length, t.lost, courseIn(t.next).dug]).toEqual([2, snap(0), 6]);
    expect(health(f, t)).toBe(FULL - 6 * DUG - t.hits.reduce((sum, [, n]) => sum + n, 0));
  });

  it("asks for the order: with the hits first the same four cards take no more than the ore that comes out", () => {
    const f = fight(["drive", "drive", pick, pick], {}, filled(6)), t = asShown(f);
    // Two ore knocked out, three dug, and the last one dug: the second Pick has only one to dig.
    expect(kinds(t)).toEqual(["knocks", "knocks", "empties", "fills"]);
    expect([t.hits, t.lost, courseIn(t.next).dug]).toEqual([[], snap(0), 4]);
    expect(health(f, t)).toBe(FULL - 2 * KNOCKED - 4 * DUG);
  });

  it("opens to the hit after the one that knocks its last ore out", () => {
    const f = fight(["drive", "drive", "drive"], {}, filled(2)), t = asShown(f);
    expect(kinds(t)).toEqual(["knocks", "knocks", "empties", "fills"]);
    expect(t.hits.length).toBe(1);
  });

  // Regression (15 packs of real runs, 2026-12-24): four with hardly a digging card opened it by their hits, and one took 32 of
  // its 820 in four turns, since a hit spent on an ore did nothing else. With the same for both, those four still paid 58.
  it.each([[true, 25, 40], [false, 14, 22]])("loses more for an ore that a hit knocks out than for one dug (on Hard: %s)", (hard, dug, knocked) => {
    const lost = (row: Row): number => {
      const f = foeFight([{ key: "geode", full: FULL }], row, { hard, room: ROOM.id, before: filled(6) }), t = asShown(f);
      expect([kinds(t).includes("empties"), t.hits], "it is not open yet").toEqual([false, []]);
      return FULL - health(f, t);
    };
    expect([lost(["drive", "drive", "drive"]), lost([pick]), lost(["drive", pick])]).toEqual([3 * knocked, 3 * dug, knocked + 3 * dug]);
  });

  it("falls to a hit whose ore takes the last of its health, shut as it is", () => {
    const f = fight(["drive", "drive"], { hp: KNOCKED + 1 }, filled(6)), t = asShown(f);
    expect([t.next.screen.screen, kinds(t), t.lost]).toEqual(["reward", ["knocks", "knocks"], 0]);
  });

  it("makes no noise with the ore a hit knocks out, and gives her none of it", () => {
    const t = asShown(fight(["drive", "drive"])), c = courseIn(t.next);
    expect([c.dug, c.loose, c.extra ?? 0, t.lost]).toEqual([0, 0, 0, EACH * (ORE - 2) + snap(0)]);
  });

  it("is dug from any block with a wall on the last one", () => {
    const t = asShown(fight([pick, null, null, null, { stands: { kind: "wall", tier: 3, health: 40 } }]));
    expect(courseIn(t.next).dug).toBe(3);
  });

  it("throws over her walls, and snaps at them: what a wall strikes back goes in, for it stands open as it does", () => {
    const f = fight([{ stands: "buttress" }, { stands: { kind: "wall", tier: 3, health: 90 } }]), t = asShown(f);
    expect(t.lost).toBe(EACH * ORE);
    expect(t.hits.length).toBe(1);
    expect(kinds(t)).toEqual(["fills"]);
  });

  it("loses health to Cracks shut or open", () => {
    const f = fight([], {}, (es) => void (es.enc.enemies[0]!.statuses["cracks" as never] = 9 as never)), t = asShown(f);
    expect(t.bites.map(([, n]) => n)).toEqual([9]);
  });

  it("stays as it is when it loses its move: what is left stays in it, and empty it stays open", () => {
    const left = asShown(fight([pick], { stilled: true }, filled(6)));
    expect([left.lost, kinds(left), oreIn(left)]).toEqual([0, [], 3]);
    const f = fight([pick], { stilled: true, full: 10 * FULL }), open = asShown(f);
    expect([open.lost, kinds(open), oreIn(open)]).toEqual([0, ["empties"], 0]);
    const next = nextTurn(f, open.next, ["drive"]), t = asShown(next);
    expect([t.hits.length, kinds(t), oreIn(t)]).toEqual([1, ["fills"], ORE]);
  });

  it("digs with a wide digger once, from wherever it lies", () => {
    const t = asShown(fight([mattock, "drive"]));
    expect([courseIn(t.next).dug, kinds(t), t.hits.length]).toEqual([ORE, ["empties", "fills"], 1]);
  });
});
