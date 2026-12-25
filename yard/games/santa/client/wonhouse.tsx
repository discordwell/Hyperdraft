// The last house, the player's own: the desk as one sees one's own, two hands on the keyboard, the limit on the screen at nothing. The present with
// the name on it is what one presses: the first press sets it down, the second is the one on its button. Then the lights come on, the same strip as
// all night, and the fingers move. Until the pictures are there (painted.ts `hands.1`, `.2`, `.3`) it is drawn in ink, in the same places.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { LIMIT } from "../content/limit.ts";
import { say } from "./audio.ts";
import type { Size } from "./ink.tsx";
import { LimitStrip } from "./light.tsx";
import { PICTURES } from "./painted.ts";
import { Scene, over } from "./places.tsx";
import { Parcel } from "./presents.tsx";
import type { Step } from "./won.tsx";

/** On 1440 by 810: the middle of the screen and the height of its lights; where the present stands, its left, top and width, and how far off it is held before. */
const SCREEN = { x: 700, y: 262, h: 43 }, PLACE = { x: 1010, y: 466, w: 190 }, HELD = { x: 34, y: -176 };
/** How far the light has come with `n` lights on: a hard edge that goes from the left to the right with them and falls wider the nearer it is to who sits there. */
const fan = (n: number, at: (x: number, y: number) => { readonly left: number; readonly top: number }): string => {
  const x = SCREEN.x + (n - LIMIT / 2) * 41, far = 5000, px = (a: number, b: number): string => { const p = at(a, b); return `${p.left}px ${p.top}px`; };
  return n >= LIMIT ? "none" : `polygon(${px(-far, 0)}, ${px(x, 0)}, ${px(x, 450)}, ${px(SCREEN.x + (x - SCREEN.x) * 2.8, 820)}, ${px(-far, 820)})`;
};
/** ms: the button goes down, each light, the hands stay as they are, and they type. */
const T = { press: 420, each: 110, still: 700, types: 4200 } as const;

const CSS = `
.w-held { transition: transform 460ms cubic-bezier(.3,.7,.3,1); }
.i-page button.w-present { transition: transform 460ms cubic-bezier(.3,.7,.3,1); }
.w-present > svg { transition: transform 120ms; }
.w-present:hover > svg { transform: translateY(-4px); }
@media (prefers-reduced-motion: no-preference) {
  .w-waits { animation: w-waits 2.6s ease-in-out 1.4s infinite; }
  .w-types .w-finger { animation: w-tap 460ms steps(2, jump-none) infinite; }
  .w-comes { animation: w-comes 760ms cubic-bezier(.2,.6,.3,1) 900ms both; }
  .w-leaves { animation: w-leaves 620ms cubic-bezier(.6,0,.8,.4) both; }
}
@keyframes w-waits { 0%, 60%, 100% { transform: none; } 72% { transform: translateY(-9px); } 84% { transform: none; } 90% { transform: translateY(-4px); } }
@keyframes w-tap { 0%, 55% { transform: none; } 70%, 100% { transform: translateY(9px); } }
@keyframes w-comes { from { transform: translateX(560px); } }
@keyframes w-leaves { to { transform: translateX(560px); } }
`;

type Tones = { readonly wall: string; readonly wallLow: string; readonly desk: string; readonly fall: string; readonly edge: string; readonly face: string; readonly board: string; readonly key: string; readonly skin: string; readonly skinLow: string; readonly nail: string; readonly sleeve: string; readonly sleeveLow: string; readonly plate: string; readonly plateLow: string; readonly biscuit: string; readonly paper: string };
const NIGHT: Tones = { wall: "#0f1c3b", wallLow: "#0b152d", desk: "#1c3870", fall: "#1c3870", edge: "#142a56", face: "#122246", board: "#0b152d", key: "#36599f", skin: "#7d92bb", skinLow: "#566a94", nail: "#a7c1ec", sleeve: "#333d55", sleeveLow: "#232b3f", plate: "#a7c1ec", plateLow: "#6f8cc4", biscuit: "#4e5b78", paper: "#a7b8d6" };
const LIGHT: Tones = { wall: "#1c3870", wallLow: "#142a56", desk: "#36599f", fall: "#ffd62e", edge: "#24478c", face: "#ffe88c", board: "#36415a", key: "#fff6cf", skin: "#b57f58", skinLow: "#84553a", nail: "#e3b896", sleeve: "#59647f", sleeveLow: "#3b4460", plate: "#eff4fb", plateLow: "#bccae0", biscuit: "#a87643", paper: "#eff4fb" };

