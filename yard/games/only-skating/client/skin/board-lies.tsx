// Her board where she fell: it rolls in on its wheels, goes over and lies on its two ends, wheels up, and two of them
// turn on for a while (end.tsx, whose style moves it: `BOARD_LIES`). Seen from the side; nobody is on it.

import type { ReactNode } from "react";

/** How long it rolls, how long it takes to go over, and when its wheels stand still, in ms at Normal. */
const ROLLS = 620, FALLS = 280, TURNS = 4000;
/** Over on its ends: half a turn about its middle, and down by what the wheels held it up. */
const LIES = "translate(0px, 17px) rotate(180deg)";

/** Its movement at a player's pace (0: it lies there). */
export const boardLies = (pace: number): string => `
[data-board="tips"] { transform-origin: 130px 50px; transform: ${LIES}; }
${pace === 0 ? "" : `
@keyframes board-rolls { from { transform: translateX(-520px); } }
@keyframes board-tips { from { transform: none; animation-timing-function: ease-out; } 40% { transform: translate(0px, -44px) rotate(80deg); animation-timing-function: var(--fall-ease); } 72% { transform: ${LIES}; animation-timing-function: ease-out; } 86% { transform: translate(0px, 13px) rotate(183deg); animation-timing-function: ease-in; } }
@keyframes board-wheel { from { transform: rotate(-9turn); } }
[data-board="rolls"] { animation: board-rolls ${ROLLS * pace}ms var(--ride-ease) backwards; }
[data-board="tips"] { animation: board-tips ${FALLS * pace}ms ${ROLLS * pace * 0.9}ms backwards; }
[data-board="wheel"] { transform-box: fill-box; transform-origin: center; animation: board-wheel ${TURNS * pace}ms cubic-bezier(.1,.6,.3,1) backwards; }`}`;

export function BoardLies(props: { readonly w: number }) {
  return (
    <svg aria-hidden="true" data-board-lies="" viewBox="0 0 260 96" width={props.w} height={Math.round((props.w * 96) / 260)} style={{ display: "block", overflow: "visible" }}>
      <g data-board="rolls">
        <ellipse cx="130" cy="89" rx="128" ry="7" fill="var(--game-ink)" opacity=".75" />
        <g data-board="tips">
          <Truck x={66} />
          <Truck x={194} />
          <path d="M14 30 C30 47 44 52 66 52 H194 C216 52 230 47 246 30" fill="none" stroke="var(--game-ink)" strokeWidth="13" strokeLinecap="round" />
          <path d="M14 30 C30 47 44 52 66 52 H194 C216 52 230 47 246 30" fill="none" stroke="var(--game-brass-deep)" strokeWidth="9" strokeLinecap="round" />
          <path d="M15 34 C31 51 45 55.500 66 55.500 H194 C215 55.500 229 51 245 34" fill="none" stroke="var(--game-rose)" strokeWidth="2.500" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

/** One axle with its near wheel, which turns, and the far one behind it. */
function Truck(props: { readonly x: number }): ReactNode {
  const { x } = props;
  return (
    <>
      <circle cx={x + 9} cy="74" r="11" fill="var(--game-slate)" stroke="var(--game-ink)" strokeWidth="2" />
      <path d={`M${x - 13} 57 H${x + 13} L${x + 5} 74 H${x - 5} Z`} fill="var(--game-iron)" stroke="var(--game-ink)" strokeWidth="2" />
      <g data-board="wheel">
        <circle cx={x} cy="76" r="12.500" fill="var(--game-bone)" stroke="var(--game-ink)" strokeWidth="2.500" />
        <path d={`M${x} 66 V86 M${x - 10} 76 H${x + 10}`} stroke="var(--game-ink)" strokeWidth="2" opacity=".55" />
        <circle cx={x} cy="76" r="4" fill="var(--game-brass)" stroke="var(--game-ink)" strokeWidth="1.500" />
      </g>
    </>
  );
}
