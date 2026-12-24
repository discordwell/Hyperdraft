// The pictures on the act's chart (sheet/Sheet.tsx): a stop of each kind, and her engine. Each stands on the track: (0,0)
// is the middle of the rails, and a stop's box runs from -36 to 36 and up to -66. A picture is a list of shapes in the
// chart's inks, drawn through a map of those inks, so that one drawing serves a stop ahead, one done, one she can no
// longer take, and the pale edge that stands it off any country.

import type { ReactNode } from "react";
import { memo } from "react";
import type { Trouble } from "../../mechanics/types.ts";
import { INK, PAINT } from "../skin.tsx";
import { Track, light, mix, n1, n2 } from "./draw.tsx";
import { OPEN } from "./press.ts";
import type { LandInks } from "./skin.ts";
import { landInks } from "./skin.ts";

type Shape =
  /** An area; `line`: the width of the plum line round it, absent for none; `o`: how much of it shows. */
  | { readonly d: string; readonly fill: string; readonly line?: number; readonly o?: number }
  /** A stroke of `w`; `edge`: the plum on each side of it. */
  | { readonly stroke: string; readonly ink: string; readonly w: number; readonly edge: number }
  /** Shapes set at a place, `s` times their size and turned by `turn` degrees. */
  | { readonly x: number; readonly y: number; readonly s: number; readonly turn: number; readonly of: Picture };
type Picture = readonly Shape[];

const NONE = "none";
const P = (d: string, fill: string, line = 2.6): Shape => ({ d, fill, line });
const F = (d: string, fill: string, o = 1): Shape => ({ d, fill, o });
const O = (x: number, y: number, r: number, fill: string, line = 2.6): Shape => ({ d: `M${n2(x - r)} ${y}A${r} ${r} 0 1 1 ${n2(x + r)} ${y}A${r} ${r} 0 1 1 ${n2(x - r)} ${y}Z`, fill, line });
const S = (stroke: string, ink: string, w: number, edge = 2.6): Shape => ({ stroke, ink, w, edge });
const at = (x: number, y: number, s: number, of: Picture, turn = 0): Shape => ({ x, y, s, turn, of });

