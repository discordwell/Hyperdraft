// The map of an act, laid on its slope (slope.tsx) or in the drawer over any page (pages.tsx): what lives at each stop
// (skin/map/stops.ts), and between them the currents she may go down, each run's in their own places (map-lie.ts). The
// shell's map (packages/shell/src/ui/RunMap.tsx) lies over it unseen and is what is pressed, read and gone through by keys.
//
// 2026-12-23, the lead for the owner: rows of white discs could be anybody's. Known at a glance without a word; every
// stop's kind and every way seen for the whole act before one is chosen; the eyes look at the pointer and blink.

import type { CSSProperties } from "react";
import { memo, useEffect, useMemo, useRef } from "react";
import { useLater } from "../../../packages/shell/src/app/later.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import type { MapFacts, MapStopFacts } from "../../../packages/shell/src/page.ts";
import type { WaysBy } from "../../../packages/shell/src/ui/map-ways.ts";
import type { MapDrawn } from "../../../packages/shell/src/ui/RunMap.tsx";
import { RunMap, useCourse, useKindTerm } from "../../../packages/shell/src/ui/RunMap.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { termPage } from "../../../packages/shell/src/wiki/terms.ts";
import type { Layers, Look } from "../skin/map/stops.ts";
import { p } from "../skin/palette.ts";
import { mapGlyphs, whoAt } from "./grid.tsx";
import { DRAWINGS, type Drawings } from "./later.tsx";
import type { Chart, Point, Way } from "./map-lie.ts";
import { along } from "./map-lie.ts";
import { DEPTH_OF_ACT } from "./shape.tsx";

// ---- the currents -------------------------------------------------------------------------------------------------------

const f = (n: number): string => n.toFixed(1);
/** Where a current runs, every few px of it, each point with the way across it there. */
function run(w: Way): readonly { readonly x: number; readonly y: number; readonly u: number; readonly v: number; readonly t: number }[] {
  const N = Math.max(8, Math.min(40, Math.round((Math.hypot(w[3].x - w[0].x, w[3].y - w[0].y) + 40) / 13)));
  return Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N, p = along(w, t), q = along(w, Math.min(1, t + 0.02)), o = along(w, Math.max(0, t - 0.02)), len = Math.hypot(q.x - o.x, q.y - o.y) || 1;
    return { ...p, u: -(q.y - o.y) / len, v: (q.x - o.x) / len, t };
  });
}
/** One thread of a current, `side` px off its middle, that winds as it goes; the middle itself where nothing is said. */
export function thread(w: Way, side = 0, winds = 0, from = 0): string {
  return `M${run(w).map(({ x, y, u, v, t }, i) => { const o = side * (0.3 + 0.9 * Math.sin(Math.PI * t)) + winds * Math.sin(i * 0.62 + from) * Math.sin(Math.PI * t); return `${f(x + u * o)} ${f(y + v * o)}`; }).join("L")}`;
}
/** Its body, `wide` across at the middle of it, narrow where it leaves and where it comes. */
function body(w: Way, wide: number): string {
  const left: string[] = [], right: string[] = [];
  for (const { x, y, u, v, t } of run(w)) {
    const half = wide * (0.16 + 0.34 * Math.sin(Math.PI * t)) * (1 + 0.24 * Math.sin(t * 15 + w[0].x));
    left.push(`${f(x + u * half)} ${f(y + v * half)}`);
    right.unshift(`${f(x - u * half)} ${f(y - v * half)}`);
  }
  return `M${left.join("L")}L${right.join("L")}Z`;
}
const COOL = `color-mix(in srgb, ${p.paper} 45%, #45cfd0)`;
const WATER = { taken: [COOL, 0.42, 1], open: [p.leaf, 0.46, 1], ahead: [COOL, 0.3, 0.9], shut: [COOL, 0.03, 0.13] } as const;
type Runs = keyof typeof WATER;
/** One current, still: the dark it cuts into the water, so that where two meet each keeps its edges; its body, a brighter one within it, and three threads of it, each with its own gaps. */
function current(w: Way, runs: Runs, i: number, k: number): string {
  const [ink, wide, thin] = WATER[runs], shut = runs === "shut";
  const fills = (d: string, fill: string, seen: number): string => `<path d="${d}" fill="${fill}" stroke="none" opacity="${seen}"/>`;
  const winds = (d: string, across: number, seen: number, gaps: string, from: number): string => `<path d="${d}" stroke-width="${across * k}" opacity="${seen}" stroke-dasharray="${gaps}" stroke-dashoffset="${from}"/>`;
  return `<g stroke="${runs === "open" ? ink : p.paper}" fill="none" stroke-linecap="round" stroke-linejoin="round">${
    shut ? "" : fills(body(w, 33 * k), p.ink, 0.28)}${fills(body(w, 25 * k), ink, wide)}${fills(body(w, 12 * k), ink, wide)}${
    winds(thread(w, 0, 3.2 * k, i), 2.2, thin, `${64 + (i % 5) * 9} 22 ${30 + (i % 3) * 8} 34`, i * 23)}${shut ? "" :
    winds(thread(w, 6.5 * k, 2 * k, i + 2), 1.6, thin * 0.75, `${40 + (i % 4) * 9} 46 18 30`, i * 17) +
    winds(thread(w, -6.5 * k, 2 * k, i + 4), 1.6, thin * 0.75, `${52 - (i % 4) * 7} 38 24 52`, i * 31)}</g>`;
}
const drawnCurrents = new Map<string, string>();
/**
 * All the currents of a map as one picture, by its address, with the stops in `next` open to her; `dark` as the `SeaMap`'s.
 * One picture and no hundred of paths in the page, each of which the browser would dress as the slope comes; and one that
 * can be drawn while she is still at a stop (slope.tsx `useSlopeReady`).
 */
