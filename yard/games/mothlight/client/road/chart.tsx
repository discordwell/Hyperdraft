// The sea chart an act is travelled on: every stop and every way on from the first look, the way behind marked by the
// lamps left burning, and as much of the dark water shown as the lantern reaches.

import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { MapStopView, MapView } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, UNKNOWN_STOP } from "../../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox } from "../../../../packages/shell/src/game.ts";
import { hashId, svgUrl } from "../../../../packages/shell/src/art/seed.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { ownStage } from "../../../../packages/shell/src/cinema/available.ts";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { setsOff } from "../../../../packages/shell/src/ui/under-way.ts";
import { stopPage, thingPage } from "../wiki.tsx";
import { game } from "../../content/index.ts";
import type { Lantern } from "../../mechanics/wick.ts";
import { UNSEEN, WHO_WAITS, lightSaid } from "../../mechanics/tells.ts";
import { paceOf } from "../pace.ts";
import { PipMark } from "./mark.tsx";
import { art } from "../art.tsx";
import { HER_LAYERS } from "./ferry.tsx";
import { traderLayers } from "./trader.tsx";
import type { Picture } from "./place.tsx";
import { HIGH, Mark, Place, paint, pictureOf, upgradeWord, wideOf } from "./place.tsx";
import type { Point } from "./skin/chart.ts";
import { PLACES, chartArt } from "./skin/chart.ts";
import { night, roadStyle, shadowText, warm } from "./skin/look.ts";
import { MARKS, markOf } from "./skin/marks.ts";
import { lighthouse } from "./skin/pictures/stands.ts";
import { useSail } from "./sail.ts";
import type { Coast, StopSeen, Way } from "./relief.tsx";
import { ChartSea, StopThing, useRelief } from "./relief.tsx";
import type { RoadView } from "./view.ts";
import { Token } from "../token.tsx";
import { grows } from "../skin/grows.ts";
import { asText } from "../../../../packages/shell/src/theme/text.ts";

const FIRST_X = 214, LAST_X = 1392, BEACON = { x: 1588, y: 356 };
/** The coast's name in the corner, and the highest a stop near it may stand, with Pip over it. */
const NAME = { left: 44, top: 46, right: 480, foot: 128 } as const;
/** How high Pip's wings reach over the stop Pip is on. */
const OVER_STOP = 122;
const UNDER_NAME = NAME.foot + OVER_STOP;
/** The lighthouse at the end: how high it is drawn, and its lamp from the headland. */
const TALL = 280, LAMP = 34 - TALL * 0.82;
/** How long a beacon takes to light and sweep its chart. */
export const SWEEP_MS = 2600;

export type Spots = Readonly<Record<string, Point>>;

/** Where each stop stands: rows from the west, each row bent a little out of line, never far enough to cross a course. */
export function spotsOf(map: Pick<MapView, "stops" | "rows">, seed: number, wide: number): Spots {
  const k = wide / 1728;
  const last = map.stops.find(s => s.kind === LAST_STOP);
  const counts = new Map<number, number>();
  for (const s of map.stops) counts.set(s.row, (counts.get(s.row) ?? 0) + 1);
  const spots = Object.fromEntries(map.stops.map(s => {
    if (s.id === last?.id) return [s.id, { x: BEACON.x * k - 46, y: BEACON.y + 66 }];
    const n = counts.get(s.row)!, gap = n === 2 ? 236 : n === 3 ? 206 : 166;
    const h = hashId(`${seed}:${s.id}`), swing = Math.sin(s.row * 0.9 + (seed % 7)) * 34;
    return [s.id, { x: (FIRST_X + (s.row * (LAST_X - FIRST_X)) / Math.max(1, map.rows - 1)) * k + (h % 41) - 20, y: HIGH / 2 + 4 + swing + (s.col - (n - 1) / 2) * gap + ((h >> 8) % 37) - 18 }];
  })) as Record<string, Point>;
  // A row under the coast's name begins below it, its stops spread evenly from there to its lowest.
  for (const row of counts.keys()) {
    const ids = map.stops.filter(s => s.row === row && s.id !== last?.id).sort((a, b) => a.col - b.col).map(s => s.id), at = ids.map(id => spots[id]!), foot = Math.max(UNDER_NAME, ...at.map(p => p.y));
    if (at.some(p => p.x < NAME.right + 52) && at.some(p => p.y < UNDER_NAME)) ids.forEach((id, i) => { spots[id] = { x: spots[id]!.x, y: ids.length === 1 ? foot : UNDER_NAME + (i * (foot - UNDER_NAME)) / (ids.length - 1) }; });
  }
  return spots;
}

