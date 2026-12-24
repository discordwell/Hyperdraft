// What lives on a page that has no stage, while nobody does anything (2026-12-23, as asked): the plan's wall, the Rest room
// and the machine stood as photographs. Each thing here is a small patch laid over the painted page, and only its opacity
// and its place change, at most twelve times a second, by one clock for the whole page that stops while the page is
// hidden. The page's own clock knows none of it, so nothing waits for it. With motion off, and on a page held still for a
// picture, none of it is there and the page is as it was painted.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { lived } from "../../../packages/shell/src/app/held.ts";
import { useMoves } from "./door.tsx";
import { PLACES, placeInks } from "./skin/brush.ts";
import { PASSER, chance, lampAt, openingOf, passerAt, passerPath } from "./skin/lives.ts";

/** How a patch is now: how much of it is seen, and how far it is from its place, in px. */
type Now = { readonly seen: number; readonly x?: number; readonly y?: number };
/** A patch: where it is and what it is painted with, and how it is `t` seconds into the page. */
export type Patch = { readonly key: string; readonly style: CSSProperties; readonly at: (t: number) => Now; readonly holds?: ReactNode };

const STEP = 1000 / 12;
const all = new Set<(t: number) => void>();
let frame = 0, last = 0;
function tick(ms: number): void {
  frame = all.size > 0 ? requestAnimationFrame(tick) : 0;
  if (document.hidden || ms - last < STEP) return;
  last = ms;
  for (const paint of all) paint(lived(ms) / 1000);
}

/** Patches over a painted page, in the box they are laid in; none of them takes the pointer or is read out. */
export function Alive(props: { readonly patches: readonly Patch[]; readonly style?: CSSProperties }) {
  const moves = useMoves(), store = useStore();
  const on = moves && !store.clock.frozen();
  const el = useRef<HTMLSpanElement>(null);
  const now = useRef(props.patches);
  now.current = props.patches;
  useLayoutEffect(() => {
    const box = el.current;
    if (!on || box === null) return;
    const paint = (t: number): void => {
      now.current.forEach((patch, i) => {
        const it = box.children[i] as HTMLElement | undefined;
        if (it === undefined) return;
        const { seen, x, y } = patch.at(t);
        const opacity = seen.toFixed(2), transform = x === undefined && y === undefined ? "" : `translate(${(x ?? 0).toFixed(1)}px, ${(y ?? 0).toFixed(1)}px)`;
        if (it.style.opacity !== opacity) it.style.opacity = opacity;
        if (seen > 0 && it.style.transform !== transform) it.style.transform = transform;
      });
    };
    all.add(paint);
    if (frame === 0) frame = requestAnimationFrame(tick);
    return () => void all.delete(paint);
  }, [on]);
  if (!on) return null;
  return (
    <span ref={el} data-alive="" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", ...props.style }}>
      {props.patches.map((patch) => (
        <span key={patch.key} style={{ position: "absolute", opacity: 0, ...patch.style }}>
          {patch.holds}
        </span>
      ))}
    </span>
  );
}

/** A box `w` by `h` about a point. */
const about = (x: number, y: number, w: number, h: number): CSSProperties => ({ left: x - w / 2, top: y - h / 2, width: w, height: h });
/** A round of a colour, gone at its edge. */
const round = (color: string): string => `radial-gradient(closest-side, ${color}, transparent)`;

/** A light that goes down: the dark over what it lights, as deep as it is out. */
export const dims = (key: string, style: CSSProperties, seed: number, bad: boolean, deep = 1): Patch => ({
  key, style, at: (t) => ({ seen: Math.max(0, 1 - lampAt(seed, t, bad)) * deep }),
});

