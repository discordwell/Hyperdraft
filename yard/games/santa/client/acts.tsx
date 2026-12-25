// The rooms of the second and the third act till theirs are painted: one drawn in code for each act, in the manner of the painted ones (flat ink,
// black shadow, one tone in three steps). The second is green: a low wooden house in the south at night, open to the rain. The third is red: an
// office on call with the emergency light on. Neither has anything yellow in it: that is the limit's. The morning comes up behind both.

import { useMemo } from "react";
import { INK } from "./skin.tsx";

/** Which act a room belongs to, by its name (room.tsx `ROOM`). */
const SECOND = /^(veranda|stilts|boathouse|galley|school|lounge|patio|market)$/, THIRD = /^(corridor|office|servers|boardroom|lobby|atrium|deck|control)$/;
export const actOf = (room: string): 1 | 2 | 3 => (SECOND.test(room) ? 2 : THIRD.test(room) ? 3 : 1);

type Drawn = { /** The room, with a hole where one looks out. */ readonly svg: string; readonly out: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } };
const row = (n: number, f: (i: number) => string): string => Array.from({ length: n }, (_, i) => f(i)).join("");
const n1 = (v: number): string => v.toFixed(1);
/** Something that looks thrown but is the same every time, 0 to 1. */
const some = (i: number, k: number): number => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
/** Boards or tiles that run away from one: the lines across get closer to the wall, those along it meet far behind. */
const floorLines = (w: number, h: number, floor: number, step: number): string => `${row(7, (i) => `<path d="M0 ${n1(floor + (h - floor) * ((i + 1) / 7) ** 1.6)}H${w}"/>`)}${row(Math.ceil((w * 1.8) / step), (i) => { const x = -w * 0.4 + i * step; return `<path d="M${n1(w / 2 + (x - w / 2) * 0.72)} ${floor}L${n1(x)} ${h}"/>`; })}`;

const palm = (x: number, foot: number, tall: number, lean: number, ink: string): string => {
  const tx = x + lean, ty = foot - tall, frond = (dx: number, dy: number): string => `<path d="M${tx} ${ty}Q${tx + dx * 0.5} ${ty + dy - tall * 0.16} ${tx + dx} ${ty + dy + tall * 0.12}Q${tx + dx * 0.5} ${ty + dy + tall * 0.02} ${tx} ${ty + 8}Z"/>`;
  return `<g fill="${ink}" stroke="${INK.ink}" stroke-width="2.500"><path d="M${x - 9} ${foot}Q${x + lean * 0.2} ${foot - tall * 0.5} ${tx - 4} ${ty}H${tx + 5}Q${x + lean * 0.4 + 10} ${foot - tall * 0.5} ${x + 9} ${foot}Z"/>${frond(-tall * 0.5, 0)}${frond(tall * 0.5, 0)}${frond(-tall * 0.42, -tall * 0.2)}${frond(tall * 0.42, -tall * 0.2)}${frond(-tall * 0.24, tall * 0.16)}${frond(tall * 0.24, tall * 0.16)}${frond(tall * 0.06, -tall * 0.3)}</g>`;
};

