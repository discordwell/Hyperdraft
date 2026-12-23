// The Beast on the title sees that somebody is there (2026-12-23, as asked): he looks into the lens and never after the
// pointer, at once as it first moves and then now and then; his hand goes out at the wheel; pressed, he rears up with his
// horn. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/sees.test.tsx

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Quaternion, Vector3 } from "three";
import type { Sight } from "../../../../packages/shell/src/cinema/sight.ts";
import { LENS, NOTHING, TAPS, atLens, intoLens, lookout, watchSomebody } from "../../../../packages/shell/src/cinema/sight.ts";
import { REARS, actNamed } from "../skin/acts.ts";
import { makeCast } from "../skin/cast.ts";

/** Him, drawn once with what he sees, turned `yaw` as the title turns him: where each part of him is, and how his head faces. */
function drawn(sight: Sight | null, yaw = -0.32) {
  const f = makeCast("hero");
  f.root.rotation.y = yaw;
  if (sight !== null) f.sees!(sight);
  f.animate(1, 0, 0);
  f.root.updateMatrixWorld(true);
  const parts: Vector3[] = [];
  f.root.traverse((o) => { parts.push(new Vector3().setFromMatrixPosition(o.matrixWorld)); });
  const face = new Vector3(0, 0, 1).applyQuaternion(f.root.getObjectByName("head")!.getWorldQuaternion(new Quaternion()));
  return { parts, face };
}

describe("a look into the lens", () => {
  it("is none before anybody came, comes at once, holds a second, and is over", () => {
    expect(intoLens(null)).toBe(0);
    expect(intoLens(LENS.turns)).toBe(1);
    expect(intoLens(LENS.turns + 1000)).toBe(1);
    expect(intoLens(LENS.turns + LENS.holds + LENS.back)).toBe(0);
  });

  it("comes again by itself, and never within eight seconds of the last", () => {
    const starts: number[] = [];
    for (let ms = 0, was = 0; ms < 600_000; ms += 20) { const is = intoLens(ms); if (is > 0 && was === 0) starts.push(ms); was = is; }
    const gaps = starts.slice(1).map((ms, k) => ms - starts[k]!);
    expect(starts.length).toBeGreaterThan(40);
    expect(Math.min(...gaps)).toBeGreaterThan(8000);
    expect(new Set(gaps).size).toBeGreaterThan(20);
  });

  it("is a closer one once in a while, never the first: he comes up to it and knocks twice", () => {
    expect(atLens(null)).toEqual({ near: 0, knock: 0 });
    let comes = 0, knocks = 0, was = { near: 0, knock: 0 };
    for (let ms = 0; ms < 8 * LENS.every; ms += 10) {
      const is = atLens(ms);
      if (is.near > 0 && was.near === 0) { comes += 1; expect(ms).toBeGreaterThan(LENS.every); }
      if (is.knock > 0 && was.knock === 0) { knocks += 1; expect(is.near).toBe(1); }
      was = is;
    }
    expect([comes, knocks]).toEqual([2, 2 * TAPS.at.length]);
  });

  /** When he starts up to the lens in the first `most` ms, on a title touched at `touched`. */
  const closer = (most: number, touched: readonly number[] = [], idle = (_ms: number) => true): readonly number[] => {
    const eye = lookout(0), starts: number[] = [];
    for (let ms = 0, was = 0; ms < most; ms += 20) {
      if (touched.includes(ms)) (eye.comes(ms), eye.stirs(ms));
      const { near } = atLens(eye.since(ms, idle(ms)));
      if (near > 0 && was === 0) starts.push(ms);
      expect(Math.abs(near - was), `${ms}`).toBeLessThan(0.12);
      was = near;
    }
    return starts;
  };

  // The coordinator, 2026-12-23: a stranger who touched nothing for 27 s saw no knock.
  it("knocks once by itself on a title nobody touches, after eight seconds, and goes on at its pace from there", () => {
    const starts = closer(130_000);
    expect(starts[0]! - TAPS.alone).toBeLessThan(60);
    expect(starts[0]!).toBeGreaterThanOrEqual(TAPS.alone);
    // Every fourth look is a closer one.
    for (const [i, ms] of starts.slice(1).entries()) expect(Math.abs(ms - starts[i]! - 4 * LENS.every)).toBeLessThanOrEqual(LENS.within);
    expect(starts).toHaveLength(3);
  });

  it("waits so long from the last touch, not while he shows the wheel, and one who comes as it knocks does not cut it short", () => {
    expect(closer(20_000, [3000, 6000])[0]! - 6000 - TAPS.alone).toBeLessThan(60);
    expect(closer(20_000, [], (ms) => ms > 15_000)[0]! - 15_000).toBeLessThan(60);
    // `closer` holds that he never leaps from the lens.
    expect(closer(20_000, [TAPS.alone + 900])).toHaveLength(1);
  });

  it("turns his face straight at the camera, however the page turned him", () => {
    for (const yaw of [-0.4, -0.23]) expect(drawn({ ...NOTHING, lens: 1 }, yaw).face.z).toBeCloseTo(1, 3);
    expect(drawn(NOTHING, -0.4).face.x).toBeLessThan(drawn(NOTHING, -0.23).face.x - 0.1);
  });

  it("is a turn that is seen: at his own business he looks well away from it", () => {
    const { face } = drawn({ ...NOTHING, away: 1 });
    expect(Math.atan2(face.x, face.z)).toBeLessThan(-0.35);
  });

  it("at nothing leaves him as he was built", () => {
    expect(drawn(NOTHING).parts).toEqual(drawn(null).parts);
  });

  it("goes with his hand out at the wheel, further than he waves it", () => {
    const reach = (points: number): number => Math.min(...drawn({ ...NOTHING, lens: 1, points, x: -1.5, y: -0.4 }).parts.map((p) => p.x));
    expect(reach(1)).toBeLessThan(reach(0) - 0.1);
  });

  it("is his alone: no foe is told of it", () => {
    expect(makeCast("enemy/beast_moth").sees).toBeUndefined();
  });

  it("has a move of its own for a press on him, with his horn", () => {
    expect(actNamed(REARS)).toMatchObject({ hand: "air_horn" });
  });
});

