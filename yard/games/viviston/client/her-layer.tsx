// She is always there: one canvas behind every page. A page says where she stands and how large; what is pointed at says
// what of her is lit, or what she would be with it.

import type { ReactNode } from "react";
import { createContext, useContext, useEffect, useLayoutEffect, useRef } from "react";
import { askFor } from "../../../packages/shell/src/art/coming.ts";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { Arrival } from "./arrive.ts";
import type { Borne } from "./bears.ts";
import { Bears, allRibs } from "./bears.ts";
import { pictureLies } from "./first/first.tsx";
import { belongs, pictureGoes, pictured, picturedShut } from "./first/stands.ts";
import type { Body } from "./her.ts";
import { boxPart, partsOf, withMaybe } from "./her.ts";
import { wanted } from "../look/wanted.ts";
import { opening } from "./move/pace.ts";
import { Travels } from "./move/travels.ts";
import { point, usePoint } from "./point.ts";
import { tendon } from "./shapes.ts";
import { idle } from "./settled.ts";
import { cardFree } from "../ship/card.ts";
import { answered, nextFrame } from "../ship/waits.ts";
import type { Her as Living, Mark, Part, Seat, Told, View } from "./ship.ts";
import { body as made } from "./ship.ts";

const LAYERS = ["water", "sheet", "hold", "her", "front"] as const;
/** The layers behind a page, which fill the window: the water, what a page draws on it, her arms that hold, her, and those of her hands that come before her. */
export type Layers = { readonly [K in (typeof LAYERS)[number]]: HTMLElement };
export function layersIn(at: HTMLElement): Layers {
  for (const name of LAYERS) at.append(Object.assign(document.createElement("div"), { className: `hf-${name}` }));
  return layersOf(at);
}
/** Those that were read last: each place on her that a fight asks for looks first whether she is there, many times in one picture. */
let read: { readonly at: HTMLElement; readonly layers: Layers } | null = null;
function layersOf(at: HTMLElement): Layers {
  if (read?.at === at) return read.layers;
  const [water, sheet, hold, her, front] = [...at.children] as [HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement], layers = { water, sheet, hold, her, front };
  read = { at, layers };
  return layers;
}
/** Those of the page. A component asks for its own (`useSea`), for it may stand in what lies open over the page. */
export function under(): Layers {
  let at = document.getElementById("hf-under");
  // The build drew it into the page's first picture (`first/first.tsx`). That one may stand over the page yet, until what was pressed on it is there: it keeps its own.
  if (at !== null && at.parentElement !== document.body) document.body.prepend((at = at.cloneNode(true) as HTMLElement));
  if (at === null) {
    at = document.createElement("div");
    at.id = "hf-under";
    document.body.prepend(at);
    return layersIn(at);
  }
  return layersOf(at);
}

/** She is never cut off (asked for so, 2026-12-23): what is pointed at brings her this much nearer, and no nearer than her whole height has room for. */
const LEAN = 1.14;
/** Where she stands: the middle of the place and her length, in the page's own pixels. */
export type Stand = {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  /** She is seen between these two heights only: what is written above and below never lies on her. */
  readonly band?: readonly [top: number, bottom: number];
};
/** Her place in a band across the window, as large as it holds. */
export const within = (box: DesignBox, top: number, bottom: number, most = 0.94): Stand => ({ x: box.size.w / 2, y: (top + bottom) / 2, w: Math.min(box.size.w * most, (bottom - top) / made.high), band: [top, bottom] });
/** How high her body is for her length, from the tips of her back to her belly: her arms hang lower. */
const BODY = 0.264;
/** The same, but what fits is her body only: her arms hang down behind what lies on the page under the band (asked for so, 2026-12-23). */
export const reaching = (box: DesignBox, top: number, bottom: number, body = BODY): Stand => { const w = Math.min(box.size.w * 0.94, (bottom - top) / body), high = w * made.high; return { x: box.size.w / 2, y: top + high / 2, w, band: [top, top + high] }; };
/** Late in a run she may stand higher than her arms hang: in a band she is then drawn a little smaller and lower, or she would be cut off. */
export const risen = (view: Stand, far = 0): Stand => {
  if (view.band === undefined) return view;
  const up = made.rise(far), w = Math.min(view.w, (view.band[1] - view.band[0]) / (made.high + up));
  return { ...view, w, y: view.y + up * w };
};
/** Nearer by as much as her place still holds. In a band as low as she is that is nothing, and only the part says it. */
const nearer = (box: DesignBox, view: Stand, far = 0): Stand => {
  if (view.band === undefined) return view;
  const half = Math.min(view.y - view.band[0], view.band[1] - view.y), side = Math.min(view.x, box.size.w - view.x);
  return { ...view, w: Math.max(view.w, Math.min(view.w * LEAN, (2 * half) / (made.high + 2 * made.rise(far)), 2 * side)) };
};

