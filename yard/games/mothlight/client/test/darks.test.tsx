// The places in the dark water (skin/scenes/darks.ts): each belongs to a choice of the road and names only answers it has;
// and the one eye all of them are seen by.

import * as THREE from "three";
import { expect, it } from "vitest";
import { choices, wreck } from "../../content/road.ts";
import { FREE_X, behindGlass, eyeAt, look, seenAt } from "../skin/eye.ts";
import { doneIn, doneSaid } from "../skin/light.ts";
import { isPlace } from "../skin/places.ts";
import { DARKS } from "../skin/scenes/darks.ts";

const all = [...choices, wreck];

it("has no place for what the road does not ask, and no answer the choice has not", () => {
  for (const [id, scene] of Object.entries(DARKS)) for (const act of id === "wreck" ? [1, 2, 3] : [choices.find((c) => c.id === id)?.act ?? 0]) {
    const choice = all.find((c) => c.id === id), { answers = {}, marks } = scene(act);
    expect(choice, id).toBeDefined();
    const had = choice!.answers.map((a) => a.id);
    for (const answer of [...Object.keys(answers), ...Object.keys(marks.takes ?? {})]) expect(had, `${id}: ${answer}`).toContain(answer);
  }
});

it("knows which of them has a place, so the others keep their paintings", () => {
  for (const { id } of all) expect(isPlace(`dark:${id}`)).toBe(DARKS[id] !== undefined);
  expect(isPlace("dark:")).toBe(false);
});

it("sees what an eye of its own looks at in the middle of what the boards leave free, and finds it again behind the glass", () => {
  for (const view of [{ at: [0.4, 2, 6], to: [0, 1, 0], up: -0.4 }, { at: [2, 0.6, 5], to: [0.5, 1.8, -1], near: 1.4, up: 0.3, upright: true, roll: 0 }] as const) {
    const eye = look(eyeAt(), view, 4.625), at = new THREE.Vector3(...view.to), seen = seenAt(eye, at);
    expect(seen.x).toBeCloseTo(FREE_X * 4.625, 5);
    expect(seen.y).toBeCloseTo(view.up, 5);
    const other = new THREE.Vector3(-1.2, 0.4, 0.8), { x, y, k } = seenAt(eye, other);
    expect(behindGlass(eye, x, y, eye.far / k, new THREE.Vector3()).distanceTo(other)).toBeLessThan(1e-6);
  }
});

it("tells the stage of an answer what the page drew of it", () => {
  const done = { answer: "stone", ends: 1200, parts: [{ kind: "health", n: -4, gives: true, at: 380 }] } as const;
  expect(doneIn(doneSaid(done))).toEqual(done);
});