const beacons = new Map<string, string>();
export const beaconOf = (act: number, lit: boolean): string => { const key = `${act}${lit}`, known = beacons.get(key) ?? svgUrl(lighthouse(act as 1 | 2 | 3, lit)); beacons.set(key, known); return known; };

const START = (k: number): Point => ({ x: 84 * k, y: HIGH / 2 + 20 });

/** A beacon lit in an act before this one, far off to the west. */
const farBeacon = (i: number): Point => ({ x: 58 + i * 44, y: 300 - i * 78 });

/** The course from one stop to the next, bent as a boat takes it and stopping short of both marks. */
export function course(a: Point, b: Point, from: number, to: number): string {
  const dx = b.x - a.x, dy = b.y - a.y, long = Math.hypot(dx, dy) || 1, u = { x: dx / long, y: dy / long }, bow = ((Math.round(a.x + b.y) % 3) - 1) * 9;
  const p = { x: a.x + u.x * from, y: a.y + u.y * from }, q = { x: b.x - u.x * to, y: b.y - u.y * to };
  return `M${p.x.toFixed(1)} ${p.y.toFixed(1)}C${(p.x + (q.x - p.x) * 0.38).toFixed(1)} ${(p.y + (q.y - p.y) * 0.16 + bow).toFixed(1)} ${(p.x + (q.x - p.x) * 0.62).toFixed(1)} ${(p.y + (q.y - p.y) * 0.84 + bow).toFixed(1)} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
}

/** Every stop reached from here on, this one with them. */
export function onFrom(map: MapView, from: readonly string[]): Set<string> {
  const seen = new Set<string>(), todo = [...from];
  for (let id = todo.pop(); id !== undefined; id = todo.pop()) {
    if (seen.has(id)) continue;
    seen.add(id);
    for (const [a, b] of map.paths) if (a === id) todo.push(b);
  }
  return seen;
}

/** Every stop ahead on a way through this one: what leads to it from here, and what it leads to. */
function through(map: MapView, ahead: ReadonlySet<string>, id: string): Set<string> {
  const on = onFrom(map, [id]), row = map.stops.find(s => s.id === id)!.row;
  for (const s of [...map.stops].sort((a, b) => b.row - a.row)) if (s.row < row && ahead.has(s.id) && map.paths.some(([a, b]) => a === s.id && on.has(b))) on.add(s.id);
  return on;
}

/** The stop the mouse points at. Pointing starts with its first move: a chart that opens under a mouse at rest is pointed at nowhere, though the browser says the mouse has come over a stop. */
const pointedAt = (e: Pick<MouseEvent, "movementX" | "movementY" | "target">, was: string | null): string | null =>
  e.movementX === 0 && e.movementY === 0 ? was : (e.target as Element).closest<HTMLElement>("[data-stop]")?.dataset["stop"] ?? null;

export const sentence = (s: string): string => (s === "" ? "" : s[0]!.toUpperCase() + s.slice(1) + ".");

/** What pointing at a stop says. */
export function wordsOf(s: MapStopView, map: MapView, road: RoadView, act: number): { readonly title: string; readonly lines: readonly string[] } {
  const does = game.content.map!.kinds[s.kind]?.does.does;
  const foes = road.foes[s.id];
  if (s.kind === LAST_STOP) return { title: foes ?? map.kinds[s.kind]!, lines: [act === 3 ? "The last beacon is dark." : "The beacon is dark.", sentence(s.says)] };
  if (s.kind === UNKNOWN_STOP) return { title: map.kinds[s.kind]!, lines: [sentence(UNSEEN), "A lit lantern shows which."] };
  if (does === "event") return { title: s.name ?? map.kinds[s.kind]!, lines: s.says.split("\n") };
  if (does === "either") return { title: map.kinds[s.kind]!, lines: [sentence(`${road.night > 0 ? `rest and heal up to ${road.night}, or ` : ""}${upgradeWord(game.content.economy.studyUpgrades)}`)] };
  if (does === "fence") return { title: map.kinds[s.kind]!, lines: ["Sells five cards and three relics, and takes a card out of your deck."] };
  // A fight the lantern has not shown says what would show it: a beginner sailed to hard fights with no word of who waits (2026-12-24).
  const dark = foes === undefined && s.been === undefined && does === "fight" && s.kind !== "ambush";
  return { title: foes === undefined ? map.kinds[s.kind]! : `${map.kinds[s.kind]}: ${foes}`, lines: [...s.says.split("; ").map(sentence), ...(dark ? [WHO_WAITS] : [])] };
}

/** The picture under an act's stops: the coast it is made for, and the same one drawn. */
export function coastOf(map: MapView, { seed, ways }: RoadView["drawn"], act: number, wide: number, spots: Spots = spotsOf(map, seed, wide)): Picture & { readonly coast: Coast } {
  const k = wide / 1728, legs = [...map.stops.filter(s => s.row === 0).map(s => [START(k), spots[s.id]!] as const), ...ways.map(([a, b]) => [spots[a]!, spots[b]!] as const)], far = Array.from({ length: act - 1 }, (_, i) => farBeacon(i));
  const keep = [...Object.values(spots), START(k), ...far, ...legs.flatMap(([p, q]) => [0.2, 0.4, 0.6, 0.8].map(t => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t })))];
  const key = `chart-${act}-${seed}-${Math.round(wide)}`, beacon = { x: BEACON.x * k, y: BEACON.y };
  return { key, svg: () => chartArt(act, seed, wide, HIGH, keep, beacon), coast: { key, act, seed, w: wide, h: HIGH, keep, beacon, tall: TALL, far } };
}

export type ChartProps = {
  readonly box: DesignBox;
  readonly map: MapView;
  readonly road: RoadView;
  readonly lantern: Lantern;
  readonly act: number;
  /** The legal key that goes to each stop; none for a chart that is only looked at. */
  readonly open: Readonly<Record<string, ActionKey>>;
  readonly moving: boolean;
  /** A word of what the last stop did ("+19 health"), beside Pip. */
  readonly note?: string | null;
  /** The act's beacon has just been lit: it sweeps the chart, then `onLit`. */
  readonly onLit?: (() => void) | undefined;
};

/** `onLit`, once the beacon just lit has swept the chart. */
export function useSweep(onLit: (() => void) | undefined, moving: boolean): void {
  const lit = onLit !== undefined;
  useEffect(() => {
    if (onLit === undefined) return;
    const t = setTimeout(onLit, moving ? SWEEP_MS : 700), done = setsOff();
    return () => { clearTimeout(t); done(); };
  }, [lit]);
}

/** On a screen without the sea's own stage, what waits at the stops in reach is painted while the player looks at the chart, and the page the next fight may end the run on. */
export function usePaintedAhead(map: MapView, road: RoadView, act: number): void {
  const near = ["lost", ...map.next.flatMap(id => { const s = map.stops.find(stop => stop.id === id)!; return s.kind === LAST_STOP ? (act === 3 ? ["won"] : []) : ["cove", "shop", "wreck"].includes(s.kind) ? [s.kind] : s.kind === "dark" ? [road.dark[id]] : []; }).filter(id => id !== undefined)].join();
  useEffect(() => {
    if (ownStage()) return;
    const t = setTimeout(() => near.split(",").flatMap(id => [pictureOf(id, act), ...(id === "won" ? HER_LAYERS : id === "shop" ? traderLayers(act) : [])]).forEach(of => void paint(of)), 500);
    return () => clearTimeout(t);
  }, [near, act]);
}

/** What each stop of a chart was as it was last looked at, by the number the chart is drawn from. */
const known = new Map<number, ReadonlyMap<string, string>>();
const FOUND_MS = 620, NONE: ReadonlySet<string> = new Set();
/**
 * What the lantern has brought to light since then: for a moment such a stop is the "?" it was, and then turns into what it is,
 * with a ring of light (`found`). Regression (a new player, 2026-12-27): "Nothing I saw said that a ? can change or why."
 */
export function useFound(map: MapView, drawn: number, moving: boolean): { readonly map: MapView; readonly found: ReadonlySet<string> } {
  const pace = paceOf(useStore().getSnapshot());
  const [found] = useState((): ReadonlySet<string> => {
    const was = known.get(drawn);
    return was === undefined || pace === 0 ? NONE : new Set(map.stops.filter(s => s.kind !== UNKNOWN_STOP && s.been === undefined && was.get(s.id) === UNKNOWN_STOP).map(s => s.id));
  });
  const [hid, setHid] = useState(found.size > 0);
  useEffect(() => { known.set(drawn, new Map(map.stops.map(s => [s.id, s.kind]))); }, [map, drawn]);
  useEffect(() => {
    if (!hid || moving) return;
    const t = setTimeout(() => setHid(false), FOUND_MS * pace);
    return () => clearTimeout(t);
  }, [hid, moving, pace]);
  // Of a chart all of which the lantern has shown nothing is called "Dark water" any more, and for this moment something is. Regression (a new player, 2026-12-28): the page stopped.
  const shown = useMemo(() => (hid ? { ...map, kinds: { ...map.kinds, [UNKNOWN_STOP]: game.content.map!.unknown! }, stops: map.stops.map(({ name, ...s }) => (found.has(s.id) ? { ...s, kind: UNKNOWN_STOP } : { ...s, ...(name === undefined ? {} : { name }) })) } : map), [map, hid]);
  return { map: shown, found: hid ? NONE : found };
}

export function Chart(props: ChartProps): ReactNode {
  const { road, act } = props, { map, found } = useFound(props.map, road.drawn.seed, props.moving);
  const wide = wideOf(props.box), k = wide / 1728;
  const { seed } = road.drawn;
  const spots = useMemo(() => spotsOf(map, seed, wide), [map.stops.map(s => s.id).join(), seed, wide]);
  const [over, setOver] = useState<string | null>(null);
  const picture = useMemo(() => coastOf(map, road.drawn, act, wide, spots), [spots, act]);
  const relief = useRelief(), sea = useRef<Way>(null);
  const at = map.at === null ? START(k) : spots[map.at]!;
  const { chart, there, sail } = useSail(props.moving, id => course(at, spots[id]!, 0, 0), undefined, p => sea.current?.goes(p));
  const lit = props.onLit !== undefined;
  useSweep(props.onLit, props.moving);
  usePaintedAhead(map, road, act);

  const pip = there === null ? at : spots[there]!;
  const ahead = onFrom(map, map.next.length > 0 ? map.next : map.at === null ? [] : [map.at]);
  const taken = map.stops.filter(s => s.been === "taken").map(s => s.id);
  const way = over === null || !ahead.has(over) ? null : through(map, ahead, over);
  const reach = road.reach === 0 ? 190 : (road.reach * (LAST_X - FIRST_X) * k) / 8 + 84;
  /** The lantern's own warm light stays near Pip; how far it shows is the sea clearing around it. */
  const pool = 170 + Math.min(4, road.reach) * 34;
  const place = game.content.acts[act - 1]!.name;
  return (
    <Place box={props.box} region="chart">
      <style>{grows(roadStyle)}</style>
      <div ref={chart} className={props.moving ? "road-moving" : undefined} style={{ position: "absolute", inset: 0 }} onPointerDown={lit ? props.onLit : undefined} onMouseMove={e => setOver(was => pointedAt(e, was))} onMouseLeave={() => setOver(null)}>
        <ChartSea coast={picture.coast} drawn={picture} way={sea} moving={props.moving} sweeps={lit ? SWEEP_MS : null} rests={false}
          seen={{ stops: map.stops.filter(s => s.kind !== LAST_STOP).map((s): StopSeen => ({ id: s.id, kind: s.kind, at: spots[s.id]!, size: sizeOf(s, props.open[s.id] !== undefined), is: s.been === "taken" ? "gone" : s.been === undefined && ahead.has(s.id) ? "on" : "off", next: !lit && props.open[s.id] !== undefined, up: over === s.id })), pip: { x: pip.x, y: pip.y - 10 }, lit: props.lantern.lit > 0, reach, pool }} />
        {!relief && <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle ${reach * 1.9}px at ${pip.x}px ${pip.y}px, ${night(0)} 40%, ${night(0.34)} 60%, ${night(0.6)} 100%)`, opacity: lit ? 0 : 1, transition: "opacity 1.2s" }} />}
        <Names act={act} k={k} />
        {!relief && road.reach > 0 && <div data-sails="" style={{ position: "absolute", left: pip.x - pool, top: pip.y - 20 - pool, width: pool * 2, height: pool * 2, background: `radial-gradient(closest-side, ${warm(0.62)}, ${warm(0.26)} 26%, ${warm(0.09)} 58%, transparent)`, pointerEvents: "none" }} />}
        <svg width={wide} height={HIGH} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }} fill="none" strokeLinecap="round">
          {map.stops.filter(s => s.row === 0).map(s => {
            const gone = taken.includes(s.id);
            const faint = map.at !== null && !gone;
            return faint ? null : <Course key={s.id} d={course(START(k), spots[s.id]!, 14, 36)} gone={gone} on={way?.has(s.id) === true} dim={way !== null && !way.has(s.id)} />;
          })}
          {map.paths.map(([a, b]) => {
            const i = taken.indexOf(a), gone = i >= 0 && taken[i + 1] === b;
            const live = (a === map.at && map.next.includes(b)) || ahead.has(a);
            const on = way !== null && way.has(b) && (way.has(a) || a === map.at);
            return <Course key={`${a}>${b}`} path={`${a}>${b}`} d={course(spots[a]!, spots[b]!, gone ? 24 : 36, b === map.stops.at(-1)!.id ? 30 : gone ? 24 : 38)} gone={gone} on={on} dim={!live || (way !== null && !on)} />;
          })}
          <Sailed width={3.2} />
        </svg>
        {!relief && <Beacons act={act} k={k} lit={lit} moving={props.moving} />}
        {map.stops.map(s => (
          <Stop key={s.id} stop={s} map={map} at={spots[s.id]!} words={wordsOf(s, map, road, act)} actionKey={lit ? undefined : props.open[s.id]} here={s.id === map.at} found={found.has(s.id)} relief={relief}
            dim={s.been !== "taken" && (!ahead.has(s.id) || (way !== null && !way.has(s.id)))} onGo={sail} />
        ))}
        <Arrives at={pip} size={150} />
        <div data-sails="pip" aria-hidden="true" style={{ position: "absolute", left: pip.x, top: pip.y, pointerEvents: "none" }}>
          <div className="road-bob"><PipMark high={82} top={-10} lit={props.lantern.lit > 0} /></div>
          {props.note != null && <span role="status" style={{ position: "absolute", left: 0, top: Math.max(-146, 80 - pip.y), transform: "translateX(-50%)", whiteSpace: "nowrap", fontSize: asText(24), color: "var(--warm)", textShadow: shadowText }}>{props.note}</span>}
        </div>
        <header style={{ position: "absolute", left: NAME.left, top: NAME.top, textShadow: shadowText }}>
          <h2 className="display" style={{ fontSize: asText(44), lineHeight: 1, margin: 0, color: "var(--pale)" }}>{place}</h2>
          <p style={{ margin: "8px 0 0", fontSize: asText(18), color: "var(--soft)" }}>{["The first of three beacons", "The second of three beacons", "The last beacon"][act - 1]}</p>
        </header>
        <Key map={map} />
        <Light road={road} lit={props.lantern.lit} act={props.act} all={road.row >= map.stops.at(-1)!.row - 1} dark={map.stops.some(s => ahead.has(s.id) && s.been === undefined && [UNKNOWN_STOP, "dark", "ambush"].includes(s.kind))} />
      </div>
    </Place>
  );
}

