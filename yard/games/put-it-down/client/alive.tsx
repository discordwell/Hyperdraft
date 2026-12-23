// What moves in a painted place while nobody does anything: the wind in the leaves and the washing, the cage on its hook, gulls, the light
// on the water, whoever stands there and breathes. Each is a piece of the same picture, laid over itself with a soft edge and moved by a
// hair; nothing of it is drawn anew but the gulls and the glints. All places are told in px of the picture, 1920 wide.

import { type CSSProperties, memo } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { whole } from "./art.tsx";
import { INK } from "./skin.tsx";

/** How a piece moves: leaves and cages turn about a point, washing blows, somebody breathes from his feet up, somebody speaks out, clouds go by, the piano is borne. */
type How = "leaves" | "hangs" | "blows" | "breathes" | "scolds" | "clouds" | "borne";
/** `box`: x, y, w, h of the piece. `from`: the point it moves about. `ms`: half of its way. */
type Piece = { readonly how: How; readonly box: readonly [number, number, number, number]; readonly from?: readonly [number, number]; readonly ms: number; readonly round?: boolean };
type Place = {
  readonly h: number; readonly pieces: readonly Piece[];
  /** Where gulls are seen: x, y, w, h; they go behind its edges. */
  readonly sky?: readonly [number, number, number, number];
  /** Water, as a few flat pieces of it. */
  readonly water?: readonly (readonly [number, number, number, number])[];
};

const leaves = (x: number, y: number, w: number, h: number, ms: number): Piece => ({ how: "leaves", box: [x, y, w, h], from: [x + w / 2, y + h], ms, round: true });
const PLACES: Readonly<Record<string, Place>> = {
  "bg/title": {
    h: 574, sky: [0, 0, 498, 96], water: [[70, 122, 420, 34], [250, 170, 190, 40], [0, 160, 60, 20]],
    pieces: [
      { how: "clouds", box: [0, 0, 498, 100], ms: 16000 },
      { how: "borne", box: [440, 170, 980, 372], from: [930, 330], ms: 1900 },
      { how: "breathes", box: [520, 262, 262, 270], from: [660, 520], ms: 1300 }, { how: "breathes", box: [1130, 306, 262, 216], from: [1270, 510], ms: 1450 },
      { how: "scolds", box: [1022, 104, 156, 82], from: [1120, 186], ms: 420 }, { how: "breathes", box: [1184, 74, 140, 112], from: [1255, 186], ms: 1700 },
      leaves(505, 48, 126, 104, 2100), leaves(1364, 70, 100, 84, 2500), leaves(1502, 338, 116, 118, 1900),
      { how: "blows", box: [838, 50, 246, 96], from: [960, 52], ms: 1700 }, { how: "hangs", box: [762, 40, 66, 92], from: [795, 42], ms: 1500 },
    ],
  },
  "bg/start": {
    h: 606, sky: [0, 0, 250, 90], water: [[1650, 26, 250, 40], [1690, 96, 60, 14]],
    pieces: [
      { how: "breathes", box: [652, 392, 100, 200], from: [702, 586], ms: 1450 }, { how: "breathes", box: [1106, 324, 104, 266], from: [1158, 586], ms: 1300 },
      { how: "breathes", box: [428, 176, 96, 66], from: [476, 240], ms: 1600 }, { how: "breathes", box: [1356, 176, 90, 74], from: [1402, 246], ms: 1900 }, { how: "scolds", box: [764, 90, 46, 44], from: [787, 134], ms: 460 },
      { how: "blows", box: [1376, 306, 330, 116], from: [1540, 308], ms: 1700 }, { how: "blows", box: [992, 168, 158, 74], from: [1070, 170], ms: 1500 }, { how: "blows", box: [430, 42, 126, 60], from: [492, 44], ms: 1800 }, { how: "blows", box: [1424, 158, 114, 60], from: [1480, 160], ms: 1600 },
      { how: "hangs", box: [1208, 296, 86, 96], from: [1251, 298], ms: 1500 },
      leaves(72, 380, 124, 128, 2100), leaves(452, 446, 100, 78, 1900), leaves(1246, 406, 118, 108, 2300), leaves(108, 164, 112, 76, 2500), leaves(642, 174, 108, 80, 2000), leaves(1644, 194, 108, 70, 2200),
    ],
  },
  "bg/fight": {
    h: 1081, sky: [1604, 60, 316, 160], water: [[1606, 276, 300, 26], [1640, 326, 100, 22]],
    pieces: [
      { how: "clouds", box: [1604, 80, 316, 146], ms: 16000 },
      leaves(306, 164, 164, 148, 2300), leaves(1438, 178, 152, 142, 2000), leaves(-6, 524, 160, 226, 2600),
      { how: "blows", box: [858, 28, 344, 156], from: [1030, 30], ms: 1800 }, { how: "hangs", box: [1452, 0, 118, 162], from: [1511, 0], ms: 1600 },
    ],
  },
};

