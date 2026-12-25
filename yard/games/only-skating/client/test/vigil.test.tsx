// Every fight has its place and everybody in it a figure (skin/cast.ts, spots.ts, skin/sets.ts), in the order a landing runs
// in: one that throws as it is made or moved takes the whole stage down to its flat pictures.

import * as T from "three";
import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";
import { game } from "../../content/index.ts";
import { FIGHT_KEYS, looksLike } from "../../content/keys.ts";
import { spotFight } from "../../test/helpers/spots.ts";
import { whoseBody } from "../bodies.ts";
import { PLATE } from "../shape.tsx";
import { makeCast } from "../skin/cast.ts";
import { HOURS } from "../skin/hours.ts";
import { fetchSet, setHere } from "../skin/sets.ts";
import { kit } from "../skin/spot.ts";
import { makeWorld } from "../skin/world.ts";
import { SPOT_IDS, spotOf } from "../spots.ts";
import { encounterOf, laidIn, layoutLaid } from "../table.tsx";
import { blankCanvas } from "./canvas.ts";
import { FORMS, boxAt, storeAt } from "./page.tsx";

const paper = () => void vi.stubGlobal("document", { createElement: () => blankCanvas(), createElementNS: () => blankCanvas() });
beforeAll(async () => {
  paper();
  await Promise.all(SPOT_IDS.map(fetchSet));
});
beforeEach(paper);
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

// Regressions, played on a phone: two of the Pay Wagon's men stood behind it, and she lands only on those before it
// (2026-12-23); the lesson's captain, first in his row, stood last, so what was left of the landing on him ran on to a man at
// the other end; the right one of the Two Brothers stood before the left one (2026-12-24).
it("stands everybody of a fight in the order a landing runs in", () => {
  const row = (...enemies: string[]) => enemies.map((enemy, i) => ({ uid: i + 1, enemy }));
  const fights = FIGHT_KEYS.map((key) => laidIn(encounterOf(storeAt(spotFight(key)).getSnapshot().model.obs)!));
  const rows = [...fights, { place: "holy-ground", foes: row("knight_captain", "trooper", "trooper") }, { place: "gate", foes: row("unpaid", "unpaid", "unpaid", "unpaid", "unpaid", "pay_wagon") }] as const;
  for (const form of FORMS) for (const { place, foes } of rows) for (const owed of [[], ["bailiff_grind", "bailiff_spin"]]) {
    const all = [...foes, ...owed.map((enemy, i) => ({ uid: 90 + i, enemy }))], l = layoutLaid(boxAt(form), { place, foes: all, more: false });
    expect([...l.foes].sort((a, b) => a.feet.x - b.feet.x).map((f) => f.uid), `${place}, ${owed.length} owed, ${form}`).toEqual(all.map((f) => f.uid));
  }
});