const K = "#05070d";
/** A finger from its knuckle to its tip, with its nail. */
function Finger({ from, to, w, t, late }: { readonly from: readonly [number, number]; readonly to: readonly [number, number]; readonly w: number; readonly t: Tones; readonly late: number }) {
  const mid = [(from[0] + to[0]) / 2 + (to[0] - from[0]) * 0.12, (from[1] + to[1]) / 2 - 7], d = `M${from}Q${mid} ${to}`, turn = (Math.atan2(to[0] - mid[0]!, mid[1]! - to[1]) * 180) / Math.PI;
  return <g className="w-finger" style={{ animationDelay: `${late}ms` }} fill="none" strokeLinecap="round"><path d={d} stroke={K} strokeWidth={w + 9} /><path d={d} stroke={t.skin} strokeWidth={w} /><path d={`M${mid[0]! - w * 0.28} ${mid[1]! + 2}q${w * 0.28} -5 ${w * 0.56} 0`} stroke={t.skinLow} strokeWidth="3" /><ellipse cx={to[0]} cy={to[1] - 2} rx={w * 0.27} ry={w * 0.35} transform={`rotate(${turn} ${to[0]} ${to[1]})`} fill={t.nail} stroke={t.skinLow} strokeWidth="2.4" /></g>;
}
/** One's own left hand on the keys, from above the wrist; the right one is the same turned over. */
const Own = ({ t, late }: { readonly t: Tones; readonly late: readonly number[] }) => (
  <g strokeLinejoin="round">
    <path d="M524 716L640 726L628 830H420Z" fill={t.sleeve} stroke={K} strokeWidth="6" /><path d="M600 723L640 726L628 830H574Z" fill={t.sleeveLow} />
    <path d="M516 640C506 606 534 590 562 596L618 598C650 602 662 634 652 668C644 696 638 712 634 732L532 724C532 700 522 670 516 640Z" fill={t.skin} stroke={K} strokeWidth="9" />
    {([[[532, 622], [500, 566], 25], [[558, 610], [540, 536], 27], [[588, 607], [580, 526], 27], [[618, 612], [618, 540], 26]] as const).map(([from, to, w], i) => <Finger key={i} from={from} to={to} w={w} t={t} late={late[i]!} />)}
    <Finger from={[634, 668]} to={[676, 622]} w={28} t={t} late={late[4]!} />
    <path d="M522 640C518 618 538 612 560 612L622 616C642 622 652 640 644 668C636 696 632 708 628 724L536 718C536 698 528 668 522 640Z" fill={t.skin} /><path d="M634 640C646 662 632 696 628 724L596 721C612 690 616 664 634 640Z" fill={t.skinLow} />
    <path d="M540 628q8 -7 16 0M570 622q8 -7 17 0M602 624q8 -7 16 1" fill="none" stroke={t.skinLow} strokeWidth="3.4" strokeLinecap="round" /><path d="M526 712L640 722L636 746L522 736Z" fill={t.sleeve} stroke={K} strokeWidth="6" />
  </g>
);

