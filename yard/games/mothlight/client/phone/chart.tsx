// The sea chart on a phone: the whole act across the window, each stop a finger's width. A tap on a stop lights the ways
// through it and says at the foot what waits there; the warm button there sails to it, and so does a second tap.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import type { MapStopView, MapView } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, UNKNOWN_STOP } from "../../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, Rect } from "../../../../packages/shell/src/game.ts";
import { hashId } from "../../../../packages/shell/src/art/seed.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { waysBy } from "../../../../packages/shell/src/ui/map-ways.ts";
import type { ChartProps, Spots } from "../road/chart.tsx";
import { lightSaid } from "../../mechanics/tells.ts";
import { Ahead, Arrives, SWEEP_MS, Sailed, beaconOf, course, onFrom, useFound, usePaintedAhead, useSweep, wordsOf } from "../road/chart.tsx";
import type { Coast, StopSeen, Way as Under } from "../road/relief.tsx";
import { ChartSea, StopThing, useRelief } from "../road/relief.tsx";
import { useSail } from "../road/sail.ts";
import { PipMark } from "../road/mark.tsx";
import type { Picture } from "../road/place.tsx";
import { Mark } from "../road/place.tsx";
import type { Point } from "../road/skin/chart.ts";
import { chartArt } from "../road/skin/chart.ts";
import { ROAD, night, roadStyle, warm } from "../road/skin/look.ts";
import { MARKS, markOf } from "../road/skin/marks.ts";
import { berthOf } from "../berth.ts";
import { Token } from "../token.tsx";
import { paceOf } from "../pace.ts";
import { pressOf, topOf } from "../table.tsx";
import { useTurning } from "../turning.ts";
import { stopPage, thingPage } from "../wiki.tsx";
import { useCalm } from "./calm.ts";
import { overWindow, windowIn } from "./edges.ts";
import { installPhoneCss, scaled } from "../skin/phone.ts";
import { grows } from "../skin/grows.ts";

installPhoneCss();

/** The foot, where a stop's words and the button that sails stand. */
const FOOT = 60;
/** The lighthouse at the end: its height, and its lamp's from the water. */
const TALL = 118, LAMP = TALL * 0.8;
/** Where the first row stands, off Pip's boat, and how far from the end the last does. */
const fromOf = (box: DesignBox): number => berthOf(box, false).w + 26, TILL = 142;

const startOf = (box: DesignBox): Point => ({ x: 26, y: (topOf(box) + box.size.h - FOOT) / 2 + 12 });

/** Where each stop stands, never nearer to another than a finger is wide. */
function phoneSpots(map: MapView, box: DesignBox): Spots {
  const { w, h } = box.size, tap = pressOf(box);
  const seed = hashId(map.stops.map((s) => s.id).join());
  const count = new Map<number, number>();
  for (const s of map.stops) count.set(s.row, (count.get(s.row) ?? 0) + 1);
  // From under the string of lights to over the foot, with a line left for the word under the lowest.
  const top = topOf(box) + tap / 2 + 9, bottom = h - FOOT - tap / 2 - 12;
  // The first clear of Pip's boat in the corner.
  const from = fromOf(box), to = w - TILL;
  return Object.fromEntries(
    map.stops.map((s) => {
      if (s.kind === LAST_STOP) return [s.id, { x: w - 54, y: (top + bottom) / 2 + 26 }];
      const n = count.get(s.row)!, gap = Math.min(n === 2 ? 92 : 76, (bottom - top) / Math.max(1, n - 1));
      const span = gap * (n - 1), roll = hashId(`${seed}:${s.id}`);
      // A row is set a little out of line, as far as it has room to be.
      const free = Math.max(0, (bottom - top - span) / 2), swing = Math.max(-free, Math.min(free, Math.sin(s.row * 0.9 + (seed % 7)) * 16));
      const bend = Math.min(5, Math.max(0, (gap - tap) / 2));
      return [s.id, { x: from + (s.row * (to - from)) / Math.max(1, map.rows - 1) + (roll % 9) - 4, y: Math.max(top, Math.min(bottom, (top + bottom) / 2 + swing + (s.col - (n - 1) / 2) * gap + (((roll >>> 8) % 101) / 50 - 1) * bend)) }];
    }),
  );
}

/**
 * Where what Pip has just gained stands, from where he is: over him, under him, or at a side, the first that covers no
 * stop and no word under one; where each covers something, the one that covers least.
 */
