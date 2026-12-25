// The Hod-carrier (mechanics/course/foes/hod.ts; 2026-12-22, the foes' round): each turn played as it was shown, with
// the design's own numbers. The stones themselves are test/foes-stone.test.ts.

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "../../../packages/core/src/index.ts";
import { caseId, legalAction, observe, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import type { CourseView } from "../mechanics/course/words.ts";
import { courseIn, edit, raise, read } from "./helpers/course-fixture.ts";
import type { FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight } from "./helpers/foe-fight.ts";

const TIP: FoePut = { key: "hod", move: "Tip the Hod" };
/** The blocks with a stone on them, from 1, before the row is laid. */
const stones = (on: readonly number[]) => ({ before: (_es: unknown, c: { stones?: { [b: string]: number } }) => void (c.stones = Object.fromEntries(on.map((b) => [b - 1, 1]))) });
const left = (s: Parameters<typeof courseIn>[0]): number[] => Object.keys(courseIn(s, game).stones ?? {}).map((b) => Number(b) + 1);

describe("Hod-carrier", () => {
  it("drops a stone on each block no card was laid on and nothing stands on, on both his moves, and tips the hod: 9, and 18 on Hard", () => {
    const row: Row = ["pick", null, { stands: "cairn" }, null, null];
    const turn = asShown(foeFight([TIP], row));
    expect(turn.signs).toEqual([1, 3, 4].map((block) => ({ foe: turn.signs[0]!.foe, kind: "stone", on: { block } })));
    expect(turn.said[0]).toBe("Hod-carrier leaves a stone on block 2.");
    expect([left(turn.next), turn.lost]).toEqual([[2, 4, 5], 9]);
    expect(asShown(foeFight([TIP], row, { hard: true })).lost).toBe(18);
    const shore = asShown(foeFight([{ key: "watch" }, { key: "hod", move: "Shore Up" }], ["mattock", null, null, null]));
    expect([left(shore.next), read(shore.next, game).enc.enemies[0]!.block]).toEqual([[3, 4, 5], 10]);
  });

  it("a full row leaves him none to drop, and one that has lost his move drops none", () => {
    expect(asShown(foeFight([TIP], ["pick", "brace", "brace", "brace", "pick"])).signs).toEqual([]);
    expect(asShown(foeFight([{ ...TIP, stilled: true }], ["pick"])).signs).toEqual([]);
  });
});

// The Flooded Stair, 2026-12-24, as asked: "the Hod-carrier tips his hod on turns one and two and shores up on turn three"
// on Hard, "it is told, and Guard or a wall meets all of it".
describe("the Hod-carrier of The Flooded Stair", () => {
  const met = (difficulty: "regular" | "hard") => {
    const s = encounterState(game, { caseId: caseId("delve_a2_mid_pack"), difficulty, soured: false, deck: [{ card: kindId("wall"), upgraded: true, tier: 1 }], relics: [], flags: [], hp: 70 }, 1);
    return edit(s, (es) => void Object.assign(es.run, { hp: 999, maxHp: 999 }), game);
  };
  const his = (s: GameState) => {
    const v = observe(game, s).screen;
    if (v.view !== "encounter") throw new Error("no fight");
    return v.enemies.find((e) => e.name === "Hod-carrier")!;
  };
  const passed = (s: GameState): GameState => {
    const r = step(game, s, legalAction(game, s, "endTurn:")!.action);
    if (!r.ok) throw new Error(r.rejected.reason);
    return r.state;
  };

  it.each([
    ["hard", ["Tip the Hod", "Tip the Hod", "Shore Up", "Tip the Hod"]],
    ["regular", ["Shore Up", "Tip the Hod", "Tip the Hod", "Shore Up"]],
  ] as const)("on %s shows each turn the move he then makes: %j", (difficulty, moves) => {
    let s = met(difficulty);
    const shown = moves.map(() => {
      const { intent, intentHidden } = his(s);
      s = passed(s);
      return intentHidden === true ? "hidden" : intent!.name;
    });
    expect(shown).toEqual(moves);
  });

  it("tips for 18 on turn one of Hard, and Guard or a wall meets all of it", () => {
    const s = met("hard");
    expect(his(s).intent!.text).toContain("18");
    const lost = (change: Parameters<typeof edit>[1]): number => s.run.hp - passed(edit(s, change, game)).run.hp;
    expect(lost(() => {})).toBe(18);
    expect(lost((es) => void (es.enc.player.block = 18))).toBe(0);
    expect(lost((es, c) => raise(es, c, (Object.keys(s.run.deck).map(Number) as CardUid[])[0]!, 0, { health: 36 }))).toBe(0);
  });
});
