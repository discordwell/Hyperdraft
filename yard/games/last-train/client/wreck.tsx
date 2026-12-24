// What lies by the line at a Wreck: somebody's train off a line of its own, nearer than hers. A coach has gone into the
// bank nose first, the caboose into the coach and over on its back, and a bare carriage stands on its end behind them; the
// bank is torn up in front of all three, the rail before it ends in the air, and a lantern still burns in the grass. The
// carriages, the wheels and the lantern are the painted ones the fights draw; the earth, the rail and the splinters are drawn here.
// Regression (a player's look, 2026-12-23): it was three clean carriages hung at an angle over flat grass, and looked like
// a page that had failed to load.
//
// It fills the room between her line and the choices, whatever the window: nothing of it is behind a ticket, and only its
// smoke crosses her train.

import type { CSSProperties, ReactNode } from "react";
import { useContext } from "react";
import { Picture } from "../../../packages/shell/src/ui/Art.tsx";
import { GEAR_SHEET } from "./art.tsx";
import { CUTS } from "./rail/gear-cuts.ts";
import { ART } from "./shape.tsx";
import { SIZES } from "./sizes.tsx";
import { Filled, Moving, aspectDrawn } from "./staged.tsx";

/** The drawing's own box: a place's picture at its full width, from under her line down to the choices. */
const BOX = { w: 1672, top: 392, h: 372 } as const;
const RATIO = BOX.w / BOX.h;
/** How much wider than its room the drawing may be: its outer parts, a wheel and the far end of the rail, may leave a narrow window. */
const WIDEST = 1.12;

type Pt = readonly [number, number];
/** The torn edge of the bank, left to right: the carriages go into the ground behind it. */
export const LIP: readonly Pt[] = [[318, 676], [335, 668], [352, 652], [376, 655], [386, 641], [398, 628], [430, 632], [440, 617], [452, 606], [486, 611], [500, 599], [514, 592], [556, 603], [574, 592], [590, 588], [628, 600], [650, 603], [672, 612], [694, 604], [716, 602], [752, 612], [776, 600], [800, 596], [838, 604], [862, 596], [884, 592], [934, 606], [956, 600], [980, 598], [1024, 612], [1046, 606], [1070, 604], [1104, 618], [1140, 612], [1158, 621], [1172, 634], [1204, 638], [1220, 648], [1232, 662], [1262, 672], [1290, 690]];
const line = (pts: readonly Pt[]): string => `M${pts.map((p) => p.join(" ")).join("L")}`;
const BANK = `${line(LIP)}C1230 730 1050 752 800 752C560 752 380 736 ${LIP[0]!.join(" ")}Z`;

/** A carriage: its middle, its height and its lean, the ones behind first. */
export const CARRIAGES = [
  { art: ART.empty, x: 1128, y: 560, h: 84, lean: -52 },
  { art: ART.caboose, x: 862, y: 536, h: 196, lean: 166 },
  { art: ART.car("dining_car"), x: 596, y: 556, h: 188, lean: -31 },
] as const;

const x = (n: number): string => `${(n / BOX.w) * 100}%`;
const y = (n: number): string => `${((n - BOX.top) / BOX.h) * 100}%`;
/** Everything over the bank's torn edge: what is under it is in the ground. */
const ABOVE = `polygon(${[...LIP, [BOX.w * 2, 690], [BOX.w * 2, -BOX.w], [-BOX.w, -BOX.w], [-BOX.w, 676]].map(([a, b]) => `${x(a!)} ${y(b!)}`).join(", ")})`;
/** A box `w` by `h` of the drawing about its middle, leaning. */
const about = (at: { readonly x: number; readonly y: number; readonly lean?: number }, w: number, h: number): CSSProperties => ({ position: "absolute", left: x(at.x - w / 2), top: y(at.y - h / 2), width: x(w), height: `${(h / BOX.h) * 100}%`, ...(at.lean === undefined ? {} : { transform: `rotate(${at.lean}deg)` }) });

/** The running gear sheet's size (art/gear.py). */
const SHEET = { w: 1024, h: 853 } as const;
/** A part of the running gear's sheet, `h` tall, `flat` lying in the grass. */
function Gear(props: { readonly part: keyof typeof CUTS; readonly x: number; readonly y: number; readonly h: number; readonly lean?: number; readonly flat?: true }) {
  if (GEAR_SHEET === null) return null;
  const [cx, cy, cw, ch] = CUTS[props.part];
  const w = (props.h * cw) / ch;
  return (
    <span data-wreck={props.part} style={{ ...about(props, w, props.h * (props.flat === true ? 0.5 : 1)), overflow: "hidden" }}>
      <Picture url={GEAR_SHEET} style={{ position: "absolute", left: `${(-cx / cw) * 100}%`, top: `${(-cy / ch) * 100}%`, width: `${(SHEET.w / cw) * 100}%`, height: `${(SHEET.h / ch) * 100}%`, maxWidth: "none" }} />
    </span>
  );
}