/** One of the Devil's hands, his feet at (0,0), 40 tall: his coat, his wide hat, two horns through it, two eyes. */
const hand: Picture = [
  P("M-12 0L-9 -17Q0 -25 9 -17L12 0Q0 4 -12 0Z", INK.raspberry),
  F("M-8 -3L-6.5 -15Q-4 -18 -1 -18L-2 -2Z", INK.white, 0.28),
  P("M-9 -21A9 8.5 0 1 1 9 -21A9 7.5 0 1 1 -9 -21Z", INK.slateDeep),
  P("M-5 -30Q-22 -28 -20 -46Q-16 -37 -5 -37ZM5 -30Q22 -28 20 -46Q16 -37 5 -37Z", INK.bone, 2.2),
  P("M-17 -26Q0 -33 17 -26Q0 -21 -17 -26Z", INK.slate),
  P("M-7.5 -28L-6 -36Q0 -39 6 -36L7.5 -28Q0 -26 -7.5 -28Z", INK.slate),
  F("M-7 -30L7 -30L6.6 -33L-6.6 -33Z", INK.raspberry),
  F("M-6 -21.5L-1.5 -19.5L-5.5 -17.5ZM6 -21.5L1.5 -19.5L5.5 -17.5Z", INK.lemon),
];
/** The worst of them: a horned head as big as a carriage, its teeth showing, pale fire on it. (0,0) is its chin. */
const brute: Picture = [
  P("M-19 -30Q-27 -40 -22 -52Q-17 -47 -14 -50Q-14 -60 -5 -66Q-5 -58 1 -56Q5 -62 12 -64Q11 -55 16 -50Q20 -51 23 -55Q27 -42 19 -30Z", INK.brim),
  F("M-11 -34Q-15 -44 -6 -52Q-2 -46 3 -49Q8 -52 11 -49Q14 -42 10 -34Z", INK.white),
  P("M-14 -28Q-33 -26 -36 -47Q-26 -39 -11 -40ZM14 -28Q33 -26 36 -47Q26 -39 11 -40Z", INK.bone),
  P("M-19 -20Q-20 -40 0 -40Q20 -40 19 -20Q18 -9 12 -8L10 0Q0 4 -10 0L-12 -8Q-18 -9 -19 -20Z", INK.raspberry),
  F("M-14 -22Q-15 -35 -2 -36Q-10 -31 -9 -21Z", INK.white, 0.28),
  P("M-14 -26L-3 -20L-12 -16ZM14 -26L3 -20L12 -16Z", INK.lemon, 2),
  P("M-9 -10L-6 -4L-3 -10L0 -4L3 -10L6 -4L9 -10Z", INK.white, 1.8),
];
/** Where a fight's foes stand, said by what they stand on: a gate shut across the line, a horse beside it, a carriage. */
const gate: Picture = [
  S("M-27 0V-19M27 0V-19", INK.steel, 3.4),
  P("M-35 -20H35V-9H-35Z", INK.bone),
  F("M-26 -18.7H-16L-21 -10.3H-31ZM-6 -18.7H4L-1 -10.3H-11ZM14 -18.7H24L19 -10.3H9Z", INK.raspberry),
];
const horse: Picture = [
  S("M-15 -16L-24 -9L-34 -10M-12 -14L-20 -4L-29 1", INK.steel, 3.8),
  S("M12 -15L22 -8L32 -11M9 -13L18 -3L27 0", INK.steel, 3.8),
  P("M-18 -24Q-29 -30 -38 -22Q-30 -21 -27 -15Q-23 -14 -18 -17Z", INK.slate),
  P("M-19 -20Q-16 -27 -4 -26L12 -27Q17 -37 25 -40L27 -44L30 -39Q37 -35 39 -28Q35 -24 30 -28L27 -28Q24 -13 11 -12Q-4 -10 -14 -12Q-20 -14 -19 -20Z", INK.steel),
  F("M12 -27Q17 -37 25 -40L22 -30Q18 -24 12 -22Z", INK.slate),
  F("M29 -34L32.5 -33L30 -31Z", INK.lemon),
];
const carriage: Picture = [
  P("M-33 -24H33V-6H-33Z", PAINT.azure),
  F("M-30 -21.5H30V-17.5H-30Z", INK.white, 0.4),
  P("M-22 -24V-6M22 -24V-6", NONE, 2),
  O(-20, -4, 6, INK.steel),
  O(20, -4, 6, INK.steel),
];
/** The burst behind the worst fights. */
const burst: Picture = [
  P(
    `M${Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * 2 * Math.PI - Math.PI / 2;
      const r = i % 2 === 1 ? 31 : 42;
      return `${n1(Math.cos(a) * r)} ${n1(-34 + Math.sin(a) * r * 0.92)}`;
    }).join("L")}Z`,
    INK.plumDeep,
    2,
  ),
];
/** A cow's head, looking left; (0,0) is the middle of it. */
const cow: Picture = [
  P("M5 -10Q4 -16 9 -18Q11 -13 10 -8Z", INK.boneDim, 2),
  P("M7 -7Q16 -14 21 -8Q17 -1 9 -2Z", INK.cocoa, 2.2),
  P("M9 -9Q3 -13 -3 -8L-14 1Q-19 6 -15 10Q-10 13 -4 10Q6 10 10 3Q12 -4 9 -9Z", INK.cream, 2.4),
  F("M8 -8Q3 -11.5 -2 -7Q0 0 6 1Q11 -2 8 -8Z", INK.cocoa),
  F("M-13 1.8Q-17 6 -14 8.8Q-10 11 -5.5 9Q-6 3 -13 1.8Z", INK.muzzle),
  F("M4 -4.5A2.2 2.2 0 1 1 3.9 -4.6Z", INK.white),
  F("M2.8 -4.3A1.3 1.3 0 1 1 2.7 -4.4Z", INK.plum),
];

