// A figure's own moves (director.ts `Act`). The owner, 2026-12-20 (BRIEF 5.99): "Every card's blow is seen. The figure
// goes there and does that thing." A pose and the attack after it are one move: halfway on the very frame the first blow
// lands, at the one it lands on, home as the stage's own walk back would be. The figure's side is cinema/mover.test.ts.

import { describe, expect, it } from "vitest";
import type { Log } from "../../src/game.ts";
import type { Act } from "../../src/stage/director.ts";
import { walkMs } from "../../src/stage/director.ts";
import { MOVE_MS } from "../../src/stage/timing.ts";
import type { Plays } from "./acts-fixture.ts";
import { FOES, actNow, goes, heroOf, landings, play } from "./acts-fixture.ts";
import type { FxEvent } from "./fixture.ts";
import type { Mounted } from "./stage-harness.ts";
import { mount } from "./stage-harness.ts";

/** Plays a log and reads the hero's act on every frame until the page rests. */
function frames(m: Mounted, log: Log<FxEvent>, frame = 8): { readonly t: number; readonly act: Act | null; readonly lunge: number }[] {
  const out: { t: number; act: Act | null; lunge: number }[] = [];
  const read = () => void out.push({ t: m.now(), act: actNow(m), lunge: heroOf(m).lunge.at(m.now()) });
  m.play(log);
  read();
  for (let i = 0; i < 2000 && (m.replayer.busy() || actNow(m) !== null); i++) {
    m.run(frame, frame);
    read();
  }
  return out;
}

describe("the clock of a move", () => {
  for (const at of [["e1"], ["e1", "e1", "e1"], ["e1", "e2", "e3"]])
    it(`is halfway on the very frame its first blow lands, waits there for the rest, and is home at 1: ${at.join(" ")}`, () => {
      const m = mount(FOES, { env: { plays: goes } });
      const seen = frames(m, play(at));
      const lands = landings(m);
      expect(lands).toHaveLength(at.length);
      expect(seen[0]!.act).toMatchObject({ name: "hop", at: 0, blows: { landed: 0, of: at.length, next: 0 } });
      expect(actNow(m, lands[0]! - 1)!.at).toBeLessThan(0.5);
      lands.forEach((t, i) => {
        expect(actNow(m, t), `blow ${i + 1}`).toMatchObject({ at: 0.5, blows: { landed: i + 1, of: at.length, next: 0 } });
        if (i > 0) expect(actNow(m, t - 0.001)!.blows.next).toBeCloseTo(1, 4);
      });
      const mine = seen.flatMap((f) => (f.act === null ? [] : [f.act.at]));
      mine.forEach((x, i) => expect(x).toBeGreaterThanOrEqual(mine[i - 1] ?? 0));
      expect(mine.at(-1)!).toBeGreaterThan(0.97);
    });

  it("runs evenly over its own time where it strikes nobody, aimed at whom its beat names", () => {
    const m = mount(FOES, { env: { plays: goes } });
    m.play([{ e: "play", who: "hero", pose: "hop", at: ["e2"] }]);
    const t0 = m.now();
    for (const u of [0, 0.25, 0.5, 0.9]) expect(actNow(m, t0 + u * MOVE_MS)!.at).toBeCloseTo(u, 9);
    expect(actNow(m, t0 + MOVE_MS)).toBeNull();
    expect(actNow(m)!.to!.across).toBeCloseTo((1020 - 400) / 340, 9);
    expect(actNow(m)!.blows).toEqual({ landed: 0, of: 0, next: 0 });
  });

  it("has a hold between the pose and the attack for its way there, however long", () => {
    const m = mount(FOES, { env: { plays: goes } });
    const seen = frames(m, play(["e1"], { hold: 1100 }));
    const [land] = landings(m);
    expect(land! - seen[0]!.t).toBeGreaterThan(1100);
    expect(actNow(m, seen[0]!.t + (land! - seen[0]!.t) / 2)!.at).toBeCloseTo(0.25, 6);
    expect(actNow(m, land!)!.at).toBe(0.5);
  });

  it("runs evenly over the time its beat gives it, blows and all", () => {
    const m = mount(FOES, { env: { plays: () => true } });
    m.play(play(["e1", "e2"], { ms: 1000 }));
    const t0 = m.now();
    expect(actNow(m, t0 + 300)!.at).toBeCloseTo(0.3, 9);
    expect(actNow(m)!.blows.of).toBe(2);
    expect(actNow(m, t0 + 1000)).toBeNull();
  });

  // Found 2026-12-22 by one game's plays compared frame by frame with its own line: moves one after another in a cue are
  // known ahead, and one cut at 280 ms of its 336 ran a fifth too fast and was all but over as the next cut it.
  it("goes at its own pace to where the next one in its cue cuts it, never faster for the cut to come", () => {
    const m = mount(FOES, { env: { plays: () => true } });
    const seen = frames(m, [{ e: "line", who: "hero", moves: [{ pose: "hop", ms: 336, after: 0 }, { pose: "kick", ms: 336, after: 280 }] }]).flatMap((f) => (f.act === null ? [] : [{ ...f.act, t: f.t }]));
    for (const a of seen) expect(a.at).toBeCloseTo((a.t - a.began) / 336, 9);
    expect(seen.filter((a) => a.name === "hop").at(-1)!.at).toBeCloseTo(272 / 336, 9);
    expect(seen.at(-1)).toMatchObject({ name: "kick", at: expect.closeTo(328 / 336, 9) });
  });

  it("keeps its frames at Fast: halfway as the blow lands", () => {
    const m = mount(FOES, { env: { plays: goes }, speed: "fast" });
    frames(m, play(["e1", "e2"]));
    for (const t of landings(m)) expect(actNow(m, t)!.at).toBeCloseTo(0.5, 9);
  });
});

