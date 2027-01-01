// Every fight has its place and everybody in it a figure, painted (skin/cutouts/fight.ts, spots.ts), in the order a landing
// runs in: one that throws as it is made or moved takes the whole stage down to its flat pictures.

import * as T from "three";
import { afterAll, beforeEach, expect, it, vi } from "vitest";
import { game } from "../../content/index.ts";
import { FIGHT_KEYS, looksLike } from "../../content/keys.ts";
import { NAMES, godOfFight } from "../../mechanics/debt/daemons.ts";
import { spotFight } from "../../test/helpers/spots.ts";
import { LEAVES } from "../skin/below/names.ts";
import { paintsOf } from "../skin/cutouts/fight.ts";
import { SPOT_IDS, spotOf } from "../spots.ts";
import { encounterOf, laidIn, layoutLaid } from "../table.tsx";
import { blankCanvas } from "./canvas.ts";
import { FORMS, boxAt, storeAt } from "./page.tsx";

const paper = () => void vi.stubGlobal("document", { createElement: () => blankCanvas(), createElementNS: () => blankCanvas() });
beforeEach(paper);
afterAll(() => void vi.unstubAllGlobals());

const meshes = (root: T.Object3D): number => {
  let n = 0;
  root.traverse((o) => void (o instanceof T.Mesh && n++));
  return n;
};

it("has everybody painted who fights, and each moves", () => {
  // One who is another under a second name is drawn as him (content/keys.ts `looks`).
  const paints = paintsOf(null);
  for (const id of new Set(Object.keys(game.content.enemies).map(looksLike))) {
    const rig = paints.cast(`enemy/${id}`);
    rig.animate(1.5, 1, 0);
    rig.animate(1.5, 0, 1);
    expect(meshes(rig.root), id).toBeGreaterThan(0);
  }
});

it("stands each fight in one place, and that is painted", () => {
  // One of the gods' daemons is met where whoever he drove out was to stand.
  const cases = Object.keys(game.content.cases).filter((id) => godOfFight(id) === null).map((id) => id.replaceAll("_", "-")), listed = SPOT_IDS.flatMap((id) => spotOf(id).fights);
  // The Last Park is no spot.
  expect([...listed, "a4-park"].sort()).toEqual(cases.sort());
  for (const id of [...SPOT_IDS, "last-park"] as const) {
    const place = paintsOf(id).world!();
    for (const time of [0, 1, 1.5]) place.animate(time);
    expect(meshes(place.root), id).toBeGreaterThan(0);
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

// Regression (2027-01-01, filmed): since everybody is painted, nobody played it any more: one whose debt was paid stood where he was for two
// seconds and was gone.
it("whoever is let go walks off to the right", () => {
  const paints = paintsOf(null);
  for (const id of Object.keys(NAMES)) {
    const it = paints.cast(`enemy/${looksLike(id)}`), x = (at: number): number => {
      it.animate(2, 0, 0, { name: LEAVES, began: 0, at, to: null, blows: { landed: 0, of: 0, next: 0 } } as never);
      const all: number[] = [];
      it.root.traverse((o) => void (o instanceof T.Mesh && o.visible && o.geometry.getAttribute("position").count > 4 && all.push(o.position.x)));
      return Math.max(...all);
    };
    expect(it.plays?.(LEAVES), id).toBe("goes");
    const [stands, half, off] = [x(0), x(0.5), x(1)];
    expect(half, id).toBeGreaterThan(stands + 0.5);
    expect(off, id).toBeGreaterThan(half + 1);
  }
});
