// A foe goes down with the blow that fells it (stage/timeline.ts `withItsBlow`). Regression (the polish of every game,
// 2026-12-23): the engine says a blow, the health it took and the fall one after another, and the replay gave each its
// time, so a foe with nothing left stood for some 450 ms before it began to fall, in every game but one that had mended
// it for itself. What the fall changes on the page keeps its time, so a plate stands while its bar runs out.

import { describe, expect, it } from "vitest";
import { soundsOf } from "../../src/audio/pick.ts";
import type { Beat, CueTable, Delivered, FigureId, GameAudio, Log, MotionSetting } from "../../src/game.ts";
import { STILL_MS, layoutReplay } from "../../src/stage/timeline.ts";
import { KILL_GAP, defeatMs, hitPause } from "../../src/stage/weight.ts";
import type { Cast, FxEvent, FxShape } from "./fixture.ts";
import { fixtureCues, fixtureEngine, view } from "./fixture.ts";
import { mount } from "./stage-harness.ts";

const foe = (id: FigureId, x: number): Cast => ({ id, art: "duelist", x });
const FOES = [foe("e1", 760), foe("e2", 960)];
const strikes = (at: readonly FigureId[], hits = at.length): FxEvent => ({ e: "strike", who: "hero", at, hits, swing: "sweep" });
/** A blow of 6 that leaves `who` nothing, as the engine says it: the hit, the health. */
const blow = (who: FigureId): FxEvent[] => [{ e: "hurt", who, amount: 6 }, { e: "hp", who, hp: 0 }];
const falls = (who: FigureId, how: "fall" | "flee" = "fall"): FxEvent => ({ e: "fall", who, how });
const act = (...children: FxEvent[]): Log<FxEvent> => [{ block: "act", label: "hero", children }];
const PAUSE = hitPause(6, "medium");

function played(log: Log<FxEvent>, motion: MotionSetting = "full") {
  const m = mount(FOES, { motion });
  m.play(log);
  m.settle();
  const at = (e: (x: FxEvent) => boolean) => m.cues.find((c) => c.d.cue.t === "event" && e(c.d.cue.event))!;
  return { m, at, hit: (who: FigureId) => at((x) => x.e === "hurt" && x.who === who), fell: (who: FigureId) => at((x) => x.e === "fall" && x.who === who), rig: (who: FigureId) => m.driver.director.rigs.get(who)! };
}

