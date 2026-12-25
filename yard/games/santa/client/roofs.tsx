// The map: three rows of houses in the snow, one behind the other, and the night goes from left to right over them. In each window is who
// sleeps there. Behind him it is dark but for the windows he lit, and one house behind him comes Krampus, who goes into every house he was in.
// It draws the shell's map facts (page.ts `MapFacts`) with the attributes of the shell's own map (ui/RunMap.tsx).

import type { CSSProperties, FocusEvent, PointerEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { LAST_STOP } from "../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import type { MapFacts, MapStopFacts } from "../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { PLOT_LINE, stopLine, stopSays, useCourse, useStopPage } from "../../../packages/shell/src/ui/RunMap.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Developer } from "../content/developers.ts";
import type { Light, Row, Size } from "./ink.tsx";
import { Fir, Hill, House, Ink, Krampus, Page, Pane, Piece, Sheet, Sleigh, Snow, houseOf, paneOf, pullerSize, rnd, sleighLong, topOf } from "./ink.tsx";
import { painted } from "./painted.ts";
import type { Night, Place } from "./people.ts";
import { placeOf } from "./people.ts";
import { Parcel } from "./presents.tsx";

const n1 = (n: number): number => Math.round(n * 10) / 10;
type At = { readonly x: number; readonly y: number; readonly s: number; readonly row: Row };
const DEEP = [0.82, 0.93, 1.05, 1.18] as const;
/** Which rows of roofs two or three ways take; four take all, and the last house stands in the third. */
const LANES = { 1: [[2]], 2: [[0, 2], [1, 3], [1, 2]], 3: [[0, 1, 3], [0, 2, 3], [0, 1, 2], [1, 2, 3]] } as const;

/** Where each stop stands: its row of the act from left to right, its place in it from the back to the front. */
export function roofLayout(map: MapFacts, { w, h }: Size): { readonly at: (id: string) => At; readonly ground: (row: Row) => (x: number) => number; readonly pitch: number; readonly s: number } {
  const rows = Math.max(1, ...map.stops.map((s) => s.row ?? 0)), left = w * 0.082, right = w * 0.858, pitch = (right - left) / rows;
  const s = Math.min(1.22, pitch / 138, (h / 810) * 1.08), base = [0.42, 0.572, 0.735, 0.912].map((y) => y * h);
  const out = new Map<string, At>();
  for (let r = 0; r <= rows; r++) {
    const here = map.stops.filter((x) => (x.row ?? 0) === r).sort((a, b) => (a.col ?? 0) - (b.col ?? 0)), sets = LANES[here.length as 1 | 2 | 3], lanes = sets?.[Math.floor(rnd(`row${r}${here[0]?.id}`, 3) * sets.length)];
    here.forEach((stop, i) => {
      // Every other row stands half a house further on, so that a roof reaches up between two windows and not before one.
      const row = (lanes?.[i] ?? Math.min(3, i)) as Row, off = stop.kind === LAST_STOP ? 0 : (rnd(stop.id, 11) - 0.5) * pitch * 0.12 + (row % 2 === 0 ? -0.2 : 0.22) * pitch;
      out.set(stop.id, { x: left + r * pitch + off, y: base[row]! + (rnd(stop.id, 12) - 0.5) * h * 0.018, s: s * DEEP[row], row });
    });
  }
  const wave = (row: Row) => (x: number): number => base[row]! - h * [0.035, 0.05, 0.056, 0.06][row]! + Math.sin(x / (w * 0.13) + row * 2.1) * h * 0.009 + Math.sin(x / (w * 0.047) + row) * h * 0.005;
  return { at: (id) => out.get(id) ?? { x: 0, y: 0, s, row: 1 }, ground: wave, pitch, s };
}

/** The runners' track from one door to the next, over the snow. */
const track = (a: At, b: At): string => { const x0 = a.x + 16 * a.s, x1 = b.x - 8 * b.s, y0 = a.y + 9 * a.s, y1 = b.y + 9 * b.s, m = (x1 - x0) * 0.5; return `M${n1(x0)} ${n1(y0)}C${n1(x0 + m)} ${n1(y0 + 6)} ${n1(x1 - m)} ${n1(y1 + 6)} ${n1(x1)} ${n1(y1)}`; };

// ---- what is no house ---------------------------------------------------------------------------------------------------------

const Clock = (props: { readonly x: number; readonly y: number; readonly r: number; readonly hour: number; readonly fill: string }) => {
  const { x, y, r } = props, a = (props.hour / 12) * 2 * Math.PI;
  return <g transform={`translate(${x} ${y})`}><circle r={r} cx="1.4" cy="1.6" fill="var(--k)" /><circle r={r} fill={props.fill} stroke="var(--k)" strokeWidth={r * 0.16} /><path d={`M0 0V${n1(-r * 0.7)}M0 0L${n1(Math.sin(a) * r * 0.48)} ${n1(-Math.cos(a) * r * 0.48)}`} stroke="var(--k)" strokeWidth={r * 0.17} strokeLinecap="round" /></g>;
};
type Look = { readonly row: Row; readonly near: boolean; readonly done: boolean };
const snowOf = ({ row, near }: Look): string => (near ? "var(--snow-lit)" : `var(--snow-${row})`);

/** A time border: a hut on the pass, and two clocks on a pole that do not agree. */
const Border = (l: Look) => (
  <g>
    <Ink d="M-46 0V-34H4V0Z" fill={l.near ? "var(--wall-lit)" : `var(--wall-${l.row})`} /><Ink d="M-32 0V-24H-18V0Z" fill="var(--fir)" w={1.8} off={0.6} /><Ink d="M-12 -26H0V-14H-12Z" fill="var(--spent)" w={1.8} off={0} />
    <Ink d="M-54 -32C-50 -44 -44 -50 -36 -51H-6C4 -50 8 -42 12 -32Q2 -26 -8 -32Q-20 -25 -32 -31Q-44 -25 -54 -32Z" fill={snowOf(l)} />
    <Ink d="M24 2V-104H30V2Z" fill="var(--sack-2)" w={2} /><path d="M6 -84H48" stroke="var(--k)" strokeWidth="5" /><Clock x={5} y={-84} r={19} hour={11} fill={l.done ? "var(--spent)" : "var(--sheet)"} /><Clock x={49} y={-84} r={19} hour={12} fill={l.done ? "var(--spent)" : "var(--sheet)"} />
    <Ink d="M-2 -18L58 -26L59 -20L-2 -12Z" fill="var(--sheet)" w={2} /><path d="M12 -20L22 -21L21 -14L11 -13ZM34 -23L44 -24L43 -17L33 -16Z" fill="var(--coat)" />
    <Ink d="M-56 5C-40 -4 30 -4 64 5C40 9 -40 9 -56 5Z" fill={snowOf(l)} w={1.6} off={0} />
  </g>
);
/** A vending machine out in the snow, humming, with nobody near it: a white light and no house round it. */
const Machine = (l: Look) => (
  <g>
    {!l.done && <path d="M-30 -92L-66 6H66L30 -92Z" fill="var(--sheet)" opacity={l.near ? 0.5 : 0.28} />}
    <Ink d="M-28 2V-90H28V2Z" fill="var(--fir)" w={3} off={2} /><Ink d="M-21 -26V-82H12V-26Z" fill={l.done ? "var(--spent)" : "var(--sheet)"} w={2} off={0} />
    {!l.done && Array.from({ length: 9 }, (_, i) => <rect key={i} x={-18 + (i % 3) * 10} y={-78 + Math.floor(i / 3) * 18} width="7" height="11" fill={["var(--coat)", "var(--fir)", "var(--snow-2)", "var(--sack-2)"][i % 4]} stroke="var(--k)" strokeWidth="1.2" />)}
    <path d="M-21 -63.5H12M-21 -45.5H12" stroke="var(--k)" strokeWidth="2" /><path d="M17 -80H24V-66H17ZM-18 -18H10V-7H-18Z" fill="var(--k)" /><path d="M18 -56H23M18 -50H23M18 -44H23" stroke="var(--sheet-2)" strokeWidth="2.4" />
    <Ink d="M-33 -88C-34 -98 -10 -100 0 -98C16 -101 34 -98 33 -88C22 -84 14 -90 4 -86C-8 -83 -22 -90 -33 -88Z" fill={snowOf(l)} w={2} /><Ink d="M-44 6C-28 -5 28 -5 44 6C28 9 -28 9 -44 6Z" fill={snowOf(l)} w={1.6} off={0} />
  </g>
);
/** A roof up to its eaves in snow, and a skylight that stands open. */
const Skylight = (l: Look) => (
  <g>
    {!l.done && <path d="M-16 -44L-34 -128H42L18 -44Z" fill="var(--sheet)" opacity={l.near ? 0.5 : 0.26} />}
    <Ink d="M-62 4L-30 -58H34L64 4Z" fill={snowOf(l)} w={2.6} /><path d="M18 -57H33L62 3H26C36 -14 22 -30 18 -57Z" fill={l.near ? "var(--shade-lit)" : `var(--shade-${l.row})`} />
    <Ink d="M-20 -16L-14 -46H16L20 -16Z" fill={l.done ? "var(--spent)" : "var(--sheet)"} w={2.6} off={0} />{!l.done && <path d="M-19 -17L-17 -28L2 -31L19 -17Z" fill="var(--k)" />}
    <Ink d="M-14 -46L-20 -78L12 -80L16 -46Z" fill={`var(--dark-${l.row})`} w={2.6} /><path d="M-9 -51L-14 -73L-3 -74L0 -51ZM5 -51L2 -74L8 -75L11 -51Z" fill={l.done ? "var(--k)" : "var(--snow-0)"} />
    <Ink d="M-72 6C-50 -5 50 -5 74 6C50 10 -50 10 -72 6Z" fill={snowOf(l)} w={1.6} off={0} />
  </g>
);
/** A house with a ladder on it: somebody mends something. */
const Ladder = () => <g><path d="M22 4L40 -92M34 5L52 -90" stroke="var(--k)" strokeWidth="6" strokeLinecap="round" /><path d="M22 4L40 -92M34 5L52 -90" stroke="var(--wicker)" strokeWidth="2.6" strokeLinecap="round" />{Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${n1(24 + i * 2.4)} ${-8 - i * 12.6}h12`} stroke="var(--k)" strokeWidth="3.4" />)}</g>;
/** Something too big for the house shows at its door. */
const TooBig = () => (
  <g>
    <path d="M-18 3V-34C-14 -42 14 -42 18 -34V3Z" fill="var(--k)" /><path d="M-7 -26a3.4 3.4 0 1 0 .1 0M7 -28a2.6 2.6 0 1 0 .1 0M0 -18a1.9 1.9 0 1 0 .1 0" fill="var(--sheet)" />
    {["M-10 -14L-44 -46L-62 4", "M-12 -8L-34 -22L-42 8", "M10 -14L42 -50L64 2", "M12 -8L32 -26L42 8", "M-6 -30L-30 -70L-54 -52", "M6 -30L30 -74L52 -58"].map((d) => <path key={d} d={d} fill="none" stroke="var(--k)" strokeWidth="6.4" strokeLinejoin="round" strokeLinecap="round" />)}
    {["M-15 -17L-43 -43", "M15 -17L41 -47", "M-10 -35L-30 -67", "M10 -35L30 -71"].map((d) => <path key={d} d={d} fill="none" stroke="var(--sack)" strokeWidth="1.8" strokeLinecap="round" />)}
  </g>
);

/** What waits in the act's last house, black in its big window. */
const Shape = ({ of }: { readonly of: string }): ReactNode =>
  /captcha/.test(of) ? <><path d="M20 0V52M40 0V52M0 17H60M0 35H60" stroke="var(--k)" strokeWidth="3.4" /><path d="M6 17V8H12V17M46 35V25H52V35M27 52V43H33V52" fill="var(--k)" stroke="var(--k)" /><path d="M43 14a9 7 0 1 0 14 0Z" fill="var(--k)" /></>
  : /fire/.test(of) ? <path d="M4 52V16H56V52H46V28C46 22 14 22 14 28V52ZM0 8H60V15H0ZM19 52C18 42 24 42 23 33C29 38 28 42 32 36C34 42 41 44 40 52Z" fill="var(--k)" />
  : <><path d="M8 52V7L30 0L52 7V52Z" fill="var(--k)" />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${12 + (i % 3) * 13} ${14 + Math.floor(i / 3) * 9.4}h10v6h-10Z`} fill="none" stroke="var(--glow-2)" strokeWidth="1.2" />)}<path d="M25 14L42 29M16 42L30 24" stroke="var(--glow-2)" strokeWidth="1.2" /></>;