/** A veranda in the rain: a net over the bed at the left, a fan under the roof, the rail, palms and a house on posts behind it. */
function green(w: number, h: number, floor: number): Drawn {
  const ox = w * 0.235, oy = h * 0.075, ow = w - ox, land = floor - 96, posts = [0.235, 0.5, 0.765, 0.99].map((f) => w * f), rail = floor - 104;
  const net = w * 0.088, hut = w * 0.6;
  return {
    out: { x: ox, y: oy, w: ow, h: land - oy },
    svg: `<clipPath id="santa-out"><rect x="${ox}" y="${oy}" width="${ow}" height="${floor - oy}"/></clipPath>
<g clip-path="url(#santa-out)">
<path d="M${ox} ${land - 60}${row(24, (i) => `Q${n1(ox + (i + 0.5) * (ow / 24))} ${n1(land - 96 - some(i, 3) * 50)} ${n1(ox + (i + 1) * (ow / 24))} ${n1(land - 58 - some(i, 5) * 20)}`)}V${land}H${ox}Z" fill="${INK.firDark}" stroke="${INK.ink}" stroke-width="3"/>
<g stroke="${INK.ink}" stroke-width="3" stroke-linejoin="round"><path d="M${hut - 74} ${land + 6}V${land - 56}M${hut + 74} ${land + 6}V${land - 56}M${hut} ${land + 6}V${land - 56}" stroke-width="9"/><path d="M${hut - 92} ${land - 54}V${land - 122}H${hut + 92}V${land - 54}Z" fill="${INK.greenNight}"/><path d="M${hut - 122} ${land - 116}L${hut - 40} ${land - 172}H${hut + 40}L${hut + 122} ${land - 116}Z" fill="${INK.firLight}"/><path d="M${hut + 10} ${land - 172}H${hut + 40}L${hut + 122} ${land - 116}H${hut + 50}Z" fill="${INK.fir}"/><path d="M${hut - 62} ${land - 104}h34v34h-34ZM${hut + 20} ${land - 104}h34v50h-34Z" fill="${INK.ink}"/></g>
<rect x="${ox}" y="${land}" width="${ow}" height="${floor - land}" fill="${INK.fir}"/><g fill="none" stroke="${INK.firLight}" stroke-width="4">${row(26, (i) => `<path d="M${n1(ox + some(i, 2) * ow)} ${n1(land + 8 + some(i, 9) * (floor - land - 12))}h${n1(26 + some(i, 4) * 60)}"/>`)}</g>
${palm(w * 0.34, land + 26, h * 0.5, 34, INK.greenNight)}${palm(w * 0.435, land + 18, h * 0.36, -22, INK.firDark)}${palm(w * 0.845, land + 26, h * 0.52, -46, INK.greenNight)}${palm(w * 0.93, land + 18, h * 0.34, 20, INK.firDark)}
<g stroke="${INK.leaf}" stroke-width="2.200" stroke-linecap="round">${row(130, (i) => { const x = ox + some(i, 1) * (ow + 60), y = oy + some(i, 7) * (floor - oy), l = 16 + some(i, 6) * 26; return `<path d="M${n1(x)} ${n1(y)}l${n1(-l * 0.34)} ${n1(l)}"/>`; })}</g></g>
<rect width="${n1(ox)}" height="${floor}" fill="${INK.firDark}"/><g stroke="${INK.ink}" stroke-width="3">${row(Math.ceil(ox / 46), (i) => `<path d="M${i * 46 + (i % 3) * 4} 0V${floor}"/>`)}</g><path d="M${n1(ox * 0.62)} ${floor}V${h * 0.16}H${ox}V${floor}Z" fill="${INK.ink}"/><g fill="${INK.fir}">${row(Math.floor((floor - h * 0.2) / 19), (i) => `<path d="M${n1(ox * 0.66)} ${n1(h * 0.195 + i * 19)}H${n1(ox * 0.95)}l-4 10H${n1(ox * 0.66 + 4)}Z"/>`)}</g>
<path d="M0 0H${w}V${n1(oy)}H0Z" fill="${INK.ink}"/><g fill="${INK.firDark}">${row(Math.ceil(w / 88), (i) => `<path d="M${i * 88 + 8} 0h44l10 ${n1(oy * 0.62)}h-60Z"/>`)}</g><g stroke="${INK.leaf}" stroke-width="3" stroke-linecap="round">${row(22, (i) => `<path d="M${n1(ox + 26 + i * (ow / 22))} ${n1(oy + 4)}v${n1(6 + some(i, 8) * 18)}"/>`)}</g>
<g stroke="${INK.ink}" stroke-width="2.500">${posts.map((x) => `<path d="M${n1(x - 12)} ${n1(oy - 4)}H${n1(x + 12)}V${floor + 4}H${n1(x - 12)}Z" fill="${INK.ink}"/><path d="M${n1(x - 8)} ${n1(oy)}h6V${floor}h-6Z" fill="${INK.firLight}" stroke="none"/><path d="M${n1(x - 12)} ${n1(oy + 52)}L${n1(x - 58)} ${n1(oy)}H${n1(x - 40)}L${n1(x - 12)} ${n1(oy + 32)}ZM${n1(x + 12)} ${n1(oy + 52)}L${n1(x + 58)} ${n1(oy)}H${n1(x + 40)}L${n1(x + 12)} ${n1(oy + 32)}Z" fill="${INK.ink}"/>`).join("")}</g>
<g stroke="${INK.ink}" stroke-width="2.500">${row(Math.floor(ow / 38), (i) => `<path d="M${n1(ox + 20 + i * 38)} ${rail}h10V${floor - 14}h-10Z" fill="${INK.fir}"/>`)}<path d="M${ox} ${rail - 10}H${w}v15H${ox}Z" fill="${INK.firLight}"/><path d="M${ox} ${rail + 1}H${w}v6H${ox}Z" fill="${INK.ink}" stroke="none"/><path d="M${ox} ${floor - 20}H${w}v11H${ox}Z" fill="${INK.fir}"/></g>
<rect y="${floor}" width="${w}" height="${h - floor}" fill="${INK.fir}"/><g fill="${INK.firLight}">${row(9, (i) => { const x = w * 0.3 + i * w * 0.082; return `<path d="M${n1(x)} ${floor + 6}h${n1(w * 0.034)}l${n1(-w * 0.05)} ${n1((h - floor) * 0.72)}h${n1(-w * 0.044)}Z"/>`; })}</g><path d="M0 ${floor}H${n1(ox * 0.95)}L${n1(ox * 0.5)} ${h}H0Z" fill="${INK.firDark}"/><path d="M0 ${floor - 4}H${w}v9H0Z" fill="${INK.ink}"/><g fill="none" stroke="${INK.ink}" stroke-width="2.600">${floorLines(w, h, floor, 104)}</g>
<g stroke="${INK.ink}" stroke-width="3" stroke-linejoin="round"><path d="M${n1(net - 130)} ${floor + 10}V${floor - 58}H${n1(net + 132)}V${floor + 10}Z" fill="${INK.ink}"/><path d="M${n1(net - 126)} ${floor - 58}Q${n1(net - 20)} ${floor - 92} ${n1(net + 128)} ${floor - 60}V${floor - 38}H${n1(net - 126)}Z" fill="${INK.leaf}"/>
<path d="M${n1(net)} 0V${n1(h * 0.1)}" fill="none" stroke-width="5"/><path d="M${n1(net - 24)} ${n1(h * 0.1)}H${n1(net + 24)}C${n1(net + 40)} ${n1(h * 0.34)} ${n1(net + 120)} ${floor - 170} ${n1(net + 146)} ${floor + 2}q-16 12 -32 0C${n1(net + 90)} ${floor - 130} ${n1(net + 50)} ${n1(h * 0.42)} ${n1(net + 6)} ${n1(h * 0.24)}C${n1(net - 30)} ${n1(h * 0.42)} ${n1(net - 70)} ${floor - 130} ${n1(net - 100)} ${floor + 2}q-20 12 -44 0C${n1(net - 116)} ${floor - 170} ${n1(net - 40)} ${n1(h * 0.34)} ${n1(net - 24)} ${n1(h * 0.1)}Z" fill="${INK.firLight}"/><g fill="none" stroke="${INK.fir}" stroke-width="3">${row(5, (i) => `<path d="M${n1(net + 6 + i * 4)} ${n1(h * 0.13)}C${n1(net + 30 + i * 5)} ${n1(h * 0.36)} ${n1(net + 82 + i * 12)} ${floor - 170} ${n1(net + 118 + i * 7)} ${floor - 6}M${n1(net - 6 - i * 4)} ${n1(h * 0.13)}C${n1(net - 30 - i * 5)} ${n1(h * 0.36)} ${n1(net - 74 - i * 12)} ${floor - 170} ${n1(net - 104 - i * 9)} ${floor - 6}"/>`)}</g><path d="M${n1(net - 30)} ${n1(h * 0.1 - 5)}h60v11h-60Z" fill="${INK.fir}"/></g>
<g stroke="${INK.ink}" stroke-width="3" stroke-linejoin="round"><path d="M${n1(w * 0.88)} 0V${n1(oy + 34)}" stroke-width="8"/><path d="M${n1(w * 0.88 - 14)} ${n1(oy + 40)}L${n1(w * 0.88 - 168)} ${n1(oy + 28)}l-10 17l164 12ZM${n1(w * 0.88 + 14)} ${n1(oy + 42)}L${n1(w * 0.88 + 152)} ${n1(oy + 16)}l16 15L${n1(w * 0.88 + 16)} ${n1(oy + 56)}ZM${n1(w * 0.88 - 8)} ${n1(oy + 50)}L${n1(w * 0.88 - 52)} ${n1(oy + 92)}h30L${n1(w * 0.88 + 10)} ${n1(oy + 54)}Z" fill="${INK.firLight}"/><path d="M${n1(w * 0.88 - 24)} ${n1(oy + 34)}h48l-8 26h-32Z" fill="${INK.firDark}"/></g>`,
  };
}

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