/** The course under Pip's boat, lit behind him as he goes (sail.ts). */
export const Sailed = ({ width }: { readonly width: number }) => <path data-sailed="" d="" pathLength={1} stroke="var(--warm)" strokeWidth={width} strokeDasharray="1" strokeDashoffset={1} opacity={0} />;
/** The ring that goes out over the water from the stop he gets to. */
export const Arrives = ({ at, size }: { readonly at: Point; readonly size: number }) => <i data-arrives="" aria-hidden="true" className="road-arrives" style={{ left: at.x - size / 2, top: at.y - size / 2, width: size, height: size }} />;

function Course(props: { readonly d: string; readonly path?: string; readonly gone: boolean; readonly on: boolean; readonly dim: boolean }) {
  if (props.gone) return <g><path d={props.d} stroke={warm(0.22)} strokeWidth={9} /><path data-path={props.path} d={props.d} stroke="var(--warm)" strokeWidth={2.4} /></g>;
  return <path data-path={props.path} d={props.d} stroke={props.on ? "var(--warm)" : "var(--pale)"} strokeOpacity={props.on ? 1 : props.dim ? 0.2 : 0.62} strokeWidth={props.on ? 3.6 : 2.8} strokeDasharray="1 9" style={{ transition: "stroke-opacity .2s" }} />;
}

