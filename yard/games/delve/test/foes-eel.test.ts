// The Lake Eel's question (2026-12-22, the foes' round): its Shock runs the longest unbroken stretch of her row.

import { describe, expect, it } from "vitest";
import { alone } from "./helpers/alone.ts";
import type { FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, press, stateOfFoe } from "./helpers/foe-fight.ts";
import { edit, read, work } from "./helpers/course-fixture.ts";
import type { EncSim } from "../../../packages/core/src/index.ts";
import { changeStacks } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { RISE } from "../content/statuses.ts";
import { saysOf } from "../mechanics/course/foes/index.ts";

const EEL: FoePut = { key: "eel", move: "Shock" };
const BITE: FoePut = { key: "eel", move: "Bite" };
/** What the eel's sign says, as [from, to, number], and what the fight then takes. */
const shock = (row: Row, opts: Parameters<typeof foeFight>[2] = {}, foes: readonly FoePut[] = [EEL]) => {
  const t = asShown(foeFight(foes, row, { hard: true, lit: true, ...opts }));
  return { signs: t.signs.map((s) => (s.kind === "stretch" && "block" in s.on ? [s.on.block, s.on.to, s.n] : s)), lost: t.lost };
};

describe("the Lake Eel's Shock", () => {
  it("is 6 for each block of the longest stretch on Hard, 4 on Regular: the third block left empty turns 30 into 12", () => {
    expect(shock(["pick", "pick", "pick", "pick", "pick"])).toEqual({ signs: [[0, 4, 30]], lost: 30 });
    expect(shock(["pick", "pick", null, "pick", "pick"])).toEqual({ signs: [[0, 1, 12]], lost: 12 });
    expect(shock(["pick", "pick", "pick", "pick", "pick"], { hard: false })).toEqual({ signs: [[0, 4, 20]], lost: 20 });
  });

  // 2026-12-23, as asked: "give the hard fight its 8 back, the ordinary rooms keep 6", and later that day the hard fight "one step down".
  it("is 7 a block in The Thing in the Lake on Hard, 6 in the ordinary rooms and 4 on Regular, with its Rise on it once", () => {
    const five: Row = ["pick", "pick", "pick", "pick", "pick"];
    const shocks = (room: string, hard = true) => shock(five, { room, hard }).lost;
    expect([shocks("delve_fight_13"), shocks("delve_fight_8"), shocks("delve_a2_lake"), shocks("delve_fight_13", false)]).toEqual([35, 30, 30, 20]);
    const before = (es: EncSim) => changeStacks(es, { unit: "enemy", uid: es.enc.enemies[0]!.uid }, RISE, 2);
    expect(shock(five, { room: "delve_fight_13", before })).toEqual({ signs: [[0, 4, 37]], lost: 37 });
    expect(shock(five, { room: "delve_fight_13" }, [BITE]).lost, "its Bite is the same").toBe(shock(five, {}, [BITE]).lost);
  });

  it("counts every block of a wide card, and what stands from before, flat or not", () => {
    expect(shock([null, "sledge", null]).signs).toEqual([[1, 3, 18]]);
    expect(shock([{ stands: "cairn" }, "pick", null, "pick"]).signs).toEqual([[0, 1, 12]]);
    expect(shock([null, { stands: "cairn" }, null]).signs).toEqual([[1, 1, 6]]);
  });

  it("is no Shock with nothing laid and nothing standing", () => {
    expect(shock([null, null, null])).toEqual({ signs: [], lost: 0 });
  });

  it("has Rise and the dark's Ravenous in it once, however long the stretch", () => {
    expect(shock(["pick", "pick", "pick"], { lit: false }).signs).toEqual([[0, 2, 21]]);
    const risen = shock(["pick", "pick", "pick"], {
      before: (es) => changeStacks(es, { unit: "enemy", uid: es.enc.enemies[0]!.uid }, RISE, 2),
    });
    expect(risen).toEqual({ signs: [[0, 2, 20]], lost: 20 });
  });

  it("is each eel's own on the same stretch, and no eel's that Bites or has lost its move", () => {
    expect(shock(["pick", "pick", null], {}, [EEL, EEL, BITE])).toEqual({ signs: [[0, 1, 12], [0, 1, 12]], lost: 12 + 12 + 17 });
    expect(shock(["pick", "pick", null], {}, [{ ...EEL, stilled: true }])).toEqual({ signs: [], lost: 0 });
  });

  it("asks in the design's words, 4 on Regular and 6 on Hard", () => {
    expect([false, true].map((hard) => saysOf("delve_eel", hard))).toEqual(["4 a block.", "6 a block (7 in a harder fight), and 3 a block from the card that fells it."].map((n) => `Its shock runs your row's longest unbroken stretch, ${n}`));
  });

  it("goes Shock, Bite, Shock, Coil, and its next Shock is counted anew", () => {
    const f = foeFight([EEL], ["pick", "pick", null], { hard: true, lit: true });
    const { next } = press(f);
    const now = read(next).enc.enemies[0]!;
    const pattern = game.content.enemies[now.enemy]!.pattern;
    const names = "order" in pattern.then ? pattern.then.order.map((id) => pattern.actions.find((a) => a.id === id)!.name) : [];
    expect(names).toEqual(["Shock", "Bite", "Shock", "Coil"]);
    expect(stateOfFoe(next, f.foes[0]!)).not.toHaveProperty("n");
  });

  // The foes' critic, 2026-12-22: both shocked at once on the first turn, 66 of her health.
  it("shocks one at a time where two open a fight together: the second opens on Bite, or on Coil Out of the Lake", () => {
    for (const [id, shows] of [
      ["delve_fight_8", [["Shock", "Coil"], ["Bite", "Shock"], ["Shock", "Bite"], ["Coil", "Shock"]]],
      ["delve_a2_lake", [["Shock", "Bite"], ["Bite", "Shock"], ["Shock", "Coil"], ["Coil", "Shock"]]],
    ] as const) {
      let s = alone(encounterState(game, { caseId: id as never, difficulty: "hard", soured: false, deck: [], relics: [], flags: [], hp: 70 }, 1000027));
      const turns = Array.from({ length: 4 }, () => {
        const shown = read(s, game).enc.enemies.map((e) => game.content.enemies[e.enemy]!.pattern.actions.find((a) => a.id === e.intent!.action)!.name);
        s = edit(work(s, "", game).state, (es) => void (es.run.hp = 70), game);
        return shown;
      });
      expect([id, turns]).toEqual([id, shows]);
    }
  });
});

