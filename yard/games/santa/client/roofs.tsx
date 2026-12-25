// The map: a town in the snow, painted, and the night goes from left to right through it. In each window is who sleeps there. One floor is a
// fight, two floors a hard one. Behind him it is dark but for the windows he lit, and one house behind him comes Krampus, who goes into every
// house he was in. Where things stand is board.ts's, what is said of them content/stops.ts's.
// It draws the shell's map facts (page.ts `MapFacts`) with the attributes of the shell's own map (ui/RunMap.tsx).

import type { CSSProperties, FocusEvent, PointerEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { LAST_STOP } from "../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import type { MapFacts, MapStopFacts } from "../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { stopLine, stopSays, useCourse, useStopPage } from "../../../packages/shell/src/ui/RunMap.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Developer } from "../content/developers.ts";
import { HOMES, krampusTold, sackTold, stopTold } from "../content/stops.ts";
import type { Box, Lot } from "./board.ts";
import { boardOf, boxOf, track, windowIn, windowOn } from "./board.ts";
import type { Light, Row, Size } from "./ink.tsx";
import { Ink, Page, Pane, Piece, Sheet, Sleigh, Snow, pullerSize, sleighLong } from "./ink.tsx";
import { PICTURES, painted } from "./painted.ts";
import type { Night, Place } from "./people.ts";
import { placeOf } from "./people.ts";
import { marked, reach, through } from "./route.ts";
import { Parcel } from "./presents.tsx";
import { GROUND } from "./town.ts";

const n1 = (n: number): number => Math.round(n * 10) / 10;

/** Who waits in an act's last house, by its fight: black in the big window. */
const WAITS: Readonly<Record<string, string>> = { fireplace: "firewall", window: "captcha", legacy: "legacy", cloud: "cloud", lights: "lights", queen: "queen", debt: "debt", bottleneck: "bottleneck", consensus: "consensus", krampus_list: "list", krampus_basket: "basket", krampus_chain: "chain" };
function Waits({ who, at }: { readonly who: string; readonly at: Box }) {
  const p = PICTURES[`${who}.rest`];
  if (p === undefined) return null;
  const k = Math.min((at.w * 1.1) / p.w, (at.h * 0.84) / p.h);
  return <svg x={at.x} y={at.y} width={at.w} height={at.h} viewBox={`0 0 ${at.w} ${at.h}`} style={{ overflow: "hidden" }}><image href={p.url} x={n1((at.w - p.w * k) / 2)} y={n1(at.h - p.h * k)} width={n1(p.w * k)} height={n1(p.h * k)} style={{ filter: "brightness(.34) saturate(.5)" }} /></svg>;
}

/** What binds a piece to the snow, on its box: a flat shadow under its foot, away from the moon. */
const Shadow = ({ at: { piece, s } }: { readonly at: Lot }) => <span aria-hidden="true" style={{ position: "absolute", left: piece.w * s * 0.03, width: piece.w * s * 1.02, top: piece.foot * s - 9 * s, height: 34 * s, borderRadius: "50%", background: "var(--night-deep)", opacity: 0.42, pointerEvents: "none" }} />;

// ---- a stop --------------------------------------------------------------------------------------------------------------------

type StopProps = { readonly stop: MapStopFacts; readonly map: MapFacts; readonly at: Lot; readonly z: number; readonly actionKey: ActionKey | undefined; readonly place: Place; readonly who: Developer | null; readonly lit: boolean; readonly goes: boolean; readonly planned: boolean; readonly plot: ((id: string) => void) | null; /** Where the one way on from it leads, if there is only one. */ readonly only: string | null; /** Krampus has been in there since, or comes to it now. */ readonly after: "was" | "comes" | null };

function wordsOf(p: StopProps, word: string): { readonly title: string; readonly line: string } {
  const { stop: s, who, place } = p, { name: _, ...unnamed } = s, told = stopTold({ place, word, name: s.name, pays: stopSays(s), line: stopLine(unnamed), been: s.been, who, lit: p.lit, krampus: p.after !== null, only: p.only });
  return p.plot === null ? told : { ...told, line: `${told.line} ${p.actionKey !== undefined ? (p.planned ? "Marked. Press again to go in." : "Press to mark it, press again to go in.") : p.planned ? "Marked on your way. Press to take it off." : "Press to mark it on your way."}`.trim() };
}

function Stop(p: StopProps) {
  const { stop: s, at, place, who, lit } = p, open = p.actionKey !== undefined, done = s.been !== undefined, word = p.map.kinds[s.kind] ?? s.kind, here = p.map.at === s.id;
  const tip = useTip(wordsOf(p, word), { page: useStopPage(s, word) }), { piece } = at, win = windowIn(at), home = HOMES.includes(place), box = boxOf(at);
  // Dark: he went another way, or Krampus was there after him, or nobody lives there tonight. Where he left nothing it burns until Krampus comes.
  const empty = (place === "house" || place === "hard") && who === null, shut = p.after === null || lit ? null : p.after === "comes" && p.goes ? "shuts" : "shut", light: Light = lit ? "lit" : empty || s.been === "passed" || p.after !== null ? "dark" : "faint";
  const dark = home ? light === "dark" : done && !here;
  const drawn = (
    <><Shadow at={at} /><span className="i-lifts" style={{ position: "absolute", inset: 0 }}>
      <img src={dark ? piece.dark : piece.lit} alt="" draggable={false} data-near={open ? "" : undefined} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", transform: at.flip ? "scaleX(-1)" : undefined }} />
      <svg aria-hidden="true" width={box.w} height={box.h} viewBox={`0 0 ${piece.w} ${piece.h}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {/* What he lit falls out on the snow. */}
        {lit && win !== null && <path d={`M${win.x} ${piece.foot - 14}H${win.x + win.w}L${win.x + win.w + 46} ${piece.foot + 44}H${win.x - 46}Z`} fill="var(--glow-pale)" opacity="0.85" />}
        {place === "event" && !dark && win !== null && <path d={`M${win.x + 6} ${win.y + win.h - 8}L${win.x - 34} ${win.y - 190}H${win.x + win.w + 74}L${win.x + win.w - 6} ${win.y + win.h - 8}Z`} fill="var(--glow-pale)" opacity={open ? 0.7 : 0.5} />}
        {place === "boss" && win !== null && !dark && <Waits who={WAITS[s.case ?? ""] ?? ""} at={win} />}
        {place !== "boss" && home && win !== null && <Pane {...win} light={light} row={at.row} who={who?.id ?? null} line={4} goes={p.goes} shut={shut} />}
        {p.after !== null && <g transform={`translate(${n1(piece.w / 2)} ${piece.foot + 4}) scale(2.2)`}><Prints row={at.row} /></g>}
        {p.planned && <g transform={`translate(${n1(piece.w * 0.9)} ${piece.foot + 12}) scale(${n1(64 / (80 * at.s))})`}><path d="M0 0V-76" stroke="var(--k)" strokeWidth="6" strokeLinecap="round" /><Ink d="M2 -76L42 -63L2 -48Z" fill="var(--coat)" w={3} /></g>}
      </svg>
    </span></>
  );
  const attrs: Record<string, string> = { "data-stop": s.id, "data-stop-kind": s.kind, "data-stop-been": s.been ?? (open ? "next" : "ahead"), ...(here ? { "aria-current": "location" } : {}) };
  const style = { position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, zIndex: p.z } as const, label = who === null ? word : `${who.name}, ${word}`;
  // (the owner, 2026-12-25: "marking a house clicks it", and "when I click on a house to mark it it puts a white box around it") A press marks a house, also one he can go
  // to now, and only the second goes in; the flag shows it, never `data-selected`, which the shell draws a box round. One button for both, so that the keys stay on it.
  if (open) return <span style={{ display: "contents" }} onClick={() => p.planned || p.plot?.(s.id)}><ActionButton actionKey={p.actionKey!} goods={!p.planned} tip={tip} label={p.planned ? `Go in: ${label}` : `Mark: ${label}`} control={`stop-${s.id}`} attrs={{ ...attrs, ...(p.planned ? { "data-marked": "" } : {}) }} className="i-bare i-stop" style={style}>{drawn}</ActionButton></span>;
  if (p.plot !== null && !done && !here) return <button type="button" {...tip} {...attrs} className="i-bare i-stop" aria-label={label} aria-pressed={p.planned} data-control={`plot-${s.id}`} data-marked={p.planned ? "" : undefined} onClick={() => p.plot!(s.id)} style={style}>{drawn}</button>;
  return <div {...attrs} {...tip} role="img" aria-label={label} style={style}>{drawn}</div>;
}

const CSS = `
.i-lifts { transition: transform 130ms ease-out; pointer-events: none; }
.i-page button.i-stop:hover > .i-lifts, .i-page button.i-stop:focus-visible > .i-lifts { transform: translateY(-6px); }
.i-lifts > img[data-near] { filter: drop-shadow(2.5px 0 0 #fff) drop-shadow(-2.5px 0 0 #fff) drop-shadow(0 2.5px 0 #fff) drop-shadow(0 -2.5px 0 #fff); }
.i-page button.i-stop:hover, .i-page button.i-stop:focus-visible { outline: none; }
:root[data-input="keys"] .i-page button.i-stop:focus-visible { outline: 3px solid var(--sheet); outline-offset: 4px; }
@keyframes i-veil { from { opacity: 0; } }
.i-name { position: absolute; transform: translateX(-50%); z-index: 171; white-space: nowrap; font: 700 var(--fs-md)/1.1 var(--font-body); color: var(--k); pointer-events: none; }
.i-name > span { background: var(--sheet); border: 2px solid var(--k); padding: 0 6px 1px; }
.i-goes-in > span { background: var(--coat); color: var(--sheet); }
.i-name[data-lit] > span { background: var(--glow); }
@keyframes i-step { from { transform: translate(var(--dx), var(--dy)); } to { transform: none; } }
`;

/** His prints over the snow to a door: a bare foot, a hoof, a bare foot. */
const Prints = ({ row }: { readonly row: Row }) => <g fill={`var(--dark-${row})`}>{Array.from({ length: 7 }, (_, i) => <g key={i} transform={`translate(${-66 + i * 11} ${n1(15 - i * 1.1 + (i % 2) * 6)}) rotate(82) scale(1.35)`}>{i % 2 === 0 ? <path d="M-1.9 3.4C-3 0 -2.6 -3 0 -3.4C2.6 -3 2.4 0 1.7 3.4ZM-2.4 -4.4h1.3M-.4 -5h1.3M1.5 -4.6h1.2" stroke={`var(--dark-${row})`} strokeWidth="1" /> : <path d="M-.5 -4C-3 -3 -3.4 2 -1.2 3.6C-.4 2 -.4 -1 -.5 -4ZM.6 -4C3 -3 3.4 2 1.4 3.6C.5 2 .5 -1 .6 -4Z" />}</g>)}</g>;

function Follows(props: { readonly x: number; readonly y: number; readonly high: number; readonly z: number; readonly night: Night }) {
  const { night } = props, tip = useTip({ title: "Krampus", line: krampusTold({ brings: night.brings, left: night.left, gave: night.gave.length }) }, { focusable: false });
  // Painted he looks left, so he is turned round: he looks after the sleigh. His basket is painted full: what it lacks yet is drawn dark over it.
  const { x, y, high } = props, pic = PICTURES["krampus.small"]!, wide = (high * pic.w) / pic.h, glow = Math.min(1, night.left / 6), lacks = Math.round((1 - glow) * 100);
  return (
    <div {...tip} role="img" aria-label="Krampus" data-region="krampus" style={{ position: "absolute", left: x - wide * 0.5, top: y - high, width: wide, height: high, zIndex: props.z }}>
      <span style={{ position: "absolute", inset: 0, transform: "scaleX(-1)" }}>
        <img src={pic.url} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
        <img src={pic.url} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", filter: "brightness(.42) saturate(.5)", clipPath: `polygon(51% 14.5%, 100% 14.5%, 100% ${n1(14.5 + lacks * 0.25)}%, 51% ${n1(14.5 + lacks * 0.25)}%)` }} />
      </span>
    </div>
  );
}

/** The sack as it is now, with its number: how many he can still open or leave. */
function SackNow({ n, w, style }: { readonly n: number; readonly w: number; readonly style: CSSProperties }) {
  const tip = useTip(sackTold(n), { page: "t:present" }), u = w / 200;
  return (
    <div {...tip} role="img" aria-label={n === 1 ? "1 present left" : `${n} presents left`} data-region="map-sack" style={{ position: "absolute", width: w, height: 176 * u, ...style }}>
      <svg aria-hidden="true" width={w} height={176 * u} viewBox="0 0 200 176" style={{ position: "absolute", inset: 0 }}><path d="M14 92C10 66 52 58 100 58S190 66 186 92V112H14Z" fill="var(--k)" strokeLinejoin="round" stroke="var(--k)" strokeWidth="6" /></svg>
      {[[22, 34], [106, 30], [64, 24], [70, 46]].slice(0, n).map(([x, y]) => <span key={x} style={{ position: "absolute", left: x! * u, top: y! * u }}><Parcel w={72 * u} /></span>)}
      <svg aria-hidden="true" width={w} height={176 * u} viewBox="0 0 200 176" style={{ position: "absolute", inset: 0 }} strokeLinejoin="round"><path d="M12 90C30 104 62 98 84 106C112 114 148 98 188 90C198 122 194 156 180 170C130 178 62 177 20 170C4 152 4 118 12 90Z" fill="var(--sack)" stroke="var(--k)" strokeWidth="5" /><path d="M188 90C198 122 194 156 180 170C150 175 120 176 92 175.500C140 160 158 130 158 97C170 95 180 92 188 90Z" fill="var(--sack-2)" /></svg>
      <span aria-hidden="true" className="display" style={{ position: "absolute", left: 62 * u, width: 76 * u, top: 96 * u, height: 68 * u, boxSizing: "border-box", background: "var(--sheet)", border: `${Math.max(2, 4 * u)}px solid var(--k)`, fontSize: 62 * u, lineHeight: `${56 * u}px`, textAlign: "center", color: "var(--k)" }}>{n}</span>
    </div>
  );
}

/** What a page points at: the last one entered, let go of a little after it is left, so that from one house to the next nothing flickers. A finger's stays until the next touch. */
function usePointed(): readonly [string | null, { readonly onPointerOver: (e: PointerEvent) => void; readonly onPointerOut: (e: PointerEvent) => void; readonly onFocus: (e: FocusEvent) => void; readonly onBlur: () => void }] {
  const [at, setAt] = useState<string | null>(null), t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  const on = (e: { readonly target: EventTarget }): void => { const id = (e.target as Element).closest?.<HTMLElement>("[data-stop]")?.dataset["stop"]; if (id === undefined) return; clearTimeout(t.current); setAt(id); };
  const off = (): void => { clearTimeout(t.current); t.current = setTimeout(() => setAt(null), 140); };
  return [at, { onPointerOver: (e) => { if (e.pointerType === "touch") setAt(null); on(e); }, onPointerOut: (e) => { if (e.pointerType !== "touch") off(); }, onFocus: on, onBlur: off }];
}

const shared = (a: Box, b: Box): number => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
/** What is looked at in a stop: a home's window; of what is no home its upper part, where the clock, the lid and the wares are. */
const tellsOf = (l: Lot, place: Place): Box => { const b = boxOf(l); return (HOMES.includes(place) ? windowOn(l) : null) ?? { ...b, h: b.h * 0.6 }; };

export type RoofsProps = { readonly map: MapFacts; readonly open: Readonly<Record<string, ActionKey>>; readonly size: Size; readonly act: number; readonly night: Night; readonly phone: boolean; readonly moves: boolean; /** Looked at from another page: nothing goes out as it comes. */ readonly still?: boolean; /** What the way into this act has given back of his minutes. */ readonly back?: number | null; readonly children?: ReactNode };

export function Roofs(props: RoofsProps) {
  const { map, open, size, night } = props, { w, h } = size, l = boardOf(map, props.act, size, props.still === true ? 0 : props.phone ? 48 : 36), { u } = l, [course, toggle] = useCourse(map);
  const byId = new Map(map.stops.map((s) => [s.id, s])), next = new Set<string>(map.next?.length ? map.next : (map.after ?? Object.keys(open))), hereAt = map.at === null ? null : l.at(map.at), hereRow = map.at === null ? -1 : (byId.get(map.at)?.row ?? 0);
  const lived = (s: MapStopFacts) => HOMES.includes(placeOf(s.kind)), litOf = (s: MapStopFacts): boolean => { const d = night.at(s.id); return d !== null && s.been === "taken" && night.got(d.id); };
  // One house behind him: Krampus has been in all he was in before that one, and comes to it as the page does.
  const visited = map.stops.filter((s) => lived(s) && s.been === "taken" && s.id !== map.at).sort((a, b) => (a.row ?? 0) - (b.row ?? 0)), his = visited.at(-1), comes = his !== undefined && his.row === hereRow - 1;
  const afterOf = (s: MapStopFacts): StopProps["after"] => (s === his ? "comes" : visited.includes(s) ? "was" : null);
  const pulls = night.pulls, tells = map.stops.map((s) => tellsOf(l.at(s.id), placeOf(s.kind)));
  // Each stands before the house he is at, under its window, where he covers the least of what is looked at.
  const spot = (a: Lot, w0: number, h0: number, offs: readonly (readonly [number, number])[]): { readonly x: number; readonly y: number } => offs.map(([dx, dy], i) => { const x = Math.min(w - w0 / 2 - 4, Math.max(w0 / 2 + 4, a.x + dx * u)), y = Math.min(h - 4, a.y + dy * u); return { x, y, bad: tells.reduce((n, t) => n + shared(t, { x: x - w0 / 2, y: y - h0, w: w0, h: h0 }), 0) + i }; }).reduce((a, b) => (b.bad < a.bad ? b : a));
  const sl = (hereAt === null ? 0.74 : 0.54) * u, long = sleighLong(pulls.length) * sl, tallest = 60 * sl;
  const slAt = hereAt === null ? { x: w * 0.075, y: h * (props.phone ? 0.2 : 0.13) + 62 * sl * Math.max(0.6, ...pulls.map(pullerSize)) } : ((p) => ({ x: Math.max(74 * sl, p.x - long / 2 + 57 * sl), y: p.y }))(spot(hereAt, long, tallest, [[0, 26], [14, 26], [-14, 26], [28, 28], [-28, 28], [44, 30], [-44, 30]]));
  const high = 96 * u, kAt = his === undefined ? { x: Math.max(18, w * 0.02), y: h - 8 * u } : ((b) => spot(l.at(his.id), high * 0.33, high, [[-b / 2 - 10, 10], [b / 2 + 10, 10], [-b / 2 - 20, 16], [b / 2 + 20, 16]]))(boxOf(l.at(his.id)).w / u);
  const paths = map.paths.map(([a, b]) => {
    const sa = byId.get(a), sb = byId.get(b), walked = sa?.been === "taken" && sb?.been === "taken", now = a === map.at && next.has(b), gone = !walked && (sa?.been === "passed" || sb?.been !== undefined || (sa?.been === "taken" && a !== map.at));
    return { a, b, d: track(l.at(a), l.at(b), u), how: walked ? "walked" : now ? "now" : gone ? "gone" : "ahead" };
  });
  const ways = paths.filter((p) => p.how === "now" || p.how === "ahead").map((p) => [p.a, p.b] as const), can = reach([...next], ways);
  // The houses he marked, as far as he can still come to them, and the streets a drive through all of them takes.
  const marks = course.filter((id) => can.has(id)), plan = through(marks, [...next], ways);
  const mark = (id: string): void => { const now = marked(marks, id, ways); for (const m of new Set([...course, id])) if (course.includes(m) !== now.includes(m)) toggle(m); };
  // An act begins with a way to each of its first doors, out of the night at the left.
  const into = map.at !== null ? [] : [...next].map((b) => { const to = l.at(b), y = to.y + 7 * u, x = to.x - to.piece.w * to.s * 0.16; return { a: "", b, d: `M${-20} ${y}H${x}` }; });
  // What is pointed at, the ways there from where he stands, and all that can still be reached from it; nothing where no way leads there any more.
  const [over, points] = usePointed(), at = over !== null && can.has(over) ? over : null;
  const there = at === null ? null : reach([at], ways.filter(([a, b]) => can.has(a) && can.has(b)).map(([a, b]) => [b, a] as const)), on = at === null || there === null ? null : new Set([...there, ...reach([at], ways)]), isOn = (p: { readonly a: string; readonly b: string }): boolean => on !== null && on.has(p.b) && (on.has(p.a) || (p.a === map.at && there!.has(p.b)));
  const upOf = (s: MapStopFacts): boolean => (on === null ? s.id === map.at || next.has(s.id) : on.has(s.id) || s.id === map.at);
  // Nearer to us stands before what is further back; what can be gone to stands before all of it.
  const zOf = (y: number, up: boolean): number => (up ? 100 : 2) + Math.round((Math.max(0, y) / h) * 50);
  const nameOf = (id: string): string => { const s = byId.get(id)!; return (lived(s) ? night.at(id)?.name : undefined) ?? `the ${(map.kinds[s.kind] ?? s.kind).toLowerCase()}`; };
  const onlyOf = (s: MapStopFacts): string | null => { const to = map.paths.filter(([a]) => a === s.id).map(([, b]) => b); return s.been === undefined && to.length === 1 && byId.get(to[0]!)?.kind !== LAST_STOP ? nameOf(to[0]!) : null; };
  return (
    <Page act={props.act} region="map" style={{ width: w, height: h, isolation: "isolate" }}>
      <style>{CSS}</style>
      <img src={GROUND[l.area]} alt="" draggable={false} style={{ position: "absolute", left: 0, top: l.ground.top, width: w, height: l.ground.h, pointerEvents: "none" }} />
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", mixBlendMode: "multiply", background: `linear-gradient(rgba(38, 74, 214, ${l.ground.night[0]}), rgba(38, 74, 214, ${l.ground.night[1]}))` }} />
      {/* The runners' two lines through the snow: what he has driven is dark, what lies ahead is faint, and what he let go is hardly there. */}
      <Sheet size={size}>
        {paths.filter((p) => p.how !== "now").map((p) => (
          <g key={`${p.a}>${p.b}`} data-path={`${p.a}>${p.b}`} fill="none" opacity={p.how === "gone" ? 0.2 : p.how === "walked" ? 1 : 0.85}>
            <path d={p.d} stroke={p.how === "walked" ? "var(--k)" : "var(--track)"} strokeWidth={(p.how === "walked" ? 10 : 8.4) * u} /><path d={p.d} stroke="var(--track-bed)" strokeWidth={(p.how === "walked" ? 5.4 : 4.6) * u} />
          </g>
        ))}
      </Sheet>
      <Snow size={size} n={Math.round((w * h) / 26000)} falls={props.moves} />
      {l.things.map((t, i) => { const b = boxOf(t); return <span key={i} aria-hidden="true" style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, zIndex: zOf(t.y, false), pointerEvents: "none" }}><Shadow at={t} /><img src={t.piece.lit} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", transform: t.flip ? "scaleX(-1)" : undefined }} /></span>; })}
      {/* The ways he can take now lie over the roofs before them, and so do all that go by what is pointed at, while the rest of the night is dimmed. */}
      {on !== null && <div aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: 60, background: "var(--night-deep)", opacity: 0.66, pointerEvents: "none", animation: "i-veil 120ms linear" }} />}
      <Sheet size={size} style={{ zIndex: 61 }}>
        {[...into.filter((p) => on === null || there!.has(p.b)), ...paths.filter((p) => (on === null ? p.how === "now" : isOn(p)))].map((p) => { const to = on === null || there!.has(p.b); return <g key={`${p.a}>${p.b}`} data-path={`${p.a}>${p.b}`} fill="none"><path d={p.d} stroke="var(--k)" strokeWidth={(to ? 15 : 10) * u} /><path d={p.d} stroke="#fff" strokeWidth={(to ? 11 : 6) * u} />{to && <path d={p.d} stroke="var(--k)" strokeWidth={2.2 * u} strokeDasharray={`${9 * u} ${7 * u}`} />}</g>; })}
        {[...into, ...paths].map((p) => { const w = `${p.a}>${p.b}`, sure = plan.sure.has(w) || (p.a === map.at && plan.sure.has(`>${p.b}`)); return (sure || plan.may.has(w) || (p.a === map.at && plan.may.has(`>${p.b}`))) && <path key={`plan ${w}`} data-plan={sure ? "sure" : "may"} d={p.d} fill="none" stroke="var(--coat)" strokeWidth={(sure ? 7 : 4) * u} strokeLinecap="round" strokeDasharray={sure ? undefined : `${1 * u} ${11 * u}`} />; })}
      </Sheet>
      <div {...points} style={{ display: "contents" }}>{map.stops.map((s) => { const who = lived(s) ? night.at(s.id) : null, lot = l.at(s.id); return <Stop key={s.id} stop={s} map={map} at={lot} z={zOf(lot.y, upOf(s))} actionKey={open[s.id]} place={placeOf(s.kind)} who={who} lit={litOf(s)} goes={props.still !== true && props.moves && who !== null && !litOf(s) && (s === his ? comes : s.row === hereRow && s.been === "passed")} planned={marks.includes(s.id)} plot={can.has(s.id) ? mark : null} only={onlyOf(s)} after={afterOf(s)} />; })}</div>
      {/* The names lie over every roof: the row in front would cover them. */}
      {map.stops.map((s) => { const who = lived(s) ? night.at(s.id) : null, lit = litOf(s), lot = l.at(s.id); return who !== null && (on === null ? lit || open[s.id] !== undefined : on.has(s.id)) && <span key={s.id} className="i-name" data-lit={lit ? "" : undefined} style={{ left: lot.x, top: lot.y + ((props.phone ? 3 : 7) + (s.id === map.at ? 24 : 0)) * u }}><span>{who.name}</span></span>; })}
      {/* What the second press does, on the marked house he can go to now. */}
      {marks.filter((id) => open[id] !== undefined).map((id) => { const b = boxOf(l.at(id)); return <span key={`in ${id}`} aria-hidden="true" className="i-name i-goes-in" style={{ left: b.x + b.w / 2, top: b.y + b.h * 0.34 }}><span>Go in</span></span>; })}
      {/* In the last act he is in the house already: his shape is in its window. */}
      {props.act < 4 && <Follows {...kAt} z={his === undefined ? 169 : 59} high={high} night={night} />}
      <SackNow n={night.sack} w={props.phone ? 62 : 118 * u} style={{ right: w * 0.03, top: props.phone ? 54 : 50, zIndex: 3 }} />
      <Piece x={slAt.x} y={slAt.y} s={sl} style={{ zIndex: 170 }}><Sleigh team={pulls} lamp={1} /></Piece>
      {map.at === null && (props.back ?? 0) > 0 && <span className="i-note" role="status" style={{ position: "absolute", left: props.phone ? 160 : 20, top: props.phone ? 58 : 46, zIndex: 172, padding: props.phone ? "2px 10px 3px" : "5px 14px 6px", fontFamily: "var(--font-body)", fontSize: props.phone ? "var(--fs-md)" : "var(--fs-lg)", lineHeight: 1.25 }}>On the way here you got {props.back} minutes back.</span>}
      {props.children}
    </Page>
  );
}
