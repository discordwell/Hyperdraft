// The videos' thumbnails, as his channel shows them (2026-12-27): sixteen to nine, huge letters aslant with a thick edge, his
// grin, one of the act's things, the cage, one red arrow or ring at the most. This is the one loud place of the game's
// pages, and nothing round it is.
//
// All of it is what the game draws already, put together in the page: him as the title has him (title-line.tsx), the things
// as their stills (thing-picture.tsx), and letters, bars, rays and the arrow as shapes. No picture is made for one.
//
// Each is laid out once on a sheet of `SHEET` and drawn smaller as a whole, so the small one in the corner of an act
// (video-corner.tsx) is the one he pressed. One more video: one more entry of `DRAWN`, by its id.

import type { CSSProperties, ReactNode } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { LOUD, widthOf } from "./letters.ts";
import { useCardPicture } from "./pictured.tsx";
import { ThingPicture } from "./thing-picture.tsx";
import { HimAlone } from "./title-line.tsx";

const SHEET = { w: 1600, h: 900 } as const;

/** One of each act's people, whom he has met by its first rooms: no thumbnail gives a later thing away. */
const PEOPLE: Readonly<Record<number, readonly [string, string, string]>> = {
  1: ["beast_moth", "beast_guard", "beast_moth"],
  2: ["beast_a2_chair", "beast_a2_security", "beast_moth"],
  3: ["beast_a3_hands", "beast_a3_captain", "beast_guard"],
};
const peopleOf = (act: number): readonly [string, string, string] => PEOPLE[act] ?? PEOPLE[1]!;

const INK = "#0b0d14", WHITE = "#ffffff", RED = "#ff1f2d", YELLOW = "#ffe21a";

/** The white line round everything that is cut out and laid on, as wide as `px`. */
const cutOut = (px: number): CSSProperties => ({ filter: [`${px}px 0`, `-${px}px 0`, `0 ${px}px`, `0 -${px}px`].map((at) => `drop-shadow(${at} 0 ${WHITE})`).join(" ") });
const at = (x: number, y: number, w: number, h: number): CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h });

/** Rays from a point, in two colours. */
function Rays(props: { readonly x: number; readonly y: number; readonly of: readonly [string, string]; readonly mid?: string }) {
  const { x, y, of } = props, n = 12, far = 2200;
  const ray = (k: number): string => {
    const edge = (i: number): string => `${x + far * Math.cos((i * Math.PI) / n)} ${y + far * Math.sin((i * Math.PI) / n)}`;
    return `M${x} ${y}L${edge(2 * k)}L${edge(2 * k + 1)}Z`;
  };
  return (
    <svg viewBox={`0 0 ${SHEET.w} ${SHEET.h}`} style={at(0, 0, SHEET.w, SHEET.h)}>
      <rect width={SHEET.w} height={SHEET.h} fill={of[0]} />
      <path d={Array.from({ length: n }, (_, k) => ray(k)).join("")} fill={of[1]} />
      {props.mid !== undefined && <circle cx={x} cy={y} r={430} fill={props.mid} />}
    </svg>
  );
}

/** A line of huge letters aslant, `w` wide from `x`, on the foot `y`: a white or yellow face, a thick dark edge, and its own shade under it. */
function Loud(props: { readonly text: string; readonly x: number; readonly y: number; readonly w: number; readonly turn?: number; readonly fill?: string }) {
  const text = props.text.toUpperCase(), px = props.w / widthOf(text, 1, "loud"), edge = Math.max(26, px * 0.17);
  const line = { x: props.x, y: props.y, fontFamily: LOUD, fontSize: px, fontWeight: 900, textLength: props.w, lengthAdjust: "spacingAndGlyphs", strokeLinejoin: "round" } as const;
  return (
    <svg viewBox={`0 0 ${SHEET.w} ${SHEET.h}`} style={{ ...at(0, 0, SHEET.w, SHEET.h), overflow: "visible" }}>
      <g transform={`rotate(${props.turn ?? -4} ${props.x} ${props.y})`}>
        <text {...line} y={props.y + 14} fill={INK} stroke={INK} strokeWidth={edge}>
          {text}
        </text>
        <text {...line} fill={props.fill ?? WHITE} stroke={INK} strokeWidth={edge} style={{ paintOrder: "stroke" }}>
          {text}
        </text>
      </g>
    </svg>
  );
}

