// The slope of an act as the run page shows it: the drawing of the place over the whole of the page under its bar
// (skin/slope.ts), alive; on it the shell's map of the act (packages/shell/src/ui/RunMap.tsx), whose stops and paths are
// where the player reads and presses; and Maren, at the stop she stands on. A stop pointed at comes forward, the ways that
// lead to it light up and she turns to it. How the page comes in, whole the first time and at her stop when she is back from
// it, is said by turns.ts and drawn here. Nothing waits for any of it: a stop takes a press from the first frame.

import type { CSSProperties, FocusEvent, MouseEvent, PointerEvent, ReactNode } from "react";
import { memo, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLater } from "../../../packages/shell/src/app/later.ts";
import type { ActionKey, MotionLevel, Rect } from "../../../packages/shell/src/game.ts";
import type { MapFacts, Point } from "../../../packages/shell/src/page.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { FoePicture } from "../../../packages/shell/src/ui/Foe.tsx";
import { RunMap, mapGeometry } from "../../../packages/shell/src/ui/RunMap.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { DARK_WATER } from "./ends.ts";
import { mapGlyphs, mapRows } from "./grid.tsx";
import { DEEP } from "./later.tsx";
import { usePlacesReady } from "./place.tsx";
import { ART, DEPTH_OF_ACT, THING } from "./shape.tsx";
import { comes, fixOn } from "./turns.ts";

/** The room between a stop and the next row's, at the least: a finger's stop and a gap. */
const ROW_MIN = PHONE.tap + 4;
/** The room round the map's stops, as the shell's map keeps it (RunMap `mapGeometry`: three quarters of a stop). */
const MAP_PAD = Math.ceil(PHONE.tap * 0.75);
/** The height the map's stops are drawn whole in, every row a finger apart. */
export const mapHeight = (map: MapFacts): number => (mapRows(map) - 1) * ROW_MIN + 2 * MAP_PAD;
/** The key under a map drawn with its own (the shell's RunMap `keyHeight`): one line on a wide map, two on a narrow one. */
export const keyUnder = (w: number): number => (w >= 640 ? 40 : 72);
/** Room for a scroll bar beside a map that scrolls, so nothing in it is cut at its side. */
export const SCROLL_BAR = 16;

/** How long the light takes from the shallow end of the slope to its foot, and how long a stop takes to come up in it. */
const DOWN_MS = 820;
const STOP_MS = 340;
/** How much of the map is lit as the page opens, so the stops open first are there from the first frame. */
const LIT = 0.12;
/** The stops that are places of their own act (skin/stops/), told by the map before she is there. */
const PLACES: readonly string[] = ["shop", "rest", "treasure"];
/** Where a run ended there: when the way she took begins to light, after the hunt has faded, and how long it takes to where she fell. */
const ROAD_AT = 620;
const ROAD_MS = 900;
/** How large who beat her is drawn there. */
const BEATER = { desk: 250, phone: 132 } as const;
/** The ways she did not take there; the one she did is drawn by itself, as it lights. */
const DARK = { taken: "transparent", ahead: "color-mix(in srgb, var(--paper) 16%, transparent)", open: "color-mix(in srgb, var(--paper) 16%, transparent)", shut: "color-mix(in srgb, var(--paper) 16%, transparent)" } as const;
/** How wide Maren is on the slope. */
const HER_W = { desk: 118, phone: 84 } as const;

const at = (r: Rect): CSSProperties => ({ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h });

