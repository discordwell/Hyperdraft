// The room a fight is in, behind everybody: its picture, or a drawn one; the night at its left edge, which gets paler the less is left of it; and
// at the right somebody asleep at a desk. Then what lies over everybody: the dark, deeper with each light of the limit that is out, and through it
// the flat cone of the lamp on his forehead, narrower and paler until it is gone.

import { useLayoutEffect, useMemo, useRef } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Asleep } from "./asleep.tsx";
import { INK } from "./skin.tsx";
import type { Night } from "./told.ts";
import { PICTURES } from "./painted.ts";

/** Which room a fight is in, by its case (content/fights.ts). */
const ROOM: Readonly<Record<string, string>> = {
  first: "living", clock: "hall", puddle: "kitchen", cellar: "cellar", pantry: "kitchen", door: "hall", both: "kitchen", table: "living", parlour: "living", porch: "porch", landing: "hall",
  mat: "hall", hall: "hall", attic: "loft", web: "workshop", eaves: "loft", yard: "porch", kennel: "porch", boiler: "cellar", fireplace: "gable", window: "gable", legacy: "gable",
};
/** `stands`: the row of a painted room that everybody stands on, as a share of its height, in front of all that stands at its wall. The rest is where it shows the night at his back: bare wall for the small window, as shares of its picture, or a window of its own, by its corners in the picture's px. A room not named has the small one at the left edge. */
type Painted = { readonly stands: number; readonly wall?: readonly [number, number]; readonly pane?: readonly (readonly [number, number])[] };
const PAINTED: Readonly<Record<string, Painted>> = {
  living: { stands: 0.7, wall: [0.172, 0.09] }, kitchen: { stands: 0.78, wall: [0.215, 0.19] },
  loft: { stands: 0.755, pane: [[258, 101], [344, 138], [213, 327], [190, 324], [150, 312], [110, 300], [74, 291]] },
};

/** A row of roofs in snow with lit windows, `from` its first x, on `y`. */
function roofs(n: number, from: number, step: number, y: number, size: number, seed: number): string {
  return Array.from({ length: n }, (_, i) => {
    const k = ((i * 37 + seed * 17) % 11) / 11, x = from + i * step, w = size * (1.2 + k * 0.5), h = size * (0.5 + k * 0.25), wall = size * 0.75, lit = (i * 5 + seed) % 7 !== 3;
    const pane = (px: number): string => `<rect x="${px}" y="${y - wall * 0.62}" width="${size * 0.2}" height="${size * 0.3}" fill="${lit ? INK.light : INK.night}" stroke="${INK.ink}" stroke-width="2"/>`;
    return `<path d="M${x} ${y}V${y - wall}H${x + w}V${y}Z" fill="${INK.room}" stroke="${INK.ink}" stroke-width="2.500"/><path d="M${x - size * 0.16} ${y - wall}L${x + w / 2} ${y - wall - h}L${x + w + size * 0.16} ${y - wall}Z" fill="${INK.ice}" stroke="${INK.ink}" stroke-width="3" stroke-linejoin="round"/><path d="M${x + w / 2} ${y - wall - h}L${x + w + size * 0.16} ${y - wall}H${x + w * 0.62}Z" fill="${INK.mid}"/>${pane(x + w * 0.2)}${pane(x + w * 0.56)}`;
  }).join("");
}