/** A bit of dust in the light: it drifts up and across its own small way, comes and goes. */
export function mote(key: string, seed: number, x: number, y: number, far: number, size: number, color: string): Patch {
  const takes = 9 + chance(seed, 1) * 8, late = chance(seed, 2) * takes, side = chance(seed, 3) - 0.5;
  return {
    key,
    style: { left: x, top: y, width: size, height: size, background: round(color) },
    at: (t) => {
      const u = ((t + late) % takes) / takes;
      return { seen: Math.sin(Math.PI * u) * 0.8, x: far * (side * u + 0.12 * Math.sin(u * 9 + seed)), y: -far * u };
    },
  };
}

/** How far down the picture the floor begins (skin/corridor.tsx), where the wall is seen again. */
const FLOOR = 0.65;
/** The cells of the wall, from its middle out: the first two on each side are all a window shows. */
const CELLS = [[-1, 0], [1, 0], [-1, 1], [1, 1]] as const;

/** An opening's sides, as soft as the wall is under the page's shade. */
const SIDES = "linear-gradient(90deg, transparent, #000 14px calc(100% - 14px), transparent)";

/** The corridor behind a page `w` by `h`, which `Corridor` paints from its middle as wide as it must be: its lamps, who goes by, and the dust. */
export function CorridorAlive(props: { readonly place: string; readonly w: number; readonly h: number }) {
  const { place, w, h } = props;
  const k = Math.max(w / 3840, h / 1080), x = (at: number): number => w / 2 + at * k, y = (at: number): number => h / 2 + (at - 540) * k;
  const { light } = placeInks(place), offices = placeInks(place) === PLACES[1];
  const floor = 1080 * FLOOR;
  const holes = CELLS.map(([side, bay]) => openingOf(place, side, bay));
  const patches: Patch[] = [];
  holes.forEach((o, i) => {
    const middle = x(o.x + o.w / 2), bad = i === 0 || i === 3;
    // The lamp over a cell lights its bars and the wall about them; in the offices it is the light of a whole room.
    const [top, wide, high] = offices ? [o.y + o.h / 2, o.w * 1.25, o.h * 1.35] : [o.y + 70, o.w * 1.7, 520];
    patches.push(dims(`lamp ${i}`, { ...about(middle, y(top), wide * k, high * k), background: round("#02060ef0 35%, #02060e90 68%") }, i + 11, bad));
    patches.push(dims(`floor ${i}`, { ...about(middle, y(2 * floor - top), wide * k, high * k * 0.8), background: round("#02060ed0 30%") }, i + 11, bad, 0.8));
  });
  for (let i = 0; i < 9; i++) patches.push(mote(`mote ${i}`, i + 3, w * chance(i, 7), h * (0.35 + 0.5 * chance(i, 8)), h * 0.16, 4 + 4 * chance(i, 9), `${light}66`));
  // Whoever goes by is as high in each, out of focus as the wall is, and seen only in the opening of the cell he is in.
  const high = holes[0]!.h * PASSER.h * k, broad = holes[0]!.h * PASSER.w * k;
  return (
    <>
      <Alive patches={patches} />
      {holes.map((o, i) => {
        const wide = o.w * k, foot = (Math.min(floor, o.y + o.h) - o.y) * k;
        const he: Patch = {
          key: "he",
          style: { left: 0, top: foot - high * 0.97, width: broad, height: high, filter: "blur(4px)", maskImage: "linear-gradient(#000 84%, transparent 97%)", WebkitMaskImage: "linear-gradient(#000 84%, transparent 97%)" },
          at: (t) => {
            const now = passerAt(5, t, holes.length);
            return now === null || now.cell !== i ? { seen: 0 } : { seen: 0.8, x: -broad + (wide + broad) * now.across, y: -now.up * high * 0.02 };
          },
          holds: <svg width={broad} height={high} style={{ display: "block" }}><path d={passerPath(broad, high)} fill="#01040a" /></svg>,
        };
        return <Alive key={i} patches={[he]} style={{ inset: "auto", left: x(o.x), top: y(o.y), width: wide, height: foot, maskImage: SIDES, WebkitMaskImage: SIDES }} />;
      })}
    </>
  );
}
