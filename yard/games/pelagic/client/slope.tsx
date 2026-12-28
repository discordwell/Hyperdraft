// The slope of an act as the run page shows it: the drawing of the place over the whole of the page under its bar
// (skin/slope.ts), alive; on it the map of the act, what lives at each stop and the currents between them (map.tsx); and
// Maren, at the stop she stands on. A stop pointed at comes forward, the currents that lead to it light up, those that go on
// from it stay as they are and all the rest sinks back (map-ways.ts), and she turns to it. How the page comes in, whole the first time and at her stop when she is back from
// it, is said by turns.ts and drawn here. Nothing waits for any of it: a stop takes a press from the first frame.

import type { CSSProperties, FocusEvent, MouseEvent, PointerEvent, ReactNode } from "react";
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useLater } from "../../../packages/shell/src/app/later.ts";
import { inputKind } from "../../../packages/shell/src/app/input.ts";
import type { ActionKey, MotionLevel, Rect } from "../../../packages/shell/src/game.ts";
import type { MapFacts } from "../../../packages/shell/src/page.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { lastPress } from "../../../packages/shell/src/ui/click.ts";
import { waysBy } from "../../../packages/shell/src/ui/map-ways.ts";
import { DARK_WATER } from "./ends.ts";
import { mapRows } from "./grid.tsx";
import { type Beater, Fell, type Own, lowEnough } from "./hers.tsx";
import { DRAWINGS, type Drawings } from "./later.tsx";
import { cornerRoom } from "./frame.ts";
import { SeaKey, SeaMap, currentsOf, livesOf, thread } from "./map.tsx";
import { type Point, along, bent, chartOf, highOf, waitsAt } from "./map-lie.ts";
import { usePlacesReady } from "./place.tsx";
import { fewByFew, inTurn, picturesIn } from "./ready.ts";
import { HIGH, WHALE_LIES } from "../skin/foot-at.ts";
import { ART, DEPTH_OF_ACT } from "./shape.tsx";
import { comes, fixOn, swimsBy } from "./turns.ts";

/** The room between a stop and the next row's, at the least: a finger's stop and a gap. */
const ROW_MIN = PHONE.tap + 4;
/** The least height a map's stops are drawn whole in, a finger apart; in less it scrolls. */
export const mapHeight = (map: MapFacts): number => mapRows(map) * ROW_MIN;
/** Room for a scroll bar beside a map that scrolls, so nothing in it is cut at its side. */
export const SCROLL_BAR = 16;

/** How long the light takes from the shallow end of the slope to its foot, and how long a stop takes to come up in it. */
const DOWN_MS = 820;
const STOP_MS = 340;
/** How much of the map is lit as the page opens, so the stops open first are there from the first frame. */
const LIT = 0.12;
/** The stops that are places of their own act (skin/stops/), told by the map before she is there. */
const PLACES: readonly string[] = ["shop", "rest", "whale", "treasure"];
/** Where a run ended there: when the way she took begins to light, after the hunt has faded, and how long it takes to where she fell. */
const ROAD_AT = 620;
const ROAD_MS = 900;
/** The room of the key under a phone's map. */
const KEY_H = 74;
/** What UNDO takes of that row on a phone (undo.tsx `roadUndo`): the last of the key's words lay under it (by hand, 2026-12-27). */
const PHONE_UNDO = 104 + PHONE.edge + 6;
/** How far round her the dark is thinner there. */
const SEEN = { desk: 600, phone: 320 } as const;
/** How wide Maren is on the slope. */
export const HER_W = { desk: 118, phone: 84 } as const;

const at = (r: Rect): CSSProperties => ({ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h });