export function currentsOf(map: MapFacts, chart: Chart, next: readonly string[], dark = false): string {
  const been = new Map(map.stops.map((s) => [s.id, s.been])), k = Math.max(0.8, chart.picture.w / 116);
  const runs = (a: string, b: string): Runs => {
    if (dark) return "shut";
    if (been.get(a) === "taken" && been.get(b) === "taken") return "taken";
    if (a === map.at && next.includes(b)) return "open";
    return been.get(a) !== undefined && a !== map.at ? "shut" : been.get(b) !== undefined ? "shut" : "ahead";
  };
  const ways = map.paths.map(([a, b]) => [chart.way(a, b), runs(a, b)] as const);
  const name = JSON.stringify([chart.w, chart.h, k, ways]);
  let src = drawnCurrents.get(name);
  if (src === undefined) {
    src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${chart.w}" height="${chart.h}" viewBox="0 0 ${chart.w} ${chart.h}">${ways.map(([w, r], i) => current(w, r, i, k)).join("")}</svg>`)}`;
    // The slope's as it is and as it will be, and the drawer's.
    if (drawnCurrents.size > 5) drawnCurrents.delete(drawnCurrents.keys().next().value!);
    drawnCurrents.set(name, src);
  }
  return src;
}
const Currents = memo(function Currents(props: { readonly map: MapFacts; readonly chart: Chart; readonly next: string; readonly dark: boolean }) {
  const { map, chart, next, dark } = props;
  return <img data-currents="" alt="" aria-hidden="true" draggable={false} src={currentsOf(map, chart, next.split(" "), dark)} style={{ ...UNDER, width: chart.w, height: chart.h, maxWidth: "none" }} />;
});
const UNDER: CSSProperties = { position: "absolute", left: 0, top: 0, pointerEvents: "none" };

/** How much is left of what no way through the stop pointed at comes by: as of a stop she has passed. */
const BACK = 0.3;
/** And of another she could go to now: it sinks back too, but never as far as one out of reach (a player took it for that, 2026-12-28). */
const STILL_OPEN = 0.72;