describe("a foe that a blow fells", () => {
  it("begins to fall as the blow's pause ends, and leaves the page's board when it did", () => {
    const p = played(act(strikes(["e1"]), ...blow("e1"), falls("e1")));
    const { t } = p.hit("e1"), begins = t + PAUSE + KILL_GAP;
    expect(p.rig("e1").pose.at(begins - 1)).toBe("hit");
    expect(p.rig("e1").pose.at(begins + 1)).toBe("defeat");
    expect(begins - t).toBeLessThan(150);
    // Its plate stands while the bar runs out: the fall's own cue comes once the blow is over.
    expect(p.fell("e1").t - t).toBeGreaterThan(400);
    expect(p.fell("e1").d).toMatchObject({ beats: [], fell: true });
  });

  it("falls while the sweep that felled it goes on to the next, which keeps its time", () => {
    const one = played(act(strikes(["e1", "e2"]), ...blow("e1"), falls("e1"), ...blow("e2"), falls("e2")));
    const none = played(act(strikes(["e1", "e2"]), ...blow("e1"), ...blow("e2")));
    expect(one.hit("e2").t - one.hit("e1").t).toBeCloseTo(none.hit("e2").t - none.hit("e1").t, 5);
    for (const who of ["e1", "e2"]) expect(one.rig(who).pose.at(one.hit(who).t + PAUSE + KILL_GAP + 1), who).toBe("defeat");
  });

  it("is seen to fall before anything else happens, and has gone a moment before the page turns", () => {
    const kill = [strikes(["e1"]), ...blow("e1"), falls("e1")];
    const more = played(act(...kill, { e: "mark", who: "hero", glyph: "x", n: 1 }));
    expect(more.at((x) => x.e === "mark").t).toBeCloseTo(more.hit("e1").t + PAUSE + KILL_GAP + defeatMs("fall", "medium"), 5);
    const last = played([...act(...kill), { e: "won" }]);
    expect(last.at((x) => x.e === "won").t).toBeCloseTo(last.rig("e1").leaveAt! + STILL_MS, 5);
  });

  it("goes with its blow past what lands beside it on another, and waits for its own cue where something came between", () => {
    const with_ = (...between: FxEvent[]) => {
      const p = played(act(strikes(["e1"]), ...blow("e1"), ...between, falls("e1")));
      return p.fell("e1").d.fell === true;
    };
    expect(with_({ e: "brace", who: "hero", n: 3 })).toBe(true);
    expect(with_({ e: "mark", who: "e1", glyph: "x", n: 1 })).toBe(false);
    expect(with_({ e: "play", who: "e1", pose: "attack" })).toBe(false);
    expect(with_({ e: "count", ms: 100 })).toBe(false);
  });

  it("keeps its own moment where it flees, where no blow felled it, with motion off, or as its game says", () => {
    const alone = (log: Log<FxEvent>, motion: MotionSetting = "full") => played(log, motion).fell("e1").d.fell;
    expect(alone(act(strikes(["e1"]), ...blow("e1"), falls("e1", "flee")))).toBeUndefined();
    expect(alone(act(falls("e1")))).toBeUndefined();
    expect(alone(act(strikes(["e1"]), { e: "hurt", who: "e1", amount: 6, blocked: true }, falls("e1")))).toBeUndefined();
    expect(alone(act(strikes(["e1"]), ...blow("e1"), falls("e1")), "reduced")).toBeUndefined();
    const log = act(strikes(["e1"]), ...blow("e1"), falls("e1"));
    const laid = (going: ((kill: number | null) => number) | undefined, late: boolean) => {
      const cues: CueTable<FxShape> = { ...fixtureCues, beats: (cue, at) => fixtureCues.beats(cue, at).map((b): Beat => (late && b.beat === "defeat" ? { ...b, late: true } : b)) };
      return layoutReplay<FxShape>(view(FOES), { shown: log, panels: [] }, { engine: fixtureEngine, cues, obs: null, timing: { level: "light", reach: () => 0, ...(going === undefined ? {} : { going: (_who, _how, kill) => going(kill) }) } }, "normal").cues.some((c) => c.fell === true);
    };
    const byItsBlow = (kill: number | null) => 400 + (kill === null ? 0 : kill + KILL_GAP);
    expect([laid(byItsBlow, false), laid(byItsBlow, true)]).toEqual([true, false]);
    // A game's own stage that knows nothing of the blow, and no stage at all.
    expect([laid(() => 400, false), laid(undefined, false)]).toEqual([false, false]);
  });
});

/**
 * Regression (a film of a won fight, 2026-12-23): the fall that wins a fight has the game's own drawing begin something too,
 * so it did not go with its blow: the last foe came back up out of the blow, stood 450 ms with nothing left, and fell.
 */
describe("a fall the game's own drawing does something for", () => {
  const laid = (beside: Extract<Beat, { readonly beat: "scenery" }>, speed: "normal" | "fast" = "normal") => {
    const cues: CueTable<FxShape> = { ...fixtureCues, beats: (cue, at) => fixtureCues.beats(cue, at).flatMap((b): readonly Beat[] => (b.beat === "defeat" ? [beside, b] : [b])) };
    const log = act(strikes(["e1"]), ...blow("e1"), falls("e1"));
    const out = layoutReplay<FxShape>(view(FOES), { shown: log, panels: [] }, { engine: fixtureEngine, cues, obs: null, timing: { level: "light", reach: () => 0, going: (_who, _how, kill) => 400 + (kill ?? 0) } }, speed).cues;
    return { hit: out.find((c) => c.beats.some((b) => b.beat === "hit"))!, fell: out.some((c) => c.fell === true) };
  };

  it("goes with its blow all the same, and what is drawn for it begins as it falls, on the page's own clock", () => {
    const { hit, fell } = laid({ beat: "scenery", cue: "won", after: 170 });
    expect(fell).toBe(true);
    expect(hit.beats.map((b) => [b.beat, "after" in b ? b.after : null])).toEqual([["hit", null], ["defeat", PAUSE + KILL_GAP], ["scenery", 170 + PAUSE + KILL_GAP]]);
    expect(laid({ beat: "scenery", cue: "won", after: 170 }, "fast").hit.beats.at(-1)).toMatchObject({ beat: "scenery", after: 170 + (PAUSE + KILL_GAP) / 2 });
  });

  it("keeps its own moment where that holds the replay", () => {
    expect(laid({ beat: "scenery", cue: "won", ms: 200 }).fell).toBe(false);
  });
});

