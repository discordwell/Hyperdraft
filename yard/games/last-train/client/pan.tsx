// The ash pan: a shallow iron pan on two chains, its lip right over the draw pile's count. A Highball's Cinders fall into
// it out of the firebox and lie there as the lumps they are on the lever (coal.tsx `Lump`), their number on its front.
// While the next draw will shuffle it hangs aslant, its lumps slid to the lip; at the shuffle it is emptied there. It
// stands in one place in every fight, empty too, so nothing moves when it fills. What is in the air between it and the
// train is drawn over the page (thrown.tsx), which says here what of it is still to land.

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { BODY, Lump, TURNS } from "./coal.tsx";
import { VALUE } from "./shape.tsx";
import { DRAW } from "./skin.tsx";

/**
 * The two sizes it is drawn at, in px: half the rim's length, the lip's reach past it, the front wall's height, a lump, the
 * figures, how far the rim hangs under the two eyes, an eye and a line; `box`, the room it takes, and `mid`, half way
 * between its eyes in that; `dip`, how far it gives under a lump that lands.
 */
export const PAN = {
  desk: { half: 50, lip: 12, wall: 27, lump: 18, px: 28, hang: 30, eye: 2.7, line: 2.5, box: { w: 128, h: 66 }, mid: { x: 68, y: 8 }, dip: 2.5 },
  phone: { half: 23, lip: 5.5, wall: 18, lump: 10.8, px: 19, hang: 19.5, eye: 1.6, line: 1.7, box: { w: 56, h: 44 }, mid: { x: 29.5, y: 3 }, dip: 1 },
} as const;
export type PanSize = (typeof PAN)[keyof typeof PAN];

/** How far it leans, in degrees: while the next draw will shuffle, and as it is emptied. */
export const LEANS = { tips: -15, pours: -34 } as const;

/** Where each lump lies, level: across in lumps from the middle, and its row. The next always lies on those before it, so none moves as one lands. */
const LEVEL = [[-0.45, 0], [0.5, 0], [0.05, 1], [1.45, 0], [-1.4, 0], [0.98, 1], [-0.9, 1], [0.5, 2], [-0.42, 2], [2.35, 0], [-2.3, 0], [1.85, 1]] as const;
/** Slid to the lip: across in lumps from the lip's end, and its row. */
const SLID = [[0.15, 0.12], [1.1, 0], [0.62, 1], [2.02, 0], [1.55, 1], [2.95, 0], [1.1, 1.95], [2.48, 1], [2.02, 1.95], [3.85, 0], [3.4, 1], [2.92, 1.95]] as const;
/** The most lumps drawn: past it the number alone grows. */
export const HEAPED = LEVEL.length;
/** Past this lean they lie slid. */
const SLIDES = -5;

type At = { readonly x: number; readonly y: number };

/** How much higher it hangs as it leans, so that its low corner never comes over the draw pile's count. */
const liftOf = (s: PanSize, deg: number): number => s.half * 0.62 * Math.abs(Math.sin((deg * Math.PI) / 180));

/** A point of the pan's own (x from its middle, y down from its rim) from half way between its eyes, leaning `deg` about its middle, `dip` lower. */
export function onPan(s: PanSize, deg: number, x: number, y: number, dip = 0): At {
  const a = (deg * Math.PI) / 180, py = s.wall * 0.35;
  return { x: x * Math.cos(a) - (y - py) * Math.sin(a), y: s.hang + dip - liftOf(s, deg) + py + x * Math.sin(a) + (y - py) * Math.cos(a) };
}

/** Where each of `n` lumps lies in it, from its middle and its rim. */
const lies = (s: PanSize, n: number, slid: boolean) =>
  Array.from({ length: Math.min(n, HEAPED) }, (_, i) => {
    const [x, row] = slid ? SLID[i]! : LEVEL[i]!;
    return { x: (slid ? -s.half - s.lip * 0.55 : 0) + x * s.lump * 0.93, y: -s.lump * (0.38 + 0.66 * row), turn: TURNS[i % TURNS.length]!, i };
  });

/** The lump that is taken next: the last that came, on top of the heap. */
export const topOf = (s: PanSize, n: number, lean: number): At | null => lies(s, n, lean < SLIDES).at(-1) ?? null;

// ---- what is in the air ---------------------------------------------------------------------------------------------------

/** What is in the air says: how many of the lumps the pan's count holds are still falling, how far it gives under one that landed; and as it is emptied, how many are still in it, how many lie on the draw pile, and how far it leans. */
export type PanAir = { readonly falling: number; readonly dip: number; readonly pours: { readonly left: number; readonly landed: number; readonly lean: number } | null };
const STILL: PanAir = { falling: 0, dip: 0, pours: null };