/** How large a stop's mark is. */
const sizeOf = (s: MapStopView, open: boolean): number => (s.been === "taken" ? 34 : s.kind === "hard" ? 58 : open ? 54 : 46);

function Stop(props: { readonly stop: MapStopView; readonly map: MapView; readonly at: Point; readonly words: { readonly title: string; readonly lines: readonly string[] }; readonly actionKey: ActionKey | undefined; readonly here: boolean; readonly found: boolean; readonly relief: boolean; readonly dim: boolean; readonly onGo: (id: string, key: ActionKey, byHand: boolean) => void }) {
  const s = props.stop, open = props.actionKey !== undefined, last = s.kind === LAST_STOP, gone = s.been === "taken";
  const store = useStore();
  const { title, lines } = props.words;
  const tip = useTip({ title, line: lines.length > 1 ? "" : lines[0] ?? "", ...(lines.length > 1 ? { extra: { key: s.id + lines.join(), node: <div style={{ display: "grid", gap: 5, fontSize: asText(15), lineHeight: 1.3 }}>{lines.map(l => <span key={l}>{l}</span>)}</div> } } : {}) }, { page: thingPage(title) ?? stopPage(s.kind) });
  const harder = s.kind === "hard" || s.kind === "ambush";
  /** Dark water the lantern has shown. */
  const shown = !props.dim && s.been === undefined && (s.kind === "dark" || s.kind === "ambush");
  const size = sizeOf(s, open);
  const met = shown && s.kind === "dark" ? s.name : undefined;
  const word = met ?? props.map.kinds[s.kind] ?? s.kind;
  const look: CSSProperties = { left: props.at.x, top: props.at.y, width: last ? 150 : size + 14, height: last ? 300 : size + 14, ...(last ? { marginTop: -120, marginLeft: 46 } : {}), opacity: gone ? 1 : s.been === "passed" ? 0.16 : props.dim ? (props.relief ? 0.6 : 0.3) : 1, color: harder && !gone ? "var(--danger)" : "var(--pale)" };
  const attrs = { "data-stop": s.id, "data-stop-kind": s.kind, "data-stop-been": s.been ?? (open ? "next" : "ahead"), ...(props.here ? { "aria-current": "location" as const } : {}) };
  const body = <>
    {props.found && <i className="road-found" />}
    {!props.relief && (gone || shown) && <span className="road-lamp" style={gone ? undefined : { opacity: 0.6 }} />}
    {open && <span className="road-ring" data-relief={props.relief && !last ? "" : undefined} style={last ? { inset: "240px auto auto -1px", width: 60, height: 60 } : undefined} />}
    {!last && !props.relief && <Mark svg={gone ? MARKS["lamp"]! : markOf(s.kind)} size={size} style={{ filter: `drop-shadow(0 0 5px ${night(0.95)})` }} />}
    {(open || last || met !== undefined) && <span className="road-word display" style={{ ...(last ? { top: 300, left: 29 } : {}), color: met === undefined ? "var(--pale)" : "var(--warm)" }}>{last ? props.words.title : word}</span>}
  </>;
  return open ? (
    <button type="button" className="road-stop" data-open="" {...tip} {...attrs} data-action-key={props.actionKey} data-action-name={store.nameOf(props.actionKey)} data-control={`stop-${s.id}`} aria-label={`${word}. ${title}`} style={look}
      onClick={e => props.onGo(s.id, props.actionKey!, e.detail !== 0)}>{body}</button>
  ) : (
    <div className="road-stop" {...tip} {...attrs} role="img" aria-label={gone ? `${word}, passed` : word} style={look}>{body}</div>
  );
}

