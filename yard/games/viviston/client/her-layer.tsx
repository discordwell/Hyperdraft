// She is always there: one canvas behind every page. A page says where she stands and how large; what is pointed at says
// what of her is lit, or what she would be with it.

import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef } from "react";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { drawnBy } from "./art.ts";
import type { Body } from "./her.ts";
import { partsOf, withMaybe } from "./her.ts";
import { point, usePoint } from "./point.ts";
import type { Part, Ship, ViewArgs } from "./ship.ts";
import { createShip } from "./ship.ts";
import { tendon } from "./shapes.ts";

/** The layers behind the page, which fill the window: the water, what a page draws on it, and her. */
export function under(): { readonly water: HTMLElement; readonly sheet: HTMLElement; readonly her: HTMLElement } {
  let at = document.getElementById("hf-under");
  if (at === null) {
    at = document.createElement("div");
    at.id = "hf-under";
    for (const name of ["water", "sheet", "her"]) at.append(Object.assign(document.createElement("div"), { className: `hf-${name}` }));
    document.body.prepend(at);
  }
  const [water, sheet, her] = [...at.children] as [HTMLElement, HTMLElement, HTMLElement];
  return { water, sheet, her };
}

/** Where she stands: the middle of the place and its width, in the page's own pixels. */
export type Stand = {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly from?: ViewArgs["from"];
  readonly turn?: number;
  /** How large a part is when it is looked at close; 1 is ordinary. */
  readonly near?: number;
  /** Where the middle of a close look is, when that is another place. */
  readonly close?: { readonly x: number; readonly y: number };
};

const calm = (): boolean => new URLSearchParams(location.search).has("still") || matchMedia("(prefers-reduced-motion: reduce)").matches;
let ship: Ship | null = null;
let seen = "";
function theShip(): Ship | null {
  if (ship !== null) return ship;
  try {
    ship = createShip(under().her, { still: calm(), quality: innerHeight < 500 ? "low" : "high" });
    drawnBy(ship);
    (globalThis as { her?: Ship }).her = ship;
  } catch (e) {
    console.warn("she cannot be drawn here", e);
  }
  return ship;
}
export const her = (): Ship | null => ship;
type Wish = { readonly key: string; readonly parts: Part[]; readonly then: () => void };
let told = "";
let growing = false;
let next: Wish | null = null;
/** Grows her into these parts, then does `then`. Only the newest wish waits: what was pointed at in passing is never grown. */
function show(parts: Part[], then: () => void): void {
  const wish: Wish = { key: JSON.stringify(parts), parts, then };
  if (growing) return void (next = wish);
  if (wish.key === told) return then();
  const it = theShip();
  if (it === null) return;
  told = wish.key;
  growing = true;
  it.set(parts).catch((e: unknown) => console.warn("she could not grow", e)).then(() => {
    growing = false;
    const later = next;
    next = null;
    if (later === null) then();
    else show(later.parts, later.then);
  });
}
const look = (v: ViewArgs): void => {
  const key = JSON.stringify(v);
  if (key === seen) return;
  seen = key;
  theShip()?.view(v);
};
/** A part's place in the window. */
export const placeOf = (part: string): { x: number; y: number; r: number } | null => {
  const at = ship?.place(part);
  return at === undefined || at.r === 0 ? null : { ...at };
};