/** What drifts down the currents open to her: a few small marks that the browser carries, and nothing painted. */
const Drift = memo(function Drift(props: { readonly ways: readonly (readonly [string, Way])[]; /** Those that sink back now, "a>b". */ readonly back: string }) {
  const N = 9, MOTES = 4;
  return (
    <div aria-hidden="true" style={UNDER}>
      <style>{props.ways.map(([name, w], i) => `@keyframes sea-drift-${i}{${Array.from({ length: N + 1 }, (_, j) => { const p = along(w, j / N); return `${((100 * j) / N).toFixed(1)}%{transform:translate(${f(p.x)}px,${f(p.y)}px);opacity:${j === 0 || j === N ? 0 : 1}}`; }).join("")}}/*${name}*/`).join("")}</style>
      {props.ways.map(([name], i) => <span key={name} style={{ transition: "opacity 150ms", ...(props.back.split(" ").includes(name) ? { opacity: STILL_OPEN } : {}) }}>{Array.from({ length: MOTES }, (_, j) => {
        const r = [4, 2.6, 3.4, 2.2][j]!, ms = 3100 + 260 * (i % 3), side = [0, 5, -5, 3][j]!;
        return <i key={j} data-drifts="" style={{ position: "absolute", left: side - r, top: side * 0.6 - r, width: 2 * r, height: 2 * r, borderRadius: "50%", background: "var(--paper)", animation: `sea-drift-${i} ${ms}ms linear infinite both`, animationDelay: `${-(ms * j) / MOTES}ms` }} />;
      })}</span>)}
    </div>
  );
});

// ---- who lives there ----------------------------------------------------------------------------------------------------

const LOOKS = ["fight", "hard", "shop", "rest", "treasure", "whale", "unknown"] as const satisfies readonly Look[];
const isLook = (kind: string): kind is Look => (LOOKS as readonly string[]).includes(kind);
const seedOf = (id: string): number => [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Every picture that stands on a map and in the key beside it, by its address. */
export const livesOf = (it: Drawings, map: MapFacts, act: number): readonly string[] =>
  map.stops.flatMap((s) => (isLook(s.kind) ? [seedOf(s.id), 0].flatMap((seed) => Object.values(it.stopPictures(s.kind as Look, DEPTH_OF_ACT[act]!, seed)).filter((src) => src !== undefined)) : []));

/** One stop's own picture, `w` across. */
const Lives = memo(function Lives(props: { readonly stop: MapStopFacts; readonly act: number; readonly how: "next" | "ahead" | "taken" | "passed"; readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly pointed: boolean; readonly back: boolean; readonly pressed: boolean }) {
  const { stop, how, x, y, w, h } = props, { it } = useLater(DRAWINGS);
  if (it === null || !isLook(stop.kind)) return null;
  const seed = seedOf(stop.id), all = it.stopPictures(stop.kind, DEPTH_OF_ACT[props.act]!, seed), here = how === "next" || how === "ahead";
  const layer = (src: string | undefined, more: Record<string, unknown> = {}) => src === undefined ? null : <img alt="" draggable={false} src={src} {...more} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", maxWidth: "none", ...(more["style"] as CSSProperties | undefined) }} />;
  return (
    <div data-lives={stop.id} data-lives-kind={stop.kind} data-lives-how={how} {...(props.pointed ? { "data-pointed": "" } : {})} {...(props.back ? { "data-back": "" } : {})} {...(props.pressed ? { "data-pressed": "" } : {})} aria-hidden="true" style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h }}>
      {how === "next" && <i data-calls="" />}
      {layer(here ? all.back : (all.gone ?? all.back))}
      {here && layer(all.pupils, { "data-pupils": `${f(x)} ${f(y)}` })}
      {here && layer(all.lids, { "data-lids": "", style: { animationDuration: `${4300 + (seed % 7) * 610}ms`, animationDelay: `${-(seed % 41) * 170}ms` } })}
      {layer(all.front)}
    </div>
  );
});