const DEEP = "var(--game-ink-plum-deep)";
const Shade = (props: { readonly x: number; readonly y: number; readonly rx: number; readonly ry: number; readonly o: number }) => <ellipse cx={props.x} cy={props.y} rx={props.rx} ry={props.ry} fill="url(#lt-wreck-shade)" opacity={props.o} />;
const Rail = (props: { readonly d: string }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={props.d} stroke={DEEP} strokeWidth={12} />
    <path d={props.d} stroke="var(--game-ink-steel)" strokeWidth={6.5} />
    <path d={props.d} stroke="var(--game-ink-bone)" strokeWidth={1.8} opacity={0.8} transform="translate(0 -1.6)" />
  </g>
);
const Tie = (props: { readonly at: string; readonly w: number }) => <rect transform={props.at} x={-props.w / 2} y={-6} width={props.w} height={12} rx={2} fill="var(--game-ink-cocoa)" stroke={DEEP} strokeWidth={3} />;
const Splinter = (props: { readonly at: string; readonly l: number; readonly w: number }) => {
  const { l, w } = props;
  return <path transform={props.at} d={`M0 ${-w / 2}L${l * 0.8} ${-w / 2}L${l} ${-w * 0.1}L${l * 0.86} ${w * 0.1}L${l * 0.95} ${w / 2}L${l * 0.1} ${w / 2}L${-l * 0.06} ${w * 0.15}Z`} fill="var(--game-ink-bone-dim)" stroke={DEEP} strokeWidth={3} strokeLinejoin="round" />;
};
const CLODS: readonly (readonly [number, number, number, number])[] = [[420, 672, 15, 10], [560, 640, 11, -20], [742, 652, 17, 14], [940, 646, 12, 40], [1090, 668, 15, -10], [1216, 712, 11, 25], [664, 706, 9, 25]];
const TUFTS: readonly (readonly [number, number, number])[] = [[455, 612, 1.15], [660, 614, 0.95], [1042, 612, 1.1], [1190, 644, 1], [1340, 724, 1], [1396, 726, 0.9]];
/** The smoke's puffs from the caboose's stove up: each its middle, its size and how thick it is. */
const PUFFS: readonly (readonly [number, number, number, number])[] = [[958, 446, 32, 0.8], [968, 416, 40, 0.72], [986, 380, 50, 0.62], [1010, 338, 60, 0.52], [1040, 290, 71, 0.42], [1078, 236, 82, 0.32], [1122, 180, 95, 0.22], [1172, 122, 107, 0.13]];
const SMOKES = "@keyframes lt-wreck-smokes { from { translate: -8px 6px } to { translate: 10px -10px } }";