/** Puts her on this page. `body` null: the page has none of her. */
export function Her({ box, body, stand, preview = true }: { readonly box: DesignBox; readonly body: Body | null; readonly stand: Stand; /** What is pointed at is shown on her, close. */ readonly preview?: boolean }): ReactNode {
  const { maybe, lit } = usePoint();
  const key = JSON.stringify([body?.deck, body?.people.map((p) => p.id), body?.arms, body?.containers, body?.racks]);
  useLayoutEffect(() => {
    const el = under().her;
    el.style.visibility = body === null ? "hidden" : "visible";
    if (body === null) return;
    let live = true;
    const wait = setTimeout(() => {
      const it = maybe === null ? null : withMaybe(body, maybe);
      const parts = it?.parts ?? partsOf(body);
      const w = innerWidth;
      const h = innerHeight;
      const at = (p: { readonly x: number; readonly y: number }): Pick<ViewArgs, "x" | "y"> => ({ x: (p.x * box.scale + box.offset.x) / w - 0.5, y: (p.y * box.scale + box.offset.y) / h - 0.5 });
      const close = it !== null && preview;
      const go = (): void => {
        if (!live) return;
        if (close) look({ from: "close", part: it.look, zoom: stand.near ?? 0.6, turn: 0, ...at(stand.close ?? stand) });
        else look({ from: stand.from ?? "side", zoom: (stand.w * box.scale) / w / 0.86, turn: stand.turn ?? 0, ...at(stand) });
      };
      // The eye goes to her place at once, but to a part only when it is there to be looked at.
      if (!close) go();
      show(lit === null ? parts : parts.map((p) => (p.id === lit ? { ...p, lit: 1 } : p)), close ? go : () => undefined);
    }, maybe === null ? 0 : 90);
    return () => { live = false; clearTimeout(wait); };
  }, [key, maybe, lit, box, stand.x, stand.y, stand.w, stand.from, stand.turn, preview]);
  return null;
}

/** What is pointed at on her own body. The page's own things come first: she is only touched where nothing covers her. */
export function useTouch(on: boolean): void {
  useEffect(() => {
    if (!on) return;
    let next = 0;
    let last: string | null = null;
    const move = (e: PointerEvent): void => {
      cancelAnimationFrame(next);
      next = requestAnimationFrame(() => {
        const target = e.target instanceof Element ? e.target : null;
        const free = target !== null && target.closest("button, [data-solid], [role=dialog], .hf-bar") === null;
        const part = free ? (ship?.pick(e.clientX, e.clientY) ?? null) : null;
        if (part === null) {
          if (last !== null && point.get().on !== null) point.leave();
          last = null;
          return;
        }
        last = part;
        point.at({ lit: part, on: { part, x: e.clientX, y: e.clientY } });
      });
    };
    addEventListener("pointermove", move);
    return () => { cancelAnimationFrame(next); removeEventListener("pointermove", move); if (point.get().on !== null) point.leave(); };
  }, [on]);
}

/** The tendon from what is pointed at to its place on her. */
export function Tendon(): ReactNode {
  const { el, maybe, lit } = usePoint();
  const path = useRef<SVGPathElement>(null);
  const shade = useRef<SVGPathElement>(null);
  const part = maybe === null ? lit : maybe.is === "card" ? "maybe" : maybe.is === "further" || maybe.is === "home" ? `card:${maybe.uid}` : maybe.is === "person" ? `person:${maybe.id}` : null;
  useEffect(() => {
    if (el === null) return;
    let frame = 0;
    const t0 = performance.now();
    const draw = (): void => {
      frame = requestAnimationFrame(draw);
      const at = part === null ? null : placeOf(part);
      if (at === null || !el.isConnected) return void [path, shade].forEach((p) => p.current?.setAttribute("d", ""));
      const r = el.getBoundingClientRect();
      const grown = Math.min(1, (performance.now() - t0) / 260);
      const from = [r.left + r.width / 2, at.y < r.top ? r.top + 7 : r.bottom - 7] as const;
      const to = [from[0] + (at.x - from[0]) * grown, from[1] + (at.y - from[1]) * grown] as const;
      const d = tendon(from, to, Math.max(3.5, innerWidth / 330), 0.1);
      path.current?.setAttribute("d", d);
      shade.current?.setAttribute("d", d);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [el, part]);
  if (el === null || part === null) return null;
  return <svg className="hf-tendon" aria-hidden="true"><path ref={shade} className="shade" /><path ref={path} className="cord" /></svg>;
}
