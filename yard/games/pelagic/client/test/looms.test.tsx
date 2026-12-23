// A boss comes into its hunt (looms.ts, board/looms.ts): each in its own way ends in its place, a press has it there at
// once, and the page waits for it only where it is seen. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/looms.test.tsx

import { describe, expect, it } from "vitest";
import type { Beat, Block, MotionLevel } from "../../../../packages/shell/src/game.ts";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import { FIGHTS } from "../../content/keys.ts";
import { Water } from "../../test/helpers/water.ts";
import { cues } from "../beats.tsx";
import { boardOf } from "../board/board.ts";
import { live } from "../board/live.ts";
import { heardNow } from "../board/looms.ts";
import { measureOf } from "../board/measure.ts";
import { Scene } from "../board/scene.ts";
import { sureIn } from "../board/stage.tsx";
import { engine } from "../engine.tsx";
import { comingOf } from "../looms.ts";
import { dives } from "../turns.ts";
import type { PgState } from "../shape.tsx";
import { ART } from "../shape.tsx";
import { backdropOf, encounterOf, layoutFor, nextWater } from "../table.tsx";
import { NO_DRAFT } from "../turn.tsx";
import { DESK, modelOf } from "./told.ts";

const BOSSES = FIGHTS.map((f) => f.key).filter((key) => key.startsWith("boss"));
const hunted = (hunt: string): PgState => ({ inner: new Water({ hunt }).state, draft: NO_DRAFT, spending: false });

/** The page as it opens on a hunt. */
function opened(hunt: string) {
  const m = modelOf(hunted(hunt));
  const b = boardOf(m)!;
  const s = new Scene(b, measureOf(layoutFor(m, DESK)!.stage, false), new Map());
  s.settle();
  s.dive();
  s.meets();
  return { s, a: s.actor(b.hunter!.fig)!, how: comingOf(b.hunter!.foe.enemy as string) };
}

/** What the page plays as all of that hunt's have come. */
function begins(hunt: string, level: MotionLevel): readonly Beat[] {
  const s = hunted(hunt);
  const block = { block: "encounterStart", detail: "", children: [] } as unknown as Block<GameEvent>;
  return cues.beats({ t: "block", block, edge: "end", within: [] }, { view: engine.present(s), obs: engine.observe(s), before: null, level });
}