const BIG = { shape: 0, w: 132, wall: 92, roof: 74, chimney: 1 } as const;
const Boss = (props: { readonly look: Look; readonly of: string }) => (
  <House seed="last" cut={BIG} row={props.look.row} light="faint" near={props.look.near} door={<g><Ink d="M-52 0V-34H-30V0Z" fill="var(--k)" /><Ink d="M34 0V-34H54V0Z" fill="var(--k)" /></g>}
    pane={<><Pane x={-32} y={-98} w={64} h={56} light={props.look.done ? "dark" : "faint"} row={props.look.row} />{!props.look.done && <><rect x={-32} y={-98} width={64} height={56} fill="var(--glow-2)" stroke="var(--k)" strokeWidth="2.6" /><g transform="translate(-30 -96)"><Shape of={props.of} /></g></>}</>} />
);

// ---- a stop --------------------------------------------------------------------------------------------------------------------

type StopProps = { readonly stop: MapStopFacts; readonly map: MapFacts; readonly at: At; readonly actionKey: ActionKey | undefined; readonly place: Place; readonly who: Developer | null; readonly lit: boolean; readonly goes: boolean; readonly planned: boolean; readonly plot: ((id: string) => void) | null; readonly phone: boolean; /** Where the roof in front of it begins, if one lies over its middle. */ readonly until: number; /** Where the one way on from it leads, if there is only one. */ readonly only: string | null; /** Krampus has been in there since, or comes to it now. */ readonly after: "was" | "comes" | null; /** On the way that is pointed at: it stands before what is dimmed. */ readonly up: boolean };
const HOMES: readonly Place[] = ["house", "hard", "boss"];