/** A red arrow from one point to another, bent, with a white edge. */
export function Arrow(props: { readonly from: readonly [number, number]; readonly to: readonly [number, number]; readonly bend?: number }) {
  const [[x1, y1], [x2, y2]] = [props.from, props.to], bend = props.bend ?? 0.25;
  const mid = [(x1 + x2) / 2 - (y2 - y1) * bend, (y1 + y2) / 2 + (x2 - x1) * bend] as const;
  const a = Math.atan2(y2 - mid[1], x2 - mid[0]), head = 120, wide = 0.62;
  const tip = (turn: number): string => `${x2 - head * Math.cos(a + turn)} ${y2 - head * Math.sin(a + turn)}`;
  const shaft = `M${x1} ${y1}Q${mid[0]} ${mid[1]} ${x2 - 70 * Math.cos(a)} ${y2 - 70 * Math.sin(a)}`, point = `M${x2} ${y2}L${tip(wide)}L${tip(-wide)}Z`;
  return (
    <svg viewBox={`0 0 ${SHEET.w} ${SHEET.h}`} style={at(0, 0, SHEET.w, SHEET.h)}>
      {([[WHITE, 78, 34], [RED, 48, 0]] as const).map(([ink, shaftW, edge]) => (
        <g key={ink} fill={ink} stroke={ink} strokeLinejoin="round">
          <path d={shaft} fill="none" strokeWidth={shaftW} strokeLinecap="round" />
          <path d={point} strokeWidth={edge} />
        </g>
      ))}
    </svg>
  );
}

/** The cage from before, `w` by `h`, with somebody in it. */
function Cage(props: { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly bars?: number; readonly children?: ReactNode }) {
  const { w, h } = props, rail = h * 0.085, n = props.bars ?? 5, post = w * 0.045;
  const bar = (k: number, of: number, thick: number, fill: string) => <rect key={k} x={post + ((w - 2 * post) * k) / of - thick / 2} y={rail * 0.6} width={thick} height={h - rail * 1.2} fill={fill} stroke={INK} strokeWidth={6} />;
  const rails = (y: number) => <rect x={3} y={y} width={w - 6} height={rail} rx={10} fill="#2c4f7c" stroke={INK} strokeWidth={8} />;
  return (
    <div style={{ ...at(props.x, props.y, w, h), ...cutOut(9) }}>
      <svg viewBox={`0 0 ${w} ${h}`} style={{ ...at(0, 0, w, h), overflow: "visible" }}>
        <rect x={post * 0.6} y={rail * 0.5} width={w - post * 1.2} height={h - rail} fill="#6fb7d6" />
        {Array.from({ length: n * 2 - 1 }, (_, k) => bar(k + 0.5, n * 2 - 1, post * 0.35, "#3f86a8"))}
      </svg>
      <div style={{ position: "absolute", left: post, right: post, top: rail, bottom: rail, display: "flex", alignItems: "flex-end", justifyContent: "center", overflow: "hidden" }}>{props.children}</div>
      <svg viewBox={`0 0 ${w} ${h}`} style={{ ...at(0, 0, w, h), overflow: "visible" }}>
        {Array.from({ length: n + 1 }, (_, k) => bar(k, n, post, "#b7d4df"))}
        {rails(0)}
        {rails(h - rail)}
      </svg>
    </div>
  );
}

/** Him, `h` high from his feet to over his hair, his middle at `x` and his feet at `y`; `flip`: the hand with the money at the right. */
const Him = (props: { readonly x: number; readonly y: number; readonly h: number; readonly flip?: boolean }) => (
  <div style={{ position: "absolute", left: props.x, top: props.y - props.h, width: 0, height: props.h, transform: props.flip === true ? "scaleX(-1)" : undefined, ...cutOut(9) }}>
    <HimAlone h={props.h} phone={useForm() === "phone"} />
  </div>
);

/** One of his cards, `w` wide, its foot's middle at `x` and `y`, turned about it. */
function OneCard(props: { readonly card: string; readonly x: number; readonly y: number; readonly w: number; readonly turn: number }) {
  const { x, y, w, turn } = props, h = w * 1.4, edge = w * 0.045, window = h * 0.56, picture = useCardPicture(props.card);
  const line = (k: number) => <span key={k} style={{ ...at(w * 0.14, window + h * (0.1 + 0.12 * k), w * (k === 1 ? 0.5 : 0.66), h * 0.05), borderRadius: h, background: "#8d93a3" }} />;
  return (
    <div style={{ ...at(x - w / 2, y - h, w, h), boxSizing: "border-box", background: WHITE, border: `${edge}px solid ${INK}`, borderRadius: w * 0.08, overflow: "hidden", transform: `rotate(${turn}deg)`, transformOrigin: "50% 130%" }}>
      <div style={{ position: "relative", width: "100%", height: window, background: "#ffd23a", borderBottom: `${edge}px solid ${INK}`, boxSizing: "border-box", overflow: "hidden" }}>{picture !== null && <Art artKey={picture} w={w * 1.2} h={window} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}</div>
      {[0, 1].map(line)}
    </div>
  );
}