const DRESS = `
[data-slope=""] [data-her] :is(div, img) { animation: none !important; transition: none !important; }
[data-her-turns] { transition: transform 240ms cubic-bezier(.3,1.3,.5,1); }
[data-part="waits"] { transition: scale 600ms cubic-bezier(.2,.8,.3,1), translate 600ms cubic-bezier(.2,.8,.3,1); }
[data-slope-wakes] [data-part="waits"] { scale: 1.1; translate: -46px -10px; }
[data-part="whale"] { translate: 0 var(--whale-at); rotate: var(--whale-turn); }
[data-slope="alive"]:not([data-ended]) [data-part="whale"] { animation: slope-sinks 5200ms 300ms cubic-bezier(.2,.5,.3,1) backwards; }
@keyframes slope-sinks { from { translate: 0 var(--whale-was); } }
[data-comes="whole"] [data-wipe] { overflow: hidden; animation: slope-down ${DOWN_MS}ms linear both; }
[data-comes="whole"] [data-wipe] > div { animation: slope-down-in ${DOWN_MS}ms linear both; }
@keyframes slope-down { from { transform: translateY(${-100 * (1 - LIT)}%); } to { transform: none; } }
@keyframes slope-down-in { from { transform: translateY(${100 * (1 - LIT)}%); } to { transform: none; } }
[data-comes="whole"] [data-edge] { animation: slope-edge ${DOWN_MS}ms linear both; }
@keyframes slope-edge { 80% { opacity: 1; } to { transform: translateY(var(--foot)); opacity: 0; } }
[data-comes="whole"] [data-lives] { animation: slope-stop ${STOP_MS}ms var(--lit) cubic-bezier(.3,1.5,.5,1) backwards; }
[data-comes="back"] [data-lives-how="next"] { animation: slope-stop ${STOP_MS}ms 220ms cubic-bezier(.3,1.5,.5,1) backwards; }
@keyframes slope-stop { from { scale: .2; opacity: 0; } 50% { opacity: 1; } }
[data-comes="whole"] [data-her] { animation: slope-she-comes 820ms 120ms cubic-bezier(.16,.8,.3,1) backwards; }
@keyframes slope-she-comes { from { transform: translate(-90px, -200px) rotate(24deg); } }
[data-comes="back"] [data-her] { animation: slope-she-is-back 380ms 80ms cubic-bezier(.2,1.3,.4,1) backwards; }
@keyframes slope-she-is-back { from { transform: scale(.3); opacity: 0; } }
[data-comes="whole"] [data-part="waits"] { animation: slope-stirs 1300ms 420ms cubic-bezier(.16,.8,.3,1) backwards; }
@keyframes slope-stirs { from { translate: 130px 36px; scale: .8; opacity: 0; } }
:root:not([data-input="keys"]) [data-slope] [data-stop-kind="last"]:hover { outline: none; }
[data-ended] [data-stop]:not([data-stop-been="taken"]) { pointer-events: none; }
[data-ended] [data-lives]:not([data-lives-how="taken"]) { opacity: .16; }
[data-ended] [data-lives-how="taken"] { opacity: 1; }
[data-ended="alive"] [data-lives-how="taken"] { animation: slope-stop ${STOP_MS}ms var(--lit) cubic-bezier(.3,1.5,.5,1) backwards; }
[data-ended="alive"] [data-road] { stroke-dasharray: 1; animation: slope-road ${ROAD_MS}ms ${ROAD_AT}ms cubic-bezier(.3,0,.6,1) backwards; }
@keyframes slope-road { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
[data-ended-by="boss"] [data-part="foot"], [data-ended-by="boss"]:not([data-ended-act="3"]) [data-part="whale"] { display: none; }
[data-ended=""][data-ended-by="boss"] [data-art] * { animation: none !important; }
`;