const FIGHT: Readonly<Record<Trouble, Picture>> = {
  ahead: [at(0, -4, 1.18, hand), ...gate],
  alongside: [at(-5, -21, 0.94, hand), ...horse],
  aboard: [at(0, -23, 0.98, hand), ...carriage],
};
const HARD: Readonly<Record<Trouble, Picture>> = {
  ahead: [...burst, at(0, -12, 0.96, brute), ...gate],
  alongside: [...burst, at(0, -2, 1.04, horse), at(-4, -20, 0.84, brute)],
  aboard: [...burst, at(0, -18, 0.92, brute), ...carriage],
};
/** A rider waits on the platform of a flag stop, her case beside her, the flag up. */
const PICKUP: Picture = [
  S("M27 -8V-58", INK.steel, 2.6),
  P("M25 -60L2 -53L25 -44Z", PAINT.jade),
  P("M-35 -12H35V-1H-35Z", INK.bone),
  F("M-33 -5.5H33V-2.5H-33Z", INK.steel),
  S("M-6 -20V-14M1 -20V-14M12 -20V-14M18 -20V-14", INK.cream, 3.4, 2.2),
  P("M-10 -36Q4 -39 19 -36Q23 -33 21 -20Q6 -16 -8 -20Q-12 -28 -10 -36Z", INK.cream),
  F("M3 -36Q14 -38 18 -35Q21 -30 17 -26Q8 -24 5 -29ZM-7 -24Q-2 -27 1 -22Q-3 -18 -7 -20Z", INK.cocoa),
  at(-15, -37, 0.95, cow),
  P("M-33 -22H-20V-12H-33Z", INK.cocoa, 2.2),
  P("M-29 -22V-25H-24V-22", NONE, 2),
];
/** The line goes into a hill, and nobody says what is in there. */
const UNKNOWN: Picture = [
  P("M-38 5Q-37 -24 -22 -40Q-10 -52 4 -51Q22 -48 31 -28Q37 -14 38 5Z", INK.plumLight),
  F("M-30 -12Q-26 -32 -12 -42Q-2 -47 6 -46Q-10 -38 -17 -22Q-20 -14 -21 -6Z", INK.white, 0.16),
  P("M-38 5V-8Q-37 -17 -31 -17Q-24 -16 -24 -6V5Z", INK.steel),
  F("M-37 5V-6Q-36 -12.5 -32 -12.5Q-28 -12 -28 -5V5Z", INK.plumDeep),
  P("M38 5V-8Q37 -17 31 -17Q24 -16 24 -6V5Z", INK.steel),
  F("M37 5V-6Q36 -12.5 32 -12.5Q28 -12 28 -5V5Z", INK.plumDeep),
  S("M-9 -30Q-9 -39 1 -39Q11 -39 11 -30.5Q11 -24 4 -21Q1 -19.5 1 -14", INK.bone, 6, 2.4),
  O(1, -4.5, 4.2, INK.bone, 2.2),
];
/** A carriage on its back with its wheels in the air. */
const WRECK: Picture = [
  P("M14 -44Q8 -52 14 -58Q12 -66 21 -65Q28 -70 32 -62Q38 -58 32 -53Q34 -46 26 -46Q20 -40 14 -44Z", INK.bone, 2.2),
  at(
    -2,
    -6,
    1,
    [
      O(-17, -34, 7.5, INK.steel),
      O(13, -34, 7.5, INK.steel),
      O(-17, -34, 2, INK.plum, 0),
      O(13, -34, 2, INK.plum, 0),
      P("M-29 -29H27V-24H-29Z", INK.slate),
      P("M-28 -24H26L25 2H-24Z", PAINT.ash),
      F("M-25 -21.5H23V-17.5H-25Z", INK.white, 0.35),
      P("M-6 -24L-2 -14L-8 -8L2 -4L0 4H14L12 -8L17 -13L10 -24Z", INK.plumDeep, 2),
    ],
    -17,
  ),
  P("M-38 5Q-36 -8 -26 -9Q-18 -14 -10 -5Q0 -4 6 5Z", INK.slate),
  at(28, -3, 1, [O(0, 0, 8, INK.steel), P("M0 -8V8M-8 0H8", NONE, 1.8), O(0, 0, 2.2, INK.bone, 1.6)]),
];
/** The railway's bull, as its logo has him (art/marks/cowtrain.svg) without the wind behind him: the station's board on its platform wears the same. */
const HEAD = "M15 20Q30 36 49 29Q67 22 86 29Q99 33 119 14Q119 43 91 49L77 90Q70 108 43 103Q22 100 28 82L40 49Q16 49 15 20Z";
const BULL: Picture = [
  P(HEAD, INK.plum, 14),
  F(HEAD, INK.white),
  F("M41 81Q36 93 51 93Q69 93 69 81Q69 73 56 73Q44 73 41 81Z", INK.plum),
  F("M45 83A4 4 0 1 1 53 83A4 4 0 1 1 45 83ZM57 83A4 4 0 1 1 65 83A4 4 0 1 1 57 83Z", INK.white),
];
/** The station: its board over a bench on the platform, the bull on it. */
const STATION: Picture = [
  S("M-23 -28V-6M23 -28V-6", INK.slate, 3.4, 2.2),
  P("M-36 -8H36V0H-36Z", INK.bone),
  S("M-13 -13V-9M13 -13V-9", INK.steel, 2.6, 1.8),
  P("M-17 -18H17V-13H-17Z", INK.steel, 2.2),
  P("M-16 -25H16V-21H-16Z", INK.steel, 2),
  P("M-36 -66H36V-29H-36Z", INK.white, 2.8),
  F("M-34.6 -61H34.6V-34H-34.6Z", INK.raspberry),
  P("M-34.6 -61H34.6M-34.6 -34H34.6", NONE, 1.8),
  at(-20.8, -66, 0.31, BULL),
];
/** The Cash Cow's store: her awning, her counter, her bell. */
const SHOP: Picture = [
  P("M-29 -40H29V-1H-29Z", INK.bone),
  P("M-22 -27H6V-13H-22Z", INK.brim, 2.2),
  F("M-19 -25H-13L-17 -15H-19Z", INK.white, 0.7),
  P("M12 -27H23V-1H12Z", INK.plumLight, 2.2),
  P("M-26 -13H9V-8H-26Z", INK.cocoa, 2.2),
  ...[0, 1, 2, 3, 4, 5].map((i) => P(`M${n2(-29 + i * 9.67)} -46H${n2(-19.33 + i * 9.67)}L${-24 + i * 12} -28A6 5 0 0 1 ${-36 + i * 12} -28Z`, i % 2 === 1 ? INK.white : PAINT.jade, 2)),
  P("M-7 -52Q-6 -63 0 -63Q6 -63 7 -52L10 -47H-10Z", INK.steel, 2.2),
  O(0, -46, 2.6, INK.bone, 1.8),
  P("M-3 -63V-67H3V-63", NONE, 2),
];

