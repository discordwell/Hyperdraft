// The brush that paints the strikes (client/skin/pen.ts). Regression (2026-12-22): it was built at the first blow of a
// fight, in the middle of the turn, and the page stood still until it was.

import { expect, it } from "vitest";
import type * as THREE from "three";
import { makePen } from "../skin/pen.ts";

it("is drawn with nothing on it as the scene opens, and not again until something is painted", () => {
  const pen = makePen(), [marks, bands] = pen.root.children as THREE.Mesh[];
  const frame = (paint: () => void = () => {}) => { pen.start(0); paint(); pen.end(); return [marks!.visible, bands!.visible]; };
  expect(frame()).toEqual([true, true]);
  // What is drawn then has no size: nobody sees it.
  expect(Array.from(marks!.geometry.getAttribute("size").array.slice(0, 3))).toEqual([0, 0, 0]);
  expect(Array.from(bands!.geometry.getAttribute("position").array.slice(0, 9)).every((x) => x === 0)).toBe(true);
  for (let i = 0; i < 6; i++) frame();
  expect(frame()).toEqual([false, false]);
  expect(frame(() => pen.put("star", 0, 0, 1, 1, 0, [1, 1, 1], 1))).toEqual([true, false]);
  expect(frame()).toEqual([false, false]);
});

it("never draws an old mark again where a blow came in the first frames", () => {
  const pen = makePen(), [marks] = pen.root.children as THREE.Mesh[];
  pen.start(0); pen.put("star", 0, 0, 1, 1, 0, [1, 1, 1], 1); pen.end();
  pen.start(0); pen.end();
  expect(marks!.visible).toBe(false);
});