export const calm = (): boolean => new URLSearchParams(location.search).has("still") || matchMedia("(prefers-reduced-motion: reduce)").matches;
let ship: Living | null = null;
let seen = "";
const bears = new Bears();
/** Says what stays true of her until somebody says otherwise. */
export const bear = (what: Borne): void => bears.say(what);
/** The heights of the window between which she is seen. */
let shown: readonly [top: number, bottom: number] = [0, Infinity];
function theShip(): Living | null {
  if (ship !== null) return ship;
  try {
    ship = made.make(under().her, { still: calm(), quality: innerHeight < 500 || new URLSearchParams(location.search).has("low") ? "low" : "high" });
    (globalThis as { her?: Living }).her = ship;
    bears.made(ship);
  } catch (e) {
    console.warn("she cannot be drawn here", e);
  }
  return ship;
}
export const her = (): Living | null => ship;

/** Hurt past this a part is built anew as a scar (`ship/index.ts`), so what is only out of sight stays just under it. */
const HIDDEN = 0.97;
/** While she is on her way the page is not at rest: what the shell and the game fetch and draw ahead waits for her (2026-12-23, measured: her first picture stood behind a hundred others). */
let onHerWay: (() => void) | null = askFor("her");
/** She is not made yet, but will be. Where she cannot be drawn at all this ends as soon as that is known. */
export const isOnHerWay = (): boolean => onHerWay !== null;
const waiting: (() => void)[] = [];
/** Does this once she stands, or where she never will, when the page has nothing else to do. */
export function afterHer(what: () => void): void { if (onHerWay === null) what(); else waiting.push(what); }
function stands(): void { onHerWay?.(); onHerWay = null; for (const what of waiting.splice(0)) idle(what); }
/** She is made when the page she is on has been seen, and piece by piece: what makes her holds the page up. Her hands are made before her first picture, for behind it they would wait until it is drawn. */
const arrival = wanted ? /* she is a few pictures, and waits for no graphics card (measured 2026-12-23: that way took three seconds) */ new Arrival([nextFrame, () => void theShip()], () => Promise.resolve()) : new Arrival([nextFrame, made.prepare, async () => (await import("../ship-painted/ahead.ts")).armsOpen(), cardFree, () => void theShip()], cardFree);

/** Her picture stands in the page until all that is seen of her is there (asked for so, 2026-12-24). */
const isWhole = belongs("her");
let told = "";
let growing = false;
/** So long after she could not be grown a second time she is tried again by herself, in ms. */
const AGAIN = 20_000;
let next: Part[] | null = null;
/** How often in a row she could not be grown. */
let failed = 0;
/** Grows her into these parts. Only the newest wish waits: what was pointed at in passing is never grown. */
function show(parts: Part[]): void {
  if (growing) return void (next = parts);
  const key = JSON.stringify(parts);
  if (key === told) return;
  const it = theShip();
  if (it === null) return stands();
  told = key;
  growing = true;
  void it.tell({ parts }).then(() => true, (e: unknown) => { console.warn("she could not grow", e); return false; }).then((grown) => {
    growing = false;
    failed = grown ? 0 : failed + 1;
    if (grown) { under().her.dataset["here"] = "true"; void (it.whole?.() ?? Promise.resolve()).then(isWhole); } else told = "";
    if (grown || failed > 1) stands();
    const later = next ?? (grown ? null : parts);
    next = null;
    if (later === null) return;
    if (failed < 2) return show(later);
    // Twice not grown, she is tried again when the page is next seen or pressed, or wants her otherwise. Until then her picture stays where she would be.
    void answered(() => undefined, AGAIN, 0).then(() => { if (!growing && told === "") show(later); });
  });
}
/** From page to page she goes herself (asked for so, 2026-12-24). */
const travels = new Travels(under, (drawn) => { void ship?.tell({ drawn }); picture(); });
/** Until she is there her picture lies where she would be drawn, on her way too. For who had pressed before that it stood at her next place at once, then went back, and then she set out (measured 2026-12-24). */
function picture(): void { const at = travels.drawn; if (pictured() && at !== null) pictureLies(at.at, at.long); }
const look = (view: View): void => {
  const key = JSON.stringify([view, innerWidth, innerHeight]);
  if (key === seen) return;
  seen = key;
  const drawn = travels.stands(view.is === "whole" ? view : null);
  void theShip()?.tell({ view, drawn });
};
/** Puts her at a place of the page, whole. */
export function standAt(box: DesignBox, stand: Stand): void { look({ is: "whole", ...seatOf(box, stand) }); }
const seatOf = (box: DesignBox, stand: Stand): Seat => ({ at: inWindow(box, stand), long: stand.w * box.scale });
export const inWindow = (box: DesignBox, { x, y }: Stand): { x: number; y: number } => ({ x: x * box.scale + box.offset.x, y: y * box.scale + box.offset.y });
/** A part's place in the window, on a page that she is on. */
export const placeOf = (part: string): ReturnType<Living["place"]> => (ship === null || under().her.style.visibility === "hidden" ? null : ship.place(part));