/** The whole desk, in the night's tones or in the light of its screen. `open`: the paper of the present lies folded out. */
function Desk({ t, types, open }: { readonly t: Tones; readonly types: boolean; readonly open: boolean }) {
  return (
    <g strokeLinejoin="round" className={types ? "w-types" : undefined}>
      <rect width="1440" height="810" fill={t.wall} /><path d="M0 330H1440V470H0Z" fill={t.wallLow} />
      <path d="M110 96H372V330H110Z" fill={K} stroke={K} strokeWidth="16" /><path d="M118 104H364V322H118Z" fill="#0f1c3b" /><path d="M118 226H364V322H118Z" fill="#070b16" /><path d="M146 250h52M230 268h70M160 292h40M290 300h48" stroke="#24478c" strokeWidth="4" strokeLinecap="round" /><circle cx="180" cy="140" r="2.600" fill="#a7c1ec" /><circle cx="318" cy="172" r="2" fill="#a7c1ec" /><path d="M241 104V322M118 206H364" stroke={K} strokeWidth="9" /><path d="M94 330H388V350H94Z" fill={t.edge} stroke={K} strokeWidth="6" />
      <path d="M-10 446H1450V820H-10Z" fill={t.desk} stroke={K} strokeWidth="7" /><path d="M470 450H930L1330 820H70Z" fill={t.fall} />
      <path d="M0 470H1440" stroke={t.edge} strokeWidth="5" />
      <path d="M652 414H748L762 470H638Z" fill={t.board} stroke={K} strokeWidth="6" /><path d="M580 466H820L836 484H564Z" fill={t.board} stroke={K} strokeWidth="6" />
      <path d="M436 92H964V424H436Z" fill={t.board} stroke={K} strokeWidth="8" /><path d="M458 114H942V402H458Z" fill={t.face} stroke={K} strokeWidth="6" />
      <path d="M424 510H956L990 672H390Z" fill={t.board} stroke={K} strokeWidth="7" />
      {[0, 1, 2, 3].map((r) => Array.from({ length: 13 }, (_, i) => { const x0 = 440 - r * 8, w = (520 + r * 16) / 13; return <path key={`${r}${i}`} d={`M${x0 + i * w + 3} ${522 + r * 30}h${w - 6}v22h${6 - w}Z`} fill={t.key} />; }))}<path d="M548 644H832V662H546Z" fill={t.key} />
      <ellipse cx="216" cy="600" rx="136" ry="54" fill={K} /><ellipse cx="216" cy="594" rx="130" ry="50" fill={t.plate} stroke={K} strokeWidth="6" /><ellipse cx="216" cy="596" rx="88" ry="31" fill={t.plateLow} />
      <path d="M176 586C178 566 206 558 230 562C258 566 268 582 262 598C254 612 226 616 204 612C186 610 174 602 176 586Z" fill={t.biscuit} stroke={K} strokeWidth="6" /><path d="M202 578h1M226 574h1M242 590h1M216 596h1M194 594h1" stroke={K} strokeWidth="8" strokeLinecap="round" />
      <g transform="translate(1300 700) rotate(-9)"><path d="M-104 -34L-88 -40L-70 -33L-44 -39L-20 -34L10 -40L40 -34L70 -39L104 -34V38L78 33L50 39L20 33L-12 39L-44 33L-74 39L-104 34Z" fill={K} transform="translate(5 6)" /><path d="M-104 -34L-88 -40L-70 -33L-44 -39L-20 -34L10 -40L40 -34L70 -39L104 -34V38L78 33L50 39L20 33L-12 39L-44 33L-74 39L-104 34Z" fill={t.paper} stroke={K} strokeWidth="5" /><path d="M88 -36L104 -34V38L92 35Z" fill={t.plateLow} /></g>
      {open && <g stroke={K} strokeWidth="6"><path d="M1000 566L1052 516L1150 508L1222 552L1196 612L1084 626Z" fill={t.paper} /><path d="M1052 516L1040 470L1130 460L1150 508ZM1222 552L1268 536L1262 586L1196 612ZM1000 566L960 584L986 632L1084 626Z" fill={t.plateLow} /><path d="M1052 516L1108 566L1150 508M1108 566L1196 612M1108 566L1000 566" fill="none" strokeWidth="3.600" /></g>}
      <Own t={t} late={[0, 210, 90, 330, 380]} /><g transform="translate(1380 0) scale(-1 1)"><Own t={t} late={[150, 40, 300, 120, 250]} /></g>
    </g>
  );
}

/** His sleeve from the right and his hand round the far side of the present, as they are where it stands. */
const Sleeve = () => (
  <g strokeLinejoin="round" stroke={K} strokeLinecap="round">
    <path d="M1300 498L1500 356V616L1330 612Z" fill="#c0272d" strokeWidth="7" /><path d="M1330 612L1500 616V548L1322 568Z" fill="#7f171d" strokeWidth="0" /><path d="M1376 446L1420 414V614L1384 613Z" fill="#eff4fb" strokeWidth="5" />
    {([[1246, 602, 1168, 610], [1242, 578, 1160, 588], [1240, 552, 1158, 562]] as const).map(([a, b, c, d]) => <g key={b} fill="none"><path d={`M${a} ${b}Q${(a + c) / 2} ${b - 8} ${c} ${d}`} strokeWidth="35" /><path d={`M${a} ${b}Q${(a + c) / 2} ${b - 8} ${c} ${d}`} stroke="#bd6a45" strokeWidth="26" /></g>)}
    <path d="M1228 530C1236 500 1270 490 1306 506L1326 604C1296 626 1256 626 1238 614Z" fill="#bd6a45" strokeWidth="7" /><path d="M1240 612C1260 600 1290 596 1324 596L1326 606C1296 626 1256 626 1240 612Z" fill="#8c4529" strokeWidth="0" />
    <path d="M1248 522Q1218 494 1176 498" fill="none" strokeWidth="38" /><path d="M1252 526Q1218 494 1176 498" fill="none" stroke="#bd6a45" strokeWidth="29" /><path d="M1262 540L1276 552L1272 568M1276 552L1290 550" fill="none" stroke="#ffd62e" strokeWidth="3" />
    <path d="M1290 486C1304 474 1318 482 1318 494C1334 498 1334 512 1326 520C1340 528 1342 544 1332 552C1346 562 1344 578 1336 586C1346 598 1340 614 1326 616C1318 630 1298 628 1294 616C1280 612 1280 596 1288 588C1276 578 1278 562 1286 554C1274 544 1274 528 1284 520C1274 508 1278 490 1290 486Z" fill="#eff4fb" strokeWidth="6" />
  </g>
);