/** The act's place as the page's ground, alive once what draws it is here and the page moves; else the still one. */
const Water = memo(function Water(props: { readonly act: number; readonly foot: string; readonly w: number; readonly h: number; readonly still: boolean }) {
  const { act, foot, w, h } = props;
  const { it } = useLater(DRAWINGS);
  if (props.still || it === null) return <Art artKey={ART.slope(act, foot)} w={w} h={h} />;
  const wide = it.wideFor(w, h);
  return <div data-art={ART.slope(act, foot)} data-art-status="drawn" style={{ position: "absolute", left: 0, top: 0, width: wide, height: it.HIGH, transformOrigin: "0 0", transform: `scale(${w / wide}, ${h / it.HIGH})` }} dangerouslySetInnerHTML={{ __html: it.slopeAlive(act, DEPTH_OF_ACT[act]!, foot, wide) }} />;
});

/** Maren, `w` across, as she hangs in the water. */
export const Maren = memo(function Maren(props: { readonly act: number; readonly w: number; readonly lost: number }) {
  const { it } = useLater(DRAWINGS);
  if (it === null) return null;
  const k = props.w / it.HER.w;
  return <div style={{ position: "absolute", left: 0, top: 0, width: it.HER.w, height: it.HER.h, transformOrigin: "0 0", transform: `scale(${k})` }} dangerouslySetInnerHTML={{ __html: it.herAlive(DEPTH_OF_ACT[props.act]!, props.lost) }} />;
});

/** A run that ended there: who beat her, her gang, the places on the page that are something else's, and what a press on her or on one of hers does. */
type Ended = { readonly by: Beater | null; readonly gang: readonly Own[]; readonly keep: readonly Rect[]; readonly onOpen: () => void };

/**
 * How deep the dead whale has sunk, of the slope's height, with her at `row` (-1 before the first): always deeper than she
 * is, and out of sight below an act's foot by its end. In the last act she lies there from the first stop on: the picture that
 * act begins on has her on the bottom already, and on the map after it she sank again (a stranger, 2026-12-27).
 */
export const whaleAt = (act: number, row: number, rows: number): number => act === 3 ? WHALE_LIES / HIGH : Math.min(1.12, 0.36 + (0.7 * (row + 1)) / Math.max(1, rows - 1));
/** The same as the drawing takes it, from where it is drawn. */
const sunk = (act: number, row: number, rows: number): string => `${Math.round(whaleAt(act, row, rows) * HIGH - WHALE_LIES)}px`;

/** How the slope lies in `rect`, with its map `inside`: over all of the page, or in a box that scrolls where the rows would lie closer than a finger; `w` by `h` its map, and `high` all of it. */
function laying(map: MapFacts, rect: Rect, inside: Rect, ended = false) {
  const scrolls = inside.h < mapHeight(map), laid = scrolls ? "phone" : "desk";
  const w = scrolls ? rect.w - SCROLL_BAR : rect.w;
  const h = scrolls ? highOf(laid) : 2 * (inside.y - rect.y) + inside.h;
  // Under a phone's stands the key; under where she fell at the foot of it there is room for those who come.
  return { scrolls, laid, w, h, high: Math.max(h, rect.h) + (!scrolls ? 0 : ended ? 0.36 * rect.h : KEY_H) } as const;
}

/** How far across the page she lies who was beaten at the stop she is at; null for one beaten at none. */
export function fellAcross(map: MapFacts, act: number, rect: Rect, inside: Rect): number | null {
  const { laid, w, h } = laying(map, rect, inside, true);
  return map.at === null ? null : rect.x + chartOf(map, act, { w, h }, laid).at(map.at).x;
}