/** What one is told of a stop: what it is and what it pays; of a house also who sleeps there, what they did, what they give for a reset. */
function wordsOf(p: StopProps, word: string): { readonly title: string; readonly line: string } {
  const { stop: s, who, place } = p, home = HOMES.includes(place), nobody = home && place !== "boss" && who === null ? "Nobody is here tonight." : "";
  if (s.been === "passed") return { title: who?.name ?? s.name ?? word, line: who === null ? nobody || "You went another way." : "You went another way. Nobody came by here." };
  if (s.been === "taken" && who !== null) return { title: who.name, line: `${who.did} ${p.lit ? "Got a reset." : p.after === null ? "You left nothing here." : "You left nothing here, and then Krampus came."}` };
  // What an act's last house has in its drawer is one more that pulls.
  const says = (place === "boss" ? stopSays(s).replace("an artifact", "a reindeer") : stopSays(s)).replace(/^heal (\d+) at most/, "$1 minutes back at most").replace(/make (\d+ cards?) better/, "improve $1"), fight = home;
  const what = says === "" ? "" : fight ? `${place === "hard" ? "A hard fight" : place === "boss" ? "The act's last fight" : "A fight"} for ${says}.` : `${says[0]!.toUpperCase()}${says.slice(1).replace(/\.$/, "")}.`;
  // Whose house it is stands first, and what is won there before what a present brings.
  const did = who === null ? nobody : who.did, gives = who === null ? "" : `For a present you get this: ${who.gets}`, only = p.only === null ? "" : `Only one way leads on from here, to ${p.only}.`;
  const ahead = p.plot !== null && p.actionKey === undefined && s.been === undefined, { name: _, ...unnamed } = s;
  return { title: s.name ?? who?.name ?? word, line: [s.name !== undefined && who !== null ? `${who.name}.` : "", did, s.been === undefined ? what : "", gives, who === null ? stopLine(unnamed) : "", s.been === undefined ? only : "", ahead ? (p.planned ? PLOT_LINE.marked : PLOT_LINE.mark) : ""].filter((x) => x !== "").join(" ") };
}