/** The lighthouse at the end of the chart, dark until its keeper falls, and far behind Pip the ones already lit. */
function Beacons(props: { readonly act: number; readonly k: number; readonly lit: boolean; readonly moving: boolean }) {
  const x = BEACON.x * props.k, y = BEACON.y;
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: props.act - 1 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: farBeacon(i).x - 17, top: farBeacon(i).y - 17 }}>
          <span className="road-lamp" style={{ left: 17, top: -9 }} />
          <img src={beaconOf(i + 1, true)} alt="" style={{ position: "absolute", left: 0, top: -18, height: 74 }} />
        </div>
      ))}
      {props.lit && <>
        <div style={{ position: "absolute", left: x, top: y + LAMP, width: 0, height: 0, transform: "rotate(-20deg)", animation: props.moving ? `road-sweep ${SWEEP_MS}ms cubic-bezier(.4,0,.3,1) both` : undefined }}>
          <div style={{ position: "absolute", right: 0, top: -260, width: 1900, height: 520, background: `linear-gradient(270deg, ${warm(0.75)}, ${warm(0.2)} 40%, ${warm(0.05)})`, clipPath: "polygon(100% 50%, 0 0, 0 100%)" }} />
        </div>
        <div style={{ position: "absolute", left: x - 170, top: y + LAMP - 170, width: 340, height: 340, borderRadius: "50%", background: `radial-gradient(circle, ${warm(0.95)}, ${warm(0.3)} 26%, transparent 68%)`, animation: props.moving ? "road-kindle .7s ease-out both" : undefined }} />
      </>}
      <img src={beaconOf(props.act, props.lit)} alt="" style={{ position: "absolute", left: x - TALL * 0.232, top: y + 34 - TALL * 0.946, height: TALL, filter: `drop-shadow(0 0 10px ${night(0.9)})` }} />
    </div>
  );
}