export function LastHouse(props: { readonly size: Size; readonly step: Step; readonly moves: boolean; readonly onStep: (to: Step) => void }) {
  const { size, step, moves, onStep } = props, { k, at } = over(size), [pressed, setPressed] = useState(false), [n, setN] = useState(step === "types" ? LIMIT : 0);
  const pic = PICTURES[step === "types" ? "hands.3" : step === "held" ? "hands.1" : "hands.2"], first = PICTURES["hands.1"], held = step === "held", there = held || step === "set" || step === "on", here = useRef<HTMLButtonElement>(null);
  // It is still outside the picture as the page comes: `autoFocus` scrolled the page to it.
  useEffect(() => here.current?.focus({ preventScroll: true }), []);
  useEffect(() => {
    if (step === "on") {
      const each = moves ? T.each : 0, ts = Array.from({ length: LIMIT }, (_, i) => setTimeout(() => (setN(i + 1), say({ sound: "light.on", rate: 1 + i * 0.045 })), i * each));
      ts.push(setTimeout(() => onStep("types"), LIMIT * each + T.still));
      return () => ts.forEach(clearTimeout);
    }
    if (step === "types") { const t = setTimeout(() => onStep("page"), T.types); return () => clearTimeout(t); }
    return undefined;
  }, [step]);
  const press = (): void => {
    if (held) { say({ sound: "parcel.back" }); onStep("set"); return; }
    if (step !== "set" || pressed) return;
    setPressed(true); say({ sound: "button" });
    setTimeout(() => onStep("on"), moves ? T.press : 0);
  };
  const cover: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }, off = held ? `translate(${HELD.x * k}px, ${HELD.y * k}px)` : "none";
  const drawn = (t: Tones, open: boolean): ReactNode => <Scene size={size}><Desk t={t} types={moves && step === "types"} open={open} /></Scene>;
  return (
    <>
      <style>{CSS}</style>
      {pic !== undefined ? <>{first !== undefined && step === "on" && <img src={first.url} alt="" style={cover} />}<img src={pic.url} alt="" style={cover} /></>
        : step === "types" ? drawn(LIGHT, true) : <>{drawn(NIGHT, false)}{n > 0 && <div style={{ position: "absolute", inset: 0, clipPath: fan(n, at) }}>{drawn(LIGHT, false)}</div>}</>}
      <span style={{ position: "absolute", ...at(SCREEN.x, SCREEN.y), transform: "translate(-50%, -50%)" }}><LimitStrip left={n} h={SCREEN.h * k} label={`The limit on the screen is at ${n}`} /></span>
      {there && <div className="w-comes" style={{ position: "absolute", inset: 0 }}>
        {(held || pic === undefined) && <div className="w-held" style={{ position: "absolute", inset: 0, transform: off, pointerEvents: "none" }}><div className={step === "on" ? "w-leaves" : undefined} style={{ position: "absolute", inset: 0 }}><Scene size={size}><Sleeve /></Scene></div></div>}
        <button type="button" className="i-bare w-present" aria-label={held ? "Set it down" : "Press its button"} data-control="last-present" data-own-touch="" data-move-on={step === "on" ? undefined : "won"} disabled={step === "on"} ref={here} onClick={press} style={{ position: "absolute", ...at(PLACE.x, PLACE.y), width: PLACE.w * k, height: PLACE.w * 0.84 * k, transform: off, opacity: 1 }}><span className={step === "on" || pressed ? undefined : "w-waits"} style={{ display: "block" }}>{(held || pic === undefined) && <Parcel w={PLACE.w * k} tagged pressed={pressed || step === "on"} />}</span></button>
      </div>}
      {step === "types" && <button type="button" className="i-bare" aria-label="On" data-move-on="won" onClick={() => onStep("page")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />}
    </>
  );
}