const DRESS = `
[data-lives] { pointer-events: none; transform-origin: 50% 62%; transition: scale 170ms cubic-bezier(.3,1.6,.5,1), opacity 150ms; }
[data-lives-how="next"] { scale: 1.14; }
[data-lives-how="taken"] { opacity: .74; }
[data-lives-how="passed"], [data-lives][data-back] { opacity: ${BACK}; }
[data-lives-how="next"][data-back] { opacity: ${STILL_OPEN}; }
/* The wiki lights them with the others: at rest's paleness each was an empty square in the dark. */
:root:has(.wk-table) [data-lives-how="passed"] { opacity: .85; }
[data-lives][data-pointed] { scale: 1.2; z-index: 2; }
[data-lives-how="next"][data-pointed] { scale: 1.34; }
${LOOKS.map((k) => `:has(> [data-sea-key] [data-kind="${k}"]:hover) [data-lives-kind="${k}"]:not([data-lives-how="passed"], [data-lives-how="taken"])`).join(", ")} { scale: 1.3; z-index: 2; }
[data-lives][data-pressed] { scale: 1.46; transition-duration: 60ms; }
[data-calls] { position: absolute; inset: -34%; border-radius: 50%; background: radial-gradient(closest-side, var(--hot) 42%, color-mix(in srgb, var(--hot) 42%, transparent) 66%, transparent); }
[data-calls="boss"] { background: radial-gradient(closest-side, transparent 62%, color-mix(in srgb, var(--hot) 46%, transparent) 78%, transparent); pointer-events: none; }
[data-lids] { opacity: 0; }
[data-sea-map="alive"] [data-calls] { animation: sea-calls 1500ms ease-in-out infinite alternate; }
@keyframes sea-calls { from { opacity: .55; transform: scale(.9); } to { opacity: 1; transform: scale(1.06); } }
[data-sea-map="alive"] [data-lids] { animation: sea-blinks 5000ms linear infinite; }
@keyframes sea-blinks { 0%, 95.8% { opacity: 0; } 96.4%, 98.8% { opacity: 1; } 99.4%, 100% { opacity: 0; } }
[data-sea-map="alive"] [data-pupils] { will-change: transform; transition: transform 130ms ease-out; }
[data-sea-lit] { animation: sea-lights 150ms ease-out both; }
@keyframes sea-lights { from { opacity: 0; } }
`;

/** Every eye on the map after the pointer, or after her while there is none: moved, never painted. */
function useGaze(on: boolean, her: Point | null, unit: number) {
  const box = useRef<HTMLDivElement>(null);
  const hx = her?.x ?? null, hy = her?.y ?? null;
  useEffect(() => {
    const el = box.current;
    if (!on || el === null) return;
    const look = (at: Point): void => {
      for (const p of el.querySelectorAll<HTMLElement>("[data-pupils]")) {
        const [x, y] = p.dataset["pupils"]!.split(" ").map(Number) as [number, number], dx = at.x - x, dy = at.y - y, d = Math.hypot(dx, dy) || 1, far = Math.min(1, d / 70) * unit;
        p.style.transform = `translate(${f((dx / d) * far)}px,${f((dy / d) * far * 0.8)}px)`;
      }
    };
    if (hx !== null && hy !== null) look({ x: hx, y: hy });
    let frame = 0;
    const moved = (e: globalThis.PointerEvent): void => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect(), k = r.width / el.offsetWidth || 1;
        look({ x: (e.clientX - r.x) / k, y: (e.clientY - r.y) / k });
      });
    };
    window.addEventListener("pointermove", moved, { passive: true });
    return () => (cancelAnimationFrame(frame), window.removeEventListener("pointermove", moved));
  }, [on, hx, hy, unit]);
  return box;
}

/** The ways of the course he plans, "a>b": into each stop he pressed, from where she is or from one he pressed before it. The shell's own line for them is not seen here (`UNSEEN`). */
export function plannedOn(map: Pick<MapFacts, "at" | "stops" | "paths">, course: readonly string[], next: readonly string[]): readonly string[] {
  const been = new Set(map.stops.filter((s) => s.been === "taken").map((s) => s.id));
  return map.paths.flatMap(([a, b]) => (course.includes(b) && (course.includes(a) || a === map.at || next.includes(a)) && !(been.has(a) && been.has(b)) ? [`${a}>${b}`] : []));
}