/** A room drawn in code, till its picture is there: planks, a wide window on the street, bare boards. `floor`: where the wall ends. */
function drawnRoom(w: number, h: number, floor: number): string {
  const wx = w * 0.4, ww = w * 0.52, wy = h * 0.13, wh = floor - wy - 74, boards = Array.from({ length: 7 }, (_, i) => floor + (h - floor) * ((i + 1) / 7) ** 1.4);
  const flakes = Array.from({ length: 70 }, (_, i) => `<circle cx="${(wx + ((i * 97) % 100) * ww * 0.01).toFixed(0)}" cy="${(wy + ((i * 61 + i * i * 7) % 100) * wh * 0.01).toFixed(0)}" r="${1.4 + (i % 3) * 0.7}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="none" style="display:block">
<rect width="${w}" height="${floor}" fill="${INK.night}"/><g stroke="${INK.ink}" stroke-width="3">${Array.from({ length: Math.ceil(w / 62) }, (_, i) => `<path d="M${i * 62 + (i % 3) * 5} 0V${floor}"/>`).join("")}</g>
<path d="M0 0H${w}V${h * 0.045}H0Z" fill="${INK.ink}"/><path d="M${w * 0.3} 0L${w * 0.355} ${h * 0.045}V${floor}H${w * 0.335}V${h * 0.09}L${w * 0.27} 0Z" fill="${INK.ink}"/>
<clipPath id="santa-pane"><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}"/></clipPath><g clip-path="url(#santa-pane)"><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="${INK.sky}"/>
<path d="M${wx} ${wy + wh * 0.62}L${wx + ww * 0.14} ${wy + wh * 0.3}L${wx + ww * 0.27} ${wy + wh * 0.55}L${wx + ww * 0.42} ${wy + wh * 0.22}L${wx + ww * 0.6} ${wy + wh * 0.58}L${wx + ww * 0.77} ${wy + wh * 0.3}L${wx + ww} ${wy + wh * 0.6}V${wy + wh}H${wx}Z" fill="${INK.mid}" stroke="${INK.ink}" stroke-width="3" stroke-linejoin="round"/>
<path d="M${wx + ww * 0.42} ${wy + wh * 0.22}L${wx + ww * 0.35} ${wy + wh * 0.38}L${wx + ww * 0.43} ${wy + wh * 0.35}L${wx + ww * 0.51} ${wy + wh * 0.42}Z M${wx + ww * 0.14} ${wy + wh * 0.3}L${wx + ww * 0.09} ${wy + wh * 0.42}L${wx + ww * 0.15} ${wy + wh * 0.4}L${wx + ww * 0.19} ${wy + wh * 0.44}Z" fill="${INK.ice}"/>
${roofs(8, wx - 20, ww * 0.14, wy + wh * 0.82, wh * 0.17, 2)}${roofs(6, wx - 50, ww * 0.2, wy + wh * 1.02, wh * 0.25, 5)}<g fill="${INK.snow}">${flakes}</g></g>
<g fill="none" stroke="${INK.ink}"><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" stroke-width="14"/><path d="M${wx + ww / 4} ${wy}v${wh}M${wx + ww / 2} ${wy}v${wh}M${wx + (ww * 3) / 4} ${wy}v${wh}M${wx} ${wy + wh * 0.42}h${ww}" stroke-width="9"/></g><path d="M${wx - 16} ${wy + wh}H${wx + ww + 16}V${wy + wh + 15}H${wx - 16}Z" fill="${INK.room}" stroke="${INK.ink}" stroke-width="4"/>
<path d="M0 ${floor - 18}H${w}V${floor}H0Z" fill="${INK.ink}"/><rect y="${floor}" width="${w}" height="${h - floor}" fill="${INK.room}"/><g stroke="${INK.ink}" stroke-width="3" fill="none">${boards.map((y, i) => `<path d="M0 ${y}H${w}M${(w * ((i * 0.37 + 0.13) % 1)).toFixed(0)} ${y}V${i === 0 ? floor : boards[i - 1]}M${(w * ((i * 0.37 + 0.66) % 1)).toFixed(0)} ${y}V${i === 0 ? floor : boards[i - 1]}"/>`).join("")}</g></svg>`;
}

/** Everything behind the figures. `rect`: the stage; `feet`: the row they stand on; `apron`: where the room ends and the black under the hand begins. */
export function RoomBehind(props: { readonly backdrop: string; readonly rect: Rect; readonly feet: number; readonly apron: number; readonly night: Night; readonly u: number }) {
  const { rect, feet, apron, night } = props, w = rect.w, own = ROOM[props.backdrop.replace("bg/", "")] ?? "living";
  // A room with no picture yet is the living room, but not one that is out of doors.
  const room = PICTURES[`room.${own}`] === undefined && own !== "porch" ? "living" : own, painted = PICTURES[`room.${room}`];
  const { stands, wall, pane } = PAINTED[room] ?? { stands: 0.74 };
  const drawn = useMemo(() => (painted === undefined ? drawnRoom(w / props.u, apron / props.u, Math.round(feet / props.u - 46)) : ""), [painted, w, apron, feet, props.u]);
  // As wide as the stage, or as much wider as fills it from its foot row down to the apron and up to the top.
  const high = painted === undefined ? 0 : Math.max((w * painted.h) / painted.w, (apron - feet) / (1 - stands), feet / stands), wide = painted === undefined ? 0 : (high * painted.w) / painted.h;
  const who = night.sleeper === null ? undefined : PICTURES[`asleep.${night.sleeper}`];
  const s = sleeperAt(rect.w, feet, props.u);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: apron, overflow: "hidden", background: INK.night }}>
      {painted !== undefined ? <img src={painted.url} alt="" style={{ position: "absolute", left: (w - wide) / 2, top: feet - high * stands, width: wide, height: high, maxWidth: "none" }} /> : <div style={{ width: w / props.u, height: apron / props.u, transform: `scale(${props.u})`, transformOrigin: "0 0" }} dangerouslySetInnerHTML={{ __html: drawn }} />}
      {pane !== undefined && painted !== undefined ? <Pane night={night.night} pane={pane} of={painted} at={{ x: (w - wide) / 2, y: feet - high * stands, w: wide, h: high }} /> : <Sky night={night.night} u={props.u} x={wall === undefined || painted === undefined ? 26 * props.u : (w - wide) / 2 + wall[0] * wide} y={wall === undefined || painted === undefined ? 88 * props.u : Math.max(8, feet - high * (stands - wall[1]))} />}
      {who !== undefined ? <img src={who.url} alt="" style={{ position: "absolute", right: 0, bottom: apron - feet + 14, height: s.h, maxWidth: s.w, objectFit: "contain", objectPosition: "right bottom" }} /> : night.sleeper !== null && <div style={{ position: "absolute", left: s.x, top: s.y }}><Asleep who={night.sleeper} u={props.u} /></div>}
    </div>
  );
}