/** Her engine, heading left as the line runs, its front at x -44 and its rails at y 0, Daisy at the footplate's window. */
const ENGINE: Picture = [
  P("M-32 -14L-52 0H-31Z", INK.steel),
  P("M-10 -36L-12 -45L-5 -58H-31L-24 -45L-25 -36Z", INK.slate),
  P("M-4 -61H-32V-56H-4Z", INK.steel, 2.2),
  P("M10 -38H-28Q-35 -37 -35 -26Q-35 -15 -28 -14H10Z", INK.slate),
  F("M6 -34.5H-27Q-30 -34 -31 -30H6Z", INK.white, 0.3),
  P("M-22 -38V-14M-6 -38V-14", NONE, 2),
  P("M5 -38Q5 -46 -1 -46Q-7 -46 -7 -38Z", INK.steel, 2.2),
  P("M-31 -47H-42V-35H-31Z", INK.steel, 2.2),
  O(-38, -41, 3.8, INK.lemon, 1.8),
  P("M44 -22H10V-12H44Z", INK.slate),
  S("M41 -56V-20M13 -56V-20", INK.steel, 2.4, 1.8),
  P("M37 -20Q39 -34 31 -36L22 -38Q19 -30 21 -20Z", INK.cream, 2.2),
  F("M36 -22Q37 -31 31 -33Q28 -28 30 -21Z", INK.cocoa),
  at(24, -41, 0.92, cow),
  P("M42 -44H37V-38H42Z", INK.lemon, 1.6),
  P("M49 -62Q27 -67 5 -62V-56H49Z", INK.steel),
  O(32, -9, 9.5, INK.steel),
  O(9, -9, 9.5, INK.steel),
  O(-14, -6, 6, INK.steel),
  O(-28, -6, 6, INK.steel),
  S("M32 -6H9", INK.bone, 2.4, 1.6),
];