function noteFrom(pip: Point, note: string, stops: readonly { readonly at: Point; readonly word: string }[], box: DesignBox): { readonly left: number; readonly top: number } {
  const w = note.length * 9, h = 20, side = pressOf(box);
  const taken = stops.flatMap(({ at, word }) => [{ x: at.x - 18, y: at.y - 18, w: 36, h: 36 }, { x: at.x - word.length * 3.6, y: at.y + side / 2 - 4, w: word.length * 7.2, h: word === "" ? 0 : 18 }]);
  const covers = ({ left, top }: { readonly left: number; readonly top: number }): number => {
    const x = pip.x + left - w / 2, y = pip.y + top;
    if (x < 4 || y < topOf(box) || y + h > box.size.h - FOOT) return Infinity;
    return taken.reduce((n, r) => n + Math.max(0, Math.min(x + w, r.x + r.w) - Math.max(x, r.x)) * Math.max(0, Math.min(y + h, r.y + r.h) - Math.max(y, r.y)), 0);
  };
  // Where he sets out he is close to the edge: over and under him it then begins at the edge.
  const inside = Math.max(0, 5 + w / 2 - pip.x);
  return [{ left: inside, top: -80 }, { left: inside, top: 22 }, { left: -w / 2 - 36, top: -34 }, { left: w / 2 + 36, top: -34 }].reduce((best, next) => (covers(next) < covers(best) ? next : best));
}

/** The picture is made at twice the window: its coasts, its depth lines and what stands on it are then as fine as on a desk's. */
const onPicture = ({ x, y }: Rect) => (p: Point): Point => ({ x: (p.x - x) * 2, y: (p.y - y) * 2 });

/** As a desk's chart has it (road/chart.tsx). */
export function phoneCoast(map: MapView, { seed, ways }: ChartProps["road"]["drawn"], act: number, box: DesignBox, spots: Spots = phoneSpots(map, box)): Picture & { readonly coast: Coast } {
  const out = windowIn(box), on = onPicture(out), start = startOf(box), beacon = spots[map.stops.at(-1)!.id]!, w = out.w * 2, h = out.h * 2, key = `chart-${act}-${seed}-${out.w}-${out.h}`;
  const legs = [...map.stops.filter((s) => s.row === 0).map((s) => [start, spots[s.id]!] as const), ...ways.map(([a, b]) => [spots[a]!, spots[b]!] as const)];
  const keep = [...Object.values(spots), start, ...legs.flatMap(([p, q]) => [0.25, 0.5, 0.75].map((t) => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t })))].map(on);
  return { key, svg: () => chartArt(act, seed, w, h, keep, on({ x: beacon.x + 8, y: beacon.y - 10 })), coast: { key, act, seed, w, h, keep, beacon: on({ x: beacon.x - 3, y: beacon.y - 6 }), tall: TALL * 2, far: [] } };
}

