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
import { stopLine, stopSays, useStopPage } from "../../../packages/shell/src/ui/RunMap.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Developer } from "../content/developers.ts";
import { HOMES, krampusTold, sackTold, stopTold } from "../content/stops.ts";
import type { Box, Lot } from "./board.ts";
import { boardOf, boxOf, windowIn, windowOn } from "./board.ts";
import type { Light, Row, Size } from "./ink.tsx";
import { PRESS, useMarks } from "./marks.ts";
import { Ink, Page, Pane, Piece, Sheet, Sleigh, Snow, pullerSize, sleighLong } from "./ink.tsx";
import { PICTURES, painted } from "./painted.ts";
import type { Night, Place } from "./people.ts";
import { placeOf } from "./people.ts";
import { Parcel } from "./presents.tsx";
import type { Going, Road } from "./roads.tsx";
import { Drifts, Roads } from "./roads.tsx";
import type { Area } from "./town.ts";
import { HORIZON, SNOWMAN } from "./town.ts";

const n1 = (n: number): number => Math.round(n * 10) / 10;

/** The snow under this night, at the back and before us. */
const SNOW: Readonly<Record<Area, readonly [string, string]>> = { village: ["#5a7ae6", "#8ea9f2"], suburb: ["#465fdf", "#7e96f5"], city: ["#4068c9", "#84a5f0"] };

/** What he let go, and what nobody goes to, is nearly the snow's own colour. Not seen through: another house may stand behind it. */
const SUNK = { filter: "url(#i-sunk)" } as const;
const Sinks = ({ area }: { readonly area: Area }) => { const at = [0, 1, 2].map((k) => { const [a, b] = SNOW[area].map((c) => parseInt(c.slice(1 + 2 * k, 3 + 2 * k), 16) / 255) as [number, number]; return n1(((a + b) / 2) * 0.56 * 1000) / 1000; }), row = (k: number): string => `${[0, 1, 2].map((c) => (c === k ? 0.44 : 0)).join(" ")} 0 ${at[k]}`; return <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}><filter id="i-sunk" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={`${row(0)} ${row(1)} ${row(2)} 0 0 0 1 0`} /></filter></svg>; };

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

type StopProps = { readonly stop: MapStopFacts; readonly map: MapFacts; readonly at: Lot; readonly z: number; readonly actionKey: ActionKey | undefined; readonly place: Place; readonly who: Developer | null; readonly lit: boolean; readonly goes: boolean; readonly marked: boolean; /** No street leads there any more from where he is. */ readonly lost: boolean; readonly man: { readonly x: number; readonly y: number; readonly h: number } | null; readonly area: Area; readonly u: number; /** How far before its foot the middle of the street is. */ readonly front: number; readonly press: (id: string) => void; /** Where the one way on from it leads, if there is only one. */ readonly only: string | null; /** Krampus has been in there since, or comes to it now. */ readonly after: "was" | "comes" | null };

function wordsOf(p: StopProps, word: string): { readonly title: string; readonly line: string } {
  const { stop: s, who, place } = p, { name: _, ...unnamed } = s, told = stopTold({ place, word, name: s.name, pays: stopSays(s), line: stopLine(unnamed), been: s.been, who, lit: p.lit, krampus: p.after !== null, only: p.only });
  if (p.lost && s.been === undefined) return { ...told, line: `${told.line} No street leads there any more.`.trim() };
  if (s.been !== undefined || p.map.at === s.id) return told;
  const next = p.actionKey !== undefined;
  return { ...told, line: `${told.line} ${p.marked ? (next ? PRESS.goes : PRESS.takes) : next ? PRESS.markNext : PRESS.mark}`.trim() };
}