export type HerProps = Body & {
  /** The page she is on. */
  readonly size: DesignBox;
  readonly view: Stand;
  /** She is not on this page. */
  readonly away?: boolean;
  /** She has died: she lies as she came to rest, her wounds open. */
  readonly dead?: boolean;
  /** What is pointed at is shown on her, close. */
  readonly preview?: boolean;
  /** The doors of her back stand open. */
  readonly open?: boolean;
  /** And are seen to move there (`Told`). */
  readonly swings?: Told["swings"];
  /** Parts that are out of sight for now (a container that a hand has lifted), by id. She is not built again for it. */
  readonly hidden?: readonly string[];
};
/**
 * Where a page is drawn: its layers, and she in them. What lies open over the page has all of it for itself (`opened.tsx`),
 * so that the page under it keeps its own as it is: the hand that is picked there, and her with it.
 */
export type Sea = { readonly under: () => Layers; readonly her: () => Living | null; readonly bear: (what: Borne) => void; readonly Her: (props: HerProps) => ReactNode; /** It lies open over a page. */ readonly over: boolean };
/** Her, on this page: every way of drawing her goes through here (`ship.ts`). */
export const Her = (props: HerProps): ReactNode => { const Of = useSea().Her; return <Of {...props} />; };
function HerHere({ deck, people, arms, containers, racks, far, wounds = [], size: box, view: asked, away = false, dead = false, preview = true, open: opens = true, swings = true, hidden = [] }: HerProps): ReactNode {
  const { maybe, lit, will } = usePoint(), view = risen(asked, far);
  // In the new look the very containers that something pointed at would cost light up behind her ribs.
  const pays = wanted ? Math.min(containers, will?.containers ?? containers) : containers;
  const body: Body = { deck, people, arms, containers, racks, ...(far === undefined ? {} : { far }) };
  const key = JSON.stringify([deck, people.map((p) => p.id), arms, containers, racks, far]);
  const [top, bottom] = view.band ?? [], first = useRef(true);
  // The page has come: she sets out for her place on it. Who is dead drifts there by herself, and who was not seen simply stands there.
  // As soon as what she leaves has been put back (`leave.ts`) it is told to stay till then, though of her there may be only her picture yet: a picture later it had begun to go, and came back (2026-12-24).
  useLayoutEffect(() => { if (away) return void travels.stands(null); const to = seatOf(box, view); travels.turns(to, !dead); queueMicrotask(() => travels.stands(to)); }, []);
  useLayoutEffect(() => {
    const el = under().her;
    el.style.visibility = away ? "hidden" : "visible";
    shown = [(top ?? 0) * box.scale + box.offset.y, bottom === undefined ? Infinity : bottom * box.scale + box.offset.y];
    // The edges of the band go with her as she goes from page to page (`move/css.ts`): cut at once to the new one, she would be seen in half on the way.
    const soft = 14 * box.scale, out = 2 * box.scale;
    el.style.setProperty("--band-top", `${Math.round(top === undefined ? -100 : shown[0])}px`);
    el.style.setProperty("--band-foot", `${Math.round(bottom === undefined ? innerHeight + 100 : shown[1])}px`);
    el.style.maskImage = top === undefined || bottom === undefined ? "" : `linear-gradient(180deg, transparent calc(var(--band-top) - ${out}px), #000 calc(var(--band-top) + ${soft}px), #000 calc(var(--band-foot) - ${soft}px), transparent calc(var(--band-foot) + ${out}px)), radial-gradient(circle at var(--lit-x) var(--lit-y), #000 calc(var(--lit-r) * 1.3), rgb(0 0 0 / calc(1 - var(--lit) * .2)) calc(var(--lit-r) * 3))`;
  }, [away, top, bottom, box]);
  useLayoutEffect(() => {
    if (away) return;
    const put = (): void => {
      const it = maybe === null ? null : withMaybe(body, maybe), costs = new Set(Array.from({ length: containers - pays }, (_, i) => boxPart(pays + i)));
      const parts = it?.parts ?? partsOf(body);
      standAt(box, it !== null && preview ? nearer(box, view, far) : view);
      show(parts.map((p) => ({ ...p, ...(p.id === lit || costs.has(p.id) ? { lit: 1 } : {}), ...(hidden.includes(p.id) ? { hurt: HIDDEN } : {}) })));
    };
    if (ship === null) return arrival.want([() => standAt(box, view), put]);
    // As a page comes she is told at once: between two pictures she would lie there as on the last page, under the words of this one.
    if (first.current) { let gone = false; queueMicrotask(() => { if (gone) return; first.current = false; put(); }); return () => { gone = true; }; }
    const wait = setTimeout(put, maybe === null ? 0 : 90);
    return () => clearTimeout(wait);
  }, [key, maybe, lit, pays, box, view.x, view.y, view.w, preview, away, hidden.join()]);
  // Until she is there her picture lies where she will. It shows her with her doors open, and stands on no other page, but while she waits there to set out from the last one.
  useLayoutEffect(() => { if (!pictured()) return; if (away || dead || (!opens && !travels.goes && !picturedShut())) pictureGoes(); else if (travels.goes) picture(); else pictureLies(inWindow(box, view), view.w * box.scale); }, [away, dead, opens, box, view.x, view.y, view.w]);
  // Who is dead lies as the fight left her: with her back shut.
  useLayoutEffect(() => { if (!away) bear({ open: opens && !dead, swings: opening() > 0 && swings, hold: racks }); }, [opens, dead, swings, racks, away]);
  useEffect(() => { if (!away) bear({ dead: dead ? "lies" : null }); }, [dead, away]);
  // A light lies on the part that is pointed at (`move/css.ts`), and the rest of her is a little darker: whole as she is, it would be too small to be found.
  const part = maybe !== null ? withMaybe(body, maybe).look : lit;
  useEffect(() => {
    if (away || !preview || part === null || view.band === undefined) return;
    const { style } = under().her;
    let frame = 0, last: Mark = { x: 0, y: 0, r: 0 };
    const follow = (): void => {
      frame = requestAnimationFrame(follow);
      const at = placeOf(part);
      if (at === null || Math.hypot(at.x - last.x, at.y - last.y) < 2) return;
      last = at;
      for (const [name, px] of [["--lit-x", at.x], ["--lit-y", at.y], ["--lit-r", Math.max(at.r, 34 * box.scale)]] as const) style.setProperty(name, `${Math.round(px)}px`);
      style.setProperty("--lit", "1");
    };
    follow();
    return () => { cancelAnimationFrame(frame); style.setProperty("--lit", "0"); };
  }, [part, away, preview, view.band === undefined, box]);
  const open = wounds.join();
  useEffect(() => { if (!away) bear({ wounds: allRibs(wounds) }); }, [open, away]);
  return null;
}

