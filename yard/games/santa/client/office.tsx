// The room of the third act where its own is not painted yet, drawn in code in the manner of the painted ones (flat ink, black shadow, one tone in
// three steps): an office on call with the emergency light on, in red. Nothing in it is yellow: that is the limit's. The morning comes up behind it.

import { useMemo } from "react";
import { INK } from "./skin.tsx";

/** Whether a room is one of the third act's, by its name (room.tsx `ROOM`). */
export const isThird = (room: string): boolean => /^(corridor|office|servers|boardroom|lobby|atrium)$/.test(room);

type Drawn = { /** The room, with a hole where one looks out. */ readonly svg: string; readonly out: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } };
const row = (n: number, f: (i: number) => string): string => Array.from({ length: n }, (_, i) => f(i)).join("");
const n1 = (v: number): string => v.toFixed(1);
/** Something that looks thrown but is the same every time, 0 to 1. */
const some = (i: number, k: number): number => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
/** Boards or tiles that run away from one: the lines across get closer to the wall, those along it meet far behind. */
const floorLines = (w: number, h: number, floor: number, step: number): string => `${row(7, (i) => `<path d="M0 ${n1(floor + (h - floor) * ((i + 1) / 7) ** 1.6)}H${w}"/>`)}${row(Math.ceil((w * 1.8) / step), (i) => { const x = -w * 0.4 + i * step; return `<path d="M${n1(w / 2 + (x - w / 2) * 0.72)} ${floor}L${n1(x)} ${h}"/>`; })}`;