const UNSEEN = { taken: "transparent", ahead: "transparent", open: "transparent", shut: "transparent", course: "transparent", stop: "transparent", here: "transparent" } as const;

/**
 * The map in `chart`. `pointed`: the stop pointed at, whose ways from `her` are `lit`, and `by` it all that goes there and on
 * from there, while the rest sinks back (BRIEF 5.178, the owner, 2026-12-25: "see where I can reach"); `dark`: a run that has ended, with only the way she took still seen.
 */
export function SeaMap(props: { readonly map: MapFacts; readonly act: number; readonly chart: Chart; readonly open: Readonly<Record<string, ActionKey>>; readonly next: readonly string[]; readonly alive: boolean; readonly her?: Point | null; readonly pointed?: string | null; readonly pressed?: string | null; readonly lit?: readonly Way[]; readonly by?: WaysBy | null; readonly dark?: boolean }) {
  const { map, act, chart, open, alive, her = null, pointed = null, pressed = null, lit = [], by = null, dark = false } = props;
  const { it } = useLater(DRAWINGS);
  const next = props.next.join(" "), { picture, tap } = chart;
  const box = useGaze(alive && !dark, her, (picture.w / 240) * 7);
  const [course] = useCourse(map);
  const planned = plannedOn(map, course, props.next);
  const drifts = useMemo(() => map.paths.flatMap(([a, b]) => (a === map.at && next.split(" ").includes(b) ? [[`${a}>${b}`, chart.way(a, b)] as const] : [])), [map, chart, next]);
  const drawn: MapDrawn = {
    at: chart.at, size: tap, glyph: 0.54,
    look: (s, { planned: marked }) => ({ background: "transparent", border: "none", boxShadow: "none", opacity: 1, color: it === null && s.kind !== "last" ? "var(--paper)" : "transparent", ...(marked ? { outline: "4px dotted var(--paper)", outlineOffset: 10 } : {}) }),
    // He is pressed wherever he is seen.
    reach: (s) => (s.kind === "last" ? { x: chart.boss.x - chart.boss.rx, y: chart.boss.y - chart.boss.ry, w: 2 * chart.boss.rx, h: 2 * chart.boss.ry } : { x: chart.at(s.id).x - picture.w * 0.42, y: chart.at(s.id).y - picture.h * 0.42, w: picture.w * 0.84, h: picture.h * 0.84 }),
  };
  const k = picture.w / 116, runs = (is: "there" | "on"): string => map.paths.flatMap(([a, b]) => (by?.road(a, b) === is ? [`${a}>${b}`] : [])).join(" ");
  return (
    <div ref={box} data-sea-map={alive ? "alive" : ""} style={{ position: "absolute", left: 0, top: 0, width: chart.w, height: chart.h }}>
      <style>{DRESS}</style>
      <div style={{ transition: "opacity 150ms", opacity: by === null ? 1 : BACK }}><Currents map={map} chart={chart} next={next} dark={dark} /></div>
      {by !== null && <svg data-sea-on={runs("on")} key={`on ${pointed}`} width={chart.w} height={chart.h} viewBox={`0 0 ${chart.w} ${chart.h}`} aria-hidden="true" style={UNDER} dangerouslySetInnerHTML={{ __html: map.paths.map(([a, b], i) => (by.road(a, b) === "on" ? current(chart.way(a, b), "ahead", i, Math.max(0.8, k)) : by.road(a, b) === null && a === map.at && next.split(" ").includes(b) ? `<g opacity="${STILL_OPEN}">${current(chart.way(a, b), "open", i, Math.max(0.8, k))}</g>` : "")).join("") }} />}
      {planned.length > 0 && (
        <svg width={chart.w} height={chart.h} viewBox={`0 0 ${chart.w} ${chart.h}`} aria-hidden="true" style={UNDER}>
          {planned.map((id) => { const [a, b] = id.split(">") as [string, string]; return <path key={id} d={thread(chart.way(a, b))} fill="none" stroke="var(--paper)" strokeWidth={7 * k} strokeLinecap="round" strokeDasharray={`0.1 ${15 * k}`} />; })}
        </svg>
      )}
      {lit.length > 0 && (
        <svg data-sea-lit={runs("there")} key={pointed} width={chart.w} height={chart.h} viewBox={`0 0 ${chart.w} ${chart.h}`} aria-hidden="true" style={UNDER} dangerouslySetInnerHTML={{ __html: lit.map((w, i) => current(w, "open", i, 1.35 * k)).join("") }} />
      )}
      {alive && !dark && <Drift ways={drifts} back={by === null ? "" : drifts.flatMap(([way]) => ((([a, b]) => by.road(a!, b!) === null)(way.split(">")) ? [way] : [])).join(" ")} />}
      {map.stops.some((s) => s.kind === "last" && props.next.includes(s.id)) && <i data-calls="boss" aria-hidden="true" style={{ left: chart.boss.x - 1.3 * chart.boss.rx, top: chart.boss.y - 1.7 * chart.boss.ry, width: 2.6 * chart.boss.rx, height: 3.4 * chart.boss.ry }} />}
      {map.stops.map((s) => { const p = chart.at(s.id); return <Lives key={s.id} stop={s} act={act} how={s.been ?? (s.id === map.at ? "taken" : next.split(" ").includes(s.id) ? "next" : "ahead")} x={p.x} y={p.y} w={picture.w} h={picture.h} pointed={pointed === s.id} back={by !== null && s.id !== map.at && !by.there.has(s.id) && !by.on.has(s.id)} pressed={pressed === s.id} />; })}
      <RunMap map={map} open={open} w={chart.w} h={chart.h} glyphs={mapGlyphs()} direction="down" legend={false} inks={UNSEEN} drawn={drawn} who={Object.fromEntries(Object.entries(whoAt(map, act)).map(([id, who]) => [id, { ...who, head: () => null }]))} {...(it !== null || dark ? { here: "" } : {})} />
    </div>
  );
}