/** The slope she goes back to from the stop she is at, in `rect`; `losts`: how much of her arms may be without strength by then. */
export type Ahead = { readonly map: MapFacts; readonly act: number; readonly foot: string; readonly rect: Rect; readonly level: MotionLevel; readonly losts: readonly number[] };
/** Pictures of it that are drawn together, by all that they hang on. */
type Part = readonly [name: string, pictures: () => readonly string[]];
/** All its pictures, and those of her, whose drawing takes some frames' time. */
export function partsAhead(it: Drawings, { map, act, foot, rect, level, losts }: Ahead): { readonly all: readonly Part[]; readonly her: readonly Part[] } {
  const depth = DEPTH_OF_ACT[act]!, { laid, w, h, high } = laying(map, rect, rect), wide = it.wideFor(rect.w, high);
  const next = map.paths.flatMap(([a, b]) => (a === map.at ? [b] : []));
  return {
    all: [
      ...(level === "off" ? [] : [[`water ${act} ${foot} ${wide}`, () => picturesIn(it.slopeAlive(act, depth, foot, wide))] as const]),
      [`lives ${act} ${map.stops.map((s) => s.id + s.kind).join(" ")}`, () => livesOf(it, map, act)],
      [`currents ${w} ${h} ${JSON.stringify(map)}`, () => [currentsOf(map, chartOf(map, act, { w, h }, laid), next)]],
    ],
    her: losts.map((lost) => [`her ${act} ${lost}`, () => picturesIn(it.herAlive(depth, lost))]),
  };
}
const ready = new Map<string, readonly HTMLImageElement[]>();
/**
 * Has that slope drawn, and all its pictures read and kept: the page turns in one step, and a browser that had let go of
 * them read them all again in it (2026-12-23: 150 ms and more, where one that had kept them took 40).
 */
export function useSlopeReady(o: Ahead | null): void {
  const { it } = useLater(DRAWINGS);
  const asked = JSON.stringify(o);
  useEffect(() => {
    const slope = JSON.parse(asked) as Ahead | null;
    if (it === null || slope === null) return;
    const { all, her } = partsAhead(it, slope), names = [...all, ...her].map(([name]) => name);
    for (const old of ready.keys()) if (!names.includes(old)) ready.delete(old);
    const made = (some: readonly Part[]) => some.filter(([name]) => !ready.has(name)).map(([name, pictures]) => () => fewByFew(pictures(), (kept) => ready.set(name, kept)));
    return inTurn(made(all), made(her));
  }, [asked, it]);
}

/**
 * The slope in `rect`, which is the page under its bar: the map in `inside` where every row is a finger apart, else in a
 * box that scrolls down with the key to its marks at its foot, opened on the stops open now (or where she stands), so the
 * choice is the first thing seen. `ended`: she was beaten where she stands: all is dark but the way she took and who is at
 * the end of it (hers.tsx `Fell`), and nothing on it is open.
 */
