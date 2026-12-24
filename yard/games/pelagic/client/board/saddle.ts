// Where a guest sits on the back of the one that carries it, for any animal there is: read off the animal's own drawing
// (the height of its back at each place along it), so no figure needs a mark of its own; and where that place is now, as
// the animal moves. Pure but for the drawings, each read once.

import * as T from "three";
import { rig } from "../../skin/poses.ts";
import { FlatJoint, eyeOf } from "../../skin/profile.ts";
import { subjectOf } from "../../skin/cast.ts";
import type { Animal } from "../../skin/figures.ts";
import { model } from "../../skin/figures.ts";
import type { Measure, Pt } from "./measure.ts";
import { clamp } from "./measure.ts";
import type { Size } from "./size.ts";

/** A place on a back, from the animal's middle in its own widths and heights (x to where it faces, y down), and how the back leans there. */
export type Seat = { readonly x: number; readonly y: number; readonly lean: number };

/** How finely a back is read. */
const N = 64;
const backs = new Map<string, readonly number[]>();

/** The top of an animal at rest, at N places from its tail to its head: 0 is the top of its drawing and 1 the foot. */
function backOf(art: string): readonly number[] {
  const known = backs.get(art);
  if (known !== undefined) return known;
  const top = new Array<number>(N).fill(-Infinity);
  const box = new T.Box3();
  const subject = subjectOf(art);
  if (subject !== null) {
    const root = new FlatJoint(false);
    const r = rig(false, root);
    model(r, subject.id as Animal, "blue", false, undefined, true);
    r.pose("idle", 0);
    root.updateMatrixWorld();
    const parts: T.Vector3[][] = [];
    root.traverseVisible((j) => {
      if (!(j instanceof FlatJoint)) return;
      for (const part of j.parts) {
        const path = part.path.map((v) => v.clone().applyMatrix4(j.matrixWorld));
        for (const v of path) box.expandByPoint(v);
        parts.push(path);
      }
    });
    r.material.dispose();
    const w = box.max.x - box.min.x;
    for (const path of parts)
      path.forEach((a, i) => {
        const b = path[(i + 1) % path.length]!;
        const [l, q] = a.x < b.x ? [a, b] : [b, a];
        for (let n = Math.ceil(((l.x - box.min.x) / w) * N - 0.5); n < N && box.min.x + ((n + 0.5) / N) * w <= q.x; n++) {
          if (n < 0) continue;
          const x = box.min.x + ((n + 0.5) / N) * w;
          top[n] = Math.max(top[n]!, q.x === l.x ? Math.max(l.y, q.y) : l.y + ((q.y - l.y) * (x - l.x)) / (q.x - l.x));
        }
      });
  }
  const h = box.max.y - box.min.y || 1;
  const back = top.map((y) => (Number.isFinite(y) ? (box.max.y - y) / h : 0.5));
  backs.set(art, back);
  return back;
}

/** Where along each back they sit, tail to head, where a fair place is not simply before and behind its middle. */
const ALONG: Readonly<Record<string, readonly [number, number]>> = { deep_mantis_shrimp: [-0.38, -0.08], cloak_anemone: [-0.2, 0.2] };
/** How far over the back, where the animal is so low that a guest set down on it would hide it. */
const OVER: Readonly<Record<string, number>> = { deep_mantis_shrimp: 0.05 };

/** The `i`th of `n` places on a back: the first is the foremost. One alone sits in the middle and moves over when a second comes. */
export function seatOf(art: string, i: number, n: number): Seat {
  const subject = subjectOf(art);
  const id: string = subject?.id ?? "";
  const [rear, fore] = ALONG[id] ?? [-0.24, 0.13];
  // Three want the length of it.
  const more = n > 2 ? 0.06 : 0;
  const x = n < 2 ? (rear + fore) / 2 + 0.03 : fore + more - ((fore - rear + 2 * more) * i) / (n - 1);
  const back = backOf(art);
  const at = (u: number): number => {
    // The middling height round it: a spine or a feeler is no seat.
    const from = Math.round((clamp(u + 0.5) - 0.07) * N);
    const near = Array.from({ length: Math.round(0.14 * N) }, (_, k) => back[Math.max(0, Math.min(N - 1, from + k))]!).sort((a, b) => a - b);
    return near[Math.floor(near.length / 2)]!;
  };
  const eye = subject === null ? null : eyeOf(subject.id);
  // Never over the host's own eye.
  const y = Math.min(at(x), eye !== null && Math.abs(eye.x - x) < 0.16 ? eye.y + 0.5 - eye.r * 1.6 : 1);
  return { x, y: y - 0.5 - (OVER[id] ?? 0), lean: clamp((at(x + 0.12) - at(x - 0.12)) * 0.9, -0.35, 0.35) };
}

/** A guest's size, against the size it has when it swims by itself: a little more of it on a phone, where all is small. */
export const small = (m: Pick<Measure, "phone">): number => (m.phone ? 0.62 : 0.57);

/** One that carries, as it is now: `s` how big it is drawn, `size` its own size. */
export type Back = Pt & { readonly art: string; readonly size: Size; readonly s: number; readonly rot: number; readonly f: number };

/** A place on a back now, wherever its animal is and however it is turned, for a guest `size` big by itself. `lift`: how far off it, 0 to 1. */
export function placeOn(a: Back, size: Size, i: number, n: number, m: Pick<Measure, "phone">, lift = 0): Pt & { readonly rot: number } {
  const seat = seatOf(a.art, i, n);
  const high = size.h * small(m) * a.s;
  const ex = a.f * seat.x * a.size.w * a.s;
  // It sits a little into the back, and rises straight up off it.
  const ey = seat.y * a.size.h * a.s - high * 0.37;
  const c = Math.cos(a.rot);
  const s = Math.sin(a.rot);
  const apart = n < 2 ? 0 : 16 - (32 * i) / (n - 1);
  return { x: a.x + ex * c - ey * s + lift * apart, y: a.y + ex * s + ey * c - lift * (high * 0.5 + 16), rot: a.rot * (1 - 0.8 * lift) + a.f * seat.lean * (1 - lift) };
}
