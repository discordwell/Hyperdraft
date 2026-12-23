// A whole stage (stage/app.ts) without a browser, for the tests of what it does when the browser fails it: its graphics
// (no-graphics.test.ts), its pictures (line-down.test.ts). Its renderer draws what the test says.

import { Application } from "pixi.js";
import { vi } from "vitest";
import type { StageProps } from "../../src/game.ts";
import type { StageDeps } from "../../src/stage/app.ts";
import { StageApp } from "../../src/stage/app.ts";
import { ManualClock } from "../../src/stage/clock.ts";

/** A canvas of a browser with no WebGL and no WebGPU: it draws in 2D alone. */
export function canvasOf(): HTMLCanvasElement & EventTarget {
  const flat = new Proxy({}, { get: () => () => ({ data: new Uint8ClampedArray(4) }) });
  return Object.assign(new EventTarget(), { width: 10, height: 10, style: {}, getContext: (kind: string) => (kind === "2d" ? flat : null) }) as unknown as HTMLCanvasElement & EventTarget;
}

const TOKENS = { shade: "#000000", pool: "#ffffff", rim: "#ffffff", keyline: null, flash: "#ffffff" } as unknown as StageDeps["tokens"];
const replay = { progress: () => null, subscribe: () => () => {}, setReach: () => {}, setGoing: () => {}, setPlaced: () => {} } as unknown as StageProps["replay"];
export const depsOf = (clock: ManualClock, given: Partial<StageDeps> = {}): StageDeps => ({ clock, replay, table: { poses: () => ["idle"], looks: () => ({}), backdrop: () => ({ drawn: () => "<svg/>" }) } as unknown as StageDeps["table"], art: { figure: () => null } as unknown as StageDeps["art"], tokens: TOKENS, frozen: false, level: () => "light", onPresent: () => {}, onFail: () => {}, ...given });
export const SIZE = { width: 10, height: 10, resolution: 1 };

/** A stage on a renderer that was made; what it draws with is the test's. `vi.restoreAllMocks` puts Pixi's own back. */
export async function made(render: () => void, given: Partial<StageDeps> = {}) {
  const canvas = canvasOf();
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(Application.prototype, "init").mockImplementation(async function (this: Application) {
    this.renderer = { canvas, resolution: 1, resize: () => {}, render, destroy: () => {} } as unknown as Application["renderer"];
  });
  const clock = new ManualClock();
  const failed = vi.fn();
  const stage = await StageApp.create(canvas, SIZE, depsOf(clock, { onFail: failed, ...given }));
  if (stage === null) throw new Error("no stage was made");
  return { stage, canvas, clock, failed };
}

/** The clock's frames for `ms`. */
export const run = (clock: ManualClock, ms: number): void => {
  for (let t = 0; t < ms; t += 16) clock.advance(16);
};
