// A game's stage in 3D, which comes behind the title (cinema/later.tsx): what draws the fight where it does not come, or
// where the browser draws no 3D.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { begun } from "../src/app/App.tsx";
import { holdUntil, later } from "../src/app/later.ts";
import { askFor } from "../src/art/coming.ts";
import { laterStills, laterTheatre } from "../src/cinema/later.tsx";
import type { StageProps, StageTable } from "../src/game.ts";
import { Stage } from "../src/stage/Stage.tsx";
import { tinySkin } from "./fixture/game.tsx";
import { fixtureTable, scene } from "./stage/fixture.ts";

const Theatre = () => createElement("canvas", { "data-3d": "" });
/** Whether a fight is drawn by the game's own stage; the shell's 2D stage draws it where not. */
function in3d(table: StageTable): boolean {
  const art = { picture: () => null, figure: () => null, standIn: () => () => "<svg/>" }, replay = { progress: () => null, setReach() {}, setGoing() {}, setPlaced() {}, subscribe: () => () => {} };
  const html = renderToStaticMarkup(createElement(Stage, { scene: scene([{ id: "foe" }]), table, art, tokens: tinySkin.tokens.stage, replay, motion: () => "full", onApi() {}, onPresent() {} } as unknown as StageProps));
  expect(html.includes("data-3d") || html.includes('data-region="stage"')).toBe(true);
  return html.includes("data-3d");
}
const browser = (search: string, webgl2: boolean): void => (vi.stubGlobal("location", { search }), void vi.stubGlobal("WebGL2RenderingContext", webgl2 ? class {} : undefined));

beforeEach(() => browser("", true));
afterEach(() => void (vi.restoreAllMocks(), vi.useRealTimers()));

it("a fight is drawn in 3D once that is here, and in 2D where it does not come", async () => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  const comes = later(async () => ({ Theatre })), lost = later<{ readonly Theatre: typeof Theatre }>(() => Promise.reject(new Error("the line dropped")), []);
  const [good, bad] = [comes, lost].map((part) => ({ ...fixtureTable(), renderer: laterTheatre(part, (m) => m.Theatre) })) as [StageTable, StageTable];
  expect(in3d(good)).toBe(false);
  await Promise.all([comes.want(), lost.want()]);
  expect([in3d(good), in3d(bad)]).toEqual([true, false]);
});

// Bug (2026-12-22): a stage that draws flat where there is no 3D was put aside for the shell's all the same: small figures,
// and none of its places to drag one to.
it("in a browser without 3D the shell's stage draws the fight, or the game's own where that draws flat too", () => {
  const own: StageTable = { ...fixtureTable(), renderer: Theatre };
  for (const [search, webgl2] of [["?nowebgl", true], ["", false]] as const) {
    browser(search, webgl2);
    expect([in3d(own), in3d({ ...own, drawsFlat: true })]).toEqual([false, true]);
  }
});

// Bug (the owner's line, 2026-12-24): the cards of a first fight, drawn under its story, called for the whole of the fight's
// stage as the story opened, and the story's first picture came 2.3 s later than it could.
it("the small pictures of a first fight wait for the story before it, and for the page's own", async () => {
  vi.useFakeTimers();
  vi.stubGlobal("Image", class {});
  let storyIsHere = () => {};
  holdUntil(new Promise<void>((on) => (storyIsHere = on)));
  const fetched = vi.fn(async () => ({ of: () => "waiting" as const, ask: () => () => {} })), picture = askFor("a-door.webp");
  laterStills(later(fetched), (m) => m).ask("moth", () => {});
  const calls: number[] = [];
  for (const then of [() => {}, storyIsHere, picture]) {
    then();
    await vi.advanceTimersByTimeAsync(2000);
    calls.push(fetched.mock.calls.length);
  }
  expect(calls).toEqual([0, 0, 1]);
  holdUntil(Promise.resolve());
});

// Bug (played, 2026-12-23): a lesson's first words stood where the plates came in half a second later, and moved.
it("a fight has begun once everybody in it stands there, and has until he leaves its page", () => {
  const two = scene([{ id: "a" }, { id: "b" }]);
  expect([["hero", "a"], ["hero", "a", "b"]].map((there) => begun(false, "fight", two, new Set(there)))).toEqual([false, true]);
  expect(begun(true, "fight", two, new Set(["hero"])), "one more comes in").toBe(true);
  expect(begun(true, "run", null, null)).toBe(false);
});
