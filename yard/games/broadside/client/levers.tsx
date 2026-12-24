// What can be set, as she would have it in her engine room: throw switches and long levers on one steel plate, with one hard light from
// above and to the left. (The lead, 2026-12-23: "The settings are levers of her engine room.") Each is a button or a slider beneath, so
// keyboard, finger and screen reader have what they had.

import type { CSSProperties, MouseEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { pageNow } from "./window.ts";

/** Milliseconds a lever needs to its other end: it is heavy, falls into its seat, and then it clicks. */
const THROW = 160;

export const LEVERS = `
.lv-plate{--shade:#0b101a99;position:relative;padding:20px 18px 22px;background:linear-gradient(var(--game-edge),var(--game-edge)) 0 9px/100% 2px no-repeat,linear-gradient(var(--game-rim),var(--game-rim)) 0 0/100% 9px no-repeat,linear-gradient(118deg,#ffffff14 0 34%,transparent calc(34% + 1px)) no-repeat,var(--game-steel);clip-path:polygon(14px 0,calc(100% - 14px) 0,100% 11px,100% calc(100% - 14px),calc(100% - 19px) 100%,0 100%,0 11px)}
.lv-row{position:relative;display:grid;grid-template-columns:112px minmax(0,1fr);gap:10px;align-items:center;min-height:44px;color:var(--game-edge)}
.lv-row>span:first-child{font:600 18px/1.1 var(--font-display)}
.lv-two{position:relative;display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
.sa-menu .lv-row .lv-two button{all:unset;box-sizing:border-box;min-height:44px;display:flex;align-items:center;cursor:pointer;font:600 18px/1.1 var(--font-display);color:#c9d2e2}
.sa-menu .lv-row .lv-two button:first-child{justify-content:flex-end;padding-right:50px}.sa-menu .lv-row .lv-two button:nth-child(2){padding-left:50px}
.sa-menu .lv-row .lv-two button[data-selected]{color:#fff;font-weight:700}.sa-menu .lv-row .lv-two button:hover{color:#fff}.sa-menu .lv-row .lv-two button:focus-visible{outline:2px solid var(--game-edge);outline-offset:-3px}
.lv-seat{position:absolute;left:calc(50% - 38px);top:3px;width:76px;height:38px;pointer-events:none;background:linear-gradient(var(--game-edge) 2px,var(--game-line) 2px) 50% 100%/22px 8px no-repeat,var(--game-seam);clip-path:polygon(9px 0,100% 0,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%,0 9px)}
.lv-seat::before,.lv-seat::after{content:"";position:absolute;top:9px;width:8px;height:17px;background:var(--game-line)}.lv-seat::before{left:4px}.lv-seat::after{right:4px}
.lv-arm,.lv-hand{position:absolute;width:6px;pointer-events:none;transform-origin:50% 100%;background:linear-gradient(90deg,#b7c1d3 50%,#7f8ca5 50%);filter:drop-shadow(3px 4px 0 var(--shade))}
.lv-arm::before,.lv-hand::before{content:"";position:absolute;left:-5px;top:-4px;width:16px;height:21px;background:linear-gradient(90deg,var(--game-edge) 3px,var(--game-rim) 3px 10px,#a39a8b 10px);clip-path:polygon(3px 0,13px 0,100% 4px,100% 17px,12px 100%,4px 100%,0 17px,0 4px)}
.lv-arm{left:calc(50% - 3px);top:2px;height:33px;rotate:var(--lies);transition:rotate ${THROW}ms cubic-bezier(.55,0,.95,.6)}
.lv-arm::after{content:"";position:absolute;left:-1px;bottom:-4px;width:8px;height:8px;border-radius:50%;background:var(--game-edge)}
.lv-long{position:relative;height:44px;display:block}
.lv-long>input[type=range]{position:absolute;inset:0;z-index:1;width:100%;height:100%;margin:0;opacity:0;cursor:grab}.lv-long>input:active{cursor:grabbing}
.lv-slot{position:absolute;left:0;right:0;top:28px;height:9px;background:var(--game-seam);clip-path:polygon(5px 0,100% 0,100% 4px,calc(100% - 5px) 100%,0 100%,0 5px)}
.lv-long>input:focus-visible+.lv-slot{outline:2px solid var(--game-edge);clip-path:none}
.lv-marks{position:absolute;left:12px;right:12px;top:39px;height:4px;background:repeating-linear-gradient(90deg,var(--game-rim) 0 1.5px,transparent 1.5px 10%) 0 0/calc(100% + 1.5px) 100%;margin-right:-1.5px;opacity:.6}
.lv-was{position:absolute;top:20px;width:3px;height:24px;margin-left:-1.5px;background:var(--game-blue)}
.lv-was,.lv-hand{left:calc(12px + (100% - 24px)*var(--at))}
.lv-hand{top:3px;height:31px;margin-left:-3px;rotate:calc((var(--at) - .5)*24deg);transition:left ${THROW}ms cubic-bezier(.4,0,.7,1),rotate ${THROW}ms cubic-bezier(.4,0,.7,1)}
[data-sheet] .lv-seat{left:calc(50% - 33px);width:66px}[data-sheet] .sa-menu .lv-row .lv-two button:first-child{padding-right:41px}[data-sheet] .sa-menu .lv-row .lv-two button:nth-child(2){padding-left:41px}
/* A choice of three: a short lever in the same slot, with a seat under each word. */
.lv-three{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
.sa-menu .lv-row .lv-three button{all:unset;box-sizing:border-box;min-height:44px;padding:1px 0 23px;text-align:center;cursor:pointer;font:600 18px/1.1 var(--font-display);color:#c9d2e2}
.sa-menu .lv-row .lv-three button[data-selected]{color:#fff;font-weight:700}.sa-menu .lv-row .lv-three button:hover{color:#fff}.sa-menu .lv-row .lv-three button:focus-visible{outline:2px solid var(--game-edge);outline-offset:-1px}
.lv-three>:is(.lv-slot,.lv-seats,.lv-hand){pointer-events:none;top:auto}.lv-three>.lv-slot{bottom:4px}
.lv-seats{position:absolute;left:0;right:0;bottom:2px;height:13px;background:linear-gradient(90deg,var(--game-line) 50%,var(--game-seam) 50%) 0 0/20px 100%;--one:linear-gradient(#000,#000) no-repeat;mask:var(--one) calc(100%/6 - 10px/3) 0/20px 100%,var(--one) 50% 0/20px 100%,var(--one) calc(500%/6 + 10px/3) 0/20px 100%}
.lv-three>.lv-hand{bottom:6px;height:16px;left:calc(100%*(1 + 4*var(--at))/6)}.lv-three>.lv-hand::before{height:13px}
@media(prefers-reduced-motion:reduce){.lv-arm,.lv-hand{transition:none}}
`;

/** The click of a lever that has come to its seat, and none while it is on its way. */
function useSeat(is: unknown): void {
  const was = useRef(is);
  useEffect(() => {
    if (was.current === is) return;
    was.current = is;
    const t = setTimeout(() => pageNow()?.pressed(), THROW);
    return () => clearTimeout(t);
  }, [is]);
}
/** The page hears every press beside it as a click at once (play.tsx); a lever clicks when it is there. */
const later = (e: MouseEvent): void => e.stopPropagation();
const stands = (name: `--${string}`, is: string | number): CSSProperties => ({ [name]: is }) as CSSProperties;

type Way<T> = { readonly v: T; readonly label: string };

/** A choice of two: the switch lies over to the one that holds. Of three: the lever stands under it. */
export function Throw<T extends boolean | string>(props: { readonly name: string; readonly label: string; readonly ways: readonly [Way<T>, Way<T>, Way<T>?]; readonly is: T; readonly onPick: (v: T) => void }) {
  useSeat(props.is);
  const ways = props.ways.filter((w) => w !== undefined);
  const at = ways.findIndex((w) => w.v === props.is) / (ways.length - 1);
  return (
    <div className="lv-row" role="radiogroup" aria-label={props.label}>
      <span>{props.label}</span>
      <span className={ways.length > 2 ? "lv-three" : "lv-two"} onClick={later}>
        {ways.map((w) => (
          <button key={w.label} type="button" role="radio" aria-checked={props.is === w.v} data-selected={props.is === w.v ? "true" : undefined} data-setting={`${props.name}-${w.label.toLowerCase()}`} onClick={() => props.onPick(w.v)}>
            {w.label}
          </button>
        ))}
        {ways.length > 2 ? (
          <>
            <span className="lv-slot" />
            <span className="lv-seats" />
            <span className="lv-hand" style={stands("--at", at)} />
          </>
        ) : (
          <>
            <span className="lv-seat" />
            <span className="lv-arm" style={stands("--lies", at === 0 ? "-58deg" : "58deg")} />
          </>
        )}
      </span>
    </div>
  );
}

/** How loud, 0 to 1: a long lever in a slot. The mark is where it lay when the plate was opened. */
export function Lever(props: { readonly name: string; readonly label: string; readonly is: number; readonly onPick: (v: number) => void }) {
  const [was] = useState(props.is);
  useSeat(props.is);
  return (
    <label className="lv-row" onClick={later}>
      <span>{props.label}</span>
      <span className="lv-long">
        <input type="range" min={0} max={100} step={5} value={Math.round(props.is * 100)} data-setting={props.name} onChange={(e) => props.onPick(Number(e.currentTarget.value) / 100)} />
        <span className="lv-slot" />
        <span className="lv-marks" />
        <span className="lv-was" style={stands("--at", was)} />
        <span className="lv-hand" style={stands("--at", props.is)} />
      </span>
    </label>
  );
}
