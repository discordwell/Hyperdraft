// The room a fight is in, behind everybody: its picture, or a drawn one; the night at its left edge, which gets paler the less is left of it; and
// at the right somebody asleep at a desk. Then what lies over everybody: the dark, deeper with each light of the limit that is out, and through it
// the flat cone of the lamp on his forehead, narrower and paler until it is gone.

import { useLayoutEffect, useMemo, useRef } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Asleep } from "./asleep.tsx";
import { LimitStrip } from "./light.tsx";
import { isThird, Office } from "./office.tsx";
import { INK } from "./skin.tsx";
import type { Night } from "./told.ts";
import { PICTURES, type Picture } from "./painted.ts";

/** Which room a fight is in, by its case (content/fights.ts). */
const ROOM: Readonly<Record<string, string>> = {
  first: "living", clock: "hall", puddle: "kitchen", cellar: "cellar", pantry: "kitchen", door: "hall", both: "kitchen", table: "living", parlour: "living", porch: "porch", landing: "hall",
  mat: "hall", hall: "hall", attic: "loft", web: "workshop", eaves: "loft", yard: "porch", kennel: "porch", boiler: "cellar", fireplace: "gable", window: "gable", legacy: "gable",
  mailbox: "veranda", slats: "stilts", bins: "stilts", veranda: "veranda", stilts: "stilts", boathouse: "boathouse", drawer: "galley", steps: "veranda", galley: "galley", river: "boathouse", backdoor: "galley", school: "school", lounge: "lounge", patio: "patio",
  fir: "lounge", roof: "patio", snow: "lounge", mooring: "boathouse", toys: "school", cloud: "market", lights: "market", queen: "market",
  corridor: "corridor", socket: "office", racks: "servers", shutter: "corridor", boardroom: "boardroom", jacket: "office", cuckoo: "office", lobby: "lobby", copyshop: "corridor", minutes: "boardroom", office: "office", training: "boardroom", reception: "lobby",
  sill: "boardroom", lift: "corridor", foyer: "lobby", gate: "lobby", wrapping: "lobby", debt: "atrium", bottleneck: "atrium", consensus: "atrium",
};
/**
 * `stands`: the row of a painted room that everybody stands on, as a share of its height, in front of all that stands at its wall. `pane`: the
 * window of its own that the morning comes up in, by its corners in the picture's px; `glass`: one with a painted view in it, which gets paler as a
 * whole. A drawn room has a small window at the left edge for it.
 */
