// A stage that throws while it is built is heard: the page goes on with its plain picture, and the console says why, where
// whoever plays it on a page (e2e/acts.spec.ts) counts it as a fault. A browser that has no 3D at all is no error.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StageApp } from "../../src/stage/app.ts";
import { street } from "../../src/stage/cinema.ts";

const canvas = {} as HTMLCanvasElement;
const fight = () => StageApp.create(canvas, { width: 100, height: 100, resolution: 1 }, {} as Parameters<typeof StageApp.create>[2]);

describe("a stage that cannot be built", () => {
  let said: string[] = [];
  beforeEach(() => {
    said = [];
    // The drawing library says something of its own first.
    vi.spyOn(console, "error").mockImplementation((...a: unknown[]) => void (String(a[0]).startsWith("no ") && said.push(a.join(" "))));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("is said in the console, with nothing in its place", async () => {
    vi.stubGlobal("location", { search: "" });
    vi.stubGlobal("WebGL2RenderingContext", class {});
    expect(await fight()).toBeNull();
    expect(said).toHaveLength(1);
    expect(said[0]).toMatch(/^no stage for the fight: .*Error/);
    expect(street(canvas)).toBeNull();
    expect(said).toHaveLength(2);
    expect(said[1]).toMatch(/^no people on the stage: .*Error/);
  });

  it("is no error where the browser has no 3D", async () => {
    vi.stubGlobal("location", { search: "?nowebgl=1" });
    expect(await fight()).toBeNull();
    expect(street(canvas)).toBeNull();
    expect(said).toEqual([]);
  });
});
