// Viviston, drawn at the size it is seen at: every light a point of its own, on the branches the city has grown from its
// heart, and as many of its quarters lit as are lit (asked for so, 2026-12-23). A quarter is a picture of its own over the
// dark city, so that it can come on by itself.

import type { ReactNode } from "react";
import { useLayoutEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { HIGH, LIGHTS } from "./city-lights.ts";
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
type Sheet = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
const quarterOf = (q: number): readonly Light[] => lights().filter((l) => l.quarter === q);
const round = (of: readonly Light[], by: number): Sheet => {
  const xs = of.map((l) => l.x), ys = of.map((l) => l.y), x = Math.min(...xs) - by, y = Math.min(...ys) - by;
  return { x, y, w: Math.max(...xs) + by - x, h: Math.max(...ys) + by - y };
};

/** One window near a light, square and small. */
function windows(c: CanvasRenderingContext2D, one: Light, r: () => number, size: number): void {
  const a = r() * 6.3, far = 1.5 + 13 * r() ** 0.8;
  c.fillRect(one.x + Math.cos(a) * far, one.y + Math.sin(a) * far * 0.85, size, size);
}

/** The city as it is without its mirrors: what it has grown, and here and there a lamp of its own. */
function dark(c: CanvasRenderingContext2D, some: readonly Light[], s: number): void {
  // From far off there is only a shadow of it.
  if (s > 0.5) body(c, some, flesh(), 1.25);
  else c.globalAlpha = 0.45;
  c.lineCap = "round";
  for (const [ink, more, up] of [["#0c141899", 1.6, 0], ["#1f2d33", 0, 0], ["#5c737638", -0.6, -0.24]] as const) {
    c.strokeStyle = ink;
    for (const one of some) { const wide = more > 0 ? thick(one) + more : more === 0 ? thick(one) : thick(one) * (1 + more); c.lineWidth = Math.max(0.34 / s, wide); c.save(); c.translate(0, up * thick(one)); branch(c, one); c.restore(); }
  }
  // Windows, some of them with a light of their own.
  const r = dealt("windows");
  for (const one of some) for (let i = s > 0.5 ? 7 : 1; i > 0; i--) {
    c.fillStyle = r() < 0.1 ? "#d99a5a88" : r() < 0.5 ? "#8fa9b244" : "#8fa9b222";
    windows(c, one, r, 0.9);
  }
}
/** One quarter with its mirror on it. */
function lit(c: CanvasRenderingContext2D, some: readonly Light[], s: number): void {
  const r = dealt(`quarter${some[0]?.quarter ?? 0}`), near = s > 0.5;
  c.globalCompositeOperation = "lighter";
  // What it shines on: the flesh of the quarter is warm with it.
  if (near) body(c, some, warms(), 1.35);
  c.lineCap = "round";
  c.strokeStyle = "rgba(255,206,150,.16)";
  for (const one of some) { c.lineWidth = Math.max(0.3 / s, thick(one) * 0.5); branch(c, one); }
  for (const one of some) {
    // From far off only the brightest are seen.
    if (!near && one.bright < 0.42) continue;
    const big = 0.5 + 1.1 * one.bright ** 1.8, wide = (near ? 6 : 4) * Math.max(big, 0.9 / s);
    c.globalAlpha = 0.35 + 0.6 * one.bright;
    c.drawImage(glows(), one.x - wide, one.y - wide, wide * 2, wide * 2);
    c.globalAlpha = 1;
    c.fillStyle = WARM[Math.floor(r() * WARM.length)]!;
    c.beginPath();
    c.arc(one.x, one.y, Math.max(0.45 / s, big), 0, 7);
    c.fill();
    // Near by there are windows round every lamp.
    for (let i = near ? 13 : 0; i > 0; i--) { c.globalAlpha = 0.25 + 0.7 * r() ** 2; windows(c, one, r, 0.7 + 0.5 * r()); }
    c.globalAlpha = 1;
  }
}

/** A few drawings a frame: none is long, and all are done in a third of a second. */
function inTurn(jobs: (() => void)[], each: number): () => void {
  let frame = 0;
  const go = (): void => { for (const job of jobs.splice(0, each)) job(); if (jobs.length > 0) frame = requestAnimationFrame(go); };
  go();
  return () => cancelAnimationFrame(frame);
}

/** `x`, `y`: its upper left corner on the page, and `w` its width there. `lit`: how many of its `of` quarters are, the heart first. */
export function City({ box, x, y, w, lit: on, of }: { readonly box: DesignBox; readonly x: number; readonly y: number; readonly w: number; readonly lit: number; readonly of: number }): ReactNode {
  const host = useRef<HTMLDivElement>(null);
  const s = (w * box.scale) / 1000;
  const sheets = useMemo(() => [round(lights(), GLOWS), ...Array.from({ length: of }, (_, q) => round(quarterOf(q), GLOWS))], [of]);
  useLayoutEffect(() => {
    if (host.current === null) return;
    const fine = Math.min(2, devicePixelRatio) * s, [base, ...quarters] = [...host.current.children] as HTMLCanvasElement[];
    const on = (el: HTMLCanvasElement, at: Sheet): CanvasRenderingContext2D => { el.width = Math.ceil(at.w * fine); el.height = Math.ceil(at.h * fine); const c = el.getContext("2d")!; c.setTransform(fine, 0, 0, fine, -at.x * fine, -at.y * fine); return c; };
    const ground = on(base!, sheets[0]!);
    return inTurn([() => dark(ground, lights(), s), ...quarters.map((el, q) => () => { const at = sheets[q + 1]!; lit(on(el, at), quarterOf(q), s); })], 3);
  }, [s, sheets]);
  return createPortal(
    <div ref={host} className="hf-city" aria-hidden="true" style={{ left: x * box.scale + box.offset.x, top: y * box.scale + box.offset.y }}>
      {sheets.map((at, i) => <canvas key={i} data-lit={i === 0 || i <= on} style={{ left: at.x * s, top: at.y * s, width: at.w * s, height: at.h * s }} />)}
    </div>, under().water);
}