function Stop(p: StopProps) {
  const { stop: s, at, place, who, lit } = p, open = p.actionKey !== undefined, done = s.been !== undefined, word = p.map.kinds[s.kind] ?? s.kind, here = p.map.at === s.id;
  const tip = useTip(wordsOf(p, word), { page: useStopPage(s, word) }), { piece } = at, win = windowIn(at), k = p.u / at.s, home = HOMES.includes(place), box = boxOf(at);
  // Dark: he went another way, or Krampus was there after him, or nobody lives there tonight. Where he left nothing it burns until Krampus comes.
  const empty = (place === "house" || place === "hard") && who === null, shut = p.after === null || lit ? null : p.after === "comes" && p.goes ? "shuts" : "shut", light: Light = lit ? "lit" : empty || p.lost || p.after !== null ? "dark" : "faint";
  const dark = home ? light === "dark" : p.lost || (done && !here);
  const drawn = (
    <><Shadow at={at} /><span className="i-lifts" style={{ position: "absolute", inset: 0, ...(p.lost ? SUNK : {}) }}>
      <img src={dark ? piece.dark : piece.lit} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", transform: at.flip ? "scaleX(-1)" : undefined }} />
      <svg aria-hidden="true" width={box.w} height={box.h} viewBox={`0 0 ${piece.w} ${piece.h}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {/* Under a window he lit the snow is a little lighter. Nothing else shines (the owner, 2026-12-25: "agents do too much with light"). */}
        {lit && win !== null && <path d={`M${win.x + 6} ${piece.foot - 10}H${win.x + win.w - 6}L${win.x + win.w + 10} ${piece.foot + 12}H${win.x - 10}Z`} fill="var(--glow-pale)" />}
        {place === "boss" && win !== null && !dark && <Waits who={WAITS[s.case ?? ""] ?? ""} at={win} />}
        {place !== "boss" && home && win !== null && <Pane {...win} light={light} row={at.row} who={who?.id ?? null} line={4} goes={p.goes} shut={shut} />}
        {p.after !== null && <g transform={`translate(${n1(piece.w / 2)} ${piece.foot + 4}) scale(2.2)`}><Prints row={at.row} /></g>}
        {p.marked && <Flag x={n1(piece.w * 0.05)} y={piece.foot + 14 * k} s={0.66 * k} />}
        {/* (the owner, 2026-12-25: "a snowman in front of every Elite would make for a good visual signal; you don't have to say it but players can see quickly") So no word says it. */}
        {p.man !== null && <image href={SNOWMAN[p.area]} x={n1((p.man.x - p.man.h / 2 - box.x) / at.s)} y={n1((p.man.y - p.man.h - box.y) / at.s)} width={n1(p.man.h / at.s)} height={n1(p.man.h / at.s)} preserveAspectRatio="xMidYMax meet" />}
        <path className="i-key" d={`M${n1(piece.w / 2)} ${n1(-34 * k)}l${n1(-15 * k)} ${n1(-20 * k)}h${n1(9 * k)}v${n1(-18 * k)}h${n1(12 * k)}v${n1(18 * k)}h${n1(9 * k)}Z`} fill="var(--coat)" stroke="var(--k)" strokeWidth={3 * k} strokeLinejoin="round" />
      </svg>
    </span>
      {/* What the second press does, on the street before the door, where no explanation covers it. */}
      {open && p.marked && <span className="i-goes" style={{ left: box.w / 2 + 6 * p.u, top: piece.foot * at.s + p.front }}>Go in</span>}</>
  );
  const attrs: Record<string, string> = { "data-stop": s.id, "data-stop-kind": s.kind, "data-stop-been": s.been ?? (open ? "next" : "ahead"), ...(here ? { "aria-current": "location" } : {}) };
  const style = { position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, zIndex: p.z } as const, label = who === null ? word : `${who.name}, ${word}`;
  // Never `data-selected`: the shell draws a box round what bears it. (the owner, 2026-12-25: "it puts a white box around it")
  if (open) return <span style={{ display: "contents" }} onClick={() => { if (!p.marked) p.press(s.id); }}><ActionButton actionKey={p.actionKey!} goods={!p.marked} tip={tip} control={`stop-${s.id}`} attrs={{ ...attrs, "aria-pressed": `${p.marked}` }} className="i-bare i-stop" style={style}>{drawn}</ActionButton></span>;
  if (!done && !here && !p.lost) return <button type="button" {...tip} {...attrs} className="i-bare i-stop" aria-label={label} aria-pressed={p.marked} data-control={`plot-${s.id}`} onClick={() => p.press(s.id)} style={style}>{drawn}</button>;
  return <div {...attrs} {...tip} role="img" aria-label={label} style={style}>{drawn}</div>;
}

/** The red flag he plants in the snow before a house he means to go to, `s` times a hundred high. */
const Flag = (p: { readonly x: number; readonly y: number; readonly s: number }) => (
  <g data-mark="" transform={`translate(${p.x} ${p.y}) scale(${n1(p.s * 10) / 10})`}>
    <path d="M0 0V-104" stroke="var(--k)" strokeWidth="9" strokeLinecap="round" /><path d="M0 0V-103" stroke="var(--sheet)" strokeWidth="3.6" strokeLinecap="round" />
    <Ink d="M2 -103C20 -112 34 -94 58 -101L52 -80L60 -62C36 -55 20 -73 2 -63Z" fill="var(--coat)" w={4} /><path d="M-18 4C-10 -9 10 -10 19 4Z" fill="var(--sheet)" stroke="var(--k)" strokeWidth="3.6" strokeLinejoin="round" />
  </g>
);

const CSS = `
.i-lifts { transition: transform 130ms ease-out; pointer-events: none; }
.i-page button.i-stop:hover > .i-lifts, .i-page button.i-stop:focus-visible > .i-lifts { transform: translateY(-6px); }
.i-page button.i-stop:hover, .i-page button.i-stop:focus-visible { outline: none; }
.i-key { display: none; }
:root[data-input="keys"] .i-page button.i-stop:focus-visible .i-key { display: inline; }
@keyframes i-veil { from { opacity: 0; } }
.i-name { position: absolute; transform: translate(-50%, -100%); z-index: 171; white-space: nowrap; font: 700 var(--fs-md)/1.1 var(--font-body); color: var(--k); pointer-events: none; }
.i-name > span { background: var(--sheet); border: 2px solid var(--k); padding: 0 6px 1px; }
.i-name[data-lit] > span { background: var(--glow); }
.i-page button.i-stop > .i-goes { position: absolute; transform: translate(-50%, -50%); white-space: nowrap; font: 700 var(--fs-md)/1.15 var(--font-body); background: #d3262e; color: #fff; border: 2px solid var(--k); padding: 1px 9px 2px; }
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

/** The stops one can still come to from `from` along `ways`. */
function reach(from: readonly string[], ways: readonly (readonly [string, string])[]): ReadonlySet<string> {
  const seen = new Set(from), todo = [...from];
  for (let id = todo.pop(); id !== undefined; id = todo.pop()) for (const [a, b] of ways) if (a === id && !seen.has(b)) { seen.add(b); todo.push(b); }
  return seen;
}

const shared = (a: Box, b: Box): number => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
/** What is looked at in a stop: a home's window; of what is no home its upper part, where the clock, the lid and the wares are. */
const tellsOf = (l: Lot, place: Place): Box => { const b = boxOf(l); return (HOMES.includes(place) ? windowOn(l) : null) ?? { ...b, h: b.h * 0.6 }; };

export type RoofsProps = { readonly map: MapFacts; readonly open: Readonly<Record<string, ActionKey>>; readonly size: Size; readonly act: number; readonly night: Night; readonly phone: boolean; readonly moves: boolean; /** Looked at from another page: nothing goes out as it comes. */ readonly still?: boolean; /** What the way into this act has given back of his minutes. */ readonly back?: number | null; readonly children?: ReactNode };

export function Roofs(props: RoofsProps) {
  const { map, open, size, night } = props, { w, h } = size, l = boardOf(map, props.act, size, props.still === true ? 0 : props.phone ? 48 : 36), { u } = l, [marked, press] = useMarks(map);
  const byId = new Map(map.stops.map((s) => [s.id, s])), next = new Set<string>([map.next, map.after, Object.keys(open)].find((x) => x !== undefined && x.length > 0) ?? map.paths.flatMap(([a, b]) => (a === map.at ? [b] : []))), hereAt = map.at === null ? null : l.at(map.at), hereRow = map.at === null ? -1 : (byId.get(map.at)?.row ?? 0);
  const lived = (s: MapStopFacts) => HOMES.includes(placeOf(s.kind)), litOf = (s: MapStopFacts): boolean => { const d = night.at(s.id); return d !== null && s.been === "taken" && night.got(d.id); };
  // One house behind him: Krampus has been in all he was in before that one, and comes to it as the page does.
  const visited = map.stops.filter((s) => lived(s) && s.been === "taken" && s.id !== map.at).sort((a, b) => (a.row ?? 0) - (b.row ?? 0)), his = visited.at(-1), comes = his !== undefined && his.row === hereRow - 1;
  const afterOf = (s: MapStopFacts): StopProps["after"] => (s === his ? "comes" : visited.includes(s) ? "was" : null);
  const pulls = night.pulls, tells = map.stops.map((s) => tellsOf(l.at(s.id), placeOf(s.kind)));
  // He stands in the street before the house he is at, and as an act begins at the head of the lane into it.
  const sl = (hereAt === null ? 0.5 : 0.46) * u, long = sleighLong(pulls.length) * sl, nose = long - 57 * sl;
  const slAt = hereAt === null ? { x: l.start[0] + 38 * u + 57 * sl, y: l.start[1] - 4 * u } : { x: Math.max(60 * sl, hereAt.x + 14 * u - nose), y: hereAt.y + l.wide * 0.5 + 12 * u };
  // Krampus stands beside the door he was at last, where he covers the least of what is looked at.
  const spot = (a: Lot, w0: number, h0: number, offs: readonly (readonly [number, number])[]): { readonly x: number; readonly y: number } => offs.map(([dx, dy], i) => { const x = Math.min(w - w0 / 2 - 4, Math.max(w0 / 2 + 4, a.x + dx * u)), y = Math.min(h - 4, a.y + dy * u); return { x, y, bad: tells.reduce((n, t) => n + shared(t, { x: x - w0 / 2, y: y - h0, w: w0, h: h0 }), 0) + i }; }).reduce((a, b) => (b.bad < a.bad ? b : a));
  const high = 84 * u, kAt = his === undefined ? { x: 24 * u, y: l.start[1] - 2 * u } : ((b) => spot(l.at(his.id), high * 0.33, high, [[-b / 2 - 4, 8], [b / 2 + 4, 8], [-b / 2 + 8, 12]]))(boxOf(l.at(his.id)).w / u);
  // What he can still come by; every other street, and every other house he was not in, he has let go.
  const can = reach([...next], map.paths), paths = map.paths.map(([a, b]) => ({ a, b, how: (byId.get(a)?.been === "taken" && byId.get(b)?.been === "taken" ? "walked" : a === map.at && next.has(b) ? "next" : can.has(a) ? "ahead" : "gone") as Going }));
  const into = map.stops.filter((s) => l.streets.has(`>${s.id}`)).map((s) => ({ a: "", b: s.id, how: (map.at === null ? "next" : s.been === "taken" ? "walked" : "gone") as Going }));
  // What is pointed at, the ways there from where he stands, and all that can still be reached from it; nothing where no way leads there any more.
  const [over, points] = usePointed(), ways = paths.filter((p) => p.how === "next" || p.how === "ahead").map((p) => [p.a, p.b] as const), at = over !== null && can.has(over) ? over : null;
  const there = at === null ? null : reach([at], ways.filter(([a, b]) => can.has(a) && can.has(b)).map(([a, b]) => [b, a] as const)), on = at === null || there === null ? null : new Set([...there, ...reach([at], ways)]), isOn = (p: { readonly a: string; readonly b: string }): boolean => on !== null && on.has(p.b) && (on.has(p.a) || (p.a === (map.at ?? "") && there!.has(p.b)));
  // The way he marked: from where he stands by one flag after the other, along every street that leads there.
  const flags = marked.filter((id) => can.has(id)).sort((a, b) => (byId.get(a)!.row ?? 0) - (byId.get(b)!.row ?? 0)), flown = new Set<string>(), all = [...into.filter((p) => p.how === "next").map((p) => ["", p.b] as const), ...ways];
  flags.forEach((to, i) => { const from = flags[i - 1] ?? map.at ?? "", on_ = reach([from], all), back = reach([to], all.map(([a, b]) => [b, a] as const)); for (const [a, b] of all) if (on_.has(a) && back.has(b)) flown.add(`${a}>${b}`); });
  const roadOf = (p: { readonly a: string; readonly b: string; readonly how: Going }, how: Going = p.how): Road => ({ key: `${p.a}>${p.b}`, street: l.streets.get(`${p.a}>${p.b}`)!, how, marked: flown.has(`${p.a}>${p.b}`) });
  const upOf = (s: MapStopFacts): boolean => (on === null ? s.id === map.at || next.has(s.id) : on.has(s.id) || s.id === map.at);
  // Nearer to us stands before what is further back; what can be gone to stands before all of it.
  const zOf = (y: number, up: boolean): number => (up ? 100 : 2) + Math.round((Math.max(0, y) / h) * 50);
  const nameOf = (id: string): string => { const s = byId.get(id)!; return (lived(s) ? night.at(id)?.name : undefined) ?? `the ${(map.kinds[s.kind] ?? s.kind).toLowerCase()}`; };
  const onlyOf = (s: MapStopFacts): string | null => { const to = map.paths.filter(([a]) => a === s.id).map(([, b]) => b); return s.been === undefined && to.length === 1 && byId.get(to[0]!)?.kind !== LAST_STOP ? nameOf(to[0]!) : null; };
  return (
    <Page act={props.act} region="map" style={{ width: w, height: h, isolation: "isolate" }}>
      <style>{CSS}</style>
      <Sinks area={l.area} />
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, background: `linear-gradient(${SNOW[l.area][0]} 18%, ${SNOW[l.area][1]})` }} />
      <Sheet size={size}><Drifts at={l.drifts} u={u} /><Roads area={l.area} roads={[...into, ...paths].map((p) => roadOf(p))} wide={l.wide} u={u} /></Sheet>
      <img src={HORIZON[l.area]} alt="" draggable={false} style={{ position: "absolute", left: 0, top: l.ground.top, width: w, height: l.ground.h, pointerEvents: "none", filter: `brightness(${l.area === "city" ? 0.62 : 0.8})` }} />
      <Snow size={size} n={Math.round((w * h) / 26000)} falls={props.moves} />
      {l.things.map((t, i) => { const b = boxOf(t); return <span key={i} aria-hidden="true" style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, zIndex: zOf(t.y, false), pointerEvents: "none" }}><Shadow at={t} /><img src={t.idle === true ? t.piece.dark : t.piece.lit} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", transform: t.flip ? "scaleX(-1)" : undefined, ...(t.idle === true ? SUNK : {}) }} /></span>; })}
      {/* The streets by what is pointed at, and the houses on them, over the rest of the night, which is dimmed: those there are the brightest. */}
      {on !== null && <div aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: 60, background: "var(--night-deep)", opacity: 0.66, pointerEvents: "none", animation: "i-veil 120ms linear" }} />}
      {on !== null && <Sheet size={size} style={{ zIndex: 61 }}><Roads area={l.area} roads={[...into.filter((p) => p.how === "next" && there!.has(p.b)), ...paths.filter((p) => isOn(p))].map((p) => roadOf(p, there!.has(p.b) ? "next" : "ahead"))} wide={l.wide} u={u} over /></Sheet>}
      <div {...points} style={{ display: "contents" }}>{map.stops.map((s) => { const who = lived(s) ? night.at(s.id) : null, lot = l.at(s.id); return <Stop key={s.id} stop={s} map={map} at={lot} z={zOf(lot.y, upOf(s))} actionKey={open[s.id]} place={placeOf(s.kind)} who={who} lit={litOf(s)} goes={props.still !== true && props.moves && who !== null && !litOf(s) && (s === his ? comes : s.row === hereRow && s.been === "passed")} marked={marked.includes(s.id) && can.has(s.id)} lost={s.been !== "taken" && s.id !== map.at && !can.has(s.id)} man={l.snowman(s.id)} area={l.area} u={u} front={l.wide / 2 + 6 * u} press={press} only={onlyOf(s)} after={afterOf(s)} />; })}</div>
      {/* The names stand over the roofs. */}
      {map.stops.map((s) => { const who = lived(s) ? night.at(s.id) : null, lit = litOf(s), lot = l.at(s.id); const named = who !== null && (on === null ? lit || open[s.id] !== undefined : on.has(s.id)); return named && <span key={s.id} className="i-name" data-lit={lit ? "" : undefined} style={{ left: lot.x, top: boxOf(lot).y - 1 * u }}><span>{who!.name}</span></span>; })}
      {/* In the last act he is in the house already: his shape is in its window. */}
      {props.act < 4 && <Follows {...kAt} z={his === undefined ? 169 : 59} high={high} night={night} />}
      <SackNow n={night.sack} w={props.phone ? 62 : 118 * u} style={{ right: w * 0.03, top: props.phone ? 54 : 50, zIndex: 3 }} />
      <Piece x={slAt.x} y={slAt.y} s={sl} style={{ zIndex: 170 }}><Sleigh team={pulls} lamp={0} /></Piece>
      {map.at === null && (props.back ?? 0) > 0 && <span className="i-note" role="status" style={{ position: "absolute", left: props.phone ? 160 : 20, top: props.phone ? 58 : 46, zIndex: 172, padding: props.phone ? "2px 10px 3px" : "5px 14px 6px", fontFamily: "var(--font-body)", fontSize: props.phone ? "var(--fs-md)" : "var(--fs-lg)", lineHeight: 1.25 }}>On the way here you got {props.back} minutes back.</span>}
      {props.children}
    </Page>
  );
}