// Regression (films of Last Train, 2026-12-24): a boss goes by a move of his own, which waited for its own cue, so he stood
// whole again for a third of a second under the number that had felled him.
describe("a fall by a move of its own", () => {
  const cues: CueTable<FxShape> = {
    ...fixtureCues,
    beats: (cue, at) => fixtureCues.beats(cue, at).flatMap((b): readonly Beat[] => (b.beat === "defeat" ? [{ ...b, by: { pose: "hit", ms: 900 } }, { ...b, who: "e2", by: { pose: "hit", ms: 900 } }] : [b])),
  };

  it("begins with its blow, and whoever was his goes from that moment too", () => {
    const m = mount(FOES, { cues });
    m.play([...act(strikes(["e1"]), ...blow("e1"), falls("e1")), { e: "hp", who: "e2", hp: 0 }, { e: "mark", who: "hero", glyph: "x", n: 1 }]);
    m.settle();
    const at = (e: FxEvent["e"]) => m.cues.findLast((c) => c.d.cue.t === "event" && c.d.cue.event.e === e)!.t;
    const begins = at("hurt") + PAUSE + KILL_GAP;
    for (const who of ["e1", "e2"]) {
      const r = m.driver.director.rigs.get(who)!;
      expect([who, r.acts.find((a) => a.name === "hit")?.t0, r.leaveAt]).toEqual([who, begins, begins + 900]);
    }
    // What is seen next waits for them; what is only told does not, so nobody who has gone is on the page's board.
    expect(at("mark")).toBeCloseTo(begins + 900, 5);
    expect(at("hp")).toBeLessThan(begins + 400);
  });
});

describe("the sound of such a fall", () => {
  const audio = { sounds: {}, beds: {}, bed: () => null } as unknown as GameAudio<FxShape>;
  const heard = (table: Partial<GameAudio<FxShape>>, cues: readonly Delivered<FxEvent>[]) => cues.map((d) => soundsOf<FxShape>({ ...audio, ...table }, d).map((a) => [a.sound, Math.round(a.after ?? 0)]));

  it("comes as it begins to fall, by the table's event or its beat, and not again on the fall's own cue", () => {
    const p = played(act(strikes(["e1"]), ...blow("e1"), falls("e1")));
    const cues = [p.hit("e1").d, p.fell("e1").d], after = Math.round(PAUSE + KILL_GAP);
    expect(heard({ event: (e) => (e.e === "hurt" ? "thud" : e.e === "fall" ? "falls" : null) }, cues)).toEqual([[["thud", 0], ["falls", after]], []]);
    expect(heard({ beat: (b) => (b.beat === "hit" ? "thud" : b.beat === "defeat" ? "falls" : null) }, cues)).toEqual([[["thud", 0], ["falls", after]], []]);
  });

  it("keeps the moment its own beat gives it, or falls with its loudest as the figure is down", () => {
    const falling = (ask: Omit<Extract<Beat, { readonly beat: "sound" }>, "beat" | "sound">) => {
      const cue = played(act(strikes(["e1"]), ...blow("e1"), falls("e1"))).hit("e1").d;
      const [f] = cue.falls!;
      return Math.round(soundsOf<FxShape>(audio, { ...cue, falls: [{ ...f!, beats: [...f!.beats, { beat: "sound", sound: "falls", ...ask }] }] })[0]!.after!);
    };
    const after = PAUSE + KILL_GAP;
    expect(falling({ after: 50 })).toBe(Math.round(after + 50));
    expect(falling({ lands: 100 })).toBe(Math.round(after + defeatMs("fall", "medium") - 100));
  });
});