/** How large a stop is drawn, by what stands there, over the middle of its foot. */
function frameOf(id: string, place: Place): { readonly wide: number; readonly tall: number } {
  const home = place === "house" || place === "hard" || place === "study", cut = houseOf(id);
  return { tall: home ? topOf(cut) + 26 : place === "boss" ? 184 : place === "event" ? 84 : place === "rest" ? 110 : 104, wide: home ? cut.w + 18 : place === "boss" ? 146 : place === "rest" ? 138 : 120 };
}

function Stop(p: StopProps) {
  const { stop: s, at, place, who, lit } = p, open = p.actionKey !== undefined, done = s.been !== undefined, word = p.map.kinds[s.kind] ?? s.kind, here = p.map.at === s.id;
  const tip = useTip(wordsOf(p, word), { page: useStopPage(s, word) });
  // Dark: he went another way, or Krampus was there after him, or nobody lives there tonight. Where he left nothing it burns until Krampus comes.
  const empty = (place === "house" || place === "hard") && who === null, shut = p.after === null || lit ? null : p.after === "comes" && p.goes ? "shuts" : "shut", light: Light = lit ? "lit" : empty || s.been === "passed" || p.after !== null ? "dark" : "faint", look: Look = { row: at.row, near: open, done: done && !here };
  const { wide, tall } = frameOf(s.id, place), top = at.y - tall * at.s, whole = (tall + 8) * at.s;
  // What is pressed is what is seen of it: down to the roof in front, and beyond that its own lines.
  const box = { left: at.x - (wide / 2) * at.s, top, width: wide * at.s, height: Math.min(whole, Math.max(whole * 0.3, p.until - top)) };
  const drawn = (
    <>
      <svg aria-hidden="true" width={2} height={2} viewBox="0 0 2 2" style={{ position: "absolute", left: (wide / 2) * at.s, top: tall * at.s, overflow: "visible" }}>
        <g transform={`scale(${n1(at.s * 100) / 100})`}>
          {place === "rest" ? <Border {...look} /> : place === "shop" ? <Machine {...look} /> : place === "event" ? <Skylight {...look} /> : place === "boss" ? <Boss look={look} of={`${s.case ?? ""} ${s.name ?? ""}`.toLowerCase()} /> : (
            <><House seed={s.id} row={at.row} light={place === "study" && !lit && !done ? "faint" : light} near={open} who={who?.id ?? null} goes={p.goes} shut={shut} />{place === "study" && <Ladder />}{place === "hard" && !done && <TooBig />}</>
          )}
          {p.after !== null && <Prints row={at.row} />}
          {p.planned && <g transform={`translate(${n1(wide / 2 - 8)} 6)`}><path d="M0 0V-46" stroke="var(--k)" strokeWidth="5" strokeLinecap="round" /><Ink d="M1 -46L22 -40L1 -31Z" fill="var(--coat)" w={2} /></g>}
        </g>
      </svg>
    </>
  );
  const attrs: Record<string, string> = { "data-stop": s.id, "data-stop-kind": s.kind, "data-stop-been": s.been ?? (open ? "next" : "ahead"), ...(here ? { "aria-current": "location" } : {}) };
  const style = { position: "absolute", ...box, zIndex: (p.up ? 20 : 2) + at.row * 2 } as const, label = who === null ? word : `${who.name}, ${word}`;
  if (open) return <ActionButton actionKey={p.actionKey!} tip={tip} control={`stop-${s.id}`} attrs={attrs} className="i-bare i-stop" style={style}>{drawn}</ActionButton>;
  if (p.plot !== null && !done && !here) return <button type="button" {...tip} {...attrs} className="i-bare i-stop" aria-label={label} data-control={`plot-${s.id}`} data-selected={p.planned ? "true" : undefined} onClick={() => p.plot!(s.id)} style={style}>{drawn}</button>;
  return <div {...attrs} {...tip} role="img" aria-label={label} style={style}>{drawn}</div>;
}

const CSS = `
.i-stop > svg { transition: transform 130ms ease-out; }
.i-page button.i-stop:hover > svg, .i-page button.i-stop:focus-visible > svg { transform: translateY(-6px); }
.i-page button.i-stop:hover, .i-page button.i-stop:focus-visible { outline: none; }
:root[data-input="keys"] .i-page button.i-stop:focus-visible { outline: 3px solid var(--sheet); outline-offset: 4px; }
@keyframes i-veil { from { opacity: 0; } }
.i-name { position: absolute; transform: translateX(-50%); z-index: 31; white-space: nowrap; font: 700 var(--fs-md)/1.1 var(--font-body); color: var(--k); pointer-events: none; }
.i-name:not([data-lit]) > span { background: var(--sheet); border: 2px solid var(--k); padding: 0 6px 1px; }
.i-name[data-lit] { color: var(--glow); text-shadow: 0 0 0 var(--k), 1px 1px 0 var(--k), -1px 1px 0 var(--k), 1px -1px 0 var(--k), -1px -1px 0 var(--k), 0 2px 0 var(--k); }
@keyframes i-step { from { transform: translate(var(--dx), var(--dy)); } to { transform: none; } }
`;