/** One of the drawing's two layers of lines, the carriages between them. */
const Lines = (props: { readonly children: ReactNode }) => (
  <svg viewBox={`0 ${BOX.top} ${BOX.w} ${BOX.h}`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
    {props.children}
  </svg>
);

/** The wreck, in the middle of the room it is given. `act`: whose ground it has torn up. */
export function Wreck(props: { readonly act: number }) {
  const moving = useContext(Moving);
  const earth = `color-mix(in srgb, var(--game-ink-cocoa) 66%, var(--game-ground-${props.act}-foot))`;
  const grass = `var(--game-ground-${props.act})`;
  return (
    <div aria-hidden="true" data-region="wreck" style={{ position: "absolute", inset: 0, containerType: "size", pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: "50%", top: "50%", translate: "-50% -50%", width: `min(${100 * WIDEST}cqw, ${100 * RATIO}cqh)`, aspectRatio: String(RATIO) }}>
        <Lines>
          <defs>
            <radialGradient id="lt-wreck-shade">
              <stop offset="0" style={{ stopColor: DEEP }} />
              <stop offset="1" style={{ stopColor: DEEP, stopOpacity: 0 }} />
            </radialGradient>
          </defs>
          {/* The line it ran on, torn: one rail bent up into the air, the other into the grass. */}
          <Shade x={-250} y={644} rx={640} ry={20} o={0.35} />
          {Array.from({ length: 24 }, (_, i) => (
            <Tie key={i} at={`translate(${228 - 52 * i} 634) rotate(90)`} w={34} />
          ))}
          <Tie at="translate(290 640) rotate(58)" w={40} />
          <Tie at="translate(330 598) rotate(-28)" w={52} />
          <Rail d="M-1000 622H232C290 622 330 606 346 566C354 544 346 524 332 512" />
          <Rail d="M-1000 646H250C304 646 340 662 372 700" />
          <Shade x={790} y={656} rx={600} ry={58} o={0.75} />
          <Shade x={1392} y={716} rx={92} ry={15} o={0.8} />
          <Shade x={222} y={714} rx={56} ry={13} o={0.8} />
        </Lines>
        <div style={{ position: "absolute", inset: 0, clipPath: ABOVE }}>
          {CARRIAGES.map((c) => (
            <span key={c.art} data-stood={c.art} style={{ ...about(c, c.h * aspectDrawn(c.art), c.h), filter: "brightness(0.76) saturate(0.85)" }}>
              <Filled art={c.art} />
            </span>
          ))}
        </div>
        <Gear part="flange" x={1366} y={690} h={62} />
        <Gear part="flange" x={214} y={702} h={66} flat />
        <Gear part="truck" x={1290} y={640} h={24} lean={-24} />
        <Lines>
          <defs>
            <linearGradient id="lt-wreck-earth" gradientUnits="userSpaceOnUse" x1={0} y1={588} x2={0} y2={752}>
              <stop offset="0" style={{ stopColor: earth }} />
              <stop offset="0.3" style={{ stopColor: earth, stopOpacity: 0.88 }} />
              <stop offset="1" style={{ stopColor: earth, stopOpacity: 0 }} />
            </linearGradient>
            <radialGradient id="lt-wreck-smoke">
              <stop offset="0" style={{ stopColor: "var(--game-ink-plum-light)" }} />
              <stop offset="0.45" style={{ stopColor: "var(--game-ink-plum-light)", stopOpacity: 0.85 }} />
              <stop offset="1" style={{ stopColor: "var(--game-ink-plum-light)", stopOpacity: 0 }} />
            </radialGradient>
            <radialGradient id="lt-wreck-light">
              <stop offset="0" style={{ stopColor: "var(--game-lamp)", stopOpacity: 0.62 }} />
              <stop offset="0.5" style={{ stopColor: "var(--game-lamp)", stopOpacity: 0.2 }} />
              <stop offset="1" style={{ stopColor: "var(--game-lamp)", stopOpacity: 0 }} />
            </radialGradient>
          </defs>
          {moving && <style>{SMOKES}</style>}
          {PUFFS.map(([cx, cy, r, o], i) => (
            <circle key={cy} cx={cx} cy={cy} r={r} fill="url(#lt-wreck-smoke)" opacity={o} style={moving ? { animation: `lt-wreck-smokes ${2.6 + 0.35 * i}s ease-in-out ${-0.6 * i}s infinite alternate` } : undefined} />
          ))}
          <path d={BANK} fill="url(#lt-wreck-earth)" />
          <path d={line(LIP)} fill="none" stroke={DEEP} strokeWidth={4.5} strokeLinejoin="round" strokeLinecap="round" />
          {CLODS.map(([cx, cy, r, lean]) => (
            <path key={cx} transform={`translate(${cx} ${cy}) rotate(${lean}) scale(${r})`} d="M-1 .3L-.7 -.5L-.1 -.8L.7 -.5L1 .2L.5 .7L-.6 .7Z" fill={earth} stroke={DEEP} strokeWidth={2.6 / r} strokeLinejoin="round" />
          ))}
          {TUFTS.map(([cx, cy, k]) => (
            <path key={cx} transform={`translate(${cx} ${cy}) scale(${k})`} d="M-10 2Q-13 -8 -19 -13Q-9 -10 -6 -3Q-7 -14 -10 -21Q-1 -14 0 -4Q3 -15 8 -19Q7 -10 5 -3Q11 -9 18 -10Q12 -4 10 2Z" fill={grass} stroke={DEEP} strokeWidth={2.4} strokeLinejoin="round" />
          ))}
          <Splinter at="translate(702 676) rotate(-16)" l={84} w={13} />
          <Splinter at="translate(1000 690) rotate(22)" l={66} w={11} />
          <Splinter at="translate(500 706) rotate(8)" l={56} w={10} />
          <Splinter at="translate(1150 716) rotate(-8)" l={78} w={11} />
          <Splinter at="translate(1010 560) rotate(-64)" l={58} w={10} />
          <Shade x={440} y={752} rx={46} ry={9} o={0.8} />
          <ellipse cx={432} cy={736} rx={130} ry={42} fill="url(#lt-wreck-light)" />
          <circle cx={422} cy={716} r={46} fill="url(#lt-wreck-light)" />
        </Lines>
        <Gear part="lamp" x={436} y={718} h={66} lean={-9} />
      </div>
    </div>
  );
}