describe("a foe's move", () => {
  it("is named by a pose before its attack, and is aimed to its own left", () => {
    const m = mount(FOES, { env: { plays: (_who, name) => (name === "pounce" ? "goes" : false) } });
    m.play([{ e: "play", who: "e2", pose: "pounce", hold: 300 }, { e: "strike", who: "e2", at: ["hero"], hits: 1, swing: "blow" }, { e: "hurt", who: "hero", amount: 4 }]);
    m.settle();
    const lands = m.cues.find((c) => c.d.beats.some((b) => b.beat === "hit"))!.t;
    expect(m.driver.director.actAt(m.driver.director.rigs.get("e2")!, lands)).toMatchObject({ name: "pounce", at: 0.5, to: { across: expect.closeTo((400 - 1020) / 340, 9), up: expect.closeTo((560 - 590) / 340, 9), tall: 1 } });
  });

  // Regression (filmed in the Beast's lost run, 2026-12-24): the last blow's cue held on for the hero's fall, and the foe
  // stood out all that time and was halfway home as the page turned.
  it.each([["its own", "goes"], ["the stage's", false]] as const)("is over `home` after its blow and the way back, however long the blow's cue holds: %s move", (_, plays) => {
    const m = mount(FOES, { env: { plays: (who) => (who === "e2" ? plays : false) } }), foe = m.driver.director.rigs.get("e2")!;
    m.play([{ e: "play", who: "e2", pose: "pounce", hold: 300 }, { e: "strike", who: "e2", at: ["hero"], hits: 1, swing: "blow" }, { e: "hurt", who: "hero", amount: 4, home: 300, holds: 2000 }]);
    const hit = () => m.cues.find((c) => c.d.beats.some((b) => b.beat === "hit"));
    while (hit() === undefined) m.run(8, 8);
    const lands = hit()!.t, out = (t: number) => Math.abs(foe.lunge.at(t)) > 1 || m.driver.director.actAt(foe, t) !== null;
    expect(out(lands + 290)).toBe(true);
    expect(out(lands + 300 + walkMs(1000, 1000))).toBe(false);
  });

  it("is none where nothing names one", () => {
    const m = mount(FOES, { env: { plays: () => "goes" } });
    m.play([{ e: "strike", who: "e1", at: ["hero"], hits: 1, swing: "blow" }, { e: "hurt", who: "hero", amount: 4 }]);
    for (let i = 0; i < 200; i++) {
      m.run(8, 8);
      expect(m.driver.director.actAt(m.driver.director.rigs.get("e1")!, m.now())).toBeNull();
    }
  });
});

