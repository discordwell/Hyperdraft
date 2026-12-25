// The map: a town in the snow, painted, and the night goes from left to right through it. In each window is who sleeps there. One floor is a
// fight, two floors a hard one. Behind him it is dark but for the windows he lit, and one house behind him comes Krampus, who goes into every
// house he was in. Where things stand is board.ts's, what is said of them content/stops.ts's.
// It draws the shell's map facts (page.ts `MapFacts`) with the attributes of the shell's own map (ui/RunMap.tsx).

import type { CSSProperties, FocusEvent, PointerEvent, ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { LAST_STOP } from "../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import type { MapFacts, MapStopFacts } from "../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { stopLine, stopSays, useCourse, useStopPage } from "../../../packages/shell/src/ui/RunMap.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Developer } from "../content/developers.ts";
import { HOMES, krampusTold, sackTold, stopTold } from "../content/stops.ts";
import type { Box, Lot } from "./board.ts";
import { boardOf, boxOf, windowIn } from "./board.ts";
import type { Light, Row, Size } from "./ink.tsx";
import { Ink, Page, Pane, Piece, Sleigh, Snow, sleighLong } from "./ink.tsx";
import { PICTURES } from "./painted.ts";
import type { Night, Place } from "./people.ts";
import { placeOf } from "./people.ts";
import { marked, reach, through } from "./route.ts";
import { Parcel } from "./presents.tsx";
import type { Area } from "./town.ts";
import type { Road } from "./streets.tsx";
import { Ground, Streets } from "./streets.tsx";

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
const Shadow = ({ at: { piece, s } }: { readonly at: Lot }) => <span aria-hidden="true" style={{ position: "absolute", left: piece.w * s * 0.03, width: piece.w * s * 1.02, top: piece.foot * s - 9 * s, height: 34 * s, borderRadius: "50%", background: "var(--night-deep)", opacity: 0.53, pointerEvents: "none" }} />;

// (the owner, 2026-12-25: "a snowman in front of every Elite") Turn the houses so his place on the right is clear of the sleeper.
const SNOWMEN = {
  village: new URL("./town/village/snowman.webp", import.meta.url).href,
  suburb: new URL("./town/suburb/snowman.webp", import.meta.url).href,
  city: new URL("./town/city/snowman.webp", import.meta.url).href,
};
function Snowman({ area, u }: { readonly area: Area; readonly u: number }) {
  return <g transform={`scale(${u})`}>
    <ellipse cx="35" cy="4" rx="15" ry="4" fill="var(--night-deep)" opacity=".6" />
    <image pointerEvents="all" href={SNOWMEN[area]} x="18" y="-43" width="34" height="48" />
  </g>;
}

/** Planted at the left of the door. The instruction goes on the cloth above the roof. */
function Flag({ at, open, u }: { readonly at: Lot; readonly open: boolean; readonly u: number }) {
  const room = (at.pole ?? Infinity) / u, tall = Math.min(room + 2, Math.max(72, boxOf(at).h / u + 30));
  return <g transform={`scale(${u / at.s}) translate(-46 4)`}>
    <path d={`M0 0V${-tall}`} stroke="var(--k)" strokeWidth="5" strokeLinecap="round" />
    <path d={`M-1 -3V${-tall}`} stroke="var(--sheet)" strokeWidth="1.4" />
    <g transform={`translate(0 ${-tall}) scale(1 ${tall < 76 ? .8 : 1})`} pointerEvents="all">
      <Ink d={open ? "M1 0Q16 -4 40 -1L72 0L64 13L72 26H1Z" : "M1 0Q16 -4 48 2L38 14L45 26Q23 21 1 26Z"} fill="#d42c31" w={2.6} />
      {open && <text x="31" y="19.5" textAnchor="middle" fill="white" fontSize="21" fontWeight="800" fontFamily="var(--font-body)">Go in</text>}
    </g>
    <Ink d="M-10 0Q-3 -7 4 -4L11 0Q3 3 -10 0Z" fill="var(--sheet)" w={1.4} />
  </g>;
}

// ---- a stop --------------------------------------------------------------------------------------------------------------------

type StopProps = { readonly u: number; readonly area: Area; readonly stop: MapStopFacts; readonly map: MapFacts; readonly at: Lot; readonly z: number; readonly actionKey: ActionKey | undefined; readonly place: Place; readonly who: Developer | null; readonly lit: boolean; readonly goes: boolean; readonly planned: boolean; readonly plot: ((id: string) => void) | null; /** Where the one way on from it leads, if there is only one. */ readonly only: string | null; /** Krampus has been in there since, or comes to it now. */ readonly after: "was" | "comes" | null };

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
  // Keep a whole finger's breadth even for the machine and the low roofs on a phone. The painting stays put inside it.
  const w = Math.max(box.w, 44), h = Math.max(box.h, 44), dx = (w - box.w) / 2, dy = (h - box.h) / 2;
  const drawn = (
    <span style={{ position: "absolute", left: dx, top: dy, width: box.w, height: box.h, pointerEvents: "none" }}>
      <Shadow at={at} />
      <img src={dark ? piece.dark : piece.lit} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", transform: at.flip ? "scaleX(-1)" : undefined }} />
      <svg aria-hidden="true" width={box.w} height={box.h} viewBox={`0 0 ${piece.w} ${piece.h}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {/* (the owner, 2026-12-25: "too much with light") Just the pane, and a little patch under a window he lit. */}
        {lit && win !== null && <path d={`M${win.x - 12} ${piece.foot - 4}H${win.x + win.w + 12}Q${win.x + win.w + 8} ${piece.foot + 12} ${win.x + win.w / 2} ${piece.foot + 15}Q${win.x - 8} ${piece.foot + 12} ${win.x - 12} ${piece.foot - 4}Z`} fill="var(--glow-pale)" opacity="0.48" />}
        {place === "boss" && win !== null && !dark && <Waits who={WAITS[s.case ?? ""] ?? ""} at={win} />}
        {place !== "boss" && home && win !== null && <Pane {...win} light={light} row={at.row} who={who?.id ?? null} line={4} goes={p.goes} shut={shut} />}
        {p.after !== null && <g transform={`translate(${n1(piece.w / 2)} ${piece.foot + 4}) scale(2.2)`}><Prints row={at.row} /></g>}
        <g transform={`translate(${piece.w / 2} ${piece.foot})`}>
          {s.kind === "hard" && <Snowman area={p.area} u={p.u / at.s} />}
          {p.planned && <Flag at={at} open={open} u={p.u} />}
        </g>
      </svg>
    </span>
  );
  const attrs: Record<string, string> = { "data-stop": s.id, "data-stop-kind": s.kind, "data-stop-been": s.been ?? (open ? "next" : "ahead"), ...(here ? { "aria-current": "location" } : {}) };
  const style = { position: "absolute", left: box.x - dx, top: box.y - dy, width: w, height: h, zIndex: p.z } as const, label = who === null ? word : `${who.name}, ${word}`;
  // (the owner, 2026-12-25: "marking a house clicks it", and "when I click on a house to mark it it puts a white box around it") A press marks a house, also one he can go
  // to now, and only the second goes in; the flag shows it, never `data-selected`, which the shell draws a box round. One button for both, so that the keys stay on it.
  if (open) return <span style={{ display: "contents" }} onClick={() => p.planned || p.plot?.(s.id)}><ActionButton actionKey={p.actionKey!} goods={!p.planned} tip={tip} label={p.planned ? `Go in: ${label}` : `Mark: ${label}`} control={`stop-${s.id}`} attrs={{ ...attrs, ...(p.planned ? { "data-marked": "" } : {}) }} className="i-bare i-stop" style={style}>{drawn}</ActionButton></span>;
  if (p.plot !== null && !done && !here) return <button type="button" {...tip} {...attrs} className="i-bare i-stop" aria-label={label} aria-pressed={p.planned} data-control={`plot-${s.id}`} data-marked={p.planned ? "" : undefined} onClick={() => p.plot!(s.id)} style={style}>{drawn}</button>;
  return <div {...attrs} {...tip} role="img" aria-label={label} style={style}>{drawn}</div>;
}

const CSS = `
.i-page button.i-stop, .i-page button.i-stop:hover, .i-page button.i-stop:focus-visible { outline: none; -webkit-tap-highlight-color: transparent; }
:root[data-input="keys"] .i-page button.i-stop:focus::after { content: ""; position: absolute; right: -8px; top: -5px; width: 0; height: 0; border: 12px solid transparent; border-top: 19px solid var(--sheet); transform: rotate(40deg); filter: drop-shadow(0 3px 0 var(--k)) drop-shadow(0 -2px 0 var(--k)); pointer-events: none; }
@keyframes i-veil { from { opacity: 0; } }
.i-name { position: absolute; transform: translateX(-50%); z-index: 171; white-space: nowrap; font: 700 var(--name)/1.1 var(--font-body); color: var(--k); pointer-events: none; }
.i-name > span { background: var(--sheet); border: 2px solid var(--k); padding: 0 .32em 1px; }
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

export type RoofsProps = { readonly map: MapFacts; readonly open: Readonly<Record<string, ActionKey>>; readonly size: Size; readonly act: number; readonly night: Night; readonly phone: boolean; readonly moves: boolean; /** Looked at from another page: nothing goes out as it comes. */ readonly still?: boolean; /** What the way into this act has given back of his minutes. */ readonly back?: number | null; readonly children?: ReactNode };

export function Roofs(props: RoofsProps) {
  const { map, open, size, night } = props, { w, h } = size, bar = props.still === true ? 0 : props.phone ? 48 : 36, l = useMemo(() => boardOf(map, props.act, { w, h }, bar), [map, props.act, w, h, bar]), { u, curb } = l, [course, toggle] = useCourse(map);
  const byId = new Map(map.stops.map((s) => [s.id, s])), next = new Set<string>(map.next?.length ? map.next : (map.after ?? Object.keys(open))), hereAt = map.at === null ? null : l.at(map.at), hereRow = map.at === null ? -1 : (byId.get(map.at)?.row ?? 0);
  const lived = (s: MapStopFacts) => HOMES.includes(placeOf(s.kind)), litOf = (s: MapStopFacts): boolean => { const d = night.at(s.id); return d !== null && s.been === "taken" && night.got(d.id); };
  // One house behind him: Krampus has been in all he was in before that one, and comes to it as the page does.
  const visited = map.stops.filter((s) => lived(s) && s.been === "taken" && s.id !== map.at).sort((a, b) => (a.row ?? 0) - (b.row ?? 0)), his = visited.at(-1), comes = his !== undefined && his.row === hereRow - 1;
  const afterOf = (s: MapStopFacts): StopProps["after"] => (s === his ? "comes" : visited.includes(s) ? "was" : null);
  const pulls = night.pulls, sl = (hereAt === null ? 0.59 : Math.min(0.40, 115 / sleighLong(pulls.length))) * u;
  const slAt = hereAt === null ? { x: w * 0.052, y: bar + 79 * u } : { x: Math.max(60 * sl, hereAt.x - (sleighLong(pulls.length) / 2 - 48) * sl), y: hereAt.y + curb + 20 * u };
  const high = 78 * u, kAt = his === undefined ? l.behind : { x: l.at(his.id).x - 47 * u, y: l.at(his.id).y + 7 * u };
  const can = reach([...next], map.paths);
  const paths = l.streets.map((p): Road => {
    const { a, b } = p, walked = (a === "" || byId.get(a)?.been === "taken") && byId.get(b)?.been === "taken";
    const now = (a === "" ? map.at === null : a === map.at) && next.has(b);
    return { ...p, how: walked ? "walked" : now ? "now" : can.has(a) ? "ahead" : "gone" };
  });
  const ways = map.paths.filter(([a]) => a === map.at || can.has(a));
  // The houses he marked, as far as he can still come to them, and the streets a drive through all of them takes.
  const marks = course.filter((id) => can.has(id)), plan = through(marks, [...next], ways);
  const mark = (id: string): void => { const now = marked(marks, id, ways); for (const m of new Set([...course, id])) if (course.includes(m) !== now.includes(m)) toggle(m); };
  // What is pointed at, the ways there from where he stands, and all that can still be reached from it; nothing where no way leads there any more.
  const [over, points] = usePointed(), at = over !== null && can.has(over) ? over : null;
  const there = at === null ? null : reach([at], ways.filter(([a, b]) => can.has(a) && can.has(b)).map(([a, b]) => [b, a] as const)), on = at === null || there === null ? null : new Set([...there, ...reach([at], ways)]);
  const upOf = (s: MapStopFacts): boolean => (on === null ? s.id === map.at || next.has(s.id) : on.has(s.id) || s.id === map.at);
  // Nearer to us stands before what is further back; what can be gone to stands before all of it.
  const zOf = (y: number, up: boolean): number => (up ? 100 : 2) + Math.round((Math.max(0, y) / h) * 50);
  const nameOf = (id: string): string => { const s = byId.get(id)!; return (lived(s) ? night.at(id)?.name : undefined) ?? `the ${(map.kinds[s.kind] ?? s.kind).toLowerCase()}`; };
  const onlyOf = (s: MapStopFacts): string | null => { const to = map.paths.filter(([a]) => a === s.id).map(([, b]) => b); return s.been === undefined && to.length === 1 && byId.get(to[0]!)?.kind !== LAST_STOP ? nameOf(to[0]!) : null; };
  return (
    <Page act={props.act} region="map" style={{ width: w, height: h, isolation: "isolate", "--name": props.phone ? "12px" : "var(--fs-md)" } as CSSProperties}>
      <style>{CSS}</style>
      <Ground board={l} size={size} bar={bar} />
      <Streets board={l} size={size} paths={paths} on={on} there={there} plan={plan} />
      <Snow size={size} n={Math.round((w * h) / 26000)} falls={props.moves} />
      {l.things.map((t, i) => { const b = boxOf(t), house = t.piece.kind === "low" || t.piece.kind === "tall"; return <span key={i} aria-hidden="true" style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, zIndex: zOf(t.y, false), pointerEvents: "none" }}><Shadow at={t} /><img src={t.piece.dark} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", filter: house ? "brightness(.48) contrast(.85) saturate(.45)" : "brightness(.86)", opacity: house ? .78 : .88, transform: t.flip ? "scaleX(-1)" : undefined }} /></span>; })}
      <div {...points} style={{ display: "contents" }}>{map.stops.map((s) => { const who = lived(s) ? night.at(s.id) : null, lot = l.at(s.id); return <Stop u={u} area={l.area} key={s.id} stop={s} map={map} at={lot} z={zOf(lot.y, upOf(s))} actionKey={open[s.id]} place={placeOf(s.kind)} who={who} lit={litOf(s)} goes={props.still !== true && props.moves && who !== null && !litOf(s) && (s === his ? comes : s.row === hereRow && s.been === "passed")} planned={marks.includes(s.id)} plot={can.has(s.id) ? mark : null} only={onlyOf(s)} after={afterOf(s)} />; })}</div>
      {/* The name lies on the bank below the street. */}
      {map.stops.map((s) => {
        const who = lived(s) ? night.at(s.id) : null, lit = litOf(s), lot = l.at(s.id);
        if (who === null || !(on === null ? lit || next.has(s.id) : on.has(s.id))) return null;
        const top = lot.y + curb + (s.id === map.at ? 24 : 17) * u;
        return <span key={s.id} className="i-name" data-lit={lit ? "" : undefined} style={{ left: lot.x, top }}><span>{who.name}</span></span>;
      })}
      {/* In the last act he is in the house already: his shape is in its window. */}
      {props.act < 4 && <Follows {...kAt} z={his === undefined ? 169 : 59} high={high} night={night} />}
      <SackNow n={night.sack} w={props.phone ? 62 : 118 * u} style={{ right: w * 0.03, top: bar + 6 * u, zIndex: 3 }} />
      <Piece x={slAt.x} y={slAt.y} s={sl} style={{ zIndex: 170, "--glow": "var(--spent)" } as CSSProperties}><Sleigh team={pulls} lamp={1} /></Piece>
      {map.at === null && (props.back ?? 0) > 0 && <span className="i-note" role="status" style={{ position: "absolute", left: props.phone ? 160 : 20, top: props.phone ? 58 : 46, zIndex: 172, padding: props.phone ? "2px 10px 3px" : "5px 14px 6px", fontFamily: "var(--font-body)", fontSize: props.phone ? "var(--fs-md)" : "var(--fs-lg)", lineHeight: 1.25 }}>On the way here you got {props.back} minutes back.</span>}
      {props.children}
    </Page>
  );
}