const flights = new Map<symbol, Partial<PanAir>>();
const listeners = new Set<() => void>();
let air: PanAir = STILL;

/** One flight's part of it, or that it is over. */
export function inTheAir(flight: symbol, part: Partial<PanAir> | null): void {
  if (part === null) flights.delete(flight);
  else flights.set(flight, part);
  const all = [...flights.values()];
  const next: PanAir = { falling: all.reduce((n, f) => n + (f.falling ?? 0), 0), dip: Math.max(0, ...all.map((f) => f.dip ?? 0)), pours: all.findLast((f) => f.pours != null)?.pours ?? null };
  if (JSON.stringify(next) === JSON.stringify(air)) return;
  air = next;
  for (const fn of [...listeners]) fn();
}

const subscribe = (fn: () => void): (() => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const airNow = (): PanAir => air;
export const usePanAir = (): PanAir => useSyncExternalStore(subscribe, airNow, airNow);

/** How long it takes to swing from one lean to another, ms at Normal. */
const SWINGS_MS = 280;

/** `to`, come to in `SWINGS_MS` times `pace` (0: at once), a little past it and back as a thing on chains does. */
function useSwing(to: number, pace: number): number {
  const [now, setNow] = useState(to);
  const at = useRef(to);
  useEffect(() => {
    const from = at.current, long = SWINGS_MS * pace;
    if (from === to) return;
    let frame = 0;
    const began = performance.now();
    const step = (): void => {
      const u = long === 0 ? 1 : Math.min(1, (performance.now() - began) / long);
      at.current = u === 1 ? to : from + (to - from) * (1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2);
      setNow(at.current);
      if (u < 1) frame = requestAnimationFrame(step);
    };
    step();
    return () => cancelAnimationFrame(frame);
  }, [to, pace]);
  return now;
}

// ---- the drawing ----------------------------------------------------------------------------------------------------------

/** A chain from its eye to where it holds the rim: links seen edge on and flat by turns. */
function Chain(props: { readonly from: At; readonly to: At; readonly s: PanSize }) {
  const { from, to, s } = props;
  const len = Math.hypot(to.x - from.x, to.y - from.y), deg = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI - 90;
  const n = Math.max(1, Math.round(len / (s.eye * 2.05))), at = len / n;
  return (
    <g transform={`translate(${from.x.toFixed(2)} ${from.y.toFixed(2)}) rotate(${deg.toFixed(1)})`}>
      <path d={`M0 0V${len.toFixed(1)}`} stroke={DRAW.line} strokeWidth={s.eye * 1.9} strokeLinecap="round" />
      {Array.from({ length: n }, (_, i) =>
        i % 2 === 0 ? <ellipse key={i} cx={0} cy={(i + 0.5) * at} rx={s.eye * 0.62} ry={at * 0.62} fill="none" stroke={DRAW.steel} strokeWidth={s.eye * 0.44} /> : <path key={i} d={`M0 ${(i * at).toFixed(2)}v${at.toFixed(2)}`} stroke={DRAW.steel} strokeWidth={s.eye * 0.5} strokeLinecap="round" />,
      )}
    </g>
  );
}

/** The lump she can take: ringed, as a card of the hand that can be played is; `up` once it is picked. */
const Ringed = (p: { readonly at: At & { readonly turn: number }; readonly s: PanSize; readonly up: boolean }) => (
  <g data-lump-lit={p.up ? "up" : ""} transform={`translate(${p.at.x.toFixed(2)} ${(p.at.y - (p.up ? p.s.lump * 0.5 : 0)).toFixed(2)}) rotate(${p.at.turn}) scale(${p.s.lump * (p.up ? 1.35 : 1.12)})`} stroke={DRAW.lamp} strokeLinejoin="round">
    <path d={BODY} strokeWidth={0.5} fill={DRAW.lamp} />
    <g stroke="none"><Lump x={0} y={0} size={0.9} turn={0} /></g>
  </g>
);

export type AshPanProps = {
  /** The Cinders in it. */
  readonly n: number;
  /** The next draw will shuffle. */
  readonly tips: boolean;
  /** One can be taken out and thrown now, `up`: it is picked; `out`: it is in the hand, and not in the pan. */
  readonly takes: "no" | "lit" | "up" | "out";
  /** Ms of the page's clock to one at Normal, 0 with the motion off (going.ts `paceOf`). */
  readonly pace: number;
};

/** Whether it hangs aslant: only for what lies in it. */
export const tipped = (p: Pick<AshPanProps, "n" | "tips">): boolean => p.tips && p.n > 0;

/** The pan at the size of the page it is on, in a box of its own (`PAN`). */
export function AshPan(p: AshPanProps) {
  const s = PAN[useForm() === "phone" ? "phone" : "desk"];
  const { falling, dip, pours } = usePanAir();
  const n = pours?.left ?? Math.max(0, p.n - falling - (p.takes === "out" ? 1 : 0));
  // Emptied, it swings back.
  const lean = useSwing(pours?.lean ?? (tipped({ n, tips: p.tips }) ? LEANS.tips : 0), p.pace);
  const { half: h, lip, wall, lump } = s;
  const heap = lies(s, n, lean < SLIDES);
  const top = p.takes === "lit" || p.takes === "up" ? heap.at(-1) : undefined;
  const back = heap.filter((l) => l !== top).sort((a, b) => a.y - b.y || a.x - b.x);
  const eyes = [-h + 3, h - 3] as const;
  const front = `M${-h} 1H${h}L${h - 7} ${wall - 3}Q${h - 8} ${wall} ${h - 12} ${wall}H${-h + 12}Q${-h + 8} ${wall} ${-h + 7} ${wall - 3}Z`;
  const rim = `M${-h - lip} ${-lip * 0.42}L${-h + 1} ${-wall * 0.09}H${h + 1.5}V${wall * 0.17}H${-h - 1}L${-h - lip * 0.8} ${wall * 0.02}Z`;
  const down = s.hang + dip * s.dip - liftOf(s, lean) + wall * 0.35;
  return (
    <svg data-ash-pan={n} data-lean={lean.toFixed(1)} aria-hidden="true" viewBox={`0 0 ${s.box.w} ${s.box.h}`} width="100%" height="100%" style={{ position: "absolute", inset: 0, overflow: "visible", color: DRAW.line, pointerEvents: "none" }}>
      <g transform={`translate(${s.mid.x} ${s.mid.y})`} strokeLinejoin="round">
        {eyes.map((x) => <Chain key={x} from={{ x, y: 0 }} to={onPan(s, lean, x, 0, dip * s.dip)} s={s} />)}
        {eyes.map((x) => <circle key={x} cx={x} cy={0} r={s.eye} fill={DRAW.steel} stroke={DRAW.line} strokeWidth={s.line * 0.7} />)}
        <g transform={`translate(0 ${down.toFixed(2)}) rotate(${lean.toFixed(2)}) translate(0 ${(-wall * 0.35).toFixed(2)})`}>
          {/* Its inside, seen a little from above. */}
          <path d={`M${-h} 0Q${-h + 4} ${-wall * 0.3} ${-h + 14} ${-wall * 0.3}H${h - 14}Q${h - 4} ${-wall * 0.3} ${h} 0Z`} fill={DRAW.ironDeep} stroke={DRAW.line} strokeWidth={s.line} />
          {/* The heap has the pale edge every figure has on the stage, so it stands off the dark band. */}
          <g stroke={DRAW.steel} strokeWidth={0.38} fill={DRAW.steel}>
            {back.map((l) => <path key={l.i} transform={`translate(${l.x.toFixed(2)} ${l.y.toFixed(2)}) rotate(${l.turn}) scale(${lump})`} d={BODY} />)}
          </g>
          {back.map((l) => <Lump key={l.i} x={l.x} y={l.y} size={lump} turn={l.turn} />)}
          {top !== undefined && <Ringed at={top} s={s} up={p.takes === "up"} />}
          {/* Pale as the gauge's face and the whistle's rim, so it is found at a glance on the dark band; its number is cut in it. */}
          <path d={front} fill={DRAW.steel} />
          <path d={`M${-h + 7} ${wall - 3}Q${-h + 8} ${wall} ${-h + 12} ${wall}H${h - 12}Q${h - 8} ${wall} ${h - 7} ${wall - 3}L${h - 6.2} ${wall * 0.8}H${-h + 6.2}Z`} fill={DRAW.iron} />
          <path d={front} fill="none" stroke={DRAW.line} strokeWidth={s.line} />
          <path d={rim} fill={DRAW.steel} stroke={DRAW.line} strokeWidth={s.line} />
          <path d={`M${-h - lip * 0.7} ${-lip * 0.18}L${-h + 1} ${wall * 0.02}H${h - 1}`} fill="none" stroke={DRAW.white} strokeWidth={s.line * 0.62} strokeLinecap="round" />
          {[-h + 8, h - 8].map((x) => <circle key={x} cx={x} cy={wall * 0.47} r={s.eye * 0.62} fill={DRAW.line} />)}
          {n > 0 && (
            <text data-value-of={VALUE.cinders} className="display" x={-s.px * 0.04} y={wall * 0.12 + (wall * 0.88) / 2 + s.px * 0.35} textAnchor="middle" fontSize={s.px} fill={DRAW.line} stroke={DRAW.steel} strokeWidth={s.line * 1.1} paintOrder="stroke">
              {n}
            </text>
          )}
        </g>
      </g>
    </svg>
  );
}