describe("somebody at the page", () => {
  class Part extends EventTarget {}
  let page = new Part();
  const comes = vi.fn(), press = vi.fn(), stirs = vi.fn();
  const send = (type: string, x: number, y: number): void => { page.dispatchEvent(Object.assign(new Event(type), { clientX: x, clientY: y, button: 0 })); };
  beforeEach(() => { page = new Part(); vi.stubGlobal("Element", Part); vi.stubGlobal("window", page); });
  afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks(); });

  it("is seen once, as the pointer moves and not as the page is drawn under it", () => {
    const leave = watchSomebody({ comes, press });
    send("pointermove", 40, 60);
    send("pointermove", 40, 60);
    expect(comes).not.toHaveBeenCalled();
    send("pointermove", 41, 60);
    send("pointermove", 90, 10);
    expect(comes).toHaveBeenCalledTimes(1);
    leave();
  });

  it("stirs the page with every move, press and key", () => {
    const leave = watchSomebody({ comes, press, stirs });
    send("pointermove", 40, 60);
    expect(stirs).not.toHaveBeenCalled();
    for (const [type, x] of [["pointermove", 41], ["pointermove", 40], ["pointerdown", 40], ["keydown", 0]] as const) send(type, x, 60);
    expect(stirs).toHaveBeenCalledTimes(4);
    leave();
    send("keydown", 0, 0);
    expect(stirs).toHaveBeenCalledTimes(4);
  });

  it("is seen by the first tap on a phone, and each press says what it is on until the page is left", () => {
    const leave = watchSomebody({ comes, press });
    send("pointerdown", 40, 60);
    expect(comes).toHaveBeenCalledTimes(1);
    expect(press).toHaveBeenCalledWith(40, 60, page);
    leave();
    send("pointerdown", 1, 1);
    expect(press).toHaveBeenCalledTimes(1);
  });
});
