// A figure's pictures, and the place's, that did not come (stage/actors.ts `load`, stage/app.ts `wantBackdrop`): what
// stands in for them stands until they do. Regression (2026-12-23, the owner's line, whose gateway refuses new
// connections for seconds or minutes): a load that failed was kept as the answer for the rest of the visit, so a figure
// was its stand-in in every later fight too, and a place was nothing at all behind its figures.

import { Application } from "pixi.js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AGAIN_MS } from "../../src/art/again.ts";
import { LOOK_MS, QUIET_LOOKS, forgetComing } from "../../src/art/coming.ts";
import type { ArtTable, StageTable } from "../../src/game.ts";
import type { PoseArt } from "../../src/stage/actors.ts";
import { ActorView } from "../../src/stage/actors.ts";
import type { StageTokens } from "../../src/stage/light.ts";
import { COMES_MS, PICTURE, layLine } from "../fixture/line.ts";
import { fixtureTable, scene } from "./fixture.ts";
import { made } from "./stage-app.ts";

const TOKENS: StageTokens = { keyline: null, flash: "#f0f0e0", pool: "#f0f0e0", dark: "#202028", rim: "#e0e8f0", shade: "#101014" };
/** A game's pictures as files; the table is the test's own, for what has come is kept by table. */
const artOf = (): ArtTable => ({
  picture: (key) => `${key}.webp`,
  figure: (a, pose) => (a === "duelist" ? `${a}.${pose}.webp` : null),
  standIn: () => (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size.w}" height="${size.h}"/>`,
});
/** Until the page has been quiet for its moment, and what was asked for then has come or not. */
const QUIET = LOOK_MS * (QUIET_LOOKS + 1) + 2 * COMES_MS;
const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms);
let line: ReturnType<typeof layLine>;
const files = () => line.asked.map((a) => a.url);

beforeEach(() => {
  vi.useFakeTimers();
  forgetComing();
  line = layLine();
  line.down = true;
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("a figure whose pictures the line refused", () => {
  const drawn = (v: ActorView) => v as unknown as { readonly arts: Map<string, PoseArt>; readonly idle: PoseArt | null };
  const standing = (art: ArtTable) => {
    const v = new ActorView(TOKENS);
    let loads = 0;
    v.load(art, "duelist", ["idle", "hit"], "left", () => loads++);
    return { v, loads: () => loads };
  };

  it("stands in its place as its stand-in, and as itself once they have come, every pose of it", async () => {
    const { v, loads } = standing(artOf());
    await wait(QUIET);
    expect(files()).toEqual(["duelist.idle.webp", "duelist.hit.webp"]);
    expect(v.seen).toBe(true);
    expect(drawn(v).idle?.status).toBe("standin");
    const before = loads();
    line.down = false;
    await wait(AGAIN_MS[0]! + QUIET);
    expect(drawn(v).idle?.status).toBe("picture");
    expect([...drawn(v).arts.keys()]).toEqual(["idle", "hit"]);
    // Each is handed to the stage as it comes, so the stage draws again.
    expect(loads()).toBe(before + 2);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("is itself from the start in a later fight, and one that has gone asks for nothing more", async () => {
    const art = artOf();
    const first = standing(art);
    await wait(QUIET);
    first.v.leave();
    const asked = line.asked.length;
    await wait(60_000);
    expect(line.asked).toHaveLength(asked);
    line.down = false;
    const later = standing(art);
    await wait(QUIET);
    expect(drawn(later.v).idle?.status).toBe("picture");
  });
});

describe("a place whose picture the line refused", () => {
  it("is its stand-in behind the figures, and its picture once that has come", async () => {
    const table: StageTable = { ...fixtureTable(), backdrop: (key) => ({ picture: `bg/${key}` }) };
    vi.stubGlobal("requestAnimationFrame", () => 0);
    vi.stubGlobal("cancelAnimationFrame", () => {});
    const { stage } = await made(() => {}, { table, art: artOf() });
    const shown = () => (stage as unknown as { readonly backdrop: { readonly texture: { readonly source: { readonly width: number } } } }).backdrop.texture.source.width;
    const nothing = shown();
    const at = (backdrop: string) => stage.layout(1440, 900, 1, scene([], { hero: false, backdrop }));
    at("road");
    await wait(4 * COMES_MS);
    const standIn = shown();
    expect([nothing, PICTURE]).not.toContain(standIn);
    line.down = false;
    await wait(AGAIN_MS[0]! + 4 * COMES_MS);
    expect(shown()).toBe(PICTURE);
    // The next place, refused too, is not asked for once the page has gone on to a third.
    line.down = true;
    at("yard");
    await wait(4 * COMES_MS);
    expect(shown()).toBe(standIn);
    line.down = false;
    at("gate");
    await wait(60_000);
    expect(files().filter((f) => f.endsWith("yard.webp"))).toHaveLength(1);
    expect(shown()).toBe(PICTURE);
    // A stage that goes while its place is refused asks for nothing more.
    line.down = true;
    at("ford");
    await wait(4 * COMES_MS);
    const asked = line.asked.length;
    vi.spyOn(Application.prototype, "destroy").mockImplementation(() => {});
    stage.destroy();
    await wait(60_000);
    expect(line.asked).toHaveLength(asked);
  });
});
