// Perkin Loy goes for the cast that stands in front of her: it is there until he has reached it, and one that lies behind her stays.

import { describe, expect, it } from "vitest";
import { createLog, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import type { Beat, StageScene } from "../../../../packages/shell/src/game.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import { cues } from "../beats.tsx";
import { engine } from "../engine.tsx";
import { CAST, Company } from "../stage/company.ts";
import { STAND, meantAfter } from "../stage/meant.ts";
import { numbered } from "../stage/told.ts";

const at = (casts: Readonly<Record<string, number>>): StageScene => {
  const one = { faces: "left", height: 400, weight: "medium", kind: "fighter", dark: false } as const, fight = numbered("3:1:a3_loy");
  return { rect: { x: 0, y: 0, w: 1728, h: 600 }, backdrop: "king-door", acting: null, bandTop: 0, figures: [
    { ...one, id: "player", art: "hero", faces: "right", feet: { x: 400, y: 560 }, mood: { fight, full: 0.5, moults: 1, ...casts } },
    { ...one, id: "enemy:1", art: "enemy/loy_open", feet: { x: 1100, y: 560 }, mood: {} },
  ] } as unknown as StageScene;
};
/** Which of hers there are before he runs, as he runs, and once he is in it. */
const seen = (casts: Readonly<Record<string, number>>): readonly (string | null)[] => {
  const c = new Company();
  c.place(at(casts), 0, false);
  c.beat({ beat: "own", move: "puts:loy_cast", who: "enemy:1", to: CAST, ms: 860 } as unknown as Beat, 1000, 860);
  return [900, 1200, 1400].map((t) => c.castIs(t));
};

describe("the cast he pulls on", () => {
  it("is the one in front of her, if one stands there", () => {
    expect(seen({ stand: 84 })).toEqual(["stands", "stands", null]);
    expect(seen({ stand: 84, cast: 30 })).toEqual(["both", "both", "lies"]);
  });
  it("is the one that lies there, if none stands", () => {
    expect(seen({ cast: 30 })).toEqual(["lies", "lies", null]);
  });
});

describe("his health, as he gets into another shell", () => {
  // It ran down from 242 to 54 as he still ran to her cast, which read as a great wound (the lead, 2026-12-23).
  it("is the new one's from the moment he gets in, and not before", () => {
    let state = newRun(game, { seed: seed(5), difficulty: "hard", deck: Array.from({ length: 10 }, () => ({ card: "cut", upgraded: false })) } as never);
    state.run.act = 3 as never;
    startEncounter({ game, state, log: createLog(false) }, { caseId: "a3_loy" as never, soured: false, street: null });
    const loy = () => (state as unknown as { screen: { enc: { enemies: { enemy: string; hp: number }[]; mech: { moult: { cast: number } } } } }).screen.enc;
    const goes = (t: string) => {
      const from = state, before = engine.observe(from), r = engine.step(from, engine.legal(before).find((x) => x.action.t === t)!.key);
      if (!r.ok) throw new Error(r.reason);
      state = r.state;
      const obs = engine.observe(state);
      return layoutReplay(engine.present(from), { shown: engine.shown(r.log, before, obs), panels: [] }, { engine, cues, obs, before, timing: { level: "light", reach: () => 0 } } as never, "normal").cues;
    };
    loy().enemies[0]!.hp = 1;
    goes("play");
    // The King's comes down on her first.
    goes("endTurn");
    loy().mech.moult.cast = 30;
    const was = loy().enemies[0]!.hp, told = goes("endTurn");
    expect([was > 30, loy().enemies[0]]).toMatchObject([true, { enemy: "loy_cast", hp: 30 }]);
    const gets = told.find((c) => c.beats.some((b) => b.beat === "own" && b.move === "puts:loy_cast"))!;
    const on = (from: number, to: number) => new Set(told.filter((c) => c.at >= from && c.at < to).map((c) => (c.view as { encounter: { enemies: { hp: number }[] } }).encounter.enemies[0]!.hp));
    expect(gets.at).toBeGreaterThan(0);
    expect(on(0, gets.at)).toEqual(new Set([was]));
    expect(on(gets.at, Infinity)).toEqual(new Set([30]));
  });
  it("is not written there while he is away, though he comes back to another place", () => {
    const c = new Company(), to = (x: number) => ({ then: numbered("loy_cast"), thenAt: x, thenOn: 560, thenTall: 400 }), on = (t: number) => [c.present(t).includes("enemy:1"), c.away(t).has("enemy:1")];
    const scene = at({ stand: 84 }), figures = scene.figures.map((f) => (f.id === "enemy:1" ? { ...f, mood: to(1200) } : f));
    c.place({ ...scene, figures }, 0, false);
    c.at(900);
    c.beat({ beat: "own", move: "puts:loy_cast", who: "enemy:1", to: CAST, ms: 860 } as unknown as Beat, 1000, 860);
    c.place({ ...scene, figures }, 1010, true);
    expect([1020, 1200, 1400, 1700].map(on)).toEqual([[false, false], [false, false], [false, false], [true, false]]);
  });
  it("goes by the new one's whole from then on, her next turn too", () => {
    const ran = meantAfter(STAND, { beat: "own", move: "puts:loy_cast", who: "enemy:1", ms: 860 } as never, false);
    expect(ran.into).toEqual(["enemy:1"]);
    expect(meantAfter(ran, { beat: "turn", who: "player" } as never, false)).toMatchObject({ next: true, into: ["enemy:1"] });
  });
});