const DRESS = `
[data-slope] [data-stop]:not([data-stop-been="passed"]) { transition: scale 170ms cubic-bezier(.3,1.6,.5,1); }
[data-slope] [data-stop]:not([data-stop-been="passed"]):is(:hover, :focus-visible) { scale: 1.2; z-index: 2; }
[data-slope] [data-stop-been="next"]:is(:hover, :focus-visible) { scale: 1.3; }
[data-slope] [data-stop-been="next"]:active { scale: 1.08; transition-duration: 60ms; }
[data-slope="alive"] [data-stop-been="next"]::before { content: ""; position: absolute; inset: -2px; border-radius: 50%; border: 3px solid var(--hot); pointer-events: none; animation: slope-calls 2400ms ease-out infinite; }
@keyframes slope-calls { from { transform: scale(1); opacity: .9; } 70%, to { transform: scale(1.75); opacity: 0; } }
[data-slope-ways] { animation: slope-lights 150ms ease-out both; }
@keyframes slope-lights { from { opacity: 0; } }
[data-mote] { animation: slope-mote 900ms cubic-bezier(.4,0,.6,1) infinite; }
@keyframes slope-mote { from { transform: translate(0, 0) scale(.5); opacity: 0; } 25% { opacity: 1; } 80% { opacity: 1; } to { transform: translate(var(--dx), var(--dy)) scale(1); opacity: 0; } }
[data-slope=""] [data-her] :is(div, img) { animation: none !important; transition: none !important; }
[data-her-turns] { transition: transform 240ms cubic-bezier(.3,1.3,.5,1); }
[data-part="waits"] { transition: scale 600ms cubic-bezier(.2,.8,.3,1), translate 600ms cubic-bezier(.2,.8,.3,1); }
[data-slope-wakes] [data-part="waits"] { scale: 1.1; translate: -46px -10px; }
[data-comes="whole"] [data-wipe] { overflow: hidden; animation: slope-down ${DOWN_MS}ms linear both; }
[data-comes="whole"] [data-wipe] > div { animation: slope-down-in ${DOWN_MS}ms linear both; }
@keyframes slope-down { from { transform: translateY(${-100 * (1 - LIT)}%); } to { transform: none; } }
@keyframes slope-down-in { from { transform: translateY(${100 * (1 - LIT)}%); } to { transform: none; } }
[data-comes="whole"] [data-edge] { animation: slope-edge ${DOWN_MS}ms linear both; }
@keyframes slope-edge { 80% { opacity: 1; } to { transform: translateY(var(--foot)); opacity: 0; } }
[data-comes="whole"] [data-stop] { animation: slope-stop ${STOP_MS}ms var(--lit) cubic-bezier(.3,1.5,.5,1) backwards; }
[data-comes="back"] [data-stop-been="next"] { animation: slope-stop ${STOP_MS}ms 220ms cubic-bezier(.3,1.5,.5,1) backwards; }
@keyframes slope-stop { from { scale: .2; opacity: 0; } 50% { opacity: 1; } }
[data-comes="whole"] [data-her] { animation: slope-she-comes 820ms 120ms cubic-bezier(.16,.8,.3,1) backwards; }
@keyframes slope-she-comes { from { transform: translate(-90px, -200px) rotate(24deg); } }
[data-comes="back"] [data-her] { animation: slope-she-is-back 380ms 80ms cubic-bezier(.2,1.3,.4,1) backwards; }
@keyframes slope-she-is-back { from { transform: scale(.3); opacity: 0; } }
[data-comes="whole"] [data-part="waits"] { animation: slope-stirs 1300ms 420ms cubic-bezier(.16,.8,.3,1) backwards; }
@keyframes slope-stirs { from { translate: 130px 36px; scale: .8; opacity: 0; } }
[data-ended] [data-stop]:not([data-stop-been="taken"]) { opacity: .2 !important; pointer-events: none; }
[data-ended] [data-stop-been="taken"] { border-color: var(--hot) !important; }
[data-ended="alive"] [data-stop-been="taken"] { animation: slope-stop ${STOP_MS}ms var(--lit) cubic-bezier(.3,1.5,.5,1) backwards; }
[data-ended="alive"] [data-road] { stroke-dasharray: 1; animation: slope-road ${ROAD_MS}ms ${ROAD_AT}ms cubic-bezier(.3,0,.6,1) backwards; }
@keyframes slope-road { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
[data-ended="alive"] [data-region="beat-by"] { animation: slope-looms 700ms ${ROAD_AT + ROAD_MS - 60}ms cubic-bezier(.16,.8,.3,1) backwards; }
@keyframes slope-looms { from { opacity: 0; scale: .7; translate: 60px 0; } }
[data-ended="alive"] [data-region="beat-by"] > :first-child { animation: slope-hangs 4200ms ease-in-out infinite alternate; }
@keyframes slope-hangs { from { translate: 5px 3px; rotate: -1.4deg; } to { translate: -7px -4px; rotate: 1.4deg; } }
[data-ended-by="boss"] [data-part="foot"] { display: none; }
`;

/** The act's place as the page's ground, alive once what draws it is here and the page moves; else the still one. */
const Water = memo(function Water(props: { readonly act: number; readonly foot: string; readonly w: number; readonly h: number; readonly still: boolean }) {
  const { act, foot, w, h } = props;
  const { it } = useLater(DEEP);
  if (props.still || it === null) return <Art artKey={ART.slope(act, foot)} w={w} h={h} />;
  const wide = it.wideFor(w, h);
  return <div data-art={ART.slope(act, foot)} data-art-status="drawn" style={{ position: "absolute", left: 0, top: 0, width: wide, height: it.HIGH, transformOrigin: "0 0", transform: `scale(${w / wide}, ${h / it.HIGH})` }} dangerouslySetInnerHTML={{ __html: it.slopeAlive(act, DEPTH_OF_ACT[act]!, foot, wide) }} />;
});

