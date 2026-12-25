// The Ravine Climber (mechanics/course/foes/climber.ts; 2026-12-22, the foes' round): each turn played as it was shown,
// with the design's own numbers.

import { describe, expect, it } from "vitest";
import type { EncSim } from "../../../packages/core/src/index.ts";
import { changeStacks, observe } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { CRACKS, RAVENOUS } from "../content/statuses.ts";
import type { CourseView } from "../mechanics/course/words.ts";
import { COURSE } from "../mechanics/types.ts";
import { read } from "./helpers/course-fixture.ts";
import { bareTurn } from "./helpers/first-turn.ts";
import type { FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, headOf, nextTurn, stateOfFoe } from "./helpers/foe-fight.ts";

const CLIMBER: FoePut = { key: "climber" };
const HARD = { hard: true, lit: true } as const;
const lost = (foes: readonly FoePut[], row: Row, opts: Parameters<typeof foeFight>[2] = HARD): number => asShown(foeFight(foes, row, opts)).lost;

describe("Ravine Climber", () => {
  it("Grabs for 29 past her walls when nothing of hers hit it this Work, and Scratches for 14 when something did", () => {
    expect(lost([CLIMBER], [{ stands: { kind: "wall", health: 50 } }])).toBe(29);
    expect(lost([CLIMBER], ["pick"])).toBe(14);
    expect(lost([CLIMBER], [{ stands: { kind: "wall", health: 50 } }, "pick"])).toBe(0);
    expect(lost([CLIMBER], [], { lit: true })).toBe(15);
    expect(lost([CLIMBER], ["pick"], { lit: true })).toBe(8);
  });

  it("one great blow on the first leaves the other its arm; a hit that only strikes off its Guard counts, and Cracks do not", () => {
    expect(lost([CLIMBER, CLIMBER], ["pick"])).toBe(14 + 29);
    expect(lost([CLIMBER, CLIMBER], ["pick", "chisel"])).toBe(14 + 14);
    expect(lost([CLIMBER], ["pick"], { ...HARD, before: (es: EncSim) => void (es.enc.enemies[0]!.block = 30) })).toBe(14);
    expect(lost([CLIMBER], [], { ...HARD, before: (es: EncSim) => changeStacks(es, { unit: "enemy", uid: es.enc.enemies[0]!.uid }, CRACKS, 3) })).toBe(29);
  });

  it("climbs out as the Ravine opens, hit or not, and Grabs from the turn after", () => {
    const climbs: FoePut = { ...CLIMBER, move: "Climb Out" };
    expect([lost([climbs], []), lost([climbs], ["pick"])]).toEqual([6, 6]);
    const opens = asShown(foeFight([climbs], ["pick"], HARD));
    const shows = (s: typeof opens.next) => read(s).enc.enemies.map((e) => game.content.enemies[e.enemy]!.pattern.actions.find((x) => x.id === e.intent!.action)!.name);
    expect(shows(opens.next)).toEqual(["Grab"]);
    const ravine = encounterState(game, { caseId: "delve_a2_ravine" as never, difficulty: "hard", soured: false, deck: [], relics: [], flags: [], hp: 70 }, 1);
    expect(shows(ravine)).toEqual(["Climb Out", "Climb Out"]);
    expect(70 - bareTurn(ravine).run.hp).toBe(18);
  });

  it("does neither when it has lost its move", () => {
    expect(lost([{ ...CLIMBER, stilled: true }], [])).toBe(0);
  });
});