/** Where somebody sleeps: at the right edge, a step behind those who fight. In the stage's px. */
export const sleeperAt = (w: number, feet: number, u: number): Rect => ({ x: w - 300 * u, y: feet - 14 - 200 * u, w: 300 * u, h: 200 * u });

/** How far the morning is up, in twenty steps, and what comes up with it: flat bands, the palest last. */
const upOf = (night: number): number => Math.round((1 - Math.max(0, Math.min(1, night))) * 20) / 20, BANDS = [INK.mid, INK.ice, INK.shade, INK.snow];

/** A window of the room's own picture: the morning comes up in it, behind its snow. */
function Pane({ night, pane, of, at }: { readonly night: number; readonly pane: readonly (readonly [number, number])[]; readonly of: { readonly w: number; readonly h: number }; readonly at: Rect }) {
  const ys = pane.map((p) => p[1]), top = Math.min(...ys), tall = Math.max(...ys) - top;
  return (
    <svg width={at.w} height={at.h} viewBox={`0 0 ${of.w} ${of.h}`} style={{ position: "absolute", left: at.x, top: at.y }}>
      <clipPath id="santa-own-sky"><polygon points={pane.map((p) => p.join()).join(" ")} /></clipPath>
      <g clipPath="url(#santa-own-sky)"><g style={{ transform: `translateY(${-upOf(night) * tall * 1.1}px)`, transition: "transform 700ms steps(8)" }}>{BANDS.map((b, i) => <rect key={b} x="0" y={top + tall * (1 + i * 0.18)} width={of.w} height={tall * (i === BANDS.length - 1 ? 1.2 : 0.19)} fill={b} />)}</g></g>
    </svg>
  );
}

/** A small window at the left edge: the sky in it, in flat bands that come up with the morning as the night runs out. */
function Sky({ night, u, x, y }: { readonly night: number; readonly u: number; readonly x: number; readonly y: number }) {
  const up = upOf(night), bands = [INK.sky, ...BANDS];
  return (
    <svg width={118 * u} height={176 * u} viewBox="0 0 118 176" style={{ position: "absolute", left: x, top: y }}>
      <rect x="6" y="6" width="106" height="152" fill={INK.night} />
      <clipPath id="santa-sky"><rect x="6" y="6" width="106" height="152" /></clipPath>
      <g clipPath="url(#santa-sky)">
        <g style={{ transform: `translateY(${-up * 150}px)`, transition: "transform 700ms steps(8)" }}>{bands.map((b, i) => <rect key={b} x="6" y={118 + i * 30} width="106" height={i === bands.length - 1 ? 200 : 31} fill={b} />)}</g>
        <g fill={INK.snow} opacity={up > 0.45 ? 0 : 1}><circle cx="24" cy="26" r="1.800" /><circle cx="52" cy="44" r="1.500" /><circle cx="84" cy="20" r="2" /><circle cx="98" cy="58" r="1.500" /><circle cx="34" cy="70" r="1.500" /></g>
        <path d="M6 158V132L30 116L52 130V122L78 104L104 124L112 118V158Z" fill={INK.ink} />
        <path d="M6 136L30 119L52 133M52 126L78 108L104 128" fill="none" stroke={INK.ice} strokeWidth="5" />
      </g>
      <path d="M6 6H112V158H6ZM59 6V158M6 66H112" fill="none" stroke={INK.ink} strokeWidth="7" /><path d="M0 158H118V170H0Z" fill={INK.ice} stroke={INK.ink} strokeWidth="4" />
    </svg>
  );
}

