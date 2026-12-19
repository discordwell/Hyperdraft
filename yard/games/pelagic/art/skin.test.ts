// The skin's models and pages, held to the story and to the packet's own figure rule (T6 r1, the fixer, 2026-12-19).

import * as T from "three";
import { describe, expect, it, vi } from "vitest";
import { story } from "../bible/story.ts";
import { install } from "./pen.ts";

// Every eye the models make, and every tube and small oval laid on the same joint, as the model functions call them.
const made = vi.hoisted(() => ({
  eyes: [] as { joint: object; x: number; y: number; z: number; r: number; own: object[] }[],
  parts: [] as { joint: object; color: string; points: [number, number, number][]; size: number }[],
}));
vi.mock("../skin/sculpt.ts", async (original) => {
  const m = await original<typeof import("../skin/sculpt.ts")>();
  const tube = m.Joint.prototype.tube;
  const oval = m.Joint.prototype.oval;
  m.Joint.prototype.tube = function (this: object, color: string, path: Parameters<typeof tube>[1], ...rest: unknown[]) {
    const line = tube.call(this, color, path, ...(rest as []));
    const points = Array.from({ length: 41 }, (_, i) => line.getPoint(i / 40).toArray() as [number, number, number]);
    made.parts.push({ joint: this, color, points, size: Math.max(...path.map((k) => k[3])) });
    return line;
  };
  m.Joint.prototype.oval = function (this: object, color: string, x: number, y: number, z: number, a: number, b = a, c = a, ...rest: unknown[]) {
    made.parts.push({ joint: this, color, points: [[x, y, z]], size: Math.max(a, b, c) });
    return oval.call(this, color, x, y, z, a, b, c, ...(rest as []));
  };
  return {
    ...m,
    eye: (joint: InstanceType<typeof m.Joint>, x: number, y: number, z: number, r: number, ...rest: unknown[]) => {
      const before = made.parts.length;
      m.eye(joint, x, y, z, r, ...(rest as [string]));
      made.eyes.push({ joint, x, y, z, r, own: made.parts.slice(before) });
    },
  };
});

install();
const { animals, figure } = await import("../skin/figures.ts");
const { bonesOf, bottomPlate, plateKind } = await import("../skin/places.ts");
const { runPage } = await import("../skin/runpage.ts");
const { design } = await import("../skin/screens.ts");

describe("the figures", () => {
  // The packet's figure rule and its Codex brief: a real animal, no lids or brows. Bosun had a dark stroke over his eye
  // that made a frown (the referee's finding 5).
  it("lay no stroke or lid over an eye", () => {
    const over: string[] = [];
    for (const id of animals) {
      made.eyes.length = 0;
      made.parts.length = 0;
      figure(id, "blue");
      for (const e of made.eyes) {
        const above = made.parts.filter((q) => q.joint === e.joint && !e.own.includes(q) && q.size <= e.r * 1.5)
          .filter((q) => q.points.some(([x, y, z]) => Math.abs(x - e.x) <= e.r && y > e.y + 0.8 * e.r && y <= e.y + 1.8 * e.r && z >= e.z - 0.3 * e.r));
        for (const q of above) over.push(`${id}: a ${q.color} part over the eye at (${e.x}, ${e.y}, ${e.z})`);
      }
    }
    expect(over).toEqual([]);
  });
});

describe("the Bottom's plates", () => {
  // Story 7.4: before the turn the old bones are "a long, low white ridge with red tufts" that "looks like a ridge of
  // rock"; the turn (*Like the Reef*) is the first time they are ribs. A fight on the Bottom that showed the ribs before
  // it gave the turn away (the referee's finding 1).
  const turn = story.scenes.find((s) => s.key === story.spine.turn?.scene)!;
  const fights = story.scenes.filter((s) => s.act === 3 && s.fight);

  it("show the bones as a far ridge in every fight before the turn, and as ribs from it on", () => {
    expect(fights.filter((s) => s.day < turn.day).length).toBeGreaterThan(0);
    expect(fights.filter((s) => s.day > turn.day).length).toBeGreaterThan(0);
    for (const s of fights) {
      expect([s.key, bonesOf(plateKind(bottomPlate(s.day)))]).toEqual([s.key, s.day < turn.day ? "ridge" : "ribs"]);
    }
  });

  it("show the ribs behind Carmine, whatever his backdrop is called", () => {
    for (const key of ["bg.bottom.boss", "carmine", "bg.carmine"]) expect(bonesOf(plateKind(key))).toBe("ribs");
  });
});

describe("the run page", () => {
  // Story 6.1: the whale's "dark shape below the foot of the page", so a glance says how far is left. It was drawn in
  // the place behind the page, and the page's violet haze covered it (the referee's finding 4).
  it("draws the whale in its own scene, over the haze, below the boss at the foot", () => {
    const f = design(1024, 768);
    const scene = new T.Scene();
    const back = (document.createElement("canvas") as unknown as HTMLCanvasElement).getContext("2d")!;
    runPage(scene, back, f, false);
    const whale = scene.getObjectByName("whale");
    expect(whale).toBeDefined();
    const box = new T.Box3().setFromObject(whale!, true);
    // The scene's y runs up; the page's runs down. The boss stands at 0.826 of the page's height.
    expect(-box.max.y).toBeGreaterThan(f.top + 0.826 * f.h);
    expect(-box.max.y).toBeLessThan(f.top + f.h);
    expect(box.min.x).toBeGreaterThan(f.left);
    expect(box.max.x).toBeLessThan(f.left + f.w);
  });
});