/** Maren, `w` across, as she hangs in the water. */
const Maren = memo(function Maren(props: { readonly act: number; readonly w: number }) {
  const { it } = useLater(DEEP);
  if (it === null) return null;
  const k = props.w / it.HER.w;
  return <div style={{ position: "absolute", left: 0, top: 0, width: it.HER.w, height: it.HER.h, transformOrigin: "0 0", transform: `scale(${k})` }} dangerouslySetInnerHTML={{ __html: it.herAlive(DEPTH_OF_ACT[props.act]!) }} />;
});

/** Who a run was lost to (`PgObs.beatBy`), and its name. */
export type Beater = { readonly foe: string; readonly name: string };
/** It hangs there, `size` high, its middle at `x` and its top at `y`. The shell's own (ui/Past.tsx `BeatBy`) is gone as soon as the next run is there, with the page still on the glass. */
function Waits(props: Beater & { readonly size: number; readonly x: number; readonly y: number }) {
  const tip = useTip({ title: props.name, line: "It beat you." }, { page: THING.foe(props.foe) });
  return (
    <div {...tip} role="img" aria-label={`${props.name} beat you`} data-region="beat-by" className="display" style={{ position: "absolute", left: props.x, top: props.y, translate: "-50% 0", zIndex: 3, display: "flex", flexDirection: "column", alignItems: "center", fontSize: "var(--fs-xl)", textShadow: "0 0 6px var(--ink), 0 0 6px var(--ink)" }}>
      <FoePicture foe={props.foe} px={props.size} />
      <span>{props.name}</span>
    </div>
  );
}

/** The paths on some way from one of `from` to `to`, by their two stops. */
export function waysTo(map: MapFacts, from: readonly string[], to: string): readonly (readonly [string, string])[] {
  const reach = (starts: readonly string[], a: 0 | 1, b: 0 | 1): ReadonlySet<string> => {
    const seen = new Set(starts);
    for (const id of seen) for (const path of map.paths) if (path[a] === id) seen.add(path[b]);
    return seen;
  };
  const down = reach(from, 0, 1), up = reach([to], 1, 0);
  return map.paths.filter(([a, b]) => down.has(a) && up.has(b));
}

/**
 * The slope in `rect`, which is the page under its bar: the map in `inside` where every row is a finger apart, else in a
 * box that scrolls down with the key to its marks at its foot, opened on the stops open now (or where she stands), so the
 * choice is the first thing seen. `ended`: she was beaten where she stands, by that one: all is dark but the way
 * she took and who waits at the end of it, and nothing on it is open.
 */
