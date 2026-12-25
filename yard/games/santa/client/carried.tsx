// What a boss is beaten by, drawn on the boss itself (content/ways.ts): the doors of the fireplace, which lets through only what costs what its open
// door takes, the squares of the big window, marked one by one, and what hangs on the cord of each drawer. Their words are in the tooltip of the figure (table.tsx).

import { type CSSProperties, type RefObject, useEffect, useRef } from "react";
import type { EnemyView } from "../../../packages/core/src/index.ts";
import type { Fight } from "../content/limit.ts";
import { type Placed, wholeBox } from "./stand.ts";
import { INK } from "./skin.tsx";
import { rests } from "./told.ts";

type Door = NonNullable<Fight["doors"]>[number];
/** What a card must use of the limit to go through (content/ways.ts `doorFor`). */
const TAKES: Readonly<Record<Door, string>> = { small: "0–1", middling: "2", large: "3+" };
/** Its doors from the second on, the one that stands open first, by their middles as shares of the picture (firewall.rest). */
const DOORS = [0.383, 0.487, 0.605, 0.723] as const;

/** Over the figure's picture, as large as it. */
const over = (f: Placed): CSSProperties => ({ position: "absolute", left: f.left, top: f.feet.y - f.height, width: f.width, height: f.height, pointerEvents: "none" });

/** It is seen only while its figure stands as at rest: a window that leans over him would leave its chimneys behind in the air. */
function useAtRest(f: Pick<Placed, "id">): RefObject<HTMLDivElement | null> {
  const me = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = requestAnimationFrame(function look() {
      const is = rests(f.id) ? "" : "hidden";
      if (me.current !== null && me.current.style.visibility !== is) me.current.style.visibility = is;
      frame = requestAnimationFrame(look);
    });
    return () => cancelAnimationFrame(frame);
  }, [f.id]);
  return me;
}