/** His prints over the snow to a door: a bare foot, a hoof, a bare foot. */
const Prints = ({ row }: { readonly row: Row }) => <g fill={`var(--dark-${row})`}>{Array.from({ length: 7 }, (_, i) => <g key={i} transform={`translate(${-66 + i * 11} ${n1(15 - i * 1.1 + (i % 2) * 6)}) rotate(82) scale(1.35)`}>{i % 2 === 0 ? <path d="M-1.9 3.4C-3 0 -2.6 -3 0 -3.4C2.6 -3 2.4 0 1.7 3.4ZM-2.4 -4.4h1.3M-.4 -5h1.3M1.5 -4.6h1.2" stroke={`var(--dark-${row})`} strokeWidth="1" /> : <path d="M-.5 -4C-3 -3 -3.4 2 -1.2 3.6C-.4 2 -.4 -1 -.5 -4ZM.6 -4C3 -3 3.4 2 1.4 3.6C.5 2 .5 -1 .6 -4Z" />}</g>)}</g>;

/** What he brings to the last fight, as things stand now (content/krampus.ts `brings`, foes.ts). */
function bringsSaid({ brings, left, gave }: Night): string {
  const his = brings === "basket" ? (left === 0 ? "To the last fight he brings his basket. It is empty so far: you left everybody a present." : `To the last fight he brings his basket. In it ${left === 1 ? "is the light of the one" : `are the lights of the ${left}`} you left nothing. He hits 2 harder for each, until you knock it out.`)
    : brings === "list" ? "To the last fight he brings his list. Each turn he reads two cards out of your hand, and those use twice as much of your limit."
    : brings === "chain" ? "To the last fight he brings his chain. Each link takes 1 off your next reset. It has 1 as he comes, and he adds more every turn." : "";
  return ["He goes into every house you have been in.", his, gave.length === 0 ? "" : gave.length === 1 ? "The window you lit gives you a reset there." : `The ${gave.length} windows you lit give you a reset each there.`].filter((x) => x !== "").join(" ");
}

function Follows(props: { readonly x: number; readonly y: number; readonly high: number; readonly night: Night }) {
  const tip = useTip({ title: "Krampus", line: bringsSaid(props.night) }, { focusable: false });
  // Painted he looks left, so he is turned round: he looks after the sleigh. His basket is painted full: what it lacks yet is drawn dark over it.
  const { x, y, high } = props, url = painted("krampus.small"), wide = (high * 148) / 460, glow = Math.min(1, props.night.left / 6), lacks = Math.round((1 - glow) * 100);
  return (
    <div {...tip} role="img" aria-label="Krampus" data-region="krampus" style={{ position: "absolute", left: x - wide * 0.5, top: y - high, width: wide, height: high, zIndex: 9 }}>
      {url === null ? <Piece x={wide * 0.5} y={high} s={high / 235}><Krampus glow={glow} /></Piece> : (
        <span style={{ position: "absolute", inset: 0, transform: "scaleX(-1)" }}>
          <img src={url} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
          <img src={url} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", filter: "brightness(.42) saturate(.5)", clipPath: `polygon(56% 14.5%, 100% 14.5%, 100% ${n1(14.5 + lacks * 0.24)}%, 56% ${n1(14.5 + lacks * 0.24)}%)` }} />
        </span>
      )}
    </div>
  );
}