// 2026-12-22: on Hard most Eels fell in the Work they came in, so the stretch was asked of nobody.
describe("the Lake Eel's last Shock, as it falls on Hard", () => {
  const low = [{ ...EEL, hp: 5 }, { key: "hod", move: "Shore Up" }];
  const last = (row: Row, opts: Parameters<typeof foeFight>[2] = {}, foes: readonly FoePut[] = low) => {
    const t = asShown(foeFight(foes, row, { hard: true, lit: true, ...opts }));
    return [t.signs.flatMap((s) => (s.kind === "runs" && "block" in s.on ? [[s.on.block + 1, s.on.to! + 1, s.n]] : [])), t.lost];
  };

  it("runs from the card that felled it back to the first empty block, 3 for each, and past that nothing", () => {
    expect(last(["pick"])).toEqual([[[1, 1, 3]], 3]);
    expect(last(["lamp", "lamp", "pick", "lamp"])).toEqual([[[1, 3, 9]], 9]);
    expect(last(["lamp", null, "pick", "lamp"]), "the gap is before the card").toEqual([[[3, 3, 3]], 3]);
    expect(last([{ stands: "cairn" }, "pick"]), "a thing that stands holds its block").toEqual([[[1, 2, 6]], 6]);
    expect(last(["lamp", "pick"], { hard: false })).toEqual([[], 0]);
  });

  it("is met by Guard and by walls laid before the card", () => {
    expect(last(["wall", "pick"])).toEqual([[[1, 2, 6]], 0]);
    expect(Number(last(["brace", "pick"])[1])).toBeLessThan(6);
  });

  it("does not come from one felled from beside the course or with its move lost", () => {
    expect(last(["pick"], {}, [{ ...low[0]!, stilled: true }, low[1]!])).toEqual([[], 0]);
  });
});
