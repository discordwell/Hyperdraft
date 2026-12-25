// A figure's pictures, and the place's, that did not come (stage/actors.ts `load`, stage/app.ts `wantBackdrop`): what
// stands in for them stands until they do. Regression (2026-12-23, the owner's line, whose gateway refuses new
// connections for seconds or minutes): a load that failed was kept as the answer for the rest of the visit, so a figure
// was its stand-in in every later fight too, and a place was nothing at all behind its figures.

import { afterEach, beforeEach, expect, it, vi } from "vitest";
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

it("a figure stands as its stand-in, as itself in every pose once they have come, and as itself from the start in a later fight", async () => {
  const drawn = (v: ActorView) => v as unknown as { readonly arts: Map<string, PoseArt>; readonly idle: PoseArt | null };
  const art = artOf(), v = new ActorView(TOKENS), again = vi.fn();
  v.load(art, "duelist", ["idle", "hit"], "left", again);
  await wait(QUIET);
  expect([v.seen, drawn(v).idle?.status]).toEqual([true, "standin"]);
  again.mockClear();
  line.down = false;
  await wait(AGAIN_MS[0]! + QUIET);
  expect([...drawn(v).arts.values()].map((a) => a.status)).toEqual(["picture", "picture"]);
  expect(again, "the stage draws again").toHaveBeenCalled();
  expect(vi.getTimerCount()).toBe(0);
  v.leave();
  const later = new ActorView(TOKENS);
  later.load(art, "duelist", ["idle", "hit"], "left", () => {});
  await wait(QUIET);
  expect(drawn(later).idle?.status).toBe("picture");
});

it("a place is its stand-in behind the figures until its picture has come, and one the page has left is asked for no more", async () => {
  const table: StageTable = { ...fixtureTable(), backdrop: (key) => ({ picture: `bg/${key}` }) };
  vi.stubGlobal("requestAnimationFrame", () => 0);
  vi.stubGlobal("cancelAnimationFrame", () => {});
  const { stage } = await made(() => {}, { table, art: artOf() });
  const shown = () => (stage as unknown as { readonly backdrop: { readonly texture: { readonly source: { readonly width: number } } } }).backdrop.texture.source.width;
  const nothing = shown(), at = (backdrop: string) => stage.layout(1440, 900, 1, scene([], { hero: false, backdrop }));
  at("road");
  await wait(4 * COMES_MS);
  expect([nothing, PICTURE]).not.toContain(shown());
  line.down = false;
  await wait(AGAIN_MS[0]! + 4 * COMES_MS);
  expect(shown()).toBe(PICTURE);
  line.down = true;
  at("yard");
  await wait(4 * COMES_MS);
  line.down = false;
  at("gate");
  await wait(60_000);
  expect(line.asked.filter((a) => a.url.endsWith("yard.webp"))).toHaveLength(1);
  expect(shown()).toBe(PICTURE);
});