describe("two moves in one attack", () => {
  it("each strike their own blows: a pose between two blows takes the rest of them", () => {
    const m = mount(FOES, { env: { plays: () => "goes" } });
    m.play(play(["e1", "e2"], { between: [{ e: "play", who: "hero", pose: "kick", hold: 200 }] }));
    m.settle();
    const [first, second] = landings(m);
    expect(actNow(m, first! - 1)).toMatchObject({ name: "hop", blows: { landed: 0 } });
    expect(actNow(m, second!)).toMatchObject({ name: "kick", at: 0.5, blows: { landed: 1, of: 1 }, to: { across: expect.closeTo((1020 - 400) / 340, 9) } });
  });
});

describe("whom a move is aimed at", () => {
  it("stands where the figure's next blow lands, in the figure's own heights, and never jumps from one to the next", () => {
    const m = mount(FOES, { env: { plays: goes } });
    const seen = frames(m, play(["e1", "e2", "e3"]), 4);
    const place = { e1: [860, 590, 240], e2: [1020, 560, 340], e3: [1180, 590, 120] } as const;
    landings(m).forEach((t, i) => {
      const [x, y, h] = place[(["e1", "e2", "e3"] as const)[i]!];
      const { across, up, tall } = actNow(m, t)!.to!;
      expect([across, up, tall]).toEqual([(x - 400) / 340, (590 - y) / 340, h / 340].map((n) => expect.closeTo(n, 9)));
    });
    const to = seen.flatMap((f) => (f.act?.to ? [f.act.to] : []));
    to.forEach((p, i) => i > 0 && expect(Math.abs(p.across - to[i - 1]!.across) * 340).toBeLessThan(8));
    expect(to.at(-1)!.across).toBeCloseTo((1180 - 400) / 340, 6);
  });

  it("stays where one it felled stood", () => {
    const m = mount(FOES, { env: { plays: goes }, prune: true });
    const seen = frames(m, [...play([], {}), { e: "strike", who: "hero", at: ["e1"], hits: 1, swing: "blow" }, { e: "kill", who: "e1", amount: 20 }]);
    for (const f of seen) if (f.act !== null) expect(f.act.to!.across).toBeCloseTo((860 - 400) / 340, 9);
  });
});

describe("the stage's own step out and lunge", () => {
  it("are left out of a move that goes there itself, and stand as they were under one played on the spot", () => {
    const lunges = (plays?: Plays) => frames(mount(FOES, plays === undefined ? {} : { env: { plays } }), play(["e2", "e1"])).map((f) => f.lunge);
    const plain = lunges();
    expect(Math.max(...plain)).toBeGreaterThan(300);
    expect(lunges(() => true)).toEqual(plain);
    expect(new Set(lunges(goes))).toEqual(new Set([0]));
  });

  it("keep the page from resting until a figure that went there is home", () => {
    const m = mount(FOES, { env: { plays: goes } });
    m.play(play(["e3"]));
    for (let i = 0; i < 2000 && m.replayer.busy(); i++) m.run(8, 8);
    expect(actNow(m)).toBeNull();
    expect(m.now()).toBeLessThan(landings(m)[0]! + 1400);
  });
});

// Regression (seen on film, 2026-12-23): she fell off her board for good, and 1.25 s later, as the replay ended, stood on it
// again in the light until the page turned.
describe("a pose that stays", () => {
  const falls: Log<FxEvent> = [{ e: "hurt", who: "hero", amount: 9 }, { e: "play", who: "hero", pose: "hop", ms: 600, hold: 700, stays: true }];
  for (const motion of ["full", "reduced"] as const)
    for (const skipped of [false, true])
      it(`has its figure so for good, and the page at rest: motion ${motion}${skipped ? ", skipped" : ""}`, () => {
        const m = mount(FOES, { motion, env: { plays: () => true } });
        m.play(falls);
        if (skipped) m.replayer.skip();
        m.settle();
        for (let i = 0; i < 4; i++) {
          m.run(700);
          expect(actNow(m)).toMatchObject({ name: "hop", at: motion === "full" ? 1 : 0.5 });
        }
        expect(m.driver.director.moving(m.now())).toBe(false);
      });
});
