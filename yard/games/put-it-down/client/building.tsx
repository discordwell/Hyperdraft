// The map is the house, painted: thirteen floors to an act and the fourteenth over the page's upper edge, under them the street or, further up,
// the floor of the broken lift, the port beside it, and the two of them with the piano where they stand now. The stops are doors on the galleries (the shell's `RunMap` takes the presses on them;
// `signOf` is how each looks), and every way between two stops is a flight of stairs from the one door to the other.
//
// It is made of pictures (../art/map.py) and of small ones drawn here, one for each flight: a browser without a graphics card painted some of
// the flights twice, displaced, while all of them were paths of one large svg with see-through groups (12-23).

import type { CSSProperties } from "react";
import type { MapFacts } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { WaysBy } from "../../../packages/shell/src/ui/map-ways.ts";
import { FLOORS, FOR_HER, HOUSE, TO_AN_ACT, floorOf } from "../content/says.ts";
import { HIS, painted, whole } from "./art.tsx";
import { type At, FOR, KEY_W, type Plan, type Stop, type Way, rowOf, wayOf } from "./house.ts";
import type { Left } from "./parts.tsx";
import { INK } from "./skin.tsx";

/** How much of the picture of a gallery is its slab, at its foot. */
const SLAB = 17 / 235;
/** What the paintings call for and the skin has no name for: the rail, the lit edge of a step, the steps' sea blue, the side of a flight, and a flight nobody can take any more. */
const STAIR = { rail: "#2b3d56", tread: "#fbf1dc", step: "#3f8a92", side: "#cdb59c", dim: "#8b8aa8", dimSide: "#73739a" } as const;

const picture = (name: string): string | undefined => ((url) => (url === null ? undefined : `url("${url}")`))(whole(name));

/** The kinds of stop in the order in which ../art/map.py paints their signs. */
const SIGNS = ["fight", "hard", "unknown", "shop", "rest", "find", "boss"];
const DIM = "rgb(84 86 122 / 0.76)";
/** The open door shows what is behind it (12-27, ../under.md): the piano with its doily, out of the picture of that page. How wide that is in the picture, and how far in it begins, in shares. */
const ROOM = { wide: 1920 / 610, x: 510 / (1920 - 610), y: 20 / (640 - 520) } as const;
/** What is painted for an act by its own name, and what stands in for it: the first act's. */
const ofAct = (act: number, own: string, else_: string): string | undefined => (act === 1 ? undefined : picture(own)) ?? picture(else_);
/** The sky and the port beside the house, by the act's hour. */
const farOf = (act: number): string | undefined => ofAct(act, "map.far.noon", "map.far");
/** The sign of a kind of stop, filling its box; `gone`: of a door they went past. */
const signOf = (kind: string, act: number, gone = false): CSSProperties => {
  const veil = gone ? `linear-gradient(${DIM}, ${DIM}), ` : "";
  return { background: kind === "boss" ? `${veil}${ofAct(act, "map.corner", "map.lift")} 0 0 / 100% 100% no-repeat ${INK.shade}` : kind === "shop" ? `${veil}${picture("bg.room")} ${ROOM.x * 100}% ${ROOM.y * 100}% / ${ROOM.wide * 100}% auto no-repeat ${INK.shade}` : `${veil}${picture("map.signs")} ${(Math.max(0, SIGNS.indexOf(kind)) / (SIGNS.length - 1)) * 100}% 0 / ${SIGNS.length * 100}% 100% no-repeat ${INK.shade}` };
};