/** What the lamp's light does to all it falls on: it makes it that much brighter, its red and green more than its blue, and leaves black black. Laid over it as a pale yellow it lay there like gauze (the lead, 2026-12-25). */
const LIT = "rgb(122, 100, 38)";
const CONE = { ms: 260, steps: 4 } as const;

/** Where the lamp on his forehead is now, in the px of what lies over everybody, and whether it burns in the picture he is drawn in. */
export type Lamp = { readonly x: number; readonly y: number; readonly burns: boolean };

/**
 * What lies over everybody. The cone is written on each of the page's frames, past React: it comes from his forehead wherever he is drawn, and
 * goes to a new width in a few hard steps. `lamp`: read on each frame; `still`: a page that is held, which is written once.
 */
export function Dark(props: { readonly w: number; readonly h: number; readonly lamp: () => Lamp; readonly left: number; readonly of: number; readonly out: number; readonly still: boolean }) {
  const { w, h, still } = props, dark = useRef<HTMLDivElement>(null), lit = useRef<HTMLDivElement>(null), out = useRef<HTMLSpanElement>(null), now = useRef({ share: -1, at: 0, from: 0, to: 0 }), latest = useRef(props);
  latest.current = props;
  useLayoutEffect(() => {
    let frame = 0, was = "";
    const draw = (): void => {
      const { left, of, lamp } = latest.current, share = Math.max(0, Math.min(1, left / of)), n = now.current, t = performance.now();
      if (n.share < 0 || still) now.current = { share, at: 0, from: share, to: share };
      else if (n.to !== share) now.current = { ...n, at: t, from: n.share, to: share };
      const m = now.current, k = Math.min(1, Math.ceil(((t - m.at) / CONE.ms) * CONE.steps) / CONE.steps);
      m.share = m.from + (m.to - m.from) * k;
      const { x, y, burns } = lamp(), on = m.share > 0 && burns, far = w + 60, mid = y + h * 0.2, half = 24 + h * 0.5 * m.share;
      const p = (a: number, b: number): string => `${a.toFixed(1)}px ${b.toFixed(1)}px`, cone = on ? [p(x, y), p(far, mid - half), p(far, mid + half)] : [p(0, 0), p(0, 0), p(0, 0)], said = `${m.share}|${on ? cone.join() : `${x.toFixed(1)} ${y.toFixed(1)} ${burns}`}`;
      if (said !== was && dark.current !== null && lit.current !== null) {
        was = said;
        dark.current.style.opacity = String(0.14 + 0.46 * (1 - m.share) ** 1.15);
        dark.current.style.clipPath = `polygon(evenodd, 0px 0px, ${w}px 0px, ${w}px ${h}px, 0px ${h}px, 0px 0px, ${cone.join(", ")}, ${cone[0]}, 0px 0px)`;
        lit.current.style.clipPath = `polygon(${cone.join(", ")})`;
        lit.current.style.opacity = on ? "1" : "0";
        if (out.current !== null) Object.assign(out.current.style, { left: `${x - props.out}px`, top: `${y - props.out * 1.1}px`, opacity: m.share <= 0 && burns ? "1" : "0" });
      }
      if (!still) frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [w, h, still, props.out, ...(still ? [props.left, props.lamp] : [])]);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, overflow: "hidden", pointerEvents: "none" }}>
      <div ref={dark} style={{ position: "absolute", inset: 0, background: INK.ink }} />
      <div ref={lit} style={{ position: "absolute", inset: 0, background: LIT, mixBlendMode: "color-dodge" }} />
      <span ref={out} style={{ position: "absolute", width: props.out * 2, height: props.out * 2.2, borderRadius: "50%", background: INK.grey, boxShadow: `inset -3px -3px 0 ${INK.night}`, opacity: 0 }} />
    </div>
  );
}
