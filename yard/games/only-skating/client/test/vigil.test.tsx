// Every fight has its place and everybody in it a figure (skin/cast.ts, spots.ts, skin/sets.ts): one that throws as it is
// made or moved takes the whole stage down to its flat pictures.

import * as T from "three";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { game } from "../../content/index.ts";
import { looksLike } from "../../content/keys.ts";
import { whoseBody } from "../bodies.ts";
import { PLATE } from "../shape.tsx";
import { makeCast } from "../skin/cast.ts";
import { HOURS } from "../skin/hours.ts";
import { fetchSet, setHere } from "../skin/sets.ts";
import { kit } from "../skin/spot.ts";
import { makeWorld } from "../skin/world.ts";
import { SPOT_IDS, spotOf } from "../spots.ts";
import { blankCanvas } from "./canvas.ts";

beforeAll(async () => {
  vi.stubGlobal("document", { createElement: () => blankCanvas(), createElementNS: () => blankCanvas() });
  await Promise.all(SPOT_IDS.map(fetchSet));
});
afterAll(() => void vi.unstubAllGlobals());

const meshes = (root: T.Object3D): number => {
  let n = 0;
  root.traverse((o) => void (o instanceof T.Mesh && n++));
  return n;
};

it("draws and moves a figure for every foe who has no body out of a file", () => {
  // One who is another under a second name is drawn as him (content/keys.ts `looks`).
  for (const id of new Set(Object.keys(game.content.enemies).map(looksLike))) {
    if (whoseBody(id) !== null) continue;
    const rig = makeCast(`enemy/${id}`);
    rig.animate(1.5, 1, 0);
    rig.animate(1.5, 0, 1);
    expect(meshes(rig.root), id).toBeGreaterThan(0);
  }
});

it("stands each fight in one place, whose set moves what the table names", () => {
  const cases = Object.keys(game.content.cases).map((id) => id.replaceAll("_", "-")), listed = SPOT_IDS.flatMap((id) => spotOf(id).fights);
  // The Last Park has the place it was built with (world.ts `park`).
  expect([...listed, "a4-park"].sort()).toEqual(cases.sort());
  for (const id of SPOT_IDS) {
    const spot = spotOf(id), set = setHere(id);
    expect(meshes(makeWorld(PLATE[id]).root), id).toBeGreaterThan(0);
    if (!set) continue;
    expect(Object.keys(HOURS), `${id}: its hour`).toContain(spot.hour);
    const made = set.build(kit(new T.Group(), id, spot, 1).k);
    expect(Object.keys(made.play ?? {}).sort(), `${id}: what moves`).toEqual([...spot.moves].sort());
    for (const move of Object.values(made.play ?? {})) for (const t of [0, 0.5, 1, 0]) move(t);
  }
});