/** What each picture is, small, for one who is new here: pointed at, it says what such a place holds, and all of its kind on the map lean out. */
export function SeaKey(props: { readonly map: MapFacts; readonly act: number; readonly across: number; /** On a narrow desk: at its full size it lies on the uppermost stops. */ readonly small?: boolean; readonly style: CSSProperties }) {
  const { it } = useLater(DRAWINGS), { map } = props;
  if (it === null) return null;
  return (
    <div data-sea-key="" data-region="map-key" style={{ position: "absolute", display: "grid", gridTemplateColumns: `repeat(${props.across}, max-content)`, gap: props.small ? "2px 8px" : "2px 16px", alignItems: "center", ...props.style }}>
      {LOOKS.filter((k) => map.stops.some((s) => s.kind === k)).map((k) => <Kind key={k} kind={k} w={props.small ? 40 : 52} word={map.kinds[k] ?? k} {...it.stopPictures(k, DEPTH_OF_ACT[props.act]!, 0)} />)}
    </div>
  );
}
function Kind(props: Layers & { readonly w: number; readonly kind: string; readonly word: string }) {
  const term = useKindTerm(props.word), tip = useTip({ title: props.word, line: term?.short ?? "" }, { page: term === null ? null : termPage(term.id), focusable: false });
  return (
    <span {...(term === null ? {} : tip)} data-kind={props.kind} style={{ display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap", fontSize: "var(--fs-md)", textShadow: "0 0 5px var(--ink), 0 0 5px var(--ink)" }}>
      <span aria-hidden="true" style={{ position: "relative", width: props.w, height: props.w * 0.75 }}>
        {[props.back, props.pupils, props.front].map((src, i) => src !== undefined && <img key={i} alt="" draggable={false} src={src} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />)}
      </span>
      {props.word}
    </span>
  );
}
