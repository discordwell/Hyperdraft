// The Lake Eel's question (2026-12-22, the foes' round): its Shock runs the longest unbroken stretch of her row.

import { describe, expect, it } from "vitest";
import type { FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, press, stateOfFoe } from "./helpers/foe-fight.ts";
import { edit, read, work } from "./helpers/course-fixture.ts";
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
  it("is 8 for each block of the longest stretch on Hard, 4 on Regular: the third block left empty turns 40 into 16", () => {
    expect(shock(["pick", "pick", "pick", "pick", "pick"])).toEqual({ signs: [[0, 4, 40]], lost: 40 });
    expect(shock(["pick", "pick", null, "pick", "pick"])).toEqual({ signs: [[0, 1, 16]], lost: 16 });
    expect(shock(["pick", "pick", "pick", "pick", "pick"], { hard: false })).toEqual({ signs: [[0, 4, 20]], lost: 20 });
  });

  it("counts every block of a wide card, and what stands from before, flat or not", () => {
    expect(shock([null, "sledge", null]).signs).toEqual([[1, 3, 24]]);
    expect(shock([{ stands: "cairn" }, "pick", null, "pick"]).signs).toEqual([[0, 1, 16]]);
    expect(shock([null, { stands: "cairn" }, null]).signs).toEqual([[1, 1, 8]]);
  });

  it("is no Shock with nothing laid and nothing standing", () => {
    expect(shock([null, null, null])).toEqual({ signs: [], lost: 0 });
  });

  it("has Rise and the dark's Ravenous in it once, however long the stretch", () => {
    expect(shock(["pick", "pick", "pick"], { lit: false }).signs).toEqual([[0, 2, 27]]);
    const risen = shock(["pick", "pick", "pick"], {
      before: (es) => changeStacks(es, { unit: "enemy", uid: es.enc.enemies[0]!.uid }, RISE, 2),
    });
    expect(risen).toEqual({ signs: [[0, 2, 26]], lost: 26 });
  });

  it("is each eel's own on the same stretch, and no eel's that Bites or has lost its move", () => {
    expect(shock(["pick", "pick", null], {}, [EEL, EEL, BITE])).toEqual({ signs: [[0, 1, 16], [0, 1, 16]], lost: 16 + 16 + 21 });
    expect(shock(["pick", "pick", null], {}, [{ ...EEL, stilled: true }])).toEqual({ signs: [], lost: 0 });
  });

  it("asks in the design's words, 4 on Regular and 8 on Hard", () => {
    expect([false, true].map((hard) => saysOf("delve_eel", hard))).toEqual([4, 8].map((n) => `Its shock runs the longest unbroken stretch of your row, ${n} for each block.`));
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
      let s = encounterState(game, { caseId: id as never, difficulty: "hard", soured: false, deck: [], relics: [], flags: [], hp: 70 }, 1000027);
      const turns = Array.from({ length: 4 }, () => {
        const shown = read(s, game).enc.enemies.map((e) => game.content.enemies[e.enemy]!.pattern.actions.find((a) => a.id === e.intent!.action)!.name);
        s = edit(work(s, "", game).state, (es) => void (es.run.hp = 70), game);
        return shown;
      });
      expect([id, turns]).toEqual([id, shows]);
    }
  });
});
