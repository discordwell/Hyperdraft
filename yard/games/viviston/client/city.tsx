// Viviston, drawn at the size it is seen at: every light a point of its own, on the branches the city has grown from its
// heart, and as many of its quarters lit as are lit (asked for so, 2026-12-23). A quarter is a picture of its own over the
// dark city, so that it can come on by itself. From far off, on the chart and beyond the ship that was lost, a quarter is one
// warm light: those are the lights that are counted, and they can be.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { HIGH, LIGHTS } from "./city-lights.ts";
import type { Town } from "./fight/city.ts";
import { under } from "./her-layer.tsx";
import { dealt } from "./shapes.ts";

/** In a city 1000 wide. `bears`: how many lights hang on this one, which is how thick its branch is. */
type Light = { readonly x: number; readonly y: number; readonly bright: number; readonly quarter: number; readonly on: Light | null; bears: number };
let read: readonly Light[] | null = null;
function lights(): readonly Light[] {
  if (read !== null) return read;
  const all: Light[] = [], n = (at: number, long: number): number => parseInt(LIGHTS.slice(at, at + long), 36);
  for (let i = 0; i < LIGHTS.length; i += 9) all.push({ x: n(i, 2), y: n(i + 2, 2), bright: n(i + 4, 1) / 35, quarter: n(i + 5, 2), on: i === 0 ? null : all[n(i + 7, 2)]!, bears: 1 });
  for (let i = all.length - 1; i > 0; i--) { const one = all[i]!; if (one.on !== null) one.on.bears += one.bears; }
  return (read = all);
}
/** How high it is for its width. */
export const CITY = HIGH / 1000;

const mid = (a: Light, b: Light): readonly [number, number] => [(a.x + b.x) / 2, (a.y + b.y) / 2];
/** The branch from the light before this one to this one, round in its joints. */
function branch(c: CanvasRenderingContext2D, one: Light): void {
  const { on } = one;
  if (on === null) return;
  c.beginPath();
  c.moveTo(one.x, one.y);
  if (on.on === null) c.lineTo(on.x, on.y);
  else c.quadraticCurveTo(on.x, on.y, ...mid(on, on.on));
  c.stroke();
}
const thick = (one: Light): number => 0.9 + 0.62 * Math.sqrt(one.bears);

const WARM = ["#ffe3b4", "#ffe3b4", "#ffd89c", "#fff3de", "#ffbf78", "#fff3de", "#cfeedd"] as const;
/** Something round and soft, drawn once and then only put down: a light's glow, and the flesh of the city. */
function soft(ink: string, stops: readonly (readonly [number, number])[]): () => HTMLCanvasElement {
  let made: HTMLCanvasElement | null = null;
  return () => {
    if (made !== null) return made;
    const el = Object.assign(document.createElement("canvas"), { width: 64, height: 64 }), c = el.getContext("2d")!, g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (const [at, a] of stops) g.addColorStop(at, `rgba(${ink},${a})`);
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
    return (made = el);
  };
}
const glows = soft("255,214,150", [[0, 0.9], [0.12, 0.42], [0.36, 0.11], [1, 0]]), flesh = soft("30,43,49", [[0, 0.5], [0.5, 0.3], [1, 0]]), warms = soft("255,184,118", [[0, 0.05], [0.5, 0.024], [1, 0]]);
/** Flesh round every light: together they are the body of the city. */
const body = (c: CanvasRenderingContext2D, some: readonly Light[], of: HTMLCanvasElement, k: number): void => { for (const one of some) { const r = k * (13 + 1.2 * Math.sqrt(one.bears) + 9 * one.bright); c.drawImage(of, one.x - r, one.y - r * 0.86, r * 2, r * 1.72); } };

const GLOWS = 44;
type Spot = { readonly x: number; readonly y: number };
let hung: readonly Spot[] | null = null;
/** Where the one light of each quarter hangs, seen from far off: on the brightest of its lights near its middle, and none so near to another that the two would be one. */
function lamps(of: number): readonly Spot[] {
  if (hung?.length === of) return hung;
  const at = Array.from({ length: of }, (_, q) => {
    const all = quarterOf(q), x = all.reduce((sum, l) => sum + l.x, 0) / all.length, y = all.reduce((sum, l) => sum + l.y, 0) / all.length;
    const best = all.reduce((a, b) => (Math.hypot(b.x - x, b.y - y) - 40 * b.bright < Math.hypot(a.x - x, a.y - y) - 40 * a.bright ? b : a));
    return { x: best.x, y: best.y };
  });
  for (let turn = 0; turn < 40; turn++) for (const a of at) for (const b of at) {
    const [dx, dy] = [b.x - a.x, b.y - a.y], d = Math.hypot(dx, dy);
    if (a === b || d >= APART || d === 0) continue;
    const by = (APART - d) / d / 4;
    a.x -= dx * by; a.y -= dy * by; b.x += dx * by; b.y += dy * by;
  }
  return (hung = at);
}
const APART = 62;
type Sheet = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
const quarterOf = (q: number): readonly Light[] => lights().filter((l) => l.quarter === q);
const round = (of: readonly Spot[], by: number): Sheet => {
  const xs = of.map((l) => l.x), ys = of.map((l) => l.y), x = Math.min(...xs) - by, y = Math.min(...ys) - by;
  return { x, y, w: Math.max(...xs) + by - x, h: Math.max(...ys) + by - y };
};

