// She is always there: one canvas behind every page. A page says where she stands and how large; what is pointed at says
// what of her is lit, or what she would be with it.

import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef } from "react";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { drawnBy, painted } from "./art.ts";
import type { Body } from "./her.ts";
import { partsOf, withMaybe } from "./her.ts";
import { point, usePoint } from "./point.ts";
import { tendon } from "./shapes.ts";
import type { MakeShip, Part, Ship, ViewArgs } from "./ship.ts";
import { createShip } from "./ship.ts";

/** The layers behind the page, which fill the window: the water, what a page draws on it, her arms that hold, and her. */
export function under(): { readonly water: HTMLElement; readonly sheet: HTMLElement; readonly hold: HTMLElement; readonly her: HTMLElement } {
  let at = document.getElementById("hf-under");
  if (at === null) {
    at = document.createElement("div");
    at.id = "hf-under";
    for (const name of ["water", "sheet", "hold", "her"]) at.append(Object.assign(document.createElement("div"), { className: `hf-${name}` }));
    document.body.prepend(at);
  }
  const [water, sheet, hold, her] = [...at.children] as [HTMLElement, HTMLElement, HTMLElement, HTMLElement];
  return { water, sheet, hold, her };
}

/** Looked at close, one length of hers takes this many of the page's own pixels at the most: some twice what it takes when she stands there whole. */
const NEAREST = 100;
/** Where she stands: the middle of the place and her length, in the page's own pixels. */
export type Stand = {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly from?: ViewArgs["from"];
  readonly turn?: number;
  /** How large a part is when it is looked at close; 1 is ordinary. */
  readonly near?: number;
  /** She is seen between these two heights only: what is written above and below never lies on her. */
  readonly band?: readonly [top: number, bottom: number];
};
/** How high she is for her length, arms and all. */
export const HIGH = 0.37;
/** Her place in a band across the window, as large as it holds. */
export const within = (box: DesignBox, top: number, bottom: number, most = 0.94): Stand => ({ x: box.size.w / 2, y: (top + bottom) / 2, w: Math.min(box.size.w * most, (bottom - top) / HIGH), band: [top, bottom] });
/** Late in a run her fins stand higher than her arms hang: in a band she is then drawn a little smaller and lower, or they would be cut off. */
const risen = (view: Stand, far = 0): Stand => {
  if (view.band === undefined) return view;
  const up = 0.05 * Math.min(1, Math.max(0, (far - 0.35) / 0.25)), w = Math.min(view.w, (view.band[1] - view.band[0]) / (HIGH + up));
  return { ...view, w, y: view.y + up * w };
};

const calm = (): boolean => new URLSearchParams(location.search).has("still") || matchMedia("(prefers-reduced-motion: reduce)").matches;
let ship: Ship | null = null;
let seen = "";
/** The heights of the window between which she is seen. */
let shown: readonly [top: number, bottom: number] = [0, Infinity];
function theShip(): Ship | null {
  if (ship !== null) return ship;
  try {
    ship = (createShip as MakeShip)(under().her, { bare: true, still: calm(), quality: innerHeight < 500 || new URLSearchParams(location.search).has("low") ? "low" : "high" });
    drawnBy(ship);
    (globalThis as { her?: Ship }).her = ship;
  } catch (e) {
    console.warn("she cannot be drawn here", e);
  }
  return ship;
}
export const her = (): Ship | null => ship;

