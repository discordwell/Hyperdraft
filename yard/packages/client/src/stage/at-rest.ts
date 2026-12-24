// Somebody at rest on a page of his own, outside a fight, by his painting's measures and breathing: Augie on the title and
// whoever a run's end stands there (end-people.tsx). A painting is named by its file, `char.<id>.<pose>` or `person.<id>`.

import * as THREE from "three";
import { artManifest } from "../shared/assets/resolve.ts";
import { shapeAt } from "../shared/assets/shapes.ts";
import type { Stance } from "./actors.ts";
import { IDLES } from "./rig.ts";
import type { Shown } from "./standing.ts";

const BLACK = new THREE.Color(0);
/** Lit as painted, with nothing done to him. */
export const SHOWN: Shown = { tint: null, toward: 0, drain: 0, value: 1, alpha: 1, rim: 0, rimColor: BLACK, clip: null, lamp: 0, act: 1, side: 1, sway: 0, now: 0, time: 0, still: true };

/** Where his feet are in a painting: the manifest's, where it is as large as the one the manifest measured. */
export function feetOf(file: string): { readonly x: number; readonly y: number } {
  const [kind = "", id = ""] = file.split(".");
  const all = artManifest();
  const entry = kind === "person" ? all?.people[id] : all?.characters[id];
  const shape = shapeAt(`${file}.webp`);
  const placed = entry !== undefined && (shape === null || (entry.canvas[0] === shape.width && entry.canvas[1] === shape.height));
  return placed ? { x: entry.anchor, y: entry.baseline } : { x: shape?.feetX ?? 0, y: shape?.bottom ?? 0 };
}

export type AtRest = {
  readonly file: string;
  /** The painting he stands upright in, which says how large he is; `file` unless given. */
  readonly rest?: string;
  /** His feet on the page, and how high he stands upright, in its pixels. */
  readonly x: number;
  readonly y: number;
  readonly tall: number;
};

/** How wide a painting is drawn at most, by how tall whoever is in it stands: one who goes on all fours is about as long as he would be tall. */
const WIDEST = 1.2;

/** How he stands `t` seconds on, or null where the build did not measure his painting. */
export function atRest(p: AtRest, t: number): { readonly stance: Stance; readonly sway: number } | null {
  const shape = shapeAt(`${p.file}.webp`);
  const upright = p.rest === undefined ? shape : shapeAt(`${p.rest}.webp`);
  if (shape === null || upright === null) return null;
  const { x: ax, y: ay } = feetOf(p.file);
  const idle = IDLES.medium;
  const turn = ((t * 1000) / idle.period) * Math.PI * 2;
  const k = p.tall / Math.max(upright.bottom - upright.top, (upright.right - upright.left) / WIDEST);
  const sway = Math.sin(t * 0.62);
  return {
    sway,
    stance: {
      id: p.file.split(".")[1] ?? "", file: p.file, art: { ...shape, texture: null, mask: null, status: "real" }, ax, ay,
      x: p.x, y: p.y, ground: p.y, sx: k, sy: k, lean: idle.sway * sway, turn: 0,
      body: { rise: -0.5 * idle.rise * Math.cos(turn), nod: -0.5 * idle.nod * Math.cos(turn - idle.lag * Math.PI * 2), waist: 0, hem: 0 }, from: null,
    },
  };
}

/** A light that falls from `x`, `y`, `z`. */
export function falling(scene: THREE.Scene, color: number, much: number, x: number, y: number, z: number): THREE.DirectionalLight {
  const l = new THREE.DirectionalLight(color, much);
  l.position.set(x, y, z);
  scene.add(l);
  return l;
}