/** A stop's door as it stands on its gallery. What can be gone to now is larger, and framed twice, light on dark: it is told from the rest without its colour. */
export function doorOf(p: Plan, act: number, s: Stop, how: { readonly open: boolean; readonly planned: boolean }, here: boolean, /** It lies on no way by the stop that is pointed at. */ off = false): CSSProperties {
  const boss = s.kind === "boss";
  // Those that can be gone to are told by their gold. Larger besides, and with a frame of 12, they stood over the stairs that go on from them, and a stranger chose his way by guessing (12-24).
  const grown = boss ? 1.3 : how.open ? 1.04 : 1;
  const [w, h] = [Math.round(p.sign.w * (boss ? 1.1 : grown)), Math.round(p.sign.h * grown)];
  const ring = how.open ? `0 0 0 1px ${INK.lacquer}, 0 0 0 6px ${INK.lamp}, 0 0 0 8px ${INK.lacquer}` : how.planned ? `0 0 0 4px ${INK.rust}, 0 0 0 6px ${INK.ivory}` : s.been === "taken" ? `0 0 0 3px ${INK.rust}, 0 0 0 5px ${INK.lacquer}` : s.been === "passed" ? `0 0 0 2px ${STAIR.dimSide}` : `0 0 0 2px ${INK.ivory}, 0 0 0 4px ${INK.lacquer}`;
  return {
    ...signOf(s.kind, act, s.been === "passed"),
    left: p.x(s.id) - w / 2, top: p.y(rowOf(s)) - h, width: w, height: h, border: 0, borderRadius: 2, boxShadow: ring, zIndex: how.open ? 2 : 1,
    // The door they stand at is behind them.
    opacity: here ? 0 : 1,
    ...(off ? { filter: OFF } : {}),
  };
}

/** A runner lies on the stairs they can take now, on those they came by, and, thinner, on all one still comes to from a stop pointed at (12-28: which stop leads where could not be seen, for the stairs cross). */
const RUNNER: Readonly<Record<Way, readonly [ink: string, wide: number] | null>> = { open: [INK.ochre, 5], taken: [INK.rust, 5], on: [INK.ochre, 2], ahead: null, shut: null };
/** What is out of the way of the stop pointed at. */
const OFF = "brightness(.5) saturate(.5)";