export function Slope(props: { readonly map: MapFacts; readonly open: Readonly<Record<string, ActionKey>>; readonly act: number; readonly foot: string; readonly rect: Rect; readonly inside: Rect; readonly level: MotionLevel; readonly ended?: { readonly by: Beater | null }; /** Her health, on her: how it is drawn about her middle. */ readonly plate?: (at: Point) => ReactNode }) {
  const { map, open, act, rect, inside, ended } = props;
  const box = useRef<HTMLDivElement>(null);
  const { it } = useLater(DEEP);
  const said = useSyncExternalStore(comes.subscribe, comes.now, comes.now);
  // What is said of the slope that comes is not for one a run ended on, which goes as it stood.
  const how = ended === undefined ? said : null;
  const [come, setCome] = useState<object | null>(null);
  const coming = how !== null && how !== come;
  useEffect(() => {
    if (!coming) return;
    const t = setTimeout(() => setCome(how), DOWN_MS + 900);
    return () => clearTimeout(t);
  }, [coming, how]);
  const [pointed, setPointed] = useState<string | null>(null);
  const [face, setFace] = useState<1 | -1>(1);

  const scrolls = inside.h < mapHeight(map);
  const w = scrolls ? inside.w - SCROLL_BAR : inside.w;
  const h = scrolls ? mapHeight(map) + (ended === undefined ? keyUnder(w) : 0) : inside.h;
  const high = scrolls ? h + 2 * (inside.y - rect.y) : rect.h;
  const left = inside.x - rect.x, top = inside.y - rect.y;
  // What is open is shut again as soon as one is pressed, while this page is still seen; where she may go from is the map's to say.
  const next = map.at === null ? map.stops.filter((s) => (s.row ?? 0) === 0).map((s) => s.id) : Object.keys(open);
  const [pressed, setPressed] = useState<string | null>(null);
  usePlacesReady(map.stops.filter((s) => next.includes(s.id) && PLACES.includes(s.kind)).map((s) => ART.stop(`${s.kind}-${act}`)), rect.w, rect.h, props.level);
  const focus = next.join(" ") || (map.at ?? "");
  useLayoutEffect(() => {
    const el = box.current;
    if (!scrolls || el === null) return;
    const stops = focus.split(" ").flatMap((id) => (id === "" ? [] : [...el.querySelectorAll<HTMLElement>(`[data-stop="${id}"]`)]));
    if (stops.length === 0) return;
    const mid = stops.reduce((n, s) => n + s.offsetTop + s.offsetHeight / 2, 0) / stops.length + top;
    el.scrollTop = Math.max(0, mid - el.clientHeight / 2);
  }, [scrolls, focus, top]);

  // The page she is back from goes away to where she is, and this one is seen from there (turns.ts).
  useLayoutEffect(() => {
    const her = how?.how === "back" ? box.current?.querySelector("[data-her]") : null;
    if (her) fixOn(her);
  }, [how]);

  const frozen = typeof document !== "undefined" && document.documentElement.dataset["frozen"] !== undefined;
  const alive = props.level !== "off" && !frozen && it !== null;
  const geo = mapGeometry(map, { w, h }, { legend: scrolls && ended === undefined, direction: "down" });
  const hers = scrolls ? HER_W.phone : HER_W.desk;
  // Before the act's first stop she hangs between the first two open to her, or beside the only one.
  const [a, b] = next.map(geo.at).sort((p, q) => p.x - q.x);
  const her = map.at !== null ? geo.at(map.at) : a === undefined ? null : { x: b === undefined ? a.x - 1.4 * hers : (a.x + b.x) / 2, y: a.y + (scrolls ? 0 : 10) };
  const to = pointed === null ? null : geo.at(pointed);
  const lean = her === null || to === null ? 0 : Math.max(-14, Math.min(24, (Math.atan2(to.y - her.y, Math.abs(to.x - her.x) + 60) * 180) / Math.PI / 2.4)) * face;
  const ways = pointed === null ? [] : waysTo(map, map.at !== null ? [map.at] : next, pointed);
  const first = pointed !== null && map.at === null && her !== null ? next.filter((id) => id === pointed || ways.some(([x]) => x === id)) : [];

  const point = (e: PointerEvent | FocusEvent) => {
    const id = (e.target as Element).closest<HTMLElement>("[data-stop]")?.dataset["stop"] ?? null;
    if (id === pointed) return;
    const s = id === null ? undefined : map.stops.find((x) => x.id === id);
    const ahead = s !== undefined && s.been === undefined && id !== map.at;
    setPointed(ahead ? id : null);
    if (ahead && her !== null && Math.abs(geo.at(id!).x - her.x) > 8) setFace(geo.at(id!).x < her.x ? -1 : 1);
  };
  // The way she took, stop by stop.
  const road = ended === undefined ? [] : map.stops.filter((s) => s.been === "taken" || s.id === map.at).sort((p, q) => (p.row ?? 0) - (q.row ?? 0)).map((s) => s.id);
  const boss = ended?.by?.foe.startsWith("hunter_boss") === true;
  const big = scrolls ? BEATER.phone : BEATER.desk;
  const lit = (id: string): number => ended === undefined ? Math.max(0, Math.round(DOWN_MS * (geo.at(id).y / h - LIT) / (1 - LIT)) + 20) : ROAD_AT + Math.round((ROAD_MS * Math.max(0, road.indexOf(id))) / Math.max(1, road.length - 1));
  const wakes = pointed !== null && map.stops.find((s) => s.id === pointed)?.row === mapRows(map) - 1;

  const page = (
    <>
      <style>{DRESS + map.stops.map((s) => `[data-slope] [data-stop="${s.id}"]{--lit:${lit(s.id)}ms}`).join("\n") + (pressed === null ? "" : `\n[data-slope] [data-stop="${pressed}"]{background:var(--hot)!important;color:var(--on-hot)!important;scale:1.3!important}`)}</style>
      <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: 0, height: high, overflow: "hidden" }}>
        <Water act={act} foot={props.foot} w={rect.w} h={high} still={!alive} />
        {/* A veil of the skin's ink, so the paths and the stops read over any of it. */}
        <div style={{ position: "absolute", inset: 0, background: ended === undefined ? "var(--ink)" : DARK_WATER, opacity: ended === undefined ? 0.26 : 0.84, ...(ended === undefined || her === null ? {} : { maskImage: `radial-gradient(circle ${2.4 * big}px at ${left + her.x}px ${top + her.y}px, rgb(0 0 0 / .2), #000)` }) }} />
        {coming && how.how === "whole" && <div data-edge="" style={{ position: "absolute", left: 0, right: 0, top: high * LIT - 170, height: 240, background: "linear-gradient(transparent, color-mix(in srgb, var(--hot) 46%, transparent) 70%, transparent)", ["--foot" as string]: `${high}px` }} />}
      </div>
      <div style={{ position: "absolute", left, top, width: w, height: h }}>
        {(ways.length > 0 || first.length > 0) && (
          <svg data-slope-ways="" key={pointed} width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
            <g stroke="var(--hot)" strokeWidth={geo.stop * 0.26} strokeLinecap="round" opacity={0.72}>
              {first.map((id) => <line key={id} x1={her!.x} y1={her!.y} x2={geo.at(id).x} y2={geo.at(id).y} />)}
              {ways.map(([p, q]) => <line key={`${p}>${q}`} x1={geo.at(p).x} y1={geo.at(p).y} x2={geo.at(q).x} y2={geo.at(q).y} />)}
            </g>
          </svg>
        )}
        {road.length > 1 && (
          <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
            {([["var(--hot)", 0.3], ["var(--paper)", 0.11]] as const).map(([stroke, k]) => (
              <polyline key={k} data-road="" pathLength={1} points={road.map((id) => `${geo.at(id).x},${geo.at(id).y}`).join(" ")} fill="none" stroke={stroke} strokeWidth={geo.stop * k} strokeLinecap="round" strokeLinejoin="round" />
            ))}
          </svg>
        )}
        <div data-wipe="" style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", inset: 0 }}>
            <RunMap map={map} open={open} w={w} h={h} glyphs={mapGlyphs()} direction="down" legend={scrolls && ended === undefined} {...(ended === undefined ? {} : { inks: DARK })} {...(it !== null || ended !== undefined ? { here: "" } : {})} />
          </div>
        </div>
        {ended?.by != null && her !== null && <Waits {...ended.by} size={big} x={her.x} y={Math.max(8 - top, Math.min(h - big * 1.05, her.y - big * 0.62))} />}
        {ended === undefined && it !== null && her !== null && (
          <>
            {alive && to !== null && open[pointed!] !== undefined && <div data-mote="" key={pointed} aria-hidden="true" style={{ position: "absolute", left: her.x - 7, top: her.y - 7, width: 14, height: 14, borderRadius: "50%", background: "radial-gradient(var(--paper), var(--hot) 60%, transparent)", pointerEvents: "none", ["--dx" as string]: `${to.x - her.x}px`, ["--dy" as string]: `${to.y - her.y}px` }} />}
            <div data-her="" style={{ position: "absolute", left: her.x - hers / 2, top: her.y - (hers * it.HER.h) / it.HER.w / 2, width: hers, height: (hers * it.HER.h) / it.HER.w, pointerEvents: "none", zIndex: 3 }}>
              <div data-her-turns="" aria-hidden="true" style={{ position: "absolute", inset: 0, transform: `rotate(${lean}deg) scaleX(${face})` }}>
                <Maren act={act} w={hers} />
              </div>
              {props.plate?.({ x: hers / 2, y: (hers * it.HER.h) / it.HER.w / 2 })}
            </div>
          </>
        )}
      </div>
    </>
  );
  const attrs = { "data-region": "slope", "data-slope": alive ? "alive" : "", ...(ended === undefined ? {} : { "data-ended": alive ? "alive" : "", ...(boss ? { "data-ended-by": "boss" } : {}) }), ...(coming ? { "data-comes": how.how } : {}), ...(wakes ? { "data-slope-wakes": "" } : {}), onPointerOver: point, onClickCapture: (e: MouseEvent) => setPressed((e.target as Element).closest<HTMLElement>('[data-stop-been="next"]')?.dataset["stop"] ?? null), onPointerLeave: () => setPointed(null), onFocus: point, onBlur: () => setPointed(null) };
  return scrolls ? (
    <div ref={box} data-scrolls="down" {...attrs} style={{ ...at(rect), overflowX: "hidden", overflowY: "auto", overscrollBehavior: "contain" }}>
      {page}
    </div>
  ) : (
    <div ref={box} {...attrs} style={{ ...at(rect), overflow: "hidden" }}>
      {page}
    </div>
  );
}