export function Slope(props: { readonly map: MapFacts; readonly open: Readonly<Record<string, ActionKey>>; readonly act: number; readonly foot: string; readonly rect: Rect; readonly inside: Rect; readonly level: MotionLevel; /** It lies over another page: the ways on are the map's own to say, and none is taken from it. */ readonly looked?: boolean; /** Whether the key to its marks stands on it. */ readonly keyed?: boolean; /** How much of her arms is without strength (bar.tsx `lostNow`). */ readonly lost?: number; readonly ended?: Ended; /** Her health, on her: how it is drawn about her middle. */ readonly plate?: (at: Point) => ReactNode }) {
  const { map, open, act, rect, inside, ended, looked = false, keyed = true } = props;
  const box = useRef<HTMLDivElement>(null);
  const { it } = useLater(DRAWINGS);
  const said = useSyncExternalStore(comes.subscribe, comes.now, comes.now);
  // What is said of the slope that comes is not for one a run ended on, which goes as it stood.
  const how = ended === undefined && !looked ? said : null;
  const [come, setCome] = useState<object | null>(null);
  const coming = how !== null && how !== come;
  useEffect(() => {
    if (!coming) return;
    const t = setTimeout(() => setCome(how), DOWN_MS + 900);
    return () => clearTimeout(t);
  }, [coming, how]);
  const [pointed, setPointed] = useState<string | null>(null);
  const [face, setFace] = useState<1 | -1>(1);

  const { scrolls, laid, w, h, high } = laying(map, rect, inside, ended !== undefined);
  const chart = useMemo(() => chartOf(map, act, { w, h }, laid), [map, act, w, h, laid]);
  // What is open is shut again as soon as one is pressed, while this page is still seen; where she may go from is the map's to say.
  const next = map.at === null ? map.stops.filter((s) => (s.row ?? 0) === 0).map((s) => s.id) : looked ? (map.next ?? []) : Object.keys(open);
  const [pressed, setPressed] = useState<string | null>(null);
  usePlacesReady(map.stops.filter((s) => next.includes(s.id) && PLACES.includes(s.kind)).map((s) => ART.stop(`${s.kind}-${act}`)), rect.w, rect.h, props.level, props.lost ?? 0);
  const focus = next.join(" ") || (map.at ?? "");
  useLayoutEffect(() => {
    const el = box.current;
    if (!scrolls || el === null) return;
    const stops = focus.split(" ").flatMap((id) => (id === "" ? [] : [...el.querySelectorAll<HTMLElement>(`[data-stop="${id}"]`)]));
    if (stops.length === 0) return;
    const mid = stops.reduce((n, s) => n + s.offsetTop + s.offsetHeight / 2, 0) / stops.length;
    el.scrollTop = Math.max(0, mid - el.clientHeight / 2);
  }, [scrolls, focus]);

  // The page she is back from goes away to where she is, and this one is seen from there (turns.ts).
  useLayoutEffect(() => {
    const her = how?.how === "back" ? box.current?.querySelector("[data-her]") : null;
    if (her) fixOn(her);
  }, [how]);

  const frozen = typeof document !== "undefined" && document.documentElement.dataset["frozen"] !== undefined;
  const alive = props.level !== "off" && !frozen && it !== null;
  const hers = scrolls ? HER_W.phone : HER_W.desk;
  const stop = map.at === null ? null : chart.at(map.at);
  const waits = useMemo(() => (map.at === null && next.length > 0 ? waitsAt(map, chart, next, hers) : null), [map, chart, hers]);
  const her = stop === null ? waits : ended === undefined ? stop : { x: stop.x, y: Math.max(stop.y, lowEnough(scrolls ? "phone" : "desk")) };
  // Her health hangs under her, but over her where a stop open to her lies close beneath: it hid that one and its way.
  const closeUnder = her !== null && her.y > 90 && next.some((id) => { const p = chart.at(id); return Math.abs(p.x - her.x) < 95 && p.y > her.y && p.y - her.y < 96; });
  const to = pointed === null ? null : chart.at(pointed);
  const lean = her === null || to === null ? 0 : Math.max(-14, Math.min(24, (Math.atan2(to.y - her.y, Math.abs(to.x - her.x) + 60) * 180) / Math.PI / 2.4)) * face;
  const by = useMemo(() => (pointed === null ? null : waysBy(map, pointed)), [map, pointed]);
  const ways = map.paths.filter(([a, b]) => by?.road(a, b) === "there"), first = by !== null && map.at === null && her !== null ? next.filter((id) => by.there.has(id)) : [];
  const lit = useMemo(() => [...first.map((id) => bent(her!, chart.at(id))), ...ways.map(([p, q]) => chart.way(p, q))], [pointed, chart, map, focus]);
  /** She goes down the current to the one pressed (turns.ts), in the window's px. */
  const pressing = (e: MouseEvent): void => {
    if (looked) return;
    const id = (e.target as Element).closest<HTMLElement>('[data-stop-been="next"]')?.dataset["stop"] ?? null;
    setPressed(id);
    const on = box.current?.querySelector<HTMLElement>("[data-sea-map]");
    if (id === null || her === null || on == null) return;
    const r = on.getBoundingClientRect(), k = r.width / on.offsetWidth || 1, way = map.at === null ? bent(her, chart.at(id)) : chart.way(map.at, id);
    swimsBy((t: number): Point => { const p = along(way, t); return { x: r.x + p.x * k, y: r.y + p.y * k }; });
  };

  const point = (e: PointerEvent | FocusEvent) => {
    // A mouse that still lies where it pressed the page before points at nothing: CONTINUE and END TURN lie where the boss does.
    const press = lastPress();
    // Nor does one that lies somewhere while a finger plays. Regression (by finger, 2026-12-28): it lay where a cave came to be, so the other
    // stop she could go to sank back with its way as if it were out of reach.
    if ("pointerType" in e && e.pointerType === "mouse" && inputKind() === "touch") return;
    if ("clientX" in e && press !== null && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 4) return;
    const id = (e.target as Element).closest("[data-stop]")?.getAttribute("data-stop") ?? null;
    if (id === pointed) return;
    const s = id === null ? undefined : map.stops.find((x) => x.id === id);
    const ahead = s !== undefined && s.been === undefined && id !== map.at;
    setPointed(ahead ? id : null);
    if (ahead && her !== null && Math.abs(chart.at(id!).x - her.x) > 8) setFace(chart.at(id!).x < her.x ? -1 : 1);
  };
  const rows = mapRows(map), row = map.stops.find((s) => s.id === map.at)?.row ?? -1;
  // The way she took, stop by stop.
  const road = ended === undefined ? [] : map.stops.filter((s) => s.been === "taken" || s.id === map.at).sort((p, q) => (p.row ?? 0) - (q.row ?? 0)).map((s) => s.id);
  // Whoever waited at the foot has come up to her: the drawing without it is the living one, held still where nothing moves.
  const boss = ended?.by?.foe.startsWith("hunter_boss") === true;
  const less = scrolls ? 0.7 : 1;
  const comesAt = (id: string): number => ended === undefined ? Math.max(0, Math.round(DOWN_MS * (chart.at(id).y / h - LIT) / (1 - LIT)) + 20) : ROAD_AT + Math.round((ROAD_MS * Math.max(0, road.indexOf(id))) / Math.max(1, road.length - 1));
  const wakes = pointed !== null && map.stops.find((s) => s.id === pointed)?.row === mapRows(map) - 1;

  const page = (
    <>
      <style>{DRESS + map.stops.map((s) => `[data-slope] [data-lives="${s.id}"]{--lit:${comesAt(s.id)}ms}`).join("\n")}</style>
      <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: 0, height: high, overflow: "hidden", ["--whale-at" as string]: sunk(act, row, rows), ["--whale-was" as string]: sunk(act, row - 1, rows), ["--whale-turn" as string]: act === 3 ? "0deg" : "-13deg" }}>
        <Water act={act} foot={props.foot} w={rect.w} h={high} still={!alive && !boss} />
        {/* A veil of the skin's ink, so the paths and the stops read over any of it. */}
        <div style={{ position: "absolute", inset: 0, background: ended === undefined ? "var(--ink)" : DARK_WATER, opacity: ended === undefined ? 0.26 : 0.84, ...(ended === undefined || her === null ? {} : { maskImage: `radial-gradient(circle ${scrolls ? SEEN.phone : SEEN.desk}px at ${her.x}px ${her.y}px, rgb(0 0 0 / .2), #000)` }) }} />
        {coming && how.how === "whole" && <div data-edge="" style={{ position: "absolute", left: 0, right: 0, top: high * LIT - 170, height: 240, background: "linear-gradient(transparent, color-mix(in srgb, var(--hot) 46%, transparent) 70%, transparent)", ["--foot" as string]: `${high}px` }} />}
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h }}>
        {road.length > 1 && (
          <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
            {([["var(--hot)", 24, 0.36, 0, 0], ["var(--hot)", 9, 0.85, 0, 2], ["var(--paper)", 3, 1, 0, 3], ["var(--paper)", 2, 0.8, 8, 3], ["var(--paper)", 2, 0.8, -8, 3]] as const).map(([stroke, wide, seen, side, winds], n) => (
              <path key={n} data-road="" pathLength={1} d={road.slice(1).map((id, i) => thread(chart.way(road[i]!, id), side * less, winds * less, n)).join("").replace(/(?<=.)M/g, "L") + (her === null ? "" : `L${her.x} ${her.y}`)} fill="none" stroke={stroke} strokeWidth={wide * less} opacity={seen} strokeLinecap="round" strokeLinejoin="round" />
            ))}
          </svg>
        )}
        <div data-wipe="" style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", inset: 0 }}>
            <SeaMap map={map} act={act} chart={chart} open={open} next={next} alive={alive} her={her} pointed={pointed} pressed={pressed} lit={lit} by={by} dark={ended !== undefined} />
            {/* On a phone the key is a long way down: three players chose their first ways by finger with no word for what they chose (2026-12-28). */}
            {scrolls && ended === undefined && map.stops.flatMap((s) => { const p = chart.at(s.id); return !next.includes(s.id) || s.kind === "last" ? [] : [<span key={s.id} data-stop-says={s.id} aria-hidden="true" style={{ position: "absolute", left: p.x, top: p.y + chart.picture.h * 0.4, translate: "-50% 0", pointerEvents: "none", whiteSpace: "nowrap", fontSize: "var(--fs-md)", lineHeight: 1.1, textShadow: "0 0 4px var(--ink), 0 0 4px var(--ink), 0 0 6px var(--ink)" }}>{map.kinds[s.kind] ?? s.kind}</span>]; })}
          </div>
        </div>
        {ended === undefined && keyed && <SeaKey map={map} act={act} across={scrolls ? 4 : 2} small={scrolls || w < 1200} style={scrolls ? /* Beside her health on the rope. */ { left: 56, right: PHONE_UNDO, top: h, height: KEY_H - 8, columnGap: 7, justifyContent: "center" } : { right: w < 1200 ? 12 : 24, top: cornerRoom(false).foot + 12 }} />}
        {ended !== undefined && her !== null && (
          <Fell {...ended} road={road.map(chart.at)} winds={road.slice(1).flatMap((id, i) => [0, 0.33, 0.66].map((t) => along(chart.way(road[i]!, id), t))).concat([her])} act={act} view={{ x: 0, y: scrolls ? Math.max(0, Math.min(high - rect.h, her.y - rect.h / 2)) : 0, w: rect.w, h: rect.h }} form={scrolls ? "phone" : "desk"} from={ROAD_AT} lights={ROAD_MS} still={!alive} />
        )}
        {ended === undefined && it !== null && her !== null && (
          <>
            <div data-her="" style={{ position: "absolute", left: her.x - hers / 2, top: her.y - (hers * it.HER.h) / it.HER.w / 2, width: hers, height: (hers * it.HER.h) / it.HER.w, pointerEvents: "none", zIndex: 3 }}>
              <div data-her-turns="" aria-hidden="true" style={{ position: "absolute", inset: 0, transform: `rotate(${lean}deg) scaleX(${face})` }}>
                <Maren act={act} w={hers} lost={props.lost ?? 0} />
              </div>
              {props.plate?.({ x: hers / 2, y: (hers * it.HER.h) / it.HER.w / 2 - (closeUnder ? 88 : 0) })}
            </div>
          </>
        )}
      </div>
    </>
  );
  const attrs = { "data-region": "slope", "data-slope": alive ? "alive" : "", ...(ended === undefined ? {} : { "data-ended": alive ? "alive" : "", ...(boss ? { "data-ended-by": "boss", "data-ended-act": act } : {}) }), ...(coming ? { "data-comes": how.how } : {}), ...(wakes ? { "data-slope-wakes": "" } : {}), onPointerOver: point, onPointerMove: point, onClickCapture: pressing, onPointerLeave: () => setPointed(null), onFocus: point, onBlur: () => setPointed(null) };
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