type PaintedRoom = { readonly stands: number; readonly pane?: readonly (readonly [number, number])[]; readonly glass?: true };
const PAINTED: Readonly<Record<string, PaintedRoom>> = {
  living: { stands: 0.7, pane: [[664, 48], [1672, -26], [1672, 384], [664, 374]], glass: true }, kitchen: { stands: 0.78, pane: [[690, 141], [883, 141], [883, 327], [690, 327]], glass: true },
  hall: { stands: 0.775, pane: [[302, 171], [400, 190], [398, 474], [302, 466]], glass: true },
  cellar: { stands: 0.775, pane: [[88, 232], [110, 112], [138, 90], [180, 86], [228, 104], [268, 142], [284, 190], [281, 262], [204, 268]], glass: true },
  gable: { stands: 0.84, pane: [[390, 362], [390, 223], [697, 59], [965, 59], [1278, 223], [1278, 362]], glass: true }, workshop: { stands: 0.82, pane: [[599, 91], [1421, 91], [1421, 275], [599, 275]], glass: true },
  porch: { stands: 0.82, pane: [[313, 164], [1080, 164], [1080, 420], [313, 420]], glass: true },
  stilts: { stands: 0.79, pane: [[518, 207], [1137, 207], [1137, 423], [518, 423]], glass: true }, boathouse: { stands: 0.8, pane: [[0, 60], [290, 200], [360, 250], [240, 330], [240, 420], [0, 420]], glass: true },
  galley: { stands: 0.84, pane: [[1480, 110], [1672, 60], [1672, 400], [1480, 380]], glass: true }, school: { stands: 0.8, pane: [[368, 273], [1438, 273], [1438, 360], [368, 360]], glass: true },
  lounge: { stands: 0.82, pane: [[40, 200], [250, 210], [250, 500], [40, 520]], glass: true }, patio: { stands: 0.8, pane: [[620, 292], [1254, 292], [1254, 490], [620, 490]], glass: true },
  market: { stands: 0.8, pane: [[0, 170], [1180, 240], [1400, 240], [1400, 430], [0, 430]], glass: true },
  veranda: { stands: 0.85, pane: [[0, 174], [1330, 174], [1330, 522], [0, 522]], glass: true },
  lobby: { stands: 0.86, pane: [[111, 202], [1498, 202], [1498, 617], [111, 617]], glass: true },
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

/** The room a fight is in, by its backdrop. */
export const roomOf = (backdrop: string): string => ROOM[backdrop.replace("bg/", "")] ?? "living";

/** Everything behind the figures. `rect`: the stage; `feet`: the row they stand on; `apron`: where the room ends and the black under the hand begins. */
export function RoomBehind(props: { readonly backdrop: string; readonly rect: Rect; readonly feet: number; readonly apron: number; readonly night: Night; readonly u: number }) {
  const { rect, feet, apron, night } = props, w = rect.w, own = roomOf(props.backdrop);
  // A room with no picture yet is the living room, but not one that is out of doors; one of the third act is the office.
  const office = isThird(own), room = PICTURES[`room.${own}`] === undefined && own !== "porch" && !office ? "living" : own, painted = PICTURES[`room.${room}`];
  const { stands, pane, glass } = PAINTED[room] ?? { stands: 0.74 };
  const drawn = useMemo(() => (painted === undefined && !office ? drawnRoom(w / props.u, apron / props.u, Math.round(feet / props.u - 46)) : ""), [painted, office, w, apron, feet, props.u]);
  // As wide as the stage, or as much wider as fills it from its foot row down to the apron and up to the top.
  const high = painted === undefined ? 0 : Math.max((w * painted.h) / painted.w, (apron - feet) / (1 - stands), feet / stands), wide = painted === undefined ? 0 : (high * painted.w) / painted.h;
  const who = night.sleeper === null ? undefined : PICTURES[`asleep.${night.sleeper}`];
  const s = sleeperAt(rect.w, feet, props.u);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: apron, overflow: "hidden", background: INK.night }}>
      {painted !== undefined ? <img src={painted.url} alt="" style={{ position: "absolute", left: (w - wide) / 2, top: feet - high * stands, width: wide, height: high, maxWidth: "none" }} /> : office ? <Office room={own} w={Math.round(w / props.u)} h={Math.round(apron / props.u)} floor={Math.round(feet / props.u - 46)} u={props.u} up={upOf(night.night)} /> : <div style={{ width: w / props.u, height: apron / props.u, transform: `scale(${props.u})`, transformOrigin: "0 0" }} dangerouslySetInnerHTML={{ __html: drawn }} />}
      {painted === undefined ? !office && <Sky night={night.night} u={props.u} /> : pane !== undefined && <Pane night={night.night} pane={pane} glass={glass === true} of={painted} at={{ x: (w - wide) / 2, y: feet - high * stands, w: wide, h: high }} />}
      {night.sleeper !== null && (who === undefined ? <div style={{ position: "absolute", left: s.x, top: s.y }}><Asleep who={night.sleeper} u={props.u} /></div> : <Painted of={who} at={s} />)}
    </div>
  );
}

/** Somebody asleep as painted, as wide as their place, and on their screen the same ten lights as his, all out. */
function Painted({ of, at }: { readonly of: Picture; readonly at: Rect }) {
  const h = (at.w * of.h) / of.w, on = of.screen;
  return (
    <div style={{ position: "absolute", left: at.x, top: at.y + at.h - h, width: at.w, height: h }}>
      <img src={of.url} alt="" style={{ width: at.w, height: h, display: "block" }} />
      {on !== undefined && <span style={{ position: "absolute", left: (on[0] + on[2] / 2) * at.w, top: (on[1] + on[3] / 2) * h, transform: `translate(-50%, -50%) skewY(-14deg) scale(${((on[2] * at.w * 0.84) / 118).toFixed(3)}, ${((on[2] * at.w * 1.1) / 118).toFixed(3)})` }}><LimitStrip left={0} h={12} style={{ background: "none" }} /></span>}
    </div>
  );
}

/** Where somebody sleeps: at the right edge, a step behind those who fight. In the stage's px. */
export const sleeperAt = (w: number, feet: number, u: number): Rect => ({ x: w - 300 * u, y: feet - 14 - 200 * u, w: 300 * u, h: 200 * u });

/** How far the morning is up, in twenty steps, and what comes up with it: flat bands, the palest last. */
const upOf = (night: number): number => Math.round((1 - Math.max(0, Math.min(1, night))) * 20) / 20, BANDS = [INK.mid, INK.ice, INK.shade, INK.snow];

