// What a game lays one after another so that nothing waits for the one before: an attack that goes on through a row while
// each it struck still falls, cards that leave behind what comes next, and a mark or coin that crosses from one figure to
// another.

import { describe, expect, it } from "vitest";
import type { FigureId, Log } from "../../src/game.ts";
import { CROSSES } from "../../src/stage/timing.ts";
import type { Cast, FxEvent } from "./fixture.ts";
import { mount } from "./stage-harness.ts";

const foe = (id: FigureId, x: number): Cast => ({ id, art: "duelist", x });
const FOES = [foe("e1", 700), foe("e2", 860), foe("e3", 1020)];
const NEXT = 200, PAUSE = 40;

function played(log: Log<FxEvent>) {
  const m = mount(FOES);
  m.play(log);
  const at = (e: (x: FxEvent) => boolean) => m.cues.find((c) => c.d.cue.t === "event" && e(c.d.cue.event))!;
  return { m, at, felled: (who: FigureId) => at((x) => x.e === "fell" && x.who === who) };
}

describe("an attack that goes on through a row", () => {
  it("strikes each next one after its own time, holds only as long as it is told, and is on its way between them", () => {
    const { m, felled } = played([{ e: "play", who: "hero", pose: "attack", ms: 900 }, { e: "strike", who: "hero", at: ["e1", "e2", "e3"], hits: 3, swing: "blow" }, { e: "fell", who: "e1", amount: 6, next: NEXT }, { e: "fell", who: "e2", amount: 6, pause: PAUSE, next: NEXT }, { e: "fell", who: "e3", amount: 6, pause: PAUSE }]);
    const hero = m.driver.director.rigs.get("hero")!;
    const seen = new Map<number, number>();
    for (let i = 0; i < 200 && m.cues.length < 5; i++) m.clock.advance(10);
    const [first, second, third] = [felled("e1").t, felled("e2").t, felled("e3").t];
    expect(second - first).toBeCloseTo(NEXT, 5);
    expect(third - second).toBeCloseTo(NEXT, 5);
    for (const t of [first + 1, second - 1, second + 1, third - 1, third + 1]) seen.set(t, hero.lunge.at(t));
    const on = [...seen.values()];
    // There as each is struck, with no jump into it, and further on at each.
    expect(Math.abs(on[1]! - on[2]!)).toBeLessThan(30);
    expect(Math.abs(on[3]! - on[4]!)).toBeLessThan(30);
    expect(on[2]! - on[0]!).toBeGreaterThan(100);
    expect(on[4]! - on[2]!).toBeGreaterThan(100);
  });
});

describe("cards that leave behind what comes next", () => {
  it("hold it up by nothing but their own time apart, and the replay is not over before they are there", () => {
    const { m, at } = played([{ e: "move", uid: 1, from: "hand", to: "discard", gap: 35, behind: true }, { e: "move", uid: 2, from: "hand", to: "discard", gap: 35, behind: true }, { e: "brace", who: "hero", n: 3 }]);
    m.clock.advance(80);
    const first = at((x) => x.e === "move" && x.uid === 1);
    expect(at((x) => x.e === "move" && x.uid === 2).t - first.t).toBeCloseTo(35, 5);
    expect(at((x) => x.e === "brace").t - first.t).toBeCloseTo(70, 5);
    expect(m.replayer.busy()).toBe(true);
  });
});

describe("what crosses from one figure to another", () => {
  it("is felt as it lands, and pieces are felt by nobody", () => {
    const jolts = (mark: Partial<Extract<FxEvent, { readonly e: "mark" }>>) => {
      const { m, at } = played([{ e: "mark", who: "e1", glyph: "x", n: 1, ...mark }]);
      const { t } = at((x) => x.e === "mark"), r = m.driver.director.rigs.get("e1")!;
      return (after: number) => Math.abs(r.knock.at(t + after)) > 0.5;
    };
    const comes = jolts({ by: "hero" }), coin = jolts({ by: "hero", pieces: 3 });
    expect([comes(CROSSES.stamp - 1), comes(CROSSES.stamp + 40)]).toEqual([false, true]);
    expect([0, 60, 120, 200, 300].some(coin)).toBe(false);
  });
});