// 2026-12-24, as asked of Shell and Climber: "If the two can do something together that is seen (the Climber behind the Shell),
// that is better than a larger number", and "before the press everything is told".
describe("Ravine Climber on the Shell-Beast's back, in Shell and Climber (rider.ts)", () => {
  const ROOM = "delve_a2_mid_rope";
  const FRAIL: FoePut = { key: "shell", hp: 1, stilled: true }, SHELL: FoePut = { key: "shell", stilled: true };
  const ride = (row: Row, foes: readonly FoePut[] = [FRAIL, CLIMBER], opts: Parameters<typeof foeFight>[2] = {}) => foeFight(foes, row, { ...HARD, room: ROOM, ...opts });
  /** The turn as it was shown: what she lost, and what each jump lands for and the place in the row, from 1, of the card it stands on. */
  const played = (f: ReturnType<typeof ride>) => {
    const t = asShown(f);
    return { lost: t.lost, jumps: t.signs.flatMap((s) => (s.kind === "jumps" ? [["card" in s.on ? f.uids.indexOf(s.on.card as never) + 1 : 0, s.n]] : [])), said: t.said, next: t.next };
  };
  const guard = (f: ReturnType<typeof ride>): number => 28 - played(f).lost;

  const WALL = { stands: { kind: "wall", health: 50 } } as const;
  it("on Hard Grabs from up there for 14 past her walls, and Scratches once something of hers has hit it", () => {
    expect(played(ride([WALL], [SHELL, CLIMBER]))).toMatchObject({ lost: 14, jumps: [] });
    expect(played(ride([WALL, "chisel"], [SHELL, CLIMBER])).lost).toBe(0);
  });

  it("on Regular only Scratches up there, hit or not, and a wall meets that", () => {
    expect(played(ride([], [SHELL, CLIMBER], { hard: false })).lost).toBe(8);
    expect(played(ride([WALL], [SHELL, CLIMBER], { hard: false })).lost).toBe(0);
  });

  it("jumps at her past her walls as the Shell-Beast falls, from the card that fells it, and Scratches after", () => {
    expect(played(ride(["pick"]))).toMatchObject({ lost: 28, jumps: [[1, 14]] });
    const walled = played(ride([{ stands: { kind: "wall", health: 50 } }, null, "pick"]));
    expect(walled).toMatchObject({ lost: 14, jumps: [[3, 14]] });
    expect(walled.said).toContainEqual(expect.stringMatching(/^Ravine Climber 2 jumps at you for 14, past your walls, as Pick\+* fells what it rides\.$/));
    expect(played(ride(["pick"], undefined, { hard: false })).jumps).toEqual([[1, 8]]);
  });

  it("doesn't when something of hers has hit it before that in the Work: a hit after it is late, and Cracks are none", () => {
    expect(played(ride(["chisel", "pick"]))).toMatchObject({ lost: 14, jumps: [] });
    expect(played(ride(["pick", "chisel"])).jumps).toEqual([[1, 14]]);
    expect(played(ride(["wedge", "pick"])).jumps).toEqual([[2, 14]]);
    // A hit is good for its own Work.
    const f = ride(["chisel"]);
    expect(played(nextTurn(f, asShown(f).next, ["pick"])).jumps).toEqual([[1, 14]]);
  });

  it("doesn't jump off a Shell-Beast she drops down a hole, which nothing has felled", () => {
    const down = played(ride(["downstairs", null], [SHELL, CLIMBER]));
    expect(down).toMatchObject({ lost: 14, jumps: [] });
    expect(down.said.join(" ")).not.toMatch(/fells/);
  });

  it("one blow on every foe that fells the Shell-Beast hits it too", () => {
    expect(played(ride(["sledge"]))).toMatchObject({ jumps: [] });
  });

  it("the Guard she has by then meets it, and what is laid after is too late for it", () => {
    expect(guard(ride(["brace", "pick"]))).toBeGreaterThan(0);
    const late = played(ride(["pick", "brace"]));
    expect(late.jumps).toEqual([[1, 14]]);
    expect(late.lost).toBeGreaterThanOrEqual(14);
  });

  it("comes down without a blow when it has lost its move, or when the Shell-Beast falls outside her Work", () => {
    expect(played(ride(["pick"], [FRAIL, { ...CLIMBER, stilled: true }]))).toMatchObject({ lost: 0, jumps: [] });
    const cracked = ride([], [FRAIL, CLIMBER], { before: (es: EncSim) => changeStacks(es, { unit: "enemy", uid: es.enc.enemies[0]!.uid }, CRACKS, 3) });
    const t = played(cracked);
    expect([t.lost, t.jumps, read(t.next).enc.enemies.map((e) => e.enemy)]).toEqual([14, [], ["delve_climber"]]);
    // Her wall strikes back in the foes' turn, and Get Behind the Wall as her next one starts.
    const wall = { stands: { kind: "wall", tier: 4, health: 60 } } as const;
    for (const [row, front] of [[[{ stands: "buttress" }, wall], { key: "shell", hp: 1 }], [["getbehind", "brace", wall], FRAIL]] as const satisfies readonly (readonly [Row, FoePut])[]) {
      const back = played(ride(row, [front, CLIMBER]));
      expect([back.jumps, read(back.next).enc.enemies.map((e) => e.enemy)]).toEqual([[], ["delve_climber"]]);
    }
  });

  it("says the number it lands for, in the dark too", () => {
    for (const [ravenous, n] of [[0, 14], [3, 17]] as const) {
      const before = (es: EncSim) => void (ravenous > 0 && changeStacks(es, { unit: "enemy", uid: es.enc.enemies[1]!.uid }, RAVENOUS, ravenous));
      const f = ride(["pick"], undefined, { before }), rider = ((observe(game, f.s).screen as { readonly mech: Record<string, unknown> }).mech[COURSE] as CourseView).foes[1]!;
      expect([rider.says, rider.brief].map((x) => x!.includes(`it jumps at you for ${n}, past your walls`)), String(n)).toEqual([true, true]);
      expect(played(f).jumps, String(n)).toEqual([[1, n]]);
    }
  });

  it("is the Climber of every other room from her next turn on", () => {
    const f = ride(["pick"]), t = played(f), climber = f.foes[1]!;
    expect([stateOfFoe(f.s, climber)?.as, stateOfFoe(t.next, climber)?.as]).toEqual(["rider", undefined]);
    const next = { ...f, s: t.next, payload: "" };
    expect(headOf(next, climber)?.name).toBe("Grab");
    expect(asShown(next).lost).toBe(29);
  });

  it("climbs on as the fight opens on Regular and strikes nobody that turn, but jumps if the Shell-Beast falls in it; on Hard it is up there, and the Shell-Beast strikes nobody", () => {
    const opens = (difficulty: "regular" | "hard") => {
      const room = encounterState(game, { caseId: ROOM as never, difficulty, soured: false, deck: [], relics: [], flags: [], hp: 70 }, 1);
      return [read(room).enc.enemies.map((e) => game.content.enemies[e.enemy]!.pattern.actions.find((x) => x.id === e.intent!.action)!.name), 70 - bareTurn(room).run.hp];
    };
    expect([opens("regular"), opens("hard")]).toEqual([[["Uncoil", "Climb On"], 12], [["Stand Up", "Grab"], 17]]);
    const climbs: FoePut = { ...CLIMBER, move: "Climb On" };
    expect([played(ride([], [SHELL, climbs])).lost, played(ride(["pick"], [FRAIL, climbs])).lost, played(ride(["pick", "chisel"], [FRAIL, climbs])).lost]).toEqual([0, 14, 14]);
  });

  it("is asked in Shell and Climber alone: A Lamp on the Stair's Climber and the Ravine's ask as ever", () => {
    for (const room of ["delve_a2_lamp", "delve_a2_ravine"]) {
      const f = foeFight([CLIMBER], [], { ...HARD, room });
      expect(stateOfFoe(f.s, f.foes[0]!), room).toEqual({ ask: "climber" });
    }
  });
});