/** An office at night with the emergency light on: racks behind glass at the left, the masts outside, the way out at the right. `masts`: they are still out there. */
function red(w: number, h: number, floor: number, masts: boolean): Drawn {
  const gx = w * 0.262, ox = w * 0.3, ow = w * 0.52, oy = h * 0.13, oh = floor - 92 - oy, lamp = { x: w * 0.9, y: h * 0.27 };
  const block = (i: number): string => {
    const x = ox + (i / 11) * ow - 14, bw = ow / 11 + 10, tall = oh * (0.28 + some(i, 3) * 0.42), y = oy + oh - tall;
    return `<path d="M${n1(x)} ${n1(oy + oh)}V${n1(y)}H${n1(x + bw)}V${n1(oy + oh)}Z" fill="${i % 2 === 0 ? INK.redNight : INK.ink}" stroke="${INK.ink}" stroke-width="3"/><g fill="${INK.redDark}">${row(12, (k) => (some(i * 13 + k, 5) < 0.4 ? `<rect x="${n1(x + 9 + (k % 3) * (bw / 3.400))}" y="${n1(y + 14 + Math.floor(k / 3) * 26)}" width="${n1(bw / 6)}" height="11"/>` : ""))}</g>`;
  };
  const mast = (f: number, tall: number): string => { const x = ox + ow * f, y = oy + oh; return `<g stroke="${INK.ink}" fill="none"><path d="M${n1(x - tall * 0.11)} ${n1(y)}L${n1(x)} ${n1(y - tall)}L${n1(x + tall * 0.11)} ${n1(y)}" stroke-width="5"/><path d="${row(5, (i) => { const a = 0.11 * (1 - i / 5.5) * tall, b = 0.11 * (1 - (i + 1) / 5.5) * tall, y0 = y - (i / 5.5) * tall, y1 = y - ((i + 1) / 5.5) * tall; return `M${n1(x - a)} ${n1(y0)}L${n1(x + b)} ${n1(y1)}M${n1(x + a)} ${n1(y0)}L${n1(x - b)} ${n1(y1)}`; })}" stroke-width="3"/></g><circle cx="${n1(x)}" cy="${n1(y - tall - 4)}" r="9" fill="${INK.red}" stroke="${INK.ink}" stroke-width="3"/>`; };
  const rack = (i: number): string => { const x = 10 + i * (gx / 4), rw = gx / 4 - 16, y = h * 0.16; return `<path d="M${n1(x)} ${floor - 16}V${n1(y)}H${n1(x + rw)}V${floor - 16}Z" fill="${INK.ink}"/><g fill="${INK.redRoom}">${row(Math.floor((floor - 30 - y) / 24), (k) => `<rect x="${n1(x + 8)}" y="${n1(y + 10 + k * 24)}" width="${n1(rw - 16)}" height="14"/>`)}</g><g fill="${INK.red}">${row(Math.floor((floor - 30 - y) / 24), (k) => (some(i * 17 + k, 2) < 0.66 ? `<rect x="${n1(x + rw - 24)}" y="${n1(y + 14 + k * 24)}" width="6" height="6"/>` : "") + (some(i * 11 + k, 4) < 0.4 ? `<rect x="${n1(x + rw - 36)}" y="${n1(y + 14 + k * 24)}" width="6" height="6"/>` : ""))}</g>`; };
  const desk = (f: number): string => { const x = w * f; return `<path d="M${n1(x)} ${floor - 58}h${n1(w * 0.12)}v10h-8V${floor}h-9V${floor - 48}h${n1(-w * 0.12 + 34)}V${floor}h-9V${floor - 48}h-8Z"/><path d="M${n1(x + 20)} ${floor - 122}h70v46h-29v12h16v6h-44v-6h16v-12h-29Z"/>`; };
  return {
    out: { x: ox, y: oy, w: ow, h: oh },
    svg: `<clipPath id="santa-out"><rect x="${n1(ox)}" y="${n1(oy)}" width="${n1(ow)}" height="${n1(oh)}"/></clipPath><g clip-path="url(#santa-out)">${masts ? [[0.1, 0.62], [0.3, 0.74], [0.52, 0.68], [0.72, 0.78], [0.91, 0.64]].map(([f, t]) => mast(f!, oh * t!)).join("") : ""}${row(11, block)}</g>
<path fill-rule="evenodd" d="M${n1(gx)} 0H${w}V${floor}H${n1(gx)}ZM${n1(ox)} ${n1(oy)}V${n1(oy + oh)}H${n1(ox + ow)}V${n1(oy)}Z" fill="${INK.redRoom}"/>
<path d="M${n1(lamp.x)} ${n1(lamp.y)}L${n1(ox + ow + 8)} ${n1(h * 0.05)}V${n1(h * 0.36)}Z" fill="${INK.red}"/><path d="M${n1(lamp.x)} ${n1(lamp.y)}L${w} ${n1(h * 0.1)}V${n1(h * 0.6)}Z" fill="${INK.redDark}"/>
<path d="M0 0H${w}V${n1(h * 0.06)}H0Z" fill="${INK.redNight}"/><g fill="${INK.ink}">${row(7, (i) => `<path d="M${n1(w * (0.03 + i * 0.145))} 0h${n1(w * 0.09)}l12 ${n1(h * 0.034)}h${n1(-w * 0.09 - 24)}Z"/>`)}<path d="M0 ${n1(h * 0.054)}H${w}v9H0Z"/></g>
<g fill="none" stroke="${INK.ink}"><rect x="${n1(ox)}" y="${n1(oy)}" width="${n1(ow)}" height="${n1(oh)}" stroke-width="13"/><path d="${row(4, (i) => `M${n1(ox + (ow * (i + 1)) / 5)} ${n1(oy)}v${n1(oh)}`)}" stroke-width="8"/></g><path d="M${n1(ox - 14)} ${n1(oy + oh)}H${n1(ox + ow + 14)}v13H${n1(ox - 14)}Z" fill="${INK.redDark}" stroke="${INK.ink}" stroke-width="3"/>
<rect width="${n1(gx)}" height="${floor}" fill="${INK.redNight}"/>${row(4, rack)}<g fill="${INK.redDark}"><path d="M${n1(gx * 0.52)} ${n1(h * 0.1)}h${n1(gx * 0.1)}L${n1(gx * 0.3)} ${floor - 16}h${n1(-gx * 0.1)}Z"/><path d="M${n1(gx * 0.68)} ${n1(h * 0.1)}h${n1(gx * 0.03)}L${n1(gx * 0.39)} ${floor - 16}h${n1(-gx * 0.03)}Z"/></g><path d="M0 ${n1(h * 0.09)}H${n1(gx)}M0 ${floor - 12}H${n1(gx)}M${n1(gx)} 0V${floor}M${n1(gx * 0.5)} ${n1(h * 0.09)}V${floor}" fill="none" stroke="${INK.ink}" stroke-width="13"/><path d="M${n1(gx - 3)} ${n1(h * 0.1)}V${floor - 18}" stroke="${INK.red}" stroke-width="3"/>
<g fill="${INK.ink}">${desk(0.34)}${desk(0.5)}${desk(0.66)}</g>
<path d="M${n1(w * 0.852)} ${floor}V${n1(h * 0.42)}H${n1(w * 0.962)}V${floor}Z" fill="${INK.redNight}" stroke="${INK.ink}" stroke-width="9"/><path d="M${n1(w * 0.872)} ${floor - 20}V${n1(h * 0.47)}h${n1(w * 0.03)}V${floor - 20}Z" fill="${INK.redDark}"/><path d="M${n1(w * 0.945)} ${floor - 100}v26" stroke="${INK.blush}" stroke-width="5"/>
<g stroke="${INK.ink}" stroke-width="3"><path d="M${n1(lamp.x - 26)} ${n1(lamp.y + 16)}h52v12h-52Z" fill="${INK.ink}"/><path d="M${n1(lamp.x - 20)} ${n1(lamp.y + 16)}V${n1(lamp.y - 4)}a20 20 0 0 1 40 0V${n1(lamp.y + 16)}Z" fill="${INK.red}"/><path d="M${n1(lamp.x - 11)} ${n1(lamp.y + 8)}V${n1(lamp.y - 2)}a11 11 0 0 1 9 -10" fill="none" stroke="${INK.snow}" stroke-width="5"/></g>
<rect y="${floor}" width="${w}" height="${h - floor}" fill="${INK.redRoom}"/><path d="M${n1(w * 0.5)} ${floor}H${w}V${n1(floor + (h - floor) * 0.62)}Z" fill="${INK.redDark}"/><path d="M0 ${floor}H${n1(gx)}L${n1(gx * 0.7)} ${h}H0Z" fill="${INK.redNight}"/><path d="M0 ${floor - 5}H${w}v10H0Z" fill="${INK.ink}"/><g fill="none" stroke="${INK.ink}" stroke-width="2.600">${floorLines(w, h, floor, 150)}</g>`,
  };
}

/** What comes up outside with the morning, the palest last. */
const BANDS = [INK.redDark, INK.red, INK.blush, INK.snow] as const;

/** The office, `w` by `h` in the measure it is drawn in, its wall down to `floor`. `up`: how far the morning is, 0 to 1. */
export function Office({ room, w, h, floor, u, up }: { readonly room: string; readonly w: number; readonly h: number; readonly floor: number; readonly u: number; readonly up: number }) {
  // The masts are not out there any more once they have come in.
  const { svg, out } = useMemo(() => red(w, h, floor, room !== "atrium"), [room, w, h, floor]);
  return (
    <svg width={w * u} height={h * u} viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
      <rect x={out.x} y={out.y} width={out.w} height={out.h} fill={INK.redNight} />
      <g style={{ transform: `translateY(${-up * out.h * 1.1}px)`, transition: "transform 700ms steps(8)" }}>{BANDS.map((b, i) => <rect key={b} x={out.x} y={out.y + out.h * (0.86 + i * 0.2)} width={out.w} height={out.h * (i === BANDS.length - 1 ? 1.4 : 0.21)} fill={b} />)}</g>
      <g dangerouslySetInnerHTML={{ __html: svg }} />
    </svg>
  );
}