/** The sack as it is now, with its number: how many he can still open or leave. */
function SackNow({ n, w, style }: { readonly n: number; readonly w: number; readonly style: CSSProperties }) {
  const tip = useTip({ title: n === 0 ? "The sack is empty" : n === 1 ? "1 present left" : `${n} presents left`, line: n === 0 ? "The next act begins with a full one." : "A reset each. Open one yourself in a fight, or leave it where somebody sleeps." }, { page: "t:present" }), u = w / 200;
  return (
    <div {...tip} role="img" aria-label={n === 1 ? "1 present left" : `${n} presents left`} data-region="map-sack" style={{ position: "absolute", width: w, height: 176 * u, ...style }}>
      <svg aria-hidden="true" width={w} height={176 * u} viewBox="0 0 200 176" style={{ position: "absolute", inset: 0 }}><path d="M14 92C10 66 52 58 100 58S190 66 186 92V112H14Z" fill="var(--k)" strokeLinejoin="round" stroke="var(--k)" strokeWidth="6" /></svg>
      {[[22, 34], [106, 30], [64, 24], [70, 46]].slice(0, n).map(([x, y]) => <span key={x} style={{ position: "absolute", left: x! * u, top: y! * u }}><Parcel w={72 * u} /></span>)}
      <svg aria-hidden="true" width={w} height={176 * u} viewBox="0 0 200 176" style={{ position: "absolute", inset: 0 }} strokeLinejoin="round"><path d="M12 90C30 104 62 98 84 106C112 114 148 98 188 90C198 122 194 156 180 170C130 178 62 177 20 170C4 152 4 118 12 90Z" fill="var(--sack)" stroke="var(--k)" strokeWidth="5" /><path d="M188 90C198 122 194 156 180 170C150 175 120 176 92 175.500C140 160 158 130 158 97C170 95 180 92 188 90Z" fill="var(--sack-2)" /></svg>
      <span aria-hidden="true" className="display" style={{ position: "absolute", left: 0, right: 0, top: 100 * u, fontSize: 64 * u, lineHeight: 1, textAlign: "center", color: "var(--sheet)", WebkitTextStroke: `${9 * u}px var(--k)`, paintOrder: "stroke" }}>{n}</span>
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

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
const shared = (a: Box, b: Box): number => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
/** What is looked at in a stop, from its feet: a home's window, two clocks, the machine, the skylight's lid. */
function tellsOf(id: string, place: Place): Box {
  if (place === "house" || place === "hard" || place === "study") return paneOf(houseOf(id));
  return place === "boss" ? { x: -36, y: -102, w: 72, h: 64 } : place === "rest" ? { x: -16, y: -106, w: 86, h: 46 } : place === "shop" ? { x: -30, y: -94, w: 60, h: 94 } : { x: -22, y: -82, w: 42, h: 66 };
}

/** Mountains at the back: broken edges, snow on the side of the moon, the other side in the dark. */
function Peaks({ size, foot, high, step }: { readonly size: Size; readonly foot: number; readonly high: number; readonly step: number }) {
  return (
    <>
      {Array.from({ length: Math.ceil(size.w / step) + 1 }, (_, i) => {
        const x = (i + (rnd("peak", i) - 0.5) * 0.5) * step, up = high * (0.45 + rnd("peak", i + 20) * 0.55), half = step * (0.62 + rnd("peak", i + 40) * 0.3), j = (k: number, m: number): number => (rnd(`peak${i}`, k) - 0.5) * m;
        const left = `L${n1(x - half * 0.5 + j(1, 20))} ${n1(foot - up * 0.42 + j(2, 14))}L${n1(x - half * 0.24 + j(3, 12))} ${n1(foot - up * 0.78)}L${n1(x)} ${n1(foot - up)}`, right = `L${n1(x + half * 0.2 + j(4, 12))} ${n1(foot - up * 0.74)}L${n1(x + half * 0.55 + j(5, 20))} ${n1(foot - up * 0.4 + j(6, 14))}L${n1(x + half)} ${n1(foot)}`;
                return <g key={i}><path d={`M${n1(x - half)} ${n1(foot)}${left}${right}Z`} fill="var(--sky-2)" stroke="var(--k)" strokeWidth="2" strokeLinejoin="round" /><path d={`M${n1(x)} ${n1(foot - up)}${right}L${n1(x - half * 0.04)} ${n1(foot)}`.replace("Z", "") + `L${n1(x + half * 0.1)} ${n1(foot - up * 0.4)}L${n1(x - half * 0.08)} ${n1(foot - up * 0.62)}L${n1(x + half * 0.04)} ${n1(foot - up * 0.8)}Z`} fill="var(--night-deep)" /><path d={`M${n1(x)} ${n1(foot - up)}L${n1(x - half * 0.24 + j(3, 12))} ${n1(foot - up * 0.78)}L${n1(x - half * 0.3)} ${n1(foot - up * 0.6)}L${n1(x - half * 0.2)} ${n1(foot - up * 0.68)}L${n1(x - half * 0.14)} ${n1(foot - up * 0.55)}L${n1(x - half * 0.08)} ${n1(foot - up * 0.62)}L${n1(x + half * 0.04)} ${n1(foot - up * 0.8)}Z`} fill="var(--snow-0)" stroke="var(--k)" strokeWidth="1.2" /></g>;
      })}
    </>
  );
}

export type RoofsProps = { readonly map: MapFacts; readonly open: Readonly<Record<string, ActionKey>>; readonly size: Size; readonly act: number; readonly night: Night; readonly phone: boolean; readonly moves: boolean; /** Looked at from another page: nothing goes out as it comes. */ readonly still?: boolean; /** What the way into this act has given back of his minutes. */ readonly back?: number | null; readonly children?: ReactNode };

export function Roofs(props: RoofsProps) {
  const { map, open, size, night } = props, { w, h } = size, l = roofLayout(map, size), [course, toggle] = useCourse(map);
  const byId = new Map(map.stops.map((s) => [s.id, s])), next = new Set<string>(map.next ?? Object.keys(open)), hereAt = map.at === null ? null : l.at(map.at), hereRow = map.at === null ? -1 : (byId.get(map.at)?.row ?? 0);
  const lived = (s: MapStopFacts) => HOMES.includes(placeOf(s.kind)), litOf = (s: MapStopFacts): boolean => { const d = night.at(s.id); return d !== null && s.been === "taken" && night.got(d.id); };
  // One house behind him: Krampus has been in all he was in before that one, and comes to it as the page does.
  const visited = map.stops.filter((s) => lived(s) && s.been === "taken" && s.id !== map.at).sort((a, b) => (a.row ?? 0) - (b.row ?? 0)), his = visited.at(-1), comes = his !== undefined && his.row === hereRow - 1;
  const afterOf = (s: MapStopFacts): StopProps["after"] => (s === his ? "comes" : visited.includes(s) ? "was" : null);
  const pulls = night.pulls, tells = map.stops.map((s): Box => { const a = l.at(s.id), t = tellsOf(s.id, placeOf(s.kind)); return { x: a.x + t.x * a.s, y: a.y + t.y * a.s, w: t.w * a.s, h: t.h * a.s }; });
  // Each stands before the house he is at, under its window, where he covers the least of what is looked at.
  const spot = (a: At, w0: number, h0: number, offs: readonly (readonly [number, number])[]): { readonly x: number; readonly y: number } => offs.map(([dx, dy], i) => { const x = Math.min(w - w0 / 2 - 4, Math.max(w0 / 2 + 4, a.x + dx * a.s)), y = a.y + dy * a.s; return { x, y, bad: tells.reduce((n, t) => n + shared(t, { x: x - w0 / 2, y: y - h0, w: w0, h: h0 }), 0) + i }; }).reduce((a, b) => (b.bad < a.bad ? b : a));
  const sl = (hereAt === null ? 0.72 : 0.5 * DEEP[hereAt.row]) * l.s, long = sleighLong(pulls.length) * sl, tallest = 60 * sl;
  const slAt = hereAt === null ? { x: w * 0.075, y: h * (props.phone ? 0.2 : 0.17) + 62 * sl * Math.max(0.6, ...pulls.map(pullerSize)) } : ((p) => ({ x: Math.max(74 * sl, p.x - long / 2 + 57 * sl), y: p.y }))(spot(hereAt, long, tallest, [[0, 16], [14, 16], [-14, 16], [28, 18], [-28, 18], [44, 20], [-44, 20]]));
  const high = 92 * (his === undefined ? l.s : l.at(his.id).s), kAt = his === undefined ? { x: Math.max(14, w * 0.014), y: l.ground(3)(0) + 26 * l.s } : ((c) => spot(l.at(his.id), high * 0.33, high, [[-c.w / 2 - 12, 8], [c.w / 2 + 12, 8], [-c.w / 2 - 20, 14], [c.w / 2 + 20, 14]]))(houseOf(his.id));
  const until = (s: MapStopFacts): number => { const me = l.at(s.id); return Math.min(...map.stops.map((o) => { const at = l.at(o.id), f = frameOf(o.id, placeOf(o.kind)); return at.row > me.row && Math.abs(at.x - me.x) < (f.wide / 2 + 18) * at.s ? at.y - f.tall * at.s : Infinity; })); };
  const paths = map.paths.map(([a, b]) => {
    const sa = byId.get(a), sb = byId.get(b), walked = sa?.been === "taken" && sb?.been === "taken", now = a === map.at && next.has(b), gone = !walked && (sa?.been === "passed" || sb?.been !== undefined || (sa?.been === "taken" && a !== map.at));
    return { a, b, d: track(l.at(a), l.at(b)), how: walked ? "walked" : now ? "now" : gone ? "gone" : "ahead", planned: !gone && !walked && course.includes(b) && (course.includes(a) || a === map.at) };
  });
  // What is pointed at, the ways there from where he stands, and all that can still be reached from it; nothing where no way leads there any more.
  const [over, points] = usePointed(), ways = paths.filter((p) => p.how === "now" || p.how === "ahead").map((p) => [p.a, p.b] as const), can = reach([...next], ways), at = over !== null && can.has(over) ? over : null;
  const there = at === null ? null : reach([at], ways.filter(([a, b]) => can.has(a) && can.has(b)).map(([a, b]) => [b, a] as const)), on = at === null || there === null ? null : new Set([...there, ...reach([at], ways)]), isOn = (p: { readonly a: string; readonly b: string }): boolean => on !== null && on.has(p.b) && (on.has(p.a) || (p.a === map.at && there!.has(p.b)));
  const upOf = (s: MapStopFacts): boolean => (on === null ? s.id === map.at || next.has(s.id) : on.has(s.id) || s.id === map.at);
  const nameOf = (id: string): string => { const s = byId.get(id)!; return (lived(s) ? night.at(id)?.name : undefined) ?? `the ${(map.kinds[s.kind] ?? s.kind).toLowerCase()}`; };
  const onlyOf = (s: MapStopFacts): string | null => { const to = map.paths.filter(([a]) => a === s.id).map(([, b]) => b); return s.been === undefined && to.length === 1 && byId.get(to[0]!)?.kind !== LAST_STOP ? nameOf(to[0]!) : null; };
  const u = l.s, busy = map.stops.map((s) => l.at(s.id));
  const firs = ([0, 1, 2, 3] as const).flatMap((row) => Array.from({ length: Math.ceil(w / (l.pitch * 0.5)) }, (_, i) => ({ row, x: (i + 0.5) * l.pitch * 0.5 + (rnd(`fir${row}`, i) - 0.5) * 30 * u, s: (62 + rnd(`fir${row}`, i + 40) * 44) * u * DEEP[row], k: i })).filter((f) => rnd(`fir${row}`, f.k + 80) < 0.62 && busy.every((b) => b.row !== row || Math.abs(b.x - f.x) > (78 * b.s + f.s * 0.24))));
  const woods = (seed: string, y: number, amp: number, step: number): string => Array.from({ length: Math.ceil(w / step) + 2 }, (_, i) => `L${n1((i - 0.5) * step)} ${n1(y + rnd(seed, i) * amp * 0.5)}L${n1(i * step)} ${n1(y - amp * (0.35 + rnd(seed, i + 30) * 0.65))}`).join("");
  return (
    <Page act={props.act} region="map" style={{ width: w, height: h, isolation: "isolate" }}>
      <style>{CSS}</style>
      <Sheet size={size}>
        <Peaks size={size} foot={h * 0.4} high={h * 0.2} step={190 * u} />
        <path d={`M0 ${h}${woods("near", h * 0.4, h * 0.075, 74 * u)}V${h}Z`} fill="var(--night-deep)" />
      </Sheet>
      <Snow size={size} n={Math.round((w * h) / 15000)} falls={props.moves} />
      <Sheet size={size}>
        <Hill size={size} row={0} y={l.ground(0)} />
        {/* The last house of the round, far over the hill: its window never goes out. In the last act he stands before it. */}
        {props.act < 4 && <g transform={`translate(${n1(w * 0.968)} ${n1(l.ground(0)(w) + 4)}) scale(${n1(l.s * 62) / 100})`}><House seed="the last house" cut={{ shape: 0, w: 84, wall: 50, roof: 48, chimney: -1 }} row={0} light="lit" /></g>}
        {firs.filter((f) => f.row === 0).map((f) => <Fir key={f.k} x={f.x} y={l.ground(0)(f.x) + 16 * u} s={f.s} row={0} seed={`a${f.k}`} />)}
        <Hill size={size} row={1} y={l.ground(1)} />
        {firs.filter((f) => f.row === 1).map((f) => <Fir key={f.k} x={f.x} y={l.ground(1)(f.x) + 30 * u} s={f.s} row={1} seed={`b${f.k}`} />)}
        {([2, 3] as const).map((row) => <g key={row}><Hill size={size} row={row} y={l.ground(row)} />{firs.filter((f) => f.row === row).map((f) => <Fir key={f.k} x={f.x} y={l.ground(row)(f.x) + 34 * u} s={f.s} row={row} seed={`c${row}${f.k}`} />)}</g>)}
        {paths.map((p) => (
          <g key={`${p.a}>${p.b}`} data-path={`${p.a}>${p.b}`} fill="none">
            {p.how !== "now" && <><path d={p.d} stroke={p.how === "walked" ? "var(--k)" : "var(--night-deep)"} strokeWidth={(p.how === "gone" ? 5 : 8) * u} opacity={p.how === "gone" ? 0.3 : p.how === "walked" ? 1 : 0.72} /><path d={p.d} stroke={`var(--snow-${Math.max(l.at(p.a).row, l.at(p.b).row)})`} strokeWidth={(p.how === "gone" ? 3 : 4.4) * u} /></>}
            {p.planned && <path d={p.d} stroke="var(--coat)" strokeWidth={5 * u} strokeDasharray={`${3 * u} ${12 * u}`} strokeLinecap="round" />}
          </g>
        ))}
      </Sheet>
      {/* The ways he can take now lie over the roofs before them, and so do all that go by what is pointed at, while the rest of the night is dimmed. */}
      {on !== null && <div aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: 10, background: "var(--night-deep)", opacity: 0.66, pointerEvents: "none", animation: "i-veil 120ms linear" }} />}
      <Sheet size={size} style={{ zIndex: 11 }}>
        {paths.filter((p) => (on === null ? p.how === "now" : isOn(p))).map((p) => { const to = on === null || there!.has(p.b); return <g key={`${p.a}>${p.b}`} fill="none"><path d={p.d} stroke="var(--k)" strokeWidth={(to ? 14 : 9) * u} /><path d={p.d} stroke={to ? "var(--snow-lit)" : "var(--snow-3)"} strokeWidth={(to ? 10 : 5.4) * u} />{to && <path d={p.d} stroke="var(--k)" strokeWidth={2 * u} strokeDasharray={`${9 * u} ${7 * u}`} />}</g>; })}
      </Sheet>
      <div {...points} style={{ display: "contents" }}>{map.stops.map((s) => { const who = lived(s) ? night.at(s.id) : null; return <Stop key={s.id} stop={s} map={map} at={l.at(s.id)} actionKey={open[s.id]} place={placeOf(s.kind)} who={who} lit={litOf(s)} goes={props.still !== true && props.moves && who !== null && !litOf(s) && (s === his ? comes : s.row === hereRow && s.been === "passed")} planned={course.includes(s.id)} plot={toggle} phone={props.phone} until={until(s)} only={onlyOf(s)} after={afterOf(s)} up={upOf(s)} />; })}</div>
      {/* The names lie over every roof: the row in front would cover them. */}
      {map.stops.map((s) => { const who = lived(s) ? night.at(s.id) : null, lit = litOf(s), at = l.at(s.id); return who !== null && (on === null ? lit || open[s.id] !== undefined : on.has(s.id)) && <span key={s.id} className="i-name" data-lit={lit ? "" : undefined} style={{ left: at.x, top: at.y + ((props.phone ? 3 : 8) + (s.id === map.at ? 14 : 0)) * at.s }}><span>{who.name}</span></span>; })}
      <Follows {...kAt} high={high} night={night} />
      <SackNow n={night.sack} w={props.phone ? 62 : 118 * l.s} style={{ right: w * 0.03, top: props.phone ? 54 : 50 }} />
      <Piece x={slAt.x} y={slAt.y} s={sl} style={{ zIndex: 30 }}><Sleigh team={pulls} lamp={1} /></Piece>
      {map.at === null && (props.back ?? 0) > 0 && <span className="i-note" role="status" style={{ position: "absolute", left: props.phone ? 160 : 20, top: props.phone ? 58 : 46, zIndex: 32, padding: props.phone ? "2px 10px 3px" : "5px 14px 6px", fontFamily: "var(--font-body)", fontSize: props.phone ? "var(--fs-md)" : "var(--fs-lg)", lineHeight: 1.25 }}>On the way here you got {props.back} minutes back.</span>}
      {props.children}
    </Page>
  );
}
