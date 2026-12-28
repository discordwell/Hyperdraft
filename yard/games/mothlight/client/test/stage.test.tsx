// The stage behind the pages, as far as it can be had without graphics: that it comes up wherever a run is opened, and that Pip's time goes on.

import * as THREE from "three";
import { expect, it, vi } from "vitest";
import type { StageScene } from "../../../../packages/shell/src/game.ts";
import { stage } from "../art.tsx";
import { makeGoesOn } from "../skin/goes-on.ts";
import { AT, DOES } from "../skin/light.ts";
import { isPlace, makeGates } from "../skin/places.ts";
import { DARKS } from "../skin/scenes/darks.ts";
import { Crossing } from "../skin/theatre.tsx";
import { makeWares } from "../skin/wares.ts";

const laid = vi.hoisted((): (() => unknown)[] => []);
vi.mock("react", async (real) => ({
  ...(await real<object>()),
  useRef: (first: unknown) => ({ current: first ?? {} }),
  useState: () => [false, () => {}],
  useLayoutEffect: (effect: () => unknown) => void laid.push(effect),
}));

/** Mounts the stage on a page that stands at a place, and gives what it says as it finds no graphics here. */
function mounted(at: string | null): string {
  laid.length = 0;
  const said = vi.spyOn(console, "warn").mockImplementation(() => {}), scene: StageScene = { rect: { x: 0, y: 0, w: 1440, h: 800 }, backdrop: "between", acting: null, bandTop: 560, figures: [], ...(at === null ? {} : { scenery: { [AT]: at, [DOES]: "sits" } }) };
  try {
    Crossing({ scene, clock: { now: () => 0 }, replay: { progress: () => null }, table: stage, motion: () => "full" } as unknown as Parameters<typeof Crossing>[0]);
    laid[0]!();
    return String(said.mock.calls[0]?.[1]);
  } finally {
    said.mockRestore();
  }
}
// KEEP 52 (2026-12-24): opened again in a cove or on a choice, the stage asked for the page's place before it had its list of them.
it("comes up in every place a run can be left in as it does on the open sea", () => {
  const places = [...[1, 2, 3].flatMap((act) => [`cove-${act}`, `shop-${act}`]), "home", ...Object.keys(DARKS).map((id) => `dark:${id}`)], sea = mounted(null);
  expect(sea).toMatch(/Error/);
  for (const at of places) {
    expect(isPlace(at), at).toBe(true);
    expect(mounted(at), at).toBe(sea);
  }
});

// KEEP 54 (2026-12-24): the sea's clock begins again with each fight, and Pip's own time was below zero for as long as the title had stood.
it("never sets Pip's time back, nor stops it, as the sea's clock begins again", () => {
  const title = { ms: 4000 }, own = makeGoesOn(null);
  own.at(60, null);
  let was = own.at(60.1, title).time;
  expect(was).toBeGreaterThan(0);
  for (const sea of [60.2, 0.1, 0.2, 5, 0.1, 0.2]) {
    const { time, stirs } = own.at(sea, title);
    expect(time, `the sea at ${sea}`).toBeGreaterThan(was);
    expect(stirs, `the sea at ${sea}`).toBeGreaterThanOrEqual(0);
    was = time;
  }
});

// KEEP 54 (2026-12-28): a won boss undone and won again, and the relics lay under a black sea.
it("has what is offered come up again as the sea's clock begins again", () => {
  const box = { left: 0, top: 0, width: 100, height: 100, bottom: 100 }, picture = { dataset: { body: "relic/moth_bell" }, getBoundingClientRect: () => box };
  vi.stubGlobal("document", { querySelectorAll: () => [{ querySelector: () => picture, closest: () => null, matches: () => false }] });
  vi.stubGlobal("getComputedStyle", () => ({ visibility: "visible" }));
  try {
    const wares = makeWares(), canvas = { getBoundingClientRect: () => box } as unknown as Element, at = (now: number) => wares.at(now, canvas, false)[0]!;
    for (const now of [0, 99_000]) at(now);
    expect(at(99_100)).toMatchObject({ under: 0, lit: expect.closeTo(0.95, 2) });
    at(50);
    expect(at(9000)).toMatchObject({ under: 0, lit: expect.closeTo(0.95, 2) });
  } finally {
    vi.unstubAllGlobals();
  }
});

// KEEP 72 (2026-12-27): only a frame on the way hid the mouth, and between two slow frames the way was over.
it("takes the whale's mouth off the picture once nobody is on the way, however late that frame comes", () => {
  const mouth = new THREE.Mesh(), scene = new THREE.Scene(), hide = makeGates(scene, () => ({ gate: mouth }));
  hide("belly");
  expect(mouth.parent).toBe(scene);
  mouth.visible = true;
  hide(null);
  expect(mouth.visible).toBe(false);
});