/** The open door by what goes through it now, large; the doors of the next three turns, small. Each on its door, or on a phone, where a door is no wider than a letter, side by side. */
export function DoorsOn({ doors, f }: { readonly doors: readonly Door[]; readonly f: Placed }) {
  const h = Math.max(200, f.height), small = f.height < 200, me = useAtRest(f);
  const sign = (d: Door, i: number): CSSProperties => ({ flex: "none", display: "grid", placeItems: "center", minWidth: h * (i === 0 ? 0.15 : 0.09), height: h * (i === 0 ? 0.15 : 0.1), padding: `0 ${h * 0.014}px`, fontSize: h * (i === 0 ? 0.155 : 0.095), lineHeight: 1, whiteSpace: "nowrap", background: i === 0 ? "var(--ink)" : "var(--game-shade)", color: i === 0 ? "var(--game-light)" : "var(--ink)", border: `${i === 0 ? 3 : 2}px solid ${i === 0 ? "var(--game-light)" : "var(--ink)"}` });
  const shown = doors.slice(0, DOORS.length);
  return (
    <div ref={me} data-region="doors" aria-hidden="true" style={over(f)}>
      {small ? <div className="display" style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", display: "flex", alignItems: "flex-end", gap: 2 }}>{shown.map((d, i) => <span key={i} style={sign(d, i)}>{TAKES[d]}</span>)}</div> : shown.map((d, i) => <span key={i} className="display" style={{ ...sign(d, i), position: "absolute", left: `${DOORS[i]! * 100}%`, top: i === 0 ? "42%" : "61%", transform: "translate(-50%, -50%)" }}>{TAKES[d]}</span>)}
    </div>
  );
}

/** The panes of the big window, left, top, width and height as shares of the picture (captcha.rest), and the order the chimneys come in: never on the eye, and last where its hand comes through and where a hit breaks the glass. */
const PANE = { x: [0.155, 0.378, 0.64], y: [0.177, 0.401, 0.632], w: [0.198, 0.239, 0.215], h: [0.185, 0.193, 0.173] } as const;
const COME = [0, 8, 2, 5, 7, 3, 6, 1, 4] as const;

/** A chimney in each square there is to mark, a tick on each that is marked, and once it stands open what a hit on it does. */
export function SquaresOn({ of, marked, open, f }: { readonly of: number; readonly marked: number; readonly open: boolean; readonly f: Placed }) {
  const me = useAtRest(f);
  return (
    <div ref={me} data-region="squares" aria-hidden="true" style={over(f)}>
      {COME.slice(0, of).map((at, i) => {
        const x = at % 3, y = Math.floor(at / 3), done = i < marked;
        return (
          <svg key={at} viewBox="0 0 60 50" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", left: `${PANE.x[x]! * 100}%`, top: `${PANE.y[y]! * 100}%`, width: `${PANE.w[x]! * 100}%`, height: `${PANE.h[y]! * 100}%` }} strokeLinejoin="round" strokeLinecap="round" stroke="var(--ink)">
            <path d="M0 50V38L30 28L60 38V50Z" fill="var(--game-ice)" strokeWidth="3" /><path d="M20 38V17H40V38Z" fill="var(--game-grey)" strokeWidth="3" /><path d="M20 24H40M20 31H40M30 17V24M25 24V31M35 24V31" fill="none" strokeWidth="2" /><path d="M16 10H44V18H16Z" fill="var(--game-snow)" strokeWidth="3" />
            {done && <><rect x="2" y="2" width="56" height="46" fill="none" stroke="var(--game-snow)" strokeWidth="5" /><circle cx="30" cy="25" r="17" fill="var(--game-fir)" strokeWidth="3" /><path d="M21 25L28 32L40 18" fill="none" stroke="var(--game-snow)" strokeWidth="6" /></>}
          </svg>
        );
      })}
      {open && <span className="display" style={{ position: "absolute", left: "49.500%", top: "50%", transform: "translate(-50%, -50%)", fontSize: f.height * 0.3, lineHeight: 1, color: "var(--game-snow)", WebkitTextStroke: `${f.height * 0.045}px var(--ink)`, paintOrder: "stroke" }}>×2</span>}
      {!open && marked === of && <span className="tip" style={{ position: "absolute", left: "49.500%", top: "50%", transform: "translate(-50%, -50%)", padding: "2px 8px", fontWeight: 700, whiteSpace: "nowrap" }}>Opens at the reset</span>}
    </div>
  );
}

/** The three strings on the house front, from the plug on: where each runs, by points as shares of the picture (lights.rest), and what its lamps are lit in. Measured on the paper cut: a painted front needs its own. */
const STRINGS: Readonly<Record<string, { readonly runs: readonly (readonly [number, number])[]; readonly lit: string; readonly shine: string }>> = {
  lights: { runs: [[0.032, 0.572], [0.436, 0.112], [0.915, 0.503]], lit: INK.red, shine: INK.blush },
  lights_green: { runs: [[0.067, 0.549], [0.209, 0.641], [0.349, 0.651], [0.484, 0.589], [0.617, 0.519], [0.749, 0.493], [0.873, 0.491]], lit: INK.firLight, shine: INK.leaf },
  lights_white: { runs: [[0.093, 0.671], [0.238, 0.737], [0.371, 0.737], [0.489, 0.681], [0.608, 0.625], [0.738, 0.61], [0.871, 0.615]], lit: INK.shade, shine: INK.snow },
};
/** How many hang on a string that has always as many. */
const HANG = 6;
/** The point so far along a line, 0 to 1. */
function along(runs: readonly (readonly [number, number])[], t: number): readonly [number, number] {
  const k = Math.min(runs.length - 1.001, Math.max(0, t * (runs.length - 1))), i = Math.floor(k), [a, b] = [runs[i]!, runs[i + 1]!];
  return [a[0] + (b[0] - a[0]) * (k - i), a[1] + (b[1] - a[1]) * (k - i)];
}
/** The lamps of the house front: as many red ones as will hit, and each string lit or out. `f`: the first string's place. */
export function LampsOn({ strings, lamps, f }: { readonly strings: readonly EnemyView[]; readonly lamps: number; readonly f: Placed }) {
  const me = useAtRest({ id: "whole-lights" }), box = wholeBox("lights", 0, f), size = box.h * 0.075;
  return (
    <div ref={me} data-region="lamps" aria-hidden="true" style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, pointerEvents: "none" }}>
      {strings.flatMap((e) => {
        const s = STRINGS[e.enemy], n = e.enemy === "lights" ? lamps : HANG, on = e.traits?.some((t) => t.id === "dark") !== true;
        return s === undefined ? [] : Array.from({ length: n }, (_, i) => {
          const [x, y] = along(s.runs, (i + 0.5) / n);
          return (
            <svg key={`${e.uid}-${i}`} width={size} height={size * 1.4} viewBox="0 0 20 28" style={{ position: "absolute", left: x * box.w - size / 2, top: y * box.h - size * 0.1 }} stroke={INK.ink} strokeWidth="2.600" strokeLinejoin="round">
              <path d="M10 6C19 12 18 26 10 27C2 26 1 12 10 6Z" fill={on ? s.lit : INK.ink} {...(on ? {} : { stroke: INK.grey })} /><path d="M6 1H14V8H6Z" fill={INK.ink} />{on && <path d="M6.500 16C6.500 13 8 11.500 9 11" fill="none" stroke={s.shine} strokeWidth="3" strokeLinecap="round" />}
            </svg>
          );
        });
      })}
    </div>
  );
}