function Names(props: { readonly act: number; readonly k: number }) {
  return <svg aria-hidden="true" width="100%" height={HIGH} style={{ position: "absolute", left: 0, top: 0 }}>
    {(PLACES[props.act] ?? []).map(p => <text key={p.text} x={p.x * props.k} y={p.y} transform={`rotate(${p.turn ?? 0} ${p.x * props.k} ${p.y})`} textAnchor="middle" fill="var(--soft)" fillOpacity=".7" fontStyle="italic" fontSize="20" letterSpacing="3">{p.text}</text>)}
  </svg>;
}

/** What the marks mean, in the order they are met; an ambush is named once one has been seen. */
function Key({ map }: { readonly map: MapView }) {
  const kinds = ["fight", "hard", "cove", "shop", "wreck", UNKNOWN_STOP, "dark", "ambush"].filter(kind => map.stops.some(s => s.kind === kind) && (kind !== "dark" || !map.stops.some(s => s.kind === UNKNOWN_STOP)));
  return (
    <div data-region="key" style={{ position: "absolute", left: 196, bottom: 40, display: "flex", gap: 24, fontSize: asText(18), color: "var(--paper)", textShadow: shadowText }}>
      {kinds.map(kind => <span key={kind} style={{ display: "inline-flex", alignItems: "center", gap: 8, color: kind === "hard" || kind === "ambush" ? "var(--danger)" : undefined }}><StopThing kind={kind} size={36} /><span style={{ color: "var(--paper)" }}>{map.kinds[kind]}</span></span>)}
    </div>
  );
}

/** What waits in the fights ahead, each on a plate. */
export const Ahead = ({ road, size }: { readonly road: RoadView; readonly size: number }) => road.omens.map((o) => <Token key={o.text} said={{ title: "Ahead", line: sentence(o.text), sums: o.sums }} size={size} cost={o.bad} />);

/** What the lantern shows, and what waits in the fights ahead. */
function Light(props: { readonly road: RoadView; readonly lit: number; readonly act: number; readonly dark: boolean; readonly all: boolean }) {
  const { road, lit } = props, said = lightSaid(props);
  return (
    <div className="tokens" style={{ position: "absolute", right: 54, bottom: 36, maxWidth: 470, justifyContent: "flex-end" }}>
      <Ahead road={road} size={23} />
      {said !== null && <Token said={said} size={23} lit={lit > 0} region="light" />}
    </div>
  );
}