/** What is pointed at on her own body. The page's own things come first: she is only touched where nothing covers her. `pieces`: in a fight, where her hands and containers have a say of their own, only what her parts left on her strip and what of her is not open yet, and only where no hand can take anything (asked for so, 2026-12-23). */
export function useTouch(on: boolean | "pieces"): void {
  useEffect(() => {
    if (!on) return;
    let frame = 0;
    const move = (e: PointerEvent): void => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const target = e.target instanceof Element ? e.target : null;
        // Looked at close she reaches far behind the page, where nobody sees her.
        const board = on === "pieces" && target instanceof HTMLElement ? target.dataset["hand"] : undefined, free = target !== null && e.clientY >= shown[0] && e.clientY <= shown[1] && (/* the board of a fight lies over all of her, and says whether a hand can take what is there */ board !== undefined || target.closest("button, [data-solid], [role=dialog], .hf-bar") === null);
        const any = free && !board ? (ship?.pick(e.clientX, e.clientY) ?? null) : null, part = on === "pieces" && !/^(card|shut):/.test(any ?? "") ? null : any;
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
 * The tendon from what is pointed at to its place on her. It lies behind everything that is written.
 */
export function Tendon({ box }: { readonly box: DesignBox }): ReactNode {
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
  }, [el, part, box]);
  if (el === null || part === null) return null;
  // The page is drawn larger or smaller than the window: the tendon is reckoned in the window's pixels.
  return <svg className="hf-tendon" aria-hidden="true"><g transform={`scale(${1 / box.scale}) translate(${-box.offset.x} ${-box.offset.y})`}><path ref={shade} className="shade" /><path ref={path} className="cord" /></g></svg>;
}
export const SeaContext = createContext<Sea>({ under, her, bear, Her: HerHere, over: false });
export const useSea = (): Sea => useContext(SeaContext);
