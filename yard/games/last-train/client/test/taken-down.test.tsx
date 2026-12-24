// Every scene the game has can be made and taken down at any moment of its making, and twice in a row, without an error.
// Regression for the class (2026-12-24): the lamp let go of the moon's picture after the sprite that wore it, and one way
// on from the title (START of "One fight with a finished train") stopped the page for a day; nothing had taken a scene down.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { pageKindOf } from "../../../../packages/shell/src/app/App.tsx";
import { forgetComing } from "../../../../packages/shell/src/art/coming.ts";
import type { ArtTable, FigureId, StageScene } from "../../../../packages/shell/src/game.ts";
import type { SceneryDeps, SceneryFrame, SceneryView } from "../../../../packages/shell/src/stage/scenery.ts";
import { COMES_MS, layLine } from "../../../../packages/shell/test/fixture/line.ts";
import client from "../index.tsx";
import { makeScenery } from "../rail/scenery.ts";
import { stageScene } from "../scene.tsx";
import { drawnAt, scripted } from "./page-at.tsx";

const VIEW = { left: 0, right: 1700, top: 0, bottom: 500, width: 1700, height: 500 } as unknown as SceneryView;
const art = { picture: (key: string) => `${key}.webp`, figure: (key: string, pose: string) => `${key}.${pose}.webp`, standIn: () => () => "<svg/>" } as unknown as ArtTable;

/** A canvas that takes whatever is drawn on it, gives gradients and patterns that take it too, and is read back full. */
const pixels = (w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(4 * w * h).fill(255) });
const read: Readonly<Record<PropertyKey, unknown>> = { getImageData: (_x: number, _y: number, w: number, h: number) => pixels(w, h), createImageData: pixels, [Symbol.toPrimitive]: () => 0 };
const brush: unknown = new Proxy(() => brush, { get: (_, k) => read[k] ?? brush, apply: () => brush, set: () => true });
class FakeCanvas extends EventTarget {
  width = 1;
  height = 1;
  getContext(kind: string): unknown {
    return kind === "2d" ? brush : null;
  }
}

beforeEach(() => {
  vi.useFakeTimers();
  forgetComing();
  vi.stubGlobal("Path2D", class { addPath(): void {} });
  layLine();
  vi.stubGlobal("HTMLCanvasElement", FakeCanvas);
  vi.stubGlobal("document", { images: [], createElement: () => new FakeCanvas() });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** What every page of the game stands on the stage, once for each kind: the same page, act, foes and things to draw make the same scene. */
function scenes(): readonly (readonly [string, StageScene])[] {
  const all = new Map<string, StageScene>();
  for (const { id } of scripted) {
    const { store, box } = drawnAt(id, { w: 1728, h: 934 }, "desk");
    const { model, shell } = store.getSnapshot();
    const page = pageKindOf(shell, shell.screen === "game" ? client.views.route(model, shell) : { view: "run" });
    const scene = stageScene(model, box, page);
    if (scene?.scenery === undefined) continue;
    const own = scene.scenery as unknown as Readonly<Record<string, unknown>>;
    const foes = [...new Set(scene.figures.map((f) => f.art).filter((a) => a.startsWith("enemy/")))];
    const kind = [page, own["act"], foes.join(" "), Object.keys(own).sort().join(" ")].join(" | ");
    if (!all.has(kind)) all.set(kind, scene);
  }
  return [...all];
}

/** Each moment of a scene's making it is left at: ms, and whether its pictures have come by then. */
const MOMENTS = [
  ["before anything stands in it", 0],
  ["as its first picture is drawn", 1],
  ["while its pictures are on their way", COMES_MS - 1],
  ["as they are here", 4 * COMES_MS],
  ["later on", 3000],
] as const;

/** Made with the page's own document, before the line is laid. */
const ALL = scenes();

describe("every scene of the game is taken down without an error, twice in a row", () => {
  it.each(MOMENTS)("%s", async (_moment, ms) => {
    expect(ALL.length).toBeGreaterThan(60);
    const faults: string[] = [];
    for (const [kind, scene] of ALL) {
      try {
        // Pictures are kept by the table that names them: with one of its own each scene waits for its own.
        const scenery = makeScenery({ art: { ...art }, tokens: {} } as unknown as SceneryDeps);
        if (ms > 0) {
          const where = (id: FigureId) => {
            const f = scene.figures.find((x) => x.id === id);
            return f === undefined ? null : { x: f.feet.x, y: f.feet.y, height: f.height };
          };
          void scenery.place(scene, VIEW, { t: 0, moving: true });
          for (let t = 0; t < ms; ) {
            const dt = Math.min(ms - t, ms > 1000 ? 100 : 5);
            t += dt;
            await vi.advanceTimersByTimeAsync(dt);
            scenery.frame({ now: t, t, dt, level: "full", moving: true, where } as unknown as SceneryFrame);
          }
        }
        scenery.destroy();
        scenery.destroy();
        // What was on its way comes to a scene that is gone.
        await vi.advanceTimersByTimeAsync(3 * COMES_MS);
      } catch (e) {
        faults.push(`${kind}: ${(e as Error).stack?.split("\n").slice(0, 3).join(" ")}`);
      }
    }
    expect(faults.slice(0, 5), `${faults.length} of ${ALL.length}`).toEqual([]);
  });
});
