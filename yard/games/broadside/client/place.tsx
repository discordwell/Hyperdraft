// The picture in three dimensions behind a page, and the things of the page that are pinned to it. What it shows is in
// place/, on the fight's own road, ships and light.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect } from "react";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import type { P3, Pin, Shown, Win } from "./place/place.js";
import { makePlace, marksOf, pin, pinsOf, spot } from "./place/place.js";

export const ROADS = ["dawn", "noon", "sunset"] as const;
export type Road = (typeof ROADS)[number];
/** The light of a road, by its number from 1. */
export const roadOf = (act: number): Road => ROADS[(act - 1) % ROADS.length] ?? "dawn";

/** The layer behind the page, which fills the whole window: the page itself stands in a box of fixed shape. */
export function under(): HTMLElement {
  let at = document.getElementById("under");
  if (at === null) {
    at = document.createElement("div");
    at.id = "under";
    document.body.prepend(at);
  }
  return at;
}

/** For a harness that looks at one picture at a time, and for a player who asked for less motion. */
const still = (): boolean => new URLSearchParams(location.search).has("still") || matchMedia("(prefers-reduced-motion: reduce)").matches;
const win = (): Win => ({ w: innerWidth, h: innerHeight });

// One canvas for all pages, made when the first page wants it; null where the browser draws nothing in 3D.
let stage: { readonly phone: boolean; readonly canvas: HTMLCanvasElement; readonly it: Shown | null } | null = null;
let users = 0;
function shown(phone: boolean): Shown | null {
  if (stage?.phone === phone) return stage.it;
  stage?.canvas.remove();
  const canvas = document.createElement("canvas");
  canvas.className = "bs-ground";
  under().prepend(canvas);
  let it: Shown | null = null;
  try {
    it = makePlace(canvas, { phone, still: still() });
  } catch {
    canvas.remove();
  }
  stage = { phone, canvas, it };
  return it;
}

/** Something the player did that the place answers: the horn. */
export const placeDoes = (what: string): void => stage?.it?.does(what);

export function Place(props: { readonly box: DesignBox; readonly name: string; readonly road: Road; readonly data?: unknown }) {
  const { box, name, road, data } = props;
  const told = JSON.stringify(data ?? {});
  useLayoutEffect(() => {
    const it = shown(box.form === "phone");
    users++;
    it?.resize(innerWidth, innerHeight);
    it?.show(name, road, JSON.parse(told));
    return () => {
      users--;
      queueMicrotask(() => void (users === 0 && stage?.it?.sleep()));
    };
  }, [box, name, road, told]);
  return null;
}

/** A box of the page, `w` by `h` of its own pixels, that lies on a plane of the place. */
export function Pinned(props: { readonly box: DesignBox; readonly place: string; readonly at: string | Pin; readonly w: number; readonly h: number; readonly className?: string; readonly children: ReactNode }) {
  const { box, place, at, w, h } = props;
  const phone = box.form === "phone";
  const plane = typeof at === "string" ? pinsOf(place, phone)[at] : at;
  if (plane === undefined) throw new Error(`${place} has no place for ${String(at)}`);
  return <div className={`bs-pin ${props.className ?? ""}`} style={{ width: w, height: h, transform: pin(place, win(), phone, box, plane, w, h) } as CSSProperties}>{props.children}</div>;
}

/** Where a point of the place is, or a mark it has by name, in the page's own pixels. */
export function spotOf(box: DesignBox, place: string, at: string | P3): { readonly x: number; readonly y: number } {
  const phone = box.form === "phone";
  const p = typeof at === "string" ? marksOf(place, phone)[at] : at;
  if (p === undefined) throw new Error(`${place} has no mark ${String(at)}`);
  const [x, y] = spot(place, win(), phone, p);
  return { x: (x - box.offset.x) / box.scale, y: (y - box.offset.y) / box.scale };
}