/** Hurt past this a part is built anew as a scar (`ship/index.ts`), so what is only out of sight stays just under it. */
const HIDDEN = 0.97;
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
  void it.set(parts).catch((e: unknown) => console.warn("she could not grow", e)).then(() => {
    growing = false;
    under().her.dataset["here"] = "true";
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
/** Puts her at a place of the page, whole. */
export function standAt(box: DesignBox, { x, y, w, from = "side", turn = 0 }: Stand): void {
  look({ from, zoom: (w * box.scale) / innerWidth / 0.86, turn, x: (x * box.scale + box.offset.x) / innerWidth - 0.5, y: (y * box.scale + box.offset.y) / innerHeight - 0.5 });
}
/** A part's place in the window. */
export const placeOf = (part: string): { x: number; y: number; r: number } | null => {
  const at = ship?.place(part);
  return at === undefined || at.r === 0 ? null : { ...at };
};

export type HerProps = Body & {
  /** The page she is on. */
  readonly size: DesignBox;
  readonly view: Stand;
  /** She is not on this page. */
  readonly away?: boolean;
  /** What is pointed at is shown on her, close. */
  readonly preview?: boolean;
  /** Parts that are out of sight for now (a container that a hand has lifted), by id. She is not built again for it. */
  readonly hidden?: readonly string[];
};
/** Her, on this page: every way of drawing her goes through here (`ship.ts`). */
export function Her({ away = false, ...props }: HerProps): ReactNode {
  // For the look that is being tried she is a painting, where one lies there: it neither grows nor shows what is pointed at.
  const still = painted("trial/her");
  return <><Drawn {...props} away={away || still !== null} />{still !== null && !away && <Painted url={still} view={risen(props.view, props.far)} />}</>;
}
const Painted = ({ url, view: { x, y, w, band } }: { readonly url: string; readonly view: Stand }): ReactNode => {
  const h = band === undefined ? w * HIGH : band[1] - band[0], wide = Math.min(w, h * 3.16);
  return <img className="hf-still-her" src={url} alt="" draggable={false} style={{ left: x - wide / 2, top: (band === undefined ? y : (band[0] + band[1]) / 2) - wide / 6.32, width: wide }} />;
};
function Drawn({ deck, people, arms, containers, racks, far, wounds = [], size: box, view: asked, away = false, preview = true, hidden = [] }: HerProps): ReactNode {
  const { maybe, lit } = usePoint(), view = risen(asked, far);
  const body: Body = { deck, people, arms, containers, racks, ...(far === undefined ? {} : { far }) };
  const key = JSON.stringify([deck, people.map((p) => p.id), arms, containers, racks, far]);
  const [top, bottom] = view.band ?? [];
  useLayoutEffect(() => {
    const el = under().her;
    el.style.visibility = away ? "hidden" : "visible";
    shown = [(top ?? 0) * box.scale + box.offset.y, bottom === undefined ? Infinity : bottom * box.scale + box.offset.y];
    const at = (y: number): string => `${Math.round(y * box.scale + box.offset.y)}px`;
    const soft = 14 * box.scale;
    el.style.maskImage = top === undefined || bottom === undefined ? "" : `linear-gradient(180deg, transparent ${at(top - 2)}, #000 calc(${at(top)} + ${soft}px), #000 calc(${at(bottom)} - ${soft}px), transparent ${at(bottom + 2)})`;
  }, [away, top, bottom, box]);
  useLayoutEffect(() => {
    if (away) return;
    let live = true;
    const wait = setTimeout(() => {
      const it = maybe === null ? null : withMaybe(body, maybe);
      const parts = it?.parts ?? partsOf(body);
      // Who goes home is shown on all of her: near by there would be only what hangs round it. So is who comes aboard, who leaves a small sign on her or none.
      const close = it !== null && preview && maybe?.is !== "home" && maybe?.is !== "person";
      // The eye goes to her place at once, but to a part only when it is there to be looked at.
      if (!close) standAt(box, view);
      show(parts.map((p) => ({ ...p, ...(p.id === lit ? { lit: 1 } : {}), ...(hidden.includes(p.id) ? { hurt: HIDDEN } : {}) })), () => {
        if (!live || !close) return;
        look({ from: "close", part: it.look, zoom: view.near ?? 0.6, most: NEAREST * box.scale, turn: 0, x: (view.x * box.scale + box.offset.x) / innerWidth - 0.5, y: (view.y * box.scale + box.offset.y) / innerHeight - 0.5 });
      });
    }, maybe === null ? 0 : 90);
    return () => { live = false; clearTimeout(wait); };
  }, [key, maybe, lit, box, view.x, view.y, view.w, view.from, view.turn, preview, away, hidden.join()]);
  const open = wounds.join();
  useEffect(() => { if (!away) wounds.forEach((how, rib) => ship?.wound(rib, how)); }, [open, away]);
  return null;
}

/** What is pointed at on her own body. The page's own things come first: she is only touched where nothing covers her. */
export function useTouch(on: boolean): void {
  useEffect(() => {
    if (!on) return;
    let frame = 0;
    const move = (e: PointerEvent): void => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const target = e.target instanceof Element ? e.target : null;
        // Looked at close she reaches far behind the page, where nobody sees her.
        const free = target !== null && e.clientY >= shown[0] && e.clientY <= shown[1] && target.closest("button, [data-solid], [role=dialog], .hf-bar") === null;
        const part = free ? (ship?.pick(e.clientX, e.clientY) ?? null) : null;
        if (part !== null) point.at({ lit: part, on: { part, x: e.clientX, y: e.clientY } });
        else if (point.get().on !== null) point.leave();
      });
    };
    addEventListener("pointermove", move);
    return () => { cancelAnimationFrame(frame); removeEventListener("pointermove", move); if (point.get().on !== null) point.leave(); };
  }, [on]);
}