/** A flight of stairs, a picture of its own: its side, its steps, the runner that lies on it, and the rail. */
function Flight(props: { readonly from: At; readonly to: At; readonly way: Way; readonly tall: number; readonly off: boolean }) {
  const { from, to, way, tall } = props;
  const dim = way === "shut";
  const [run, rise] = [Math.abs(to.x - from.x), from.y - to.y];
  const n = 9, rail = dim ? 0 : tall * 0.3, deep = tall * 0.13;
  const [m, w, h] = [8, Math.ceil(run) + 16, Math.ceil(rise + rail + deep) + 10];
  const step = (i: number): At => ({ x: m + (run * i) / n, y: h - deep - 5 - (rise * i) / n });
  const at = (p: At, dy = 0): string => `${p.x.toFixed(1)} ${(p.y + dy).toFixed(1)}`;
  let zig = `M${at(step(0))}`, risers = "", posts = "";
  for (let i = 0; i < n; i++) {
    const [a, b] = [step(i), step(i + 1)];
    zig += `V${b.y.toFixed(1)}H${b.x.toFixed(1)}`;
    risers += `M${at(a)}V${b.y.toFixed(1)}`;
    if (i % 2 === 0) posts += `M${((a.x + b.x) / 2).toFixed(1)} ${b.y.toFixed(1)}v${-rail}`;
  }
  const side = `${zig}V${(step(n).y + deep).toFixed(1)}L${at(step(0), deep)}Z`;
  const runner = RUNNER[way];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><g fill="none" stroke-linejoin="round" stroke-linecap="round">`
    + `<path d="${side}" fill="${dim ? STAIR.dimSide : STAIR.side}" stroke="${dim ? STAIR.dimSide : STAIR.rail}" stroke-width="${dim ? 0 : 2}"/>`
    + (runner === null ? `<path d="${zig}" stroke="${dim ? STAIR.dim : STAIR.tread}" stroke-width="3.5"/>${dim ? "" : `<path d="${risers}" stroke="${STAIR.step}" stroke-width="3.5" stroke-linecap="butt"/>`}`
      : `<path d="${zig}" stroke="${INK.lacquer}" stroke-width="${runner[1] + 6}"/><path d="${zig}" stroke="${INK.ivory}" stroke-width="${runner[1] + 3}"/><path d="${zig}" stroke="${runner[0]}" stroke-width="${runner[1]}"/>`)
    + (dim ? "" : `<path d="${posts}" stroke="${STAIR.rail}" stroke-width="2"/><path d="M${at(step(0), -rail)}L${at(step(n), -rail)}" stroke="${STAIR.rail}" stroke-width="3.5"/>`)
    + "</g></svg>";
  const left = Math.min(from.x, to.x) - m;
  return <img alt="" src={`data:image/svg+xml,${encodeURIComponent(svg)}`} width={w} height={h} style={{ position: "absolute", left, top: from.y - (h - deep - 5), ...(to.x < from.x ? { transform: "scaleX(-1)" } : {}), ...(props.off ? { filter: OFF } : {}) }} />;
}

/** The house behind the stops. `spent`: how much of the morning is gone, from 0 to 1, which is how far the shade has come down its front. */
export function Building(props: { readonly map: MapFacts; readonly act: number; readonly p: Plan; readonly spent: number; /** What goes by the stop that is pointed at. */ readonly by: WaysBy | null }) {
  const { map, act, p, by } = props;
  const byId = new Map(map.stops.map((s) => [s.id, s]));
  const rows = Math.max(...map.stops.map(rowOf)) + 1;
  const here = map.at === null || map.at === undefined ? null : (byId.get(map.at) ?? null);
  const high = p.tall, wide = p.right - p.left, floors = Array.from({ length: rows + 1 + p.under }, (_, i) => i - p.under);
  const fill = (style: CSSProperties): CSSProperties => ({ position: "absolute", ...style });
  return (
    <div aria-hidden="true" style={fill({ inset: 0, overflow: "hidden", background: INK.sky })}>
      {p.side > 0 && <div style={fill({ left: 0, top: 0, width: p.side + 2, height: p.h, backgroundImage: farOf(act), backgroundSize: "cover", backgroundPosition: "50% 100%" })} />}
      <div style={fill({ left: p.side, top: 0, right: 0, height: p.h, backgroundColor: INK.haze, backgroundImage: picture("map.wall"), backgroundSize: "720px 300px" })} />
      {floors.map((row) => (
        // Four galleries were painted: each floor takes the next, and begins it somewhere else.
        <div key={row} style={fill({ left: p.left, top: p.y(row) - high * (1 - SLAB), width: wide, height: high + 0.5, backgroundColor: INK.band2, backgroundImage: picture("map.floors"), backgroundSize: `auto ${high * 4}px`, backgroundPosition: `${-((floorOf(act, row) * 5) % 9) * high * 0.73}px ${-(floorOf(act, row) % 4) * high}px` })} />
      ))}
      {/* The galleries lie behind the wall's face. */}
      <div style={fill({ left: p.left, top: 0, width: wide, height: p.y(-p.under), boxShadow: "inset 9px 0 8px -4px rgb(30 26 58 / 0.55), inset -3px 0 0 rgb(255 255 255 / 0.22)" })} />
      {/* What is gone of the morning: the shade comes down the front of the house, aslant. */}
      {props.spent > 0 && <div style={fill({ left: p.side, right: 0, top: 0, height: p.h, background: `linear-gradient(174deg, rgb(52 58 118 / 0.5) ${(props.spent * 100 - 4).toFixed(1)}%, rgb(52 58 118 / 0) ${(props.spent * 100 + 3).toFixed(1)}%)` })} />}
      <div style={fill({ left: 0, right: 0, bottom: 0, height: p.h - p.y(-p.under), backgroundColor: INK.slab, backgroundImage: p.under === 0 ? picture("map.street") : undefined, backgroundSize: "auto 100%" })} />
      {p.under > 0 && <Broken p={p} />}
      {floors.map((row) => {
        // The floors' numbers, painted on the wall; the one they stand on in a square of its own.
        const now = row === (here === null ? -p.under : rowOf(here)), size = Math.min(36, p.tall * (p.side > 0 ? 0.54 : 0.4)), box = size * 1.5;
        return <span key={row} className="display" style={fill({ left: p.left - box - (p.side > 0 ? 10 : 3), width: box, top: p.y(row) - p.tall * 0.5 - size * 0.62, textAlign: "center", fontSize: size, lineHeight: 1.24, fontWeight: 700, borderRadius: 4, ...(now ? { background: INK.rust, color: INK.ivory } : { color: "#5f5148" }) })}>{floorOf(act, row)}</span>;
      })}
      {/* From the broken lift to the first doors of the act. */}
      {p.under > 0 && map.stops.filter((s) => rowOf(s) === 0).map((s) => {
        const from = liftAt(p), to = p.x(s.id), d = Math.sign(to - from) || 1;
        return <Flight key={`<${s.id}`} from={{ x: from + d * p.sign.w * 0.6, y: p.y(-1) }} to={{ x: Math.abs(to - from) > p.tall * 1.6 ? to - d * p.sign.w * 0.3 : from + d * (p.sign.w * 0.6 + p.tall), y: p.y(0) }} way={here === null ? "open" : s.been === "taken" ? "taken" : "shut"} tall={p.tall} off={by !== null && !by.there.has(s.id) && !by.on.has(s.id) && s.been !== "taken"} />;
      })}
      {(["shut", "ahead", "taken", "on", "open"] as const).flatMap((way) => map.paths.map(([a, b]) => {
        const [s, t] = [byId.get(a)!, byId.get(b)!], goes = by?.road(a, b) ?? null, is = wayOf(map, s, t);
        if ((goes === "there" ? "open" : goes === "on" ? "on" : by !== null && is === "open" ? "ahead" : is) !== way) return null;
        // From beside the one door to beside the other, and never steeper than stairs are.
        const [xa, xb] = [p.x(a), p.x(b)], far = Math.abs(xb - xa), in_ = Math.max(0, Math.min(p.sign.w * 0.42, (far - p.tall * 0.95) / 2)) * Math.sign(xb - xa);
        return <Flight key={`${a}>${b}`} from={{ x: xa + in_, y: p.y(rowOf(s)) }} to={{ x: xb - in_, y: p.y(rowOf(t)) }} way={way} tall={p.tall} off={by !== null && goes === null && is !== "taken"} />;
      }))}
    </div>
  );
}

/** Where the broken lift of the act before stands on the floor under this act's first. */
const liftAt = (p: Plan): number => p.left + (p.right - p.left) * 0.3;
/** It hangs crooked, and is dark. */
const Broken = ({ p }: { readonly p: Plan }) => {
  const w = Math.round(p.sign.w * 0.96), h = Math.round(p.sign.h * 1.06);
  return <div data-broken="" style={{ position: "absolute", left: liftAt(p) - w / 2, top: p.y(-1) - h, width: w, height: h, overflow: "hidden", borderRadius: 2, background: INK.lacquer, boxShadow: `0 0 0 2px ${STAIR.dimSide}` }}><div style={{ position: "absolute", inset: 0, ...signOf("boss", 1, true), transform: "rotate(7deg) translateY(9%)" }} /></div>;
};

/** The two of them with the piano, where they stand now; before the first floor of an act, in the street beside the house or by the broken lift. */
export function Carried(props: { readonly map: MapFacts; readonly p: Plan; /** The stop they are on their way to. */ readonly to?: string | undefined; /** How long they climb. */ readonly ms: number }) {
  const { map, p, ms } = props;
  const here = map.stops.find((s) => s.id === map.at);
  const url = whole("map.two");
  if (url === null) return null;
  const street = here === undefined && p.under === 0, h = p.tall * (street ? 1.5 : 1.16), w = (h * 466) / 276;
  // They stand a little to the side that no stair goes on from, and never before the floor's number.
  const on = here === undefined ? [] : (map.next ?? []).map((id) => Math.sign(p.x(id) - p.x(here.id)));
  const aside = on.length > 0 && on.every((d) => d === on[0]) ? -on[0]! * w * 0.26 : 0;
  const [x, foot] = here === undefined && !street ? [liftAt(p) - p.sign.w * 0.6 - w * 0.5, p.y(-1) + 4] : here === undefined ? [Math.max(w / 2 + 4, p.side - w * 0.44), p.h - 4] : [Math.min(p.right - w / 2, Math.max(p.left + w / 2, p.x(here.id) + aside)), p.y(rowOf(here)) + 4];
  const next = props.to === undefined ? undefined : map.stops.find((s) => s.id === props.to), small = p.tall * 1.16 / h;
  const by = next === undefined ? null : ([Math.min(p.right - (w * small) / 2, Math.max(p.left + (w * small) / 2, p.x(next.id))) - x, p.y(rowOf(next)) + 4 - foot] as const);
  return (
    <>
      <style>{"@keyframes pid-climb { 0%, 100% { translate: 0 0; rotate: 0deg } 30% { translate: 0 -5px; rotate: -4deg } 70% { translate: 0 -5px; rotate: 3deg } }"}</style>
      <div data-carried="" style={{ position: "absolute", left: x - w / 2, top: foot - h, width: w, height: h, zIndex: 3, pointerEvents: "none", transformOrigin: "50% 100%", transform: by === null ? "none" : `translate(${by[0]}px, ${by[1]}px) scale(${small})`, transition: by === null ? "none" : `transform ${ms}ms cubic-bezier(.4, .1, .4, 1)` }}>
        <img alt="" src={url} style={{ display: "block", width: "100%", height: "100%", ...(by === null || ms === 0 ? {} : { animation: `pid-climb ${ms / 3}ms ease-in-out 3` }) }} />
      </div>
    </>
  );
}

/** What the signs say, on the wall beside the galleries, where there is room for it. */
export function Names(props: { readonly map: MapFacts; readonly act: number; readonly p: Plan; /** On a phone they stand in the page, and the house is slid along beside them. */ readonly phone?: boolean }) {
  const { map, p, phone = false } = props;
  if (p.side === 0) return null;
  const here = SIGNS.filter((k) => map.stops.some((s) => s.kind === k));
  return (
    <div data-region="map-key" style={{ position: "absolute", ...(phone ? { right: 0, top: 48, width: KEY_W, bottom: 0, padding: "6px 6px 0 8px", boxSizing: "border-box", background: INK.haze, borderLeft: `2px solid ${INK.lacquer}`, gap: 5 } : { left: p.right + 26, top: p.y(8), gap: 10 }), display: "flex", flexDirection: "column" }}>
      {here.map((k) => <span key={k} style={{ display: "flex", alignItems: "center", gap: phone ? 6 : 12, fontSize: phone ? 12.5 : 19, lineHeight: 1.05, color: INK.lacquer }}><span aria-hidden="true" style={{ ...signOf(k, props.act), width: phone ? 27 : 48, height: phone ? 23 : 41, flex: "none", boxShadow: `0 0 0 2px ${INK.lacquer}` }} />{map.kinds[k]}</span>)}
    </div>
  );
}

/** How the whole house stands in its frame, in shares of the frame's height: the sky over it, and the street under it. */
const SMALL = { sky: 0.2, street: 0.05, wide: 0.42 } as const;
/**
 * The whole house, small, in what is empty of the strip beside the map: how far up it is, who waits up there, and where the two are now. At the top the girl on her stool with her hands on the
 * railing and no piano, under her the only window with a light in it, his; nobody is ever told whose (../under.md).
 */
export function WholeHouse(props: { readonly map: MapFacts; readonly act: number; readonly to?: string | undefined; readonly ms: number; readonly at: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } }) {
  const { map, at: { x, y, w, h } } = props, phone = useForm() === "phone", on = map.stops.find((s) => s.id === (props.to ?? map.at)), now = map.stops.find((s) => s.id === map.at);
  const tip = useTip(HOUSE(floorOf(props.act, now === undefined ? -1 : rowOf(now))));
  const high = h * (1 - SMALL.sky - SMALL.street), each = high / FLOORS, wide = Math.round(Math.min(w * 0.56, h * SMALL.wide)), left = Math.round((w - wide) / 2), foot = h * SMALL.street;
  const girl = painted("girl.forty.plays"), two = whole("map.two"), size = h * 0.115, rail = size * 0.52;
  const lamp = Math.max(9, each * 1.9), pair = Math.max(34, h * 0.19), floor = floorOf(props.act, on === undefined ? -1 : rowOf(on));
  return (
    <>
      <div {...tip} data-region="whole-house" data-floor={floor} role="img" aria-label={HOUSE(floor).line} style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", borderRadius: 3, boxShadow: `0 0 0 2px ${INK.lacquer}`, background: `${farOf(props.act)} 62% 100% / auto 118% no-repeat ${INK.sky}` }}>
        <div style={{ position: "absolute", left, bottom: foot, width: wide, height: high, background: `${picture("map.house")} 0 100% / ${wide}px ${high}px no-repeat ${INK.band2}`, boxShadow: `inset -${Math.round(wide * 0.13)}px 0 0 rgb(40 40 84 / .34), 0 0 0 1.5px ${INK.shade}` }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: foot, background: INK.slab }} />
        {/* His window, on the floor under the last. */}
        <div data-his-window="" style={{ position: "absolute", left: left + wide * 0.56 - lamp * 0.6, bottom: foot + each * (FLOORS - 1.5) - lamp / 2, width: lamp * 1.2, height: lamp, borderRadius: 1.5, background: HIS, border: `1.5px solid ${INK.lacquer}`, boxSizing: "border-box", boxShadow: `0 0 ${lamp}px ${lamp * 0.45}px ${HIS}` }} />
        {/* The last floor lies open: her stool, and the railing before her. */}
        {girl !== null && <img src={girl.url} data-girl="" alt="" draggable={false} style={{ position: "absolute", left: left + wide * 0.56 - (size * girl.w) / girl.h / 2, bottom: foot + high, height: size, width: (size * girl.w) / girl.h }} />}
        <svg aria-hidden="true" width={wide + 4} height={rail + 2} style={{ position: "absolute", left: left - 2, bottom: foot + high - 1, overflow: "visible" }}><path d={`M1 1.5H${wide + 3}${Array.from({ length: 12 }, (_, i) => `M${(2 + (i * wide) / 11).toFixed(1)} 1.5V${(rail + 1).toFixed(1)}`).join("")}`} fill="none" stroke={INK.shade} strokeWidth={1.8} /></svg>
        {two !== null && <img src={two} data-two="" alt="" draggable={false} style={{ position: "absolute", left: left + wide / 2 - pair / 2, bottom: foot + Math.max(0, floor - 1) * each, width: pair, height: (pair * 276) / 466, transition: props.ms === 0 ? undefined : `bottom ${props.ms}ms cubic-bezier(.4, .1, .4, 1)` }} />}
      </div>
      <div aria-hidden="true" data-for="" style={{ position: "absolute", left: x - (phone ? 5 : 0), top: y + h + (phone ? 4 : 6), width: w + (phone ? 10 : 0), height: (phone ? FOR.phone : FOR.desk) - 6, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", textWrap: "balance", color: INK.lacquer, fontSize: phone ? 12 : 17, lineHeight: phone ? 1.15 : 1.2, ...(phone ? { background: INK.ivory, borderRadius: 3 } : {}) }}>{FOR_HER}</div>
    </>
  );
}
/** A grand piano, painted, `w` wide. */
export const Grand = (props: { readonly w: number }) => ((url) => (url === null ? null : <img alt="" aria-hidden="true" src={url} width={props.w} height={Math.round((props.w * 162) / 339)} style={{ display: "block" }} />))(whole("map.grand"));

/** How clear the last piano that stayed here stands, and the two before it. */
const CLEAR = [1, 0.8, 0.62] as const;
/** The pianos of the last few runs, each on the floor where it was put down for good, and pointed at it says which run that was. They stand at the end of a gallery that has more room. */
export function Stayed(props: { readonly left: readonly Left[]; readonly map: MapFacts; readonly act: number; readonly p: Plan }) {
  const { map, p } = props;
  const wide = Math.round(p.tall * 1.5);
  return props.left.map((one, i) => {
    const row = one.floor - floorOf(props.act, 0);
    if (row < 0 || row >= TO_AN_ACT) return null;
    const beside = props.left.slice(0, i).filter((x) => x.floor === one.floor).length;
    const here = map.stops.filter((s) => rowOf(s) === row).map((s) => p.x(s.id));
    const onLeft = Math.min(...here) - p.left >= p.right - Math.max(...here);
    const x = [onLeft ? p.left + 4 : p.right - wide - 4, onLeft ? p.right - wide - 4 : p.left + 4, onLeft ? p.left + 4 + wide * 0.4 : p.right - wide * 1.4 - 4][beside]!;
    return <One key={one.run} says={one.says} x={x} y={p.y(row) + 3} w={wide} clear={CLEAR[i] ?? 0.62} />;
  });
}
function One(props: { readonly says: string; readonly x: number; readonly y: number; readonly w: number; readonly clear: number }) {
  const tip = useTip({ title: props.says, line: "" });
  return <span {...tip} role="img" aria-label={props.says} data-stayed="" style={{ position: "absolute", left: props.x, top: props.y - (props.w * 162) / 339, opacity: props.clear }}><Grand w={props.w} /></span>;
}