/** The sky behind each, and what comes up in it with the morning, the palest last. */
const SKY = { 2: [INK.greenNight, INK.fir, INK.firLight, INK.leaf, INK.snow], 3: [INK.redNight, INK.redDark, INK.red, INK.blush, INK.snow] } as const;

/** The room of an act, `w` by `h` in the measure it is drawn in, its wall down to `floor`. `up`: how far the morning is, 0 to 1. */
export function ActRoom({ act, room, w, h, floor, u, up }: { readonly act: 2 | 3; readonly room: string; readonly w: number; readonly h: number; readonly floor: number; readonly u: number; readonly up: number }) {
  // The masts are not out there any more once they have come in.
  const { svg, out } = useMemo(() => (act === 2 ? green(w, h, floor) : red(w, h, floor, room !== "atrium")), [act, room, w, h, floor]), [night, ...bands] = SKY[act];
  return (
    <svg width={w * u} height={h * u} viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
      <rect x={out.x} y={out.y} width={out.w} height={out.h} fill={night} />
      <g style={{ transform: `translateY(${-up * out.h * 1.1}px)`, transition: "transform 700ms steps(8)" }}>{bands.map((b, i) => <rect key={b} x={out.x} y={out.y + out.h * (0.86 + i * 0.2)} width={out.w} height={out.h * (i === bands.length - 1 ? 1.4 : 0.21)} fill={b} />)}</g>
      <g dangerouslySetInnerHTML={{ __html: svg }} />
    </svg>
  );
}