/** What a viewer says, in a red bubble `w` wide whose point is at `x` and `y`. */
const Bubble = (props: { readonly text: string; readonly x: number; readonly y: number; readonly w: number }) => (
  <svg viewBox="0 0 52 40" style={{ ...at(props.x - props.w / 2, props.y - props.w * 0.73, props.w, props.w * 0.77), overflow: "visible" }}>
    <path d="M9 2H43A7 7 0 0 1 50 9V22A7 7 0 0 1 43 29H33L26 38L19 29H9A7 7 0 0 1 2 22V9A7 7 0 0 1 9 2Z" fill={RED} stroke={WHITE} strokeWidth="3" strokeLinejoin="round" />
    <text x="26" y="24" textAnchor="middle" fontFamily={LOUD} fontWeight={900} fontSize="23" fill={WHITE}>{props.text}</text>
  </svg>
);

const DRAWN: Readonly<Record<string, (act: number) => ReactNode>> = {
  "last-to-leave": (act) => (
    <>
      <Rays x={470} y={430} of={["#ff8a12", "#ffc02e"]} mid="#fff3a6" />
      <Him x={1160} y={1330} h={1330} flip />
      <Cage x={90} y={36} w={640} h={690} bars={4}>
        <ThingPicture enemy={peopleOf(act)[0]} size={600} />
      </Cage>
      <Loud text="Last to leave" x={48} y={868} w={1500} fill={YELLOW} turn={-3} />
    </>
  ),
  "one-more": (act) => (
    <>
      <Rays x={560} y={380} of={["#d1123f", "#f5315e"]} mid="#ff9db3" />
      <Him x={1240} y={1250} h={1240} flip />
      <Cage x={40} y={40} w={640} h={640} bars={5}>
        <Crammed who={[...peopleOf(act), peopleOf(act)[1]]} size={500} over={350} />
      </Cage>
      <div style={{ ...at(640, 190, 480, 480), ...cutOut(9) }}>
        <ThingPicture enemy={peopleOf(act)[0]} size={480} who={1} />
      </div>
      <Arrow from={[900, 170]} to={[640, 215]} bend={-0.55} />
      <Loud text="One more!" x={60} y={876} w={1200} fill={WHITE} turn={-3} />
    </>
  ),
  "subscribers-pick": () => (
    <>
      <Rays x={520} y={420} of={["#2a35c9", "#4a5cf0"]} mid="#9db4ff" />
      <Him x={1200} y={1290} h={1280} flip />
      <OneCard card="beast_put_up_bars" x={330} y={800} w={330} turn={-17} />
      <OneCard card="beast_duck" x={690} y={800} w={330} turn={17} />
      <OneCard card="beast_surprise" x={510} y={700} w={380} turn={0} />
      <Bubble text="×2" x={620} y={260} w={330} />
      <Loud text="You pick!" x={60} y={876} w={1180} fill={YELLOW} turn={-3} />
    </>
  ),
};

/** Several of them crammed into the cage, each over the shoulder of the one before. */
const Crammed = (props: { readonly who: readonly string[]; readonly size: number; readonly over: number }) => (
  <>
    {props.who.map((enemy, i) => (
      <span key={i} style={{ flex: "none", marginLeft: i === 0 ? 0 : -props.over, transform: `translateY(${i % 2 === 0 ? 0 : -props.size * 0.12}px)`, zIndex: i % 2 === 0 ? 1 : 0 }}>
        <ThingPicture enemy={enemy} size={props.size} who={i} />
      </span>
    ))}
  </>
);

/** The thumbnail of a video, `w` wide. */
export function Thumb(props: { readonly id: string; readonly act: number; readonly w: number; readonly style?: CSSProperties }) {
  const k = props.w / SHEET.w;
  return (
    <span aria-hidden="true" data-video-thumb={props.id} style={{ position: "relative", display: "block", flex: "none", width: props.w, height: SHEET.h * k, overflow: "hidden", pointerEvents: "none", ...props.style }}>
      <span style={{ position: "absolute", left: 0, top: 0, display: "block", width: SHEET.w, height: SHEET.h, overflow: "hidden", transform: `scale(${k})`, transformOrigin: "0 0" }}>{DRAWN[props.id]?.(props.act)}</span>
    </span>
  );
}