export function PhoneChart(props: ChartProps & { /** The way back from a chart held open over a page. */ readonly close?: () => void }): ReactNode {
  const { box, road, act } = props, { map, found } = useFound(props.map, road.drawn.seed, props.moving);
  const store = useStore();
  const spots = useMemo(() => phoneSpots(map, box), [map.stops.map((s) => s.id).join(), box.size.w, box.size.h]);
  const start = startOf(box);
  const [picked, setPicked] = useState<string | null>(null);
  const at = map.at === null ? start : spots[map.at]!;
  /** Pip over the place he is at; at one in the top row he has no room there, and stands beside it. */
  const drawnAt = (p: Point): { readonly left: number; readonly top: number } => (p.y - 62 < topOf(box) ? { left: -33, top: 16 } : { left: Math.max(0, 36 - p.x), top: -5 });
  const out = windowIn(box), on = onPicture(out), relief = useRelief(), sea = useRef<Under>(null);
  const { chart, there, sail } = useSail(props.moving, (id) => course(at, spots[id]!, 0, 0), (id) => { const is = drawnAt(at), then = drawnAt(spots[id]!); return { x: then.left - is.left, y: then.top - is.top }; }, (p) => sea.current?.goes(p === null ? null : on(p)));
  const lit = props.onLit !== undefined;
  useSweep(props.onLit, props.moving);
  usePaintedAhead(map, road, act);
  useCalm(true);
  // Held open over a page it is that page's, and the way there and back is the shell's.
  const page = useTurning("covered", props.close === undefined ? paceOf(store.getSnapshot()) : 0);

  const picture = useMemo(() => phoneCoast(map, road.drawn, act, box, spots), [spots, act, out.w, out.h]);

  const pip = there === null ? at : spots[there]!;
  const ahead = onFrom(map, map.next.length > 0 ? map.next : map.at === null ? [] : [map.at]);
  const taken = map.stops.filter((s) => s.been === "taken").map((s) => s.id);
  // The ways there and all that can still be reached from it, as a desk's chart lights them (BRIEF 5.178, the owner, 2026-12-25).
  const way = picked === null || !ahead.has(picked) ? null : waysBy(map, picked), off = (id: string): boolean => way !== null && !way.there.has(id) && !way.on.has(id);
  const step = (box.size.w - fromOf(box) - TILL) / Math.max(1, map.rows - 1);
  const reach = road.reach === 0 ? 74 : road.reach * step + 30;
  const pool = 70 + Math.min(4, road.reach) * 14;
  const beacon = spots[map.stops.at(-1)!.id]!;
  const key = picked === null || lit ? undefined : props.open[picked];
  const shown = map.stops.find((s) => s.id === picked);
  // The Choir Loft's three answers lay over the fight below it, which could be sailed to as well and heard no tap (a new player, 2026-12-27).
  const foot = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = foot.current;
    if (el === null) return;
    el.style.paddingLeft = el.style.paddingRight = "";
    const top = box.size.h - el.offsetHeight, under = map.stops.filter((s) => props.open[s.id] !== undefined && s.kind !== LAST_STOP && spots[s.id]!.y + 34 > top).map((s) => spots[s.id]!.x);
    if (under.length === 0) return;
    if (under[0]! < box.size.w / 2) el.style.paddingLeft = `${Math.max(...under) + 46}px`;
    else el.style.paddingRight = `${box.size.w - Math.min(...under) + 46}px`;
  });
  return (
    <div ref={page} className="ph" data-region="chart" style={{ ...ROAD, ...scaled(box), "--boat": `${berthOf(box, false).w + 10}px`, position: "absolute", inset: 0, color: "var(--pale)", fontFamily: "var(--font-body)", fontWeight: 500 } as CSSProperties}>
      <style>{grows(roadStyle)}</style>
      <div style={{ ...overWindow(box), background: "var(--chart-sea)" }}>
        <ChartSea coast={picture.coast} drawn={picture} way={sea} moving={props.moving} sweeps={lit ? SWEEP_MS : null} rests
          seen={{ stops: map.stops.filter((s) => s.kind !== LAST_STOP).map((s): StopSeen => ({ id: s.id, kind: s.kind, at: on(spots[s.id]!), size: sizeOf(s, props.open[s.id] !== undefined) * 2, is: s.been === "taken" ? "gone" : s.been === undefined && ahead.has(s.id) ? "on" : "off", next: !lit && props.open[s.id] !== undefined, up: picked === s.id })), pip: on({ x: pip.x, y: pip.y - 6 }), lit: props.lantern.lit > 0, reach: reach * 2, pool: pool * 2 }} />
        {!relief && <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle ${reach * 1.9}px at ${pip.x - out.x}px ${pip.y - out.y}px, ${night(0)} 40%, ${night(0.34)} 60%, ${night(0.6)} 100%)`, opacity: lit ? 0 : 1, transition: "opacity 1.2s" }} />}
      </div>
      <div ref={chart} className={props.moving ? "road-moving" : undefined} style={{ position: "absolute", inset: 0 }} onClick={(e) => (lit ? props.onLit!() : e.target instanceof Element && e.target.closest("button") === null && (picked === null ? props.close?.() : setPicked(null)))}>
        {!relief && road.reach > 0 && <div data-sails="" style={{ position: "absolute", left: pip.x - pool, top: pip.y - 10 - pool, width: pool * 2, height: pool * 2, background: `radial-gradient(closest-side, ${warm(0.62)}, ${warm(0.26)} 26%, ${warm(0.09)} 58%, transparent)`, pointerEvents: "none" }} />}
        <svg width={box.size.w} height={box.size.h} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }} fill="none" strokeLinecap="round">
          {map.stops.filter((s) => s.row === 0 && (map.at === null || taken.includes(s.id))).map((s) => (
            <Way key={s.id} d={course(start, spots[s.id]!, 10, 22)} gone={taken.includes(s.id)} on={way?.there.has(s.id) === true} dim={off(s.id)} />
          ))}
          {map.paths.map(([a, b]) => {
            const i = taken.indexOf(a), gone = i >= 0 && taken[i + 1] === b;
            const live = (a === map.at && map.next.includes(b)) || ahead.has(a);
            const on = way !== null && way.road(a, b) !== null;
            return <Way key={`${a}>${b}`} path={`${a}>${b}`} d={course(spots[a]!, spots[b]!, gone ? 15 : 22, 22)} gone={gone} on={on} dim={!live || (way !== null && !on)} />;
          })}
          <Sailed width={2.4} />
        </svg>
        {!relief && <Lighthouse act={act} at={beacon} lit={lit} moving={props.moving} />}
        {map.stops.map((s) => (
          <Stop key={s.id} stop={s} found={found.has(s.id)} word={(s.kind === "dark" && s.been === undefined ? s.name : undefined) ?? map.kinds[s.kind] ?? s.kind} title={wordsOf(s, map, road, act).title} boss={s.kind === LAST_STOP ? wordsOf(s, map, road, act).title : null} at={spots[s.id]!} side={pressOf(box)} actionKey={lit ? undefined : props.open[s.id]} here={s.id === map.at} picked={s.id === picked} relief={relief}
            dim={s.been !== "taken" && (!ahead.has(s.id) || off(s.id))} onPress={(k) => (k !== undefined && picked === s.id ? sail(s.id, k, true) : setPicked(s.id))} />
        ))}
        <Arrives at={pip} size={84} />
        <div data-sails="pip" aria-hidden="true" style={{ position: "absolute", left: pip.x, top: pip.y, pointerEvents: "none" }}>
          <div className="road-bob"><PipMark high={44} lit={props.lantern.lit > 0} {...drawnAt(pip)} /></div>
          {props.note != null && picked === null && <span role="status" className="ph-note" style={noteFrom(pip, props.note, map.stops.filter((s) => s.id !== map.at).map((s) => ({ at: spots[s.id]!, word: props.open[s.id] === undefined ? "" : (map.kinds[s.kind] ?? s.kind) })), box)}>{props.note}</span>}
        </div>
      </div>
      {!lit && (
        <div ref={foot} className="ph-foot" data-region="stop-words" style={{ minHeight: FOOT }}>
          {shown === undefined ? <Marks map={map} /> : <Says {...wordsOf(shown, map, road, act)} />}
          {shown === undefined && <Light {...props} ahead={ahead} />}
          {props.close !== undefined ? (
            <button type="button" className="quiet" data-control="chart-close" onClick={props.close}>Back</button>
          ) : key !== undefined ? (
            <button type="button" className="go" data-action-key={key} data-action-name={store.nameOf(key)} data-control="sail" data-at-once="" onClick={(e) => sail(picked!, key, e.detail !== 0)}>Sail</button>
          ) : null}
        </div>
      )}
    </div>
  );
}

function Way(props: { readonly d: string; readonly path?: string; readonly gone: boolean; readonly on: boolean; readonly dim: boolean }) {
  if (props.gone) return <g><path d={props.d} stroke={warm(0.22)} strokeWidth={6} /><path data-path={props.path} d={props.d} stroke="var(--warm)" strokeWidth={1.8} /></g>;
  return <path data-path={props.path} data-lit={props.on ? "" : undefined} d={props.d} stroke={props.on ? "var(--warm)" : "var(--pale)"} strokeOpacity={props.on ? 1 : props.dim ? 0.2 : 0.62} strokeWidth={props.on ? 2.8 : 2} strokeDasharray="0.5 5.5" />;
}

/** How large a stop's mark is. */
const sizeOf = (s: MapStopView, open: boolean): number => (s.been === "taken" ? 24 : s.kind === "hard" ? 36 : open ? 34 : 29);

function Stop(props: { readonly stop: MapStopView; readonly found: boolean; readonly word: string; /** What a press on it says first: "Fight: Bottlecap". Its page is that one's (yardkit, 2026-12-24: it was the kind's). */ readonly title: string; /** The name of who keeps the beacon. */ readonly boss: string | null; readonly at: Point; readonly side: number; readonly actionKey: ActionKey | undefined; readonly here: boolean; readonly picked: boolean; readonly dim: boolean; /** Its thing stands on the water, and the ring round it is on that. */ readonly relief: boolean; readonly onPress: (key: ActionKey | undefined) => void }) {
  const { stop: s, side, boss } = props;
  const open = props.actionKey !== undefined, gone = s.been === "taken";
  const harder = s.kind === "hard" || s.kind === "ambush";
  /** Dark water the lantern has shown. */
  const met = !props.dim && s.been === undefined && (s.kind === "dark" || s.kind === "ambush");
  const size = sizeOf(s, open);
  // The lighthouse is the last stop: all of it is pressed.
  const place = boss === null ? { left: props.at.x - side / 2, top: props.at.y - side / 2, width: side, height: side } : { left: props.at.x - 34, top: props.at.y - TALL, width: 76, height: TALL + 18 };
  return (
    <button type="button" className="ph-stop" data-thing={thingPage(props.title) ?? stopPage(s.kind) ?? undefined} {...(props.picked ? {} : { "data-tip-through": "" })} data-stop={s.id} data-stop-kind={s.kind} data-stop-been={s.been ?? (open ? "next" : "ahead")} data-opens={props.actionKey} aria-pressed={props.picked} aria-current={props.here ? "location" : undefined}
      aria-label={boss ?? (gone ? `${props.word}, passed` : props.word)} style={{ ...place, opacity: gone || boss !== null ? 1 : s.been === "passed" ? 0.16 : props.dim ? (open ? 0.62 : 0.32) : 1, color: harder && !gone ? "var(--danger)" : "var(--pale)" }} onClick={() => props.onPress(props.actionKey)}>
      {props.found && <i className="road-found" />}
      {!props.relief && (gone || met) && <span className="road-lamp" style={{ width: 54, height: 54, margin: -27, opacity: gone ? 1 : 0.6 }} />}
      {(open || props.picked) && <span className="road-ring" data-picked={props.picked ? "" : undefined} data-relief={props.relief ? "" : undefined} style={boss === null ? { inset: 1 } : { inset: "auto auto 0 12px", width: 44, height: 44 }} />}
      {!props.relief && boss === null && <Mark svg={gone ? MARKS["lamp"]! : markOf(s.kind)} size={size} />}
      {(open || boss !== null) && <span className="ph-stop-word" data-end={boss === null ? undefined : ""}>{boss ?? props.word}</span>}
    </button>
  );
}

/** The lighthouse at the end of the chart, dark until its keeper falls. */
function Lighthouse(props: { readonly act: number; readonly at: Point; readonly lit: boolean; readonly moving: boolean }) {
  const { x, y } = props.at;
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {props.lit && <>
        <div style={{ position: "absolute", left: x, top: y - LAMP, width: 0, height: 0, transform: "rotate(-20deg)", animation: props.moving ? `road-sweep ${SWEEP_MS}ms cubic-bezier(.4,0,.3,1) both` : undefined }}>
          <div style={{ position: "absolute", right: 0, top: -130, width: 1100, height: 260, background: `linear-gradient(270deg, ${warm(0.75)}, ${warm(0.2)} 40%, ${warm(0.05)})`, clipPath: "polygon(100% 50%, 0 0, 0 100%)" }} />
        </div>
        <div style={{ position: "absolute", left: x - 80, top: y - LAMP - 80, width: 160, height: 160, borderRadius: "50%", background: `radial-gradient(circle, ${warm(0.95)}, ${warm(0.3)} 26%, transparent 68%)`, animation: props.moving ? "road-kindle .7s ease-out both" : undefined }} />
      </>}
      <img src={beaconOf(props.act, props.lit)} alt="" style={{ position: "absolute", left: x - TALL * 0.232, top: y - TALL * 0.92, height: TALL, filter: `drop-shadow(0 0 6px ${night(0.9)})` }} />
    </div>
  );
}

function Says({ title, lines }: { readonly title: string; readonly lines: readonly string[] }) {
  return (
    <div className="ph-says-stop">
      <b className="display">{title}</b>
      <span>{lines.map((l) => <span key={l}>{l}</span>)}</span>
    </div>
  );
}

const MET = ["fight", "hard", "cove", "shop", "wreck", UNKNOWN_STOP, "dark", "ambush"];

/** What the marks mean, while no stop is asked about. */
function Marks({ map }: { readonly map: MapView }) {
  const kinds = MET.filter((kind) => map.stops.some((s) => s.kind === kind) && (kind !== "dark" || !map.stops.some((s) => s.kind === UNKNOWN_STOP)));
  return (
    <div data-region="key" className="ph-key">
      {kinds.map((kind) => (
        <span key={kind}><i style={{ color: kind === "hard" || kind === "ambush" ? "var(--danger)" : undefined }}><StopThing kind={kind} size={26} /></i>{map.kinds[kind]}</span>
      ))}
    </div>
  );
}

/** What waits in the fights ahead, and what the lantern shows. */
function Light({ road, lantern, map, ahead, act }: ChartProps & { readonly ahead: ReadonlySet<string> }) {
  const dark = map.stops.some((s) => ahead.has(s.id) && s.been === undefined && [UNKNOWN_STOP, "dark", "ambush"].includes(s.kind));
  const said = lightSaid({ lit: lantern.lit, act, road, dark, all: road.row >= map.stops.at(-1)!.row - 1 });
  return (
    <div className="ph-light tokens">
      <Ahead road={road} size={17} />
      {said !== null && <Token said={said} size={17} lit={lantern.lit > 0} region="light" />}
    </div>
  );
}