/** The lamps over the goods lift, as shares of its picture (deadline.rest): one for each floor, and the one it is at is on. */
const FLOORS = { n: 7, from: 0.17, to: 0.83, y: 0.115 } as const;
export function FloorOn({ floor, f }: { readonly floor: number; readonly f: Placed }) {
  const me = useAtRest(f), size = f.height * 0.05;
  return (
    <div ref={me} data-region="floors" aria-hidden="true" style={over(f)}>
      {Array.from({ length: FLOORS.n }, (_, i) => <span key={i} style={{ position: "absolute", left: `${(FLOORS.from + ((FLOORS.to - FLOORS.from) * i) / (FLOORS.n - 1)) * 100}%`, top: `${FLOORS.y * 100}%`, width: size, height: size, transform: "translate(-50%, -50%)", borderRadius: "50%", background: i + 1 === floor ? INK.snow : INK.redRoom, border: `${size > 10 ? 2.5 : 1.5}px solid ${i + 1 === floor ? INK.snow : INK.grey}` }} />)}
    </div>
  );
}

/** What hangs on a drawer's cord, in a word: where it goes, and the number its trait says (content/ways.ts `CORDS`). */
const CORD: Readonly<Record<string, string>> = { cord_nothing: "nothing", cord_next: "another drawer", cord_you: "you", cord_limit: "your limit" }, SHORT: Readonly<Record<string, string>> = { cord_next: "drawer", cord_limit: "limit" };
export function cordOf(e: EnemyView, short = false): string | null {
  const cord = e.traits?.find((t) => t.id in CORD), n = /\d+/.exec(cord?.says ?? "")?.[0];
  if (cord === undefined) return null;
  return cord.says.startsWith("Pulled") ? "pulled" : `${(short ? SHORT[cord.id] : undefined) ?? CORD[cord.id]}${n === undefined ? "" : ` ${cord.id === "cord_limit" ? "\u2212" : ""}${n}`}`;
}
/** Beside its mark on the plate. */
export const CordOn = ({ e, f }: { readonly e: EnemyView; readonly f: Placed }) => <span data-region="cord" aria-hidden="true" style={{ position: "absolute", left: f.plate.x + 46, top: f.plate.y + 36, lineHeight: "22px", fontSize: 17, fontWeight: 600, whiteSpace: "nowrap", color: "var(--game-snow)", pointerEvents: "none", zIndex: "var(--z-live)" }}>{cordOf(e)}</span>;