/** A stop's picture by its kind; a fight's by where its foes stand. A kind this game has not drawn is an unknown. */
function pictureOf(kind: string, foes: Trouble | null): Picture {
  switch (kind) {
    case "fight":
    case "open":
      return FIGHT[foes ?? "aboard"];
    case "hard":
      return HARD[foes ?? "aboard"];
    case "pickup":
      return PICKUP;
    case "find":
      return WRECK;
    case "water":
      return STATION;
    case "shop":
      return SHOP;
    default:
      return UNKNOWN;
  }
}

// ---- drawing them ------------------------------------------------------------------------------------------------

/** Shapes drawn, each ink through `ink`; `edge`: all in one ink and this much wider, for the line round a picture. */
function Shapes(props: { readonly of: Picture; readonly ink?: (hex: string) => string; readonly edge?: { readonly ink: string; readonly w: number } }): ReactNode {
  const { of, edge } = props;
  const c = (hex: string): string => (hex === NONE ? NONE : edge !== undefined ? edge.ink : (props.ink?.(hex) ?? hex));
  const more = edge?.w ?? 0;
  return of.map((s, i) => {
    if ("of" in s)
      return (
        <g key={i} transform={`translate(${s.x} ${s.y})${s.turn === 0 ? "" : ` rotate(${s.turn})`} scale(${s.s})`}>
          <Shapes {...props} of={s.of} />
        </g>
      );
    if ("stroke" in s) {
      const under = <path key={`${i}u`} d={s.stroke} fill={NONE} stroke={c(INK.plum)} strokeWidth={n2(s.w + 2 * s.edge + more)} strokeLinecap="round" strokeLinejoin="round" />;
      return edge !== undefined ? under : [under, <path key={i} d={s.stroke} fill={NONE} stroke={c(s.ink)} strokeWidth={s.w} strokeLinecap="round" strokeLinejoin="round" />];
    }
    const line = s.line === undefined || s.line === 0 ? {} : { stroke: c(INK.plum), strokeWidth: s.line + more, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
    return <path key={i} d={s.d} fill={c(s.fill)} {...line} {...(s.o === undefined || s.o === 1 || edge !== undefined ? {} : { opacity: s.o })} />;
  });
}

/** A stop by its picture alone, about (0,0), `u` px of the drawing for one of its own (76 wide). */
export function StopSign(props: { readonly kind: string; readonly foes: Trouble | null; readonly u: number }) {
  const of = pictureOf(props.kind, props.foes);
  return (
    <g transform={`scale(${n2(props.u)})`}>
      <Shapes of={of} edge={{ ink: INK.bone, w: 5 }} />
      <Shapes of={of} />
    </g>
  );
}

/** A stop standing at (0,0) on its track, as it stands on the way: ahead, open (the lamp behind it), taken or shut. */
export const StopPicture = memo(function StopPicture(props: { readonly kind: string; readonly foes: Trouble | null; readonly state: "ahead" | "open" | "taken" | "shut"; readonly u: number; readonly land: LandInks; readonly ground: string }) {
  const { state, u, land, ground } = props;
  const of = pictureOf(props.kind, props.foes);
  if (state === "taken")
    return (
      <g transform={`scale(${n2(u * 0.7)})`}>
        <Shapes of={of} edge={{ ink: INK.plumDeep, w: 5 }} />
        <Shapes of={of} ink={(h) => mix(INK.plumDeep, PAINT.ash, light(h) * 0.62)} />
      </g>
    );
  if (state === "shut") {
    const dark = mix(ground, land.mark, 0.62);
    const pale = mix(ground, land.pale, 0.35);
    return (
      <g transform={`scale(${n2(u * 0.84)})`}>
        <Shapes of={of} ink={(h) => mix(dark, pale, light(h))} />
      </g>
    );
  }
  return (
    <>
      <ellipse cy={n1(4 * u)} rx={n1(40 * u)} ry={n1(9 * u)} fill={land.mark} opacity={0.55} />
      {state === "open" && (
        <>
          <circle cy={n1(-27 * u)} r={n1(52 * u)} fill={INK.white} className="lt-lamp" />
          <circle cy={n1(-27 * u)} r={n1(46 * u)} fill={INK.lemon} stroke={INK.plum} strokeWidth={n1(3 * u)} />
          <path d={`M${n1(-34 * u)} ${n1(-44 * u)}A${n1(38 * u)} ${n1(38 * u)} 0 0 1 ${n1(-6 * u)} ${n1(-64 * u)}`} fill={NONE} stroke={INK.white} strokeWidth={n1(4 * u)} strokeLinecap="round" />
        </>
      )}
      <g className="lt-pic">
        <g transform={`scale(${n2(u * (state === "open" ? OPEN : 1))})`}>
          <Shapes of={of} edge={{ ink: INK.bone, w: 5 }} />
          <Shapes of={of} />
        </g>
      </g>
    </>
  );
});

/** The carriage the chart's foes ride, as one of her own: numbered, and in the lamp's light as a thing to press. */
const OWN_CARRIAGE: Picture = carriage.map((x) => ("fill" in x && x.o !== undefined ? { ...x, o: 0.3 } : x));

/** A piece of her train on a lit track, in a box of `w` by `h`: a numbered carriage, or (null) the engine at its head. */
export function TrainPiece(props: { readonly w: number; readonly h: number; readonly carriage: number | null }) {
  const { w, h, carriage: n } = props;
  const rail = h - 14;
  const s = n === null ? (w - 8) / 104 : (w - 10) / 72;
  const road = [[0, rail], [w, rail]] as const;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden={n === null ? "true" : undefined} style={{ display: "block", overflow: "visible" }}>
      {(["bed", "ties", "rails"] as const).map((l) => (
        <Track key={l} pts={road} state={n === null ? "ahead" : "open"} u={s * 0.8} land={landInks(1)} layer={l} />
      ))}
      <g transform={`translate(${w / 2} ${rail - 2 * s}) scale(${n2(s)})`}>
        <Shapes of={n === null ? ENGINE : OWN_CARRIAGE} edge={{ ink: INK.white, w: 6 }} />
        <Shapes of={n === null ? ENGINE : OWN_CARRIAGE} />
      </g>
      {n !== null && (
        <text className="display" x={w / 2} y={rail - 29 * s} textAnchor="middle" fontSize={n1(Math.max(17, 26 * s))} style={{ fontWeight: 700 }} fill={INK.lemon} stroke={INK.plum} strokeWidth={n1(3.6 * s)} paintOrder="stroke" strokeLinejoin="round">
          {n}
        </text>
      )}
    </svg>
  );
}

/** Her engine, its rails at (0,0). */
export const Engine = memo(function Engine(props: { readonly u: number }) {
  return (
    <g transform={`scale(${n2(props.u)})`}>
      <Shapes of={ENGINE} edge={{ ink: INK.white, w: 6 }} />
      <Shapes of={ENGINE} />
    </g>
  );
});