/** One window near a light, square and small. */
function windows(c: CanvasRenderingContext2D, one: Light, r: () => number, size: number): void {
  const a = r() * 6.3, far = 1.5 + 13 * r() ** 0.8;
  c.fillRect(one.x + Math.cos(a) * far, one.y + Math.sin(a) * far * 0.85, size, size);
}

/** The city as it is without its mirrors: what it has grown, and here and there a lamp of its own. */
function dark(c: CanvasRenderingContext2D, some: readonly Light[], s: number, near: boolean): void {
  body(c, some, flesh(), near ? 1.25 : 2);
  c.lineCap = "round";
  for (const [ink, more, up] of [["#0a101399", 1.6, 0], [near ? "#141d21" : "#1f2d33", 0, 0], [near ? "#5c737614" : "#5c737638", -0.6, -0.24]] as const) {
    c.strokeStyle = ink;
    for (const one of some) { const wide = more > 0 ? thick(one) + more : more === 0 ? thick(one) : thick(one) * (1 + more); c.lineWidth = Math.max(0.34 / s, wide); c.save(); c.translate(0, up * thick(one)); branch(c, one); c.restore(); }
  }
  // Windows, some of them with a light of their own.
  const r = dealt("windows");
  for (const one of near ? some : []) for (let i = 7; i > 0; i--) {
    c.fillStyle = r() < 0.04 ? "#d99a5a55" : r() < 0.5 ? "#8fa9b226" : "#8fa9b212";
    windows(c, one, r, 0.9);
  }
}
/** One quarter with its mirror on it. */
function lit(c: CanvasRenderingContext2D, some: readonly Light[], s: number): void {
  const r = dealt(`quarter${some[0]?.quarter ?? 0}`);
  c.globalCompositeOperation = "lighter";
  // What it shines on: the flesh of the quarter is warm with it.
  body(c, some, warms(), 1.35);
  c.lineCap = "round";
  c.strokeStyle = "rgba(255,206,150,.16)";
  for (const one of some) { c.lineWidth = Math.max(0.3 / s, thick(one) * 0.5); branch(c, one); }
  for (const one of some) {
    const big = 0.5 + 1.1 * one.bright ** 1.8, wide = 6 * Math.max(big, 0.9 / s);
    c.globalAlpha = 0.35 + 0.6 * one.bright;
    c.drawImage(glows(), one.x - wide, one.y - wide, wide * 2, wide * 2);
    c.globalAlpha = 1;
    c.fillStyle = WARM[Math.floor(r() * WARM.length)]!;
    c.beginPath();
    c.arc(one.x, one.y, Math.max(0.45 / s, big), 0, 7);
    c.fill();
    // Near by there are windows round every lamp.
    for (let i = 13; i > 0; i--) { c.globalAlpha = 0.25 + 0.7 * r() ** 2; windows(c, one, r, 0.7 + 0.5 * r()); }
    c.globalAlpha = 1;
  }
}
const disc = (c: CanvasRenderingContext2D, { x, y }: Spot, r: number, ink: string): void => { c.fillStyle = ink; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
/** The same from far off: one light, in the ground it shines on. */
function lamp(c: CanvasRenderingContext2D, some: readonly Light[], at: Spot): void {
  c.globalCompositeOperation = "lighter";
  body(c, some, warms(), 2.2);
  c.strokeStyle = "rgba(255,206,150,.3)";
  for (const one of some) { c.lineWidth = Math.max(2.4, thick(one)); branch(c, one); }
  c.drawImage(glows(), at.x - 74, at.y - 74, 148, 148);
  disc(c, at, 12.5, "#ffd796");
  disc(c, at, 7.5, "#fff6e2");
}

/** The same far-off city for a board that draws itself, `wide` dots across with room for its glow: with `lit` of its `of` quarters, the last of them by itself, because that one goes out. */
export function smallCity(wide: number, lit: number, of: number): Town {
  const s = wide / (1000 + 2 * ROOM), sheet = (draw: (c: CanvasRenderingContext2D) => void): HTMLCanvasElement => { const el = Object.assign(document.createElement("canvas"), { width: Math.ceil(wide), height: Math.ceil((HIGH + 2 * ROOM) * s) }), c = el.getContext("2d")!; c.setTransform(s, 0, 0, s, ROOM * s, ROOM * s); draw(c); return el; };
  const at = lamps(of), one = (c: CanvasRenderingContext2D, q: number): void => { if (at[q] !== undefined) lamp(c, quarterOf(q), at[q]); }, goes = at[lit - 1];
  return {
    stands: sheet((c) => { dark(c, lights(), s, false); for (const q of at) { disc(c, q, 9, "#0b1216"); disc(c, q, 6, "#53656c"); } for (let q = 0; q < lit - 1; q++) one(c, q); }),
    last: sheet((c) => { one(c, lit - 1); }),
    goes: goes === undefined ? null : { x: (goes.x + ROOM) / (1000 + 2 * ROOM) - 0.5, y: (goes.y + ROOM) / (HIGH + 2 * ROOM) - 0.5 },
  };
}
const ROOM = 76;

/** A few drawings a frame: none is long, and all are done in a third of a second. */
function inTurn(jobs: (() => void)[], each: number): () => void {
  let frame = 0;
  const go = (): void => { for (const job of jobs.splice(0, each)) job(); if (jobs.length > 0) frame = requestAnimationFrame(go); };
  go();
  return () => cancelAnimationFrame(frame);
}

type Quarter = { readonly "data-lit": boolean; readonly "data-goes"?: boolean; readonly "data-comes"?: boolean; readonly "data-out"?: boolean; readonly style?: CSSProperties | undefined };
/** The city, `s` pixels for each unit of it on a page that is shown `shown` times as large, and what each of its `of` quarters does, the heart first. */
export function Quarters({ s, shown = 1, far, of, quarter, style }: { readonly s: number; readonly shown?: number; readonly far: boolean; readonly of: number; readonly quarter: (q: number) => Quarter; readonly style?: CSSProperties }): ReactNode {
  const host = useRef<HTMLDivElement>(null), near = !far;
  const sheets = useMemo(() => [round(lights(), near ? GLOWS : 60), ...Array.from({ length: of }, (_, q) => (near ? round(quarterOf(q), GLOWS) : round([...quarterOf(q), lamps(of)[q]!], 76)))], [of, near]);
  useLayoutEffect(() => {
    if (host.current === null) return;
    const fine = Math.min(2, devicePixelRatio) * shown * s, [base, ...quarters] = [...host.current.children] as HTMLCanvasElement[];
    const on = (el: HTMLCanvasElement, at: Sheet): CanvasRenderingContext2D => { el.width = Math.ceil(at.w * fine); el.height = Math.ceil(at.h * fine); const c = el.getContext("2d")!; c.setTransform(fine, 0, 0, fine, -at.x * fine, -at.y * fine); return c; };
    const ground = on(base!, sheets[0]!);
    // Where a light has gone out it can still be seen that there was one.
    return inTurn([() => { dark(ground, lights(), s, near); if (!near) for (const at of lamps(of)) { disc(ground, at, 9, "#0b1216"); disc(ground, at, 6, "#53656c"); } },
      ...quarters.map((el, q) => () => { const at = sheets[q + 1]!, c = on(el, at); if (near) lit(c, quarterOf(q), s); else lamp(c, quarterOf(q), lamps(of)[q]!); })], near ? 3 : 8);
  }, [s, shown, sheets, near, of]);
  return (
    <div ref={host} className="hf-city" aria-hidden="true" style={style}>
      {sheets.map((at, i) => { const { style, ...is } = i === 0 ? { "data-lit": true } as Quarter : quarter(i - 1); return <canvas key={i} {...is} style={{ ...style, left: at.x * s, top: at.y * s, width: at.w * s, height: at.h * s }} />; })}
    </div>
  );
}
/** In the sky of a page. `x`, `y`: its upper left corner on the page, and `w` its width there. `lit`: how many of its `of` quarters are. */
export function City({ box, x, y, w, far, lit: on, of }: { readonly box: DesignBox; readonly far: boolean; readonly x: number; readonly y: number; readonly w: number; readonly lit: number; readonly of: number }): ReactNode {
  return createPortal(<Quarters s={(w * box.scale) / 1000} far={far} of={of} quarter={(q) => ({ "data-lit": q < on })} style={{ left: x * box.scale + box.offset.x, top: y * box.scale + box.offset.y }} />, under().water);
}