const STYLE = `
@keyframes pid-leaves { from { transform: rotate(-1.5deg) skewX(-.8deg) } to { transform: rotate(1.7deg) skewX(1deg) } }
@keyframes pid-hangs { from { transform: rotate(-2.4deg) } to { transform: rotate(2.4deg) } }
@keyframes pid-blows { from { transform: skewX(-2.2deg) scaleY(.995) } to { transform: skewX(3deg) scaleY(1.012) } }
@keyframes pid-breathes { from { transform: scale(1, .996) } to { transform: scale(1.012, 1.014) } }
@keyframes pid-scolds { 0%, 52%, 100% { transform: none } 8%, 24%, 40% { transform: translateY(2.5px) rotate(-1.6deg) } 16%, 32%, 46% { transform: translateY(-1px) rotate(1deg) } }
@keyframes pid-clouds { from { transform: translateX(-7px) } to { transform: translateX(9px) } }
@keyframes pid-borne { from { transform: rotate(-.1deg) translateY(-1.2px) } to { transform: rotate(.12deg) translateY(1.6px) } }
@keyframes pid-glint { 0%, 62%, 100% { opacity: 0; transform: scaleX(.3) } 78% { opacity: .85; transform: none } }
@keyframes pid-gull { from { transform: translate(var(--from), 0) } to { transform: translate(var(--to), var(--rise)) } }
@keyframes pid-flap { from { d: path("M0 5Q6 -3 12 5Q18 -3 24 5") } to { d: path("M0 0Q6 1 12 5Q18 1 24 0") } }
`;
const line = (how: How, ms: number): string => (how === "scolds" ? `pid-scolds ${ms * 9}ms linear infinite` : `pid-${how} ${ms}ms ease-in-out infinite alternate`);

/** The life of a painted place, in a box of `w` by `h` that the picture fills as a cover does, about its middle; or from the top, as wide as the box. */
export const Alive = memo(function Alive(props: { readonly picture: string; readonly w: number; readonly h: number; readonly style?: CSSProperties }) {
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  const place = PLACES[props.picture], url = whole(props.picture.replaceAll("/", "."));
  if (still || place === undefined || url === null) return null;
  const { w, h } = props, k = Math.max(w / 1920, h / place.h), x0 = (w - 1920 * k) / 2, y0 = (h - place.h * k) / 2;
  const box = ([x, y, bw, bh]: readonly [number, number, number, number]) => ({ position: "absolute", left: x0 + x * k, top: y0 + y * k, width: bw * k, height: bh * k }) as const;
  return (
    <div aria-hidden="true" data-alive="" style={{ position: "absolute", left: 0, top: 0, width: w, height: h, overflow: "hidden", pointerEvents: "none", ...props.style }}>
      <style>{STYLE}</style>
      {place.pieces.map(({ how, box: b, from = [b[0] + b[2] / 2, b[1]], ms, round }, i) => (
        <div key={i} style={{ ...box(b), overflow: "hidden", WebkitMask: SOFT(round === true), mask: SOFT(round === true), maskComposite: "intersect" }}>
          <div style={{ position: "absolute", inset: 0, background: `url("${url}") ${-b[0] * k}px ${-b[1] * k}px / ${1920 * k}px ${place.h * k}px no-repeat`, transformOrigin: `${(from[0] - b[0]) * k}px ${(from[1] - b[1]) * k}px`, animation: line(how, ms), animationDelay: `${-(i * 1370) % 9000}ms` }} />
        </div>
      ))}
      {(place.water ?? []).map((b, n) => (
        <div key={n} style={{ ...box(b), overflow: "hidden" }}>{Array.from({ length: Math.max(3, Math.round((b[2] * b[3]) / 900)) }, (_, i) => <span key={i} style={{ position: "absolute", left: `${(i * 61.8 + n * 17) % 96}%`, top: `${(i * 38.2 + n * 23) % 92}%`, width: 7 + ((i * 5) % 8), height: 1.6, borderRadius: 1, background: INK.ivory, animation: `pid-glint ${2300 + ((i * 370) % 1900)}ms ease-in-out infinite`, animationDelay: `${-(i * 811) % 4000}ms` }} />)}</div>
      ))}
      {place.sky !== undefined && ((b) => (
        <div style={{ ...box(b), overflow: "hidden" }}>{[0, 1, 2].map((i) => (
          <span key={i} style={{ position: "absolute", left: 0, top: `${[52, 24, 66][i]}%`, animation: `pid-gull ${[9000, 13000, 11000][i]}ms linear infinite`, animationDelay: `${[-3200, -2400, -8400][i]}ms`, ["--from" as string]: `${i === 1 ? b[2] * k + 30 : -40}px`, ["--to" as string]: `${i === 1 ? -40 : b[2] * k + 30}px`, ["--rise" as string]: `${[-14, 10, -22][i]}px` }}>
            <svg width={[24, 15, 18][i]} viewBox="0 -3 24 10" style={{ display: "block", overflow: "visible" }}><path d="M0 5Q6 -3 12 5Q18 -3 24 5" fill="none" stroke={INK.lacquer} strokeWidth={3.6} strokeLinecap="round" opacity={0.35} transform="translate(0 1.4)" /><path d="M0 5Q6 -3 12 5Q18 -3 24 5" fill="none" stroke={INK.ivory} strokeWidth={2.8} strokeLinecap="round" style={{ animation: `pid-flap ${[380, 460, 420][i]}ms ease-in-out infinite alternate` }} /></svg>
          </span>
        ))}</div>
      ))(place.sky)}
    </div>
  );
});
/** Whole in its middle, and gone at its edge, so that where it meets the picture under it nothing is seen of it. */
const SOFT = (round: boolean): string => (round ? "radial-gradient(closest-side, #000 72%, transparent)" : "linear-gradient(90deg, transparent, #000 9%, #000 91%, transparent), linear-gradient(transparent, #000 9%, #000 91%, transparent)");