describe("a boss", () => {
  // Regression (the mix, 2026-12-23): the splash of one that arrives and the deck's shuffle were heard in the dark before it, louder than its own shape going by.
  it.each(BOSSES)("is come before in silence: %s", (hunt) => {
    const st = hunted(hunt);
    const obs = engine.observe(st);
    const foe = obs.screen.view === "encounter" ? obs.screen.enemies[0]! : null;
    const events = [{ e: "arrived", enemy: foe!.uid, def: foe!.enemy }, { e: "shuffled" }] as unknown as GameEvent[];
    const block = { block: "encounterStart", detail: "", children: events } as unknown as Block<GameEvent>;
    for (const event of events) {
      const heard = cues.beats({ t: "event", event, within: [block] }, { view: engine.present(st), obs, before: null, level: "light" }).filter((b) => b.beat === "sound");
      expect(heard).toEqual([{ beat: "sound", sound: "boss.hush", instead: true }]);
    }
  });

  it.each(BOSSES)("comes in out of the dark to its place, and is let go there without a jerk: %s", (hunt) => {
    const { s, a, how } = opened(hunt);
    let far = 0;
    let dark = 0;
    let fell = Number.POSITIVE_INFINITY;
    const heard: [string, number][] = [];
    for (let t = 0; t < 4; t += 0.016) {
      const was = { x: a.x, y: a.y };
      s.step(0.016);
      for (const sound of s.looms === null ? [] : heardNow(s.looms, s.clock)) heard.push([sound, t]);
      dark = Math.max(dark, s.gloom);
      if (s.gloom > 0.95) fell = Math.min(fell, t);
      if (t > how.comes + 0.9 * how.secs) far = Math.max(far, Math.hypot(a.x - was.x, a.y - was.y));
      if (t < how.comes) expect(a.shape).toBe(1);
    }
    expect(dark).toBe(1);
    // Its shadow falls at once, and nothing is empty: the water it pushes is heard from the first of it.
    expect(heard.find(([sound]) => sound === "boss.nears")![1]).toBeLessThan(0.05);
    expect(fell).toBeLessThan(0.3);
    expect(heard.filter(([sound]) => sound !== "boss.hush" && !sound.endsWith("@ready")).map(([sound]) => sound)).toEqual(["boss.nears", `boss.${how.way}`]);
    expect(Math.abs(heard.at(-1)![1] - how.comes)).toBeLessThan(0.02);
    expect(far).toBeLessThan(12);
    expect({ looms: s.looms, shape: a.shape, gloom: s.gloom }).toEqual({ looms: null, shape: 0, gloom: 0 });
    expect(Math.hypot(a.x - a.goal.x, a.y - a.goal.y)).toBeLessThan(6);
    expect(Math.abs(a.s - 1)).toBeLessThan(0.05);
  });

  it.each(BOSSES)("is there at once, and its light with it, for one who presses: %s", (hunt) => {
    for (const secs of [0.2, 0.9, 1.7]) {
      const { s, a } = opened(hunt);
      for (let t = 0; t < secs; t += 0.016) s.step(0.016);
      s.settle();
      expect({ looms: s.looms, gloom: s.gloom, shape: a.shape, x: a.x, y: a.y, s: a.s, f: a.f, fade: a.fade, bits: s.bits.length }).toEqual({ looms: null, gloom: 0, shape: 0, x: a.goal.x, y: a.goal.y, s: 1, f: -1, fade: 1, bits: 0 });
      expect(s.moving()).toBe(false);
    }
  });

  it.each(BOSSES)("is not begun behind a press that came before the page had it: %s", (hunt) => {
    const m = modelOf(hunted(hunt));
    const b = boardOf(m)!;
    const u = measureOf(layoutFor(m, DESK)!.stage, false);
    const beats = (level: MotionLevel): readonly Beat[] => begins(hunt, level);
    const shown = (...cued: { readonly beats: readonly Beat[]; readonly snap: boolean }[]): boolean => {
      live.show({ ...b, hunter: null }, u, () => false, (_, place) => place);
      for (const d of cued) live.cued(d);
      live.show(b, u, () => false, (_, place) => place);
      const on = live.scene!.looms !== null;
      live.leave();
      return on;
    };
    expect(shown({ beats: beats("light"), snap: false })).toBe(true);
    expect(shown({ beats: beats("light"), snap: true })).toBe(false);
    expect(shown({ beats: beats("light"), snap: false }, { beats: [], snap: true })).toBe(false);
    expect(shown({ beats: beats("off"), snap: false })).toBe(false);
  });

  // Regression (the bar and the ends, 2026-12-23): every hunter comes into the page after she has, and was taken for another hunt, so she leapt back up and came down a second time; and before a boss's dark the bright water stood there empty.
  it.each([...BOSSES, "a1-first-stragglers"])("finds her on her way down, and a boss in the dark already: %s", (hunt) => {
    const m = modelOf(hunted(hunt));
    const u = measureOf(layoutFor(m, DESK)!.stage, false);
    const alone = boardOf({ ...m, view: { ...m.view!, encounter: { ...m.view!.encounter!, enemies: [] } } })!;
    dives();
    live.show(alone, u, () => false, (_, place) => place);
    const s = live.scene!;
    const her = s.actor("hero")!;
    for (let t = 0; t < 0.35; t += 0.016) s.step(0.016);
    const { x, y } = her;
    const dark = s.gloom;
    live.cued({ beats: begins(hunt, "light"), snap: false });
    live.show(boardOf(m)!, u, () => false, (_, place) => place);
    const now = live.scene!.actor("hero")!;
    const seen = { hunter: alone.hunter, x: now.x, y: now.y, dark, then: live.scene!.gloom };
    live.leave();
    const boss = BOSSES.includes(hunt) ? 1 : 0;
    expect(seen).toEqual({ hunter: null, x, y, dark: boss, then: boss });
  });

  it("is waited for where it is seen to come, and with motion off, or for any other hunter, nothing is", () => {
    const waits = (hunt: string, level: MotionLevel): number => begins(hunt, level).reduce((ms, b) => ms + (b.beat === "own" ? b.ms : 0), 0);
    for (const hunt of BOSSES) {
      expect(waits(hunt, "light")).toBeGreaterThan(1500);
      expect(waits(hunt, "light")).toBeLessThan(2400);
      expect(waits(hunt, "off")).toBe(0);
    }
    expect(waits("a1-first-stragglers", "light")).toBe(0);
  });
});

// Regression (2026-12-23): his figure was made as his shadow came in, and it stood still for half a second.
describe("what is made for a boss's hunt while the slope is at rest", () => {
  it.each(BOSSES)("%s: his own water, and him as he is drawn in it", (hunt) => {
    const m = modelOf(hunted(hunt)), o = m.obs!, b = boardOf(m)!;
    const water = nextWater({ ...o, foot: hunt }, true);
    expect(water).toBe(backdropOf(o, encounterOf(o)!.enemies));
    expect(sureIn(water)).toEqual([ART.hero, b.hunter!.art]);
    expect(sureIn(nextWater({ ...o, foot: hunt }, false))).toEqual([ART.hero]);
  });
});