/** A window of the room's own picture: the morning comes up in it, behind its snow, or in all its view at once, which gets brighter by it and stays black where it is black. */
function Pane({ night, pane, glass, of, at }: { readonly glass: boolean; readonly night: number; readonly pane: readonly (readonly [number, number])[]; readonly of: { readonly w: number; readonly h: number }; readonly at: Rect }) {
  const v = Math.round(upOf(night) * 165), box = { position: "absolute", left: at.x, top: at.y } as const;
  if (glass) return <svg width={at.w} height={at.h} viewBox={`0 0 ${of.w} ${of.h}`} style={{ ...box, mixBlendMode: "color-dodge" }}><polygon points={pane.map((p) => p.join()).join(" ")} fill={`rgb(${v}, ${v}, ${Math.round(v * 0.9)})`} /></svg>;
  const ys = pane.map((p) => p[1]), top = Math.min(...ys), tall = Math.max(...ys) - top;
  return (
    <svg width={at.w} height={at.h} viewBox={`0 0 ${of.w} ${of.h}`} style={box}>
      <clipPath id="santa-own-sky"><polygon points={pane.map((p) => p.join()).join(" ")} /></clipPath>
      <g clipPath="url(#santa-own-sky)"><g style={{ transform: `translateY(${-upOf(night) * tall * 1.1}px)`, transition: "transform 700ms steps(8)" }}>{BANDS.map((b, i) => <rect key={b} x="0" y={top + tall * (1 + i * 0.18)} width={of.w} height={tall * (i === BANDS.length - 1 ? 1.2 : 0.19)} fill={b} />)}</g></g>
    </svg>
  );
}

/** A small window at the left edge: the sky in it, in flat bands that come up with the morning as the night runs out. */
function Sky({ night, u }: { readonly night: number; readonly u: number }) {
  const up = upOf(night), bands = [INK.sky, ...BANDS];
  return (
    <svg width={118 * u} height={176 * u} viewBox="0 0 118 176" style={{ position: "absolute", left: 26 * u, top: 88 * u }}>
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
/** The same for the room a fight is in: the red office is bright already in the one colour it is, and with as much light would be a lamp itself. */
export const litIn = (backdrop: string): string => { const own = roomOf(backdrop); return isThird(own) && PICTURES[`room.${own}`] === undefined ? "rgb(52, 46, 40)" : LIT; };
const CONE = { ms: 260, steps: 4 } as const;

/** Where the lamp on his forehead is now, in the px of what lies over everybody, and whether it burns in the picture he is drawn in. */
export type Lamp = { readonly x: number; readonly y: number; readonly burns: boolean };
/** With nobody on the move but for their breath the page draws so often, ms: eight pictures a second (art.tsx `idleEvery`), as a film drawn by hand has. */
export const REST_MS = 125;

/**
 * What lies over everybody. The cone is written on each of the page's frames, past React: it comes from his forehead wherever he is drawn, and
 * goes to a new width in a few hard steps. `lamp`: read on each frame; `still`: a page that is held, which is written once.
 */
export function Dark(props: { readonly w: number; readonly h: number; readonly lamp: () => Lamp; readonly moves: () => boolean; readonly left: number; readonly of: number; readonly out: number; readonly still: boolean; /** How bright it makes what it falls on, where that is white already. */ readonly lit?: string }) {
  const { w, h, still } = props, dark = useRef<HTMLDivElement>(null), lit = useRef<HTMLDivElement>(null), out = useRef<HTMLSpanElement>(null), now = useRef({ share: -1, at: 0, from: 0, to: 0 }), latest = useRef(props);
  latest.current = props;
  useLayoutEffect(() => {
    let frame = 0, was = "", drawn = 0;
    const draw = (): void => {
      const { left, of, lamp, moves } = latest.current, share = Math.max(0, Math.min(1, left / of)), n = now.current, t = performance.now();
      if (!still) frame = requestAnimationFrame(draw);
      if (drawn > 0 && t - drawn < REST_MS && n.to === share && n.share === share && !moves()) return;
      drawn = t;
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
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [w, h, still, props.out, ...(still ? [props.left, props.lamp] : [])]);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, overflow: "hidden", pointerEvents: "none" }}>
      <div ref={dark} style={{ position: "absolute", inset: 0, background: INK.ink }} />
      <div ref={lit} style={{ position: "absolute", inset: 0, background: props.lit ?? LIT, mixBlendMode: "color-dodge" }} />
      <span ref={out} style={{ position: "absolute", width: props.out * 2, height: props.out * 2.2, borderRadius: "50%", background: INK.grey, boxShadow: `inset -3px -3px 0 ${INK.night}`, opacity: 0 }} />
    </div>
  );
}