/** Whether a tendon goes up from here: its own edge is free, with no word over it and no row of cards above (it came out in pieces between two rows: players five and six, 2026-12-22), and the place is near enough that it does not lie across her. The part is lit in any case. */
const reaches = (el: Element, r: DOMRect, x: number): boolean => el.querySelector(".hf-tag") === null && Math.abs(x - (r.left + r.right) / 2) < innerWidth * 0.22 && ![...(el.closest(".hf-many")?.querySelectorAll(".hf-take") ?? [])].some((q) => q !== el && q.getBoundingClientRect().bottom <= r.top + 12);
/**
 * The tendon from what is pointed at to its place on her. It lies behind everything that is written, and ends where she
 * is seen: `band`, the heights between which that is, in the page's own pixels.
 */
export function Tendon({ box, band }: { readonly box: DesignBox; readonly band?: Stand["band"] }): ReactNode {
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
      const found = part === null ? null : placeOf(part);
      // Of a part looked at close, the place where it is rooted may be out of the picture: then its middle is meant.
      const [top, bottom] = (band ?? [0, box.size.h]).map((y) => y * box.scale + box.offset.y) as [number, number];
      const edge = (bottom - top) * 0.1;
      const at = found === null || (found.y >= top + edge && found.y <= bottom - edge) ? found : { ...found, x: Math.max(innerWidth * 0.2, Math.min(innerWidth * 0.8, found.x)), y: (top + bottom) / 2 };
      const r = el.getBoundingClientRect();
      if (at === null || !el.isConnected || (at.y < r.top && !reaches(el, r, at.x))) return void [path, shade].forEach((p) => p.current?.setAttribute("d", ""));
      const grown = Math.min(1, (performance.now() - t0) / 260);
      const from = [r.left + r.width / 2, at.y < r.top ? r.top + 7 : r.bottom - 7] as const;
      const to = [from[0] + (at.x - from[0]) * grown, from[1] + (at.y - from[1]) * grown] as const;
      const d = tendon(from, to, Math.max(3.5, innerWidth / 330), at.y < r.top ? -0.17 : 0.1);
      path.current?.setAttribute("d", d);
      shade.current?.setAttribute("d", d);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [el, part, band?.[0], band?.[1], box]);
  if (el === null || part === null) return null;
  // The page is drawn larger or smaller than the window: the tendon is reckoned in the window's pixels.
  return <svg className="hf-tendon" aria-hidden="true"><g transform={`scale(${1 / box.scale}) translate(${-box.offset.x} ${-box.offset.y})`}><path ref={shade} className="shade" /><path ref={path} className="cord" /></g></svg>;
}
