// What a boss is beaten by, drawn on the boss itself (content/ways.ts): the doors of the fireplace, which lets through only what costs what its open
// door takes, the squares of the big window, marked one by one, and what hangs on the cord of each drawer. Their words are in the tooltip of the figure (table.tsx).

import { type CSSProperties, type RefObject, useEffect, useRef } from "react";
import type { EnemyView } from "../../../packages/core/src/index.ts";
import type { Fight } from "../content/limit.ts";
import type { Placed } from "./stand.ts";
import { rests } from "./told.ts";

type Door = NonNullable<Fight["doors"]>[number];
/** What a card must use of the limit to go through (content/ways.ts `doorFor`). */
const TAKES: Readonly<Record<Door, string>> = { small: "0–1", middling: "2", large: "3+" };
/** Its doors from the second on, the one that stands open first, by their middles as shares of the picture (firewall.rest). */
const DOORS = [0.383, 0.487, 0.605, 0.723] as const;

/** Over the figure's picture, as large as it. */
const over = (f: Placed): CSSProperties => ({ position: "absolute", left: f.left, top: f.feet.y - f.height, width: f.width, height: f.height, pointerEvents: "none" });

/** It is seen only while its figure stands as at rest: a window that leans over him would leave its chimneys behind in the air. */
function useAtRest(f: Placed): RefObject<HTMLDivElement | null> {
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

/** What hangs on a drawer's cord, in a word: where it goes, and the number its trait says (content/ways.ts `CORDS`). */
const CORD: Readonly<Record<string, string>> = { cord_nothing: "nothing", cord_next: "another drawer", cord_you: "you", cord_limit: "your limit" }, SHORT: Readonly<Record<string, string>> = { cord_next: "drawer", cord_limit: "limit" };
export function cordOf(e: EnemyView, short = false): string | null {
  const cord = e.traits?.find((t) => t.id in CORD), n = /\d+/.exec(cord?.says ?? "")?.[0];
  if (cord === undefined) return null;
  return cord.says.startsWith("Pulled") ? "pulled" : `${(short ? SHORT[cord.id] : undefined) ?? CORD[cord.id]}${n === undefined ? "" : ` ${cord.id === "cord_limit" ? "\u2212" : ""}${n}`}`;
}
/** Beside its mark on the plate. */
export const CordOn = ({ e, f }: { readonly e: EnemyView; readonly f: Placed }) => <span data-region="cord" aria-hidden="true" style={{ position: "absolute", left: f.plate.x + 46, top: f.plate.y + 36, lineHeight: "22px", fontSize: 17, fontWeight: 600, whiteSpace: "nowrap", color: "var(--game-snow)", pointerEvents: "none", zIndex: "var(--z-live)" }}>{cordOf(e)}</span>;
