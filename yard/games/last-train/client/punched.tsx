// The run's own ticket (the page a lost run ends on, ended.tsx): the whole line on one strip, right to left as the chart
// runs, each act under its own land with a place for each of its stops. A hoof is punched at every stop she passed, the
// stop's sign over it as on the chart, and the strip is torn just past the one she fell at. And the ticket of the next run,
// which is a button.

import type { CSSProperties, ReactNode } from "react";
import type { Size } from "../../../packages/shell/src/game.ts";
import type { lostLayout } from "./ends.ts";
import { STOPS } from "./ends.ts";
import { art } from "./art.tsx";
import { foesOf, waitingAt } from "./chart.tsx";
import { LAST_STOP } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { StopSeen } from "./shape.tsx";
import { INK as INKS } from "./skin.tsx";
import { StopSign } from "./sheet/pictures.tsx";
import { ticketPath } from "./ticket.tsx";

type Lay = ReturnType<typeof lostLayout>;

const n1 = (x: number): string => x.toFixed(1);
const DEEP = "var(--game-ink-plum-deep)";

/** A cow's print, `s` tall, about a point. */
const hoof = (x: number, y: number, s: number): string =>
  [-1, 1]
    .map((d) => {
      const p = (a: number, b: number): string => `${n1(x + d * s * a)} ${n1(y + s * b)}`;
      return `M${p(0.07, -0.52)}C${p(0.34, -0.5)} ${p(0.52, -0.16)} ${p(0.5, 0.16)}C${p(0.48, 0.42)} ${p(0.34, 0.54)} ${p(0.2, 0.5)}C${p(0.06, 0.46)} ${p(0.05, 0.2)} ${p(0.07, -0.52)}Z`;
    })
    .join("");

/** The land an act's half is painted with: how wide and how tall its strips are, and how far along them the ticket looks. */
const LANDS: Readonly<Record<number, { readonly far: readonly [number, number]; readonly near: number }>> = { 1: { far: [2516, 72], near: 148 }, 2: { far: [2516, 144], near: 250 }, 3: { far: [2408, 148], near: 64 } };
const NEAR = 3909;
const NAMES: readonly string[] = game.content.acts.map((a) => a.name);
const ACTS = NAMES.length;

/** `went`: the stops she took in each act, the last of them the one she fell at. */
export function RunTicket(props: { readonly l: Lay; readonly went: readonly (readonly StopSeen[])[]; readonly phone: boolean; readonly says: string; readonly comes: (part: "ticket" | "rest") => CSSProperties }) {
  const { l, went, phone } = props;
  const { col: C, painted: PT, stub: ST, torn } = l;
  const { x, y, w: TW, h: TH } = l.ticket;
  const act = went.length;
  const stop = went.at(-1)?.length ?? 0;
  const passed = (act - 1) * STOPS + stop - 1;
  const k = C / 44;
  const along = (i: number): number => TW - (i + 0.5) * C;
  const row = TH - 22 * k;
  // The tear: the same ragged line down both pieces.
  const teeth = phone ? 9 : 13;
  const tear = Array.from({ length: teeth + 1 }, (_, i): readonly [number, number] => {
    const r = Math.sin((i + 3) * 78.233) * 43758.5;
    return [torn + (r - Math.floor(r) - 0.5) * C * 0.6, (TH * i) / teeth];
  });
  const line = `${1.6 + 1.4 * k} ${3 + 2.5 * k}`;
  /** Where an act's name stands: on its own land, on whichever side of the tear holds more of it. */
  const nameAt = (a: number, rest: boolean): number | null => {
    const right = TW - a * STOPS * C;
    const left = right - STOPS * C;
    const cut = torn > left && torn < right;
    const onRest = cut ? torn - left > right - torn : torn >= right;
    return onRest !== rest ? null : cut && rest ? TW - torn + C * 0.7 : TW - right + 16 * k;
  };
  const body = (rest: boolean): ReactNode => (
    <>
      {NAMES.map((name, a) => {
        const land = LANDS[a + 1]!;
        const lk = 0.42 * k;
        const under = (of: string): string => `url("${art.picture(`land/${a + 1}-${of}`) ?? ""}")`;
        const strip = (of: string, w: number, h: number, from: number): ReactNode => <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: h * lk, background: `${under(of)} ${-from * lk}px 0 / ${w * lk}px 100% repeat-x` }} />;
        return (
          <div key={name} style={{ position: "absolute", left: TW - (a + 1) * STOPS * C, top: 0, width: STOPS * C + 1, height: PT, overflow: "hidden", background: `${under("sky")} 50% 20% / ${STOPS * C * 1.3}px ${PT * 1.5}px, ${INKS.plum}` }}>
            {strip("far", ...land.far, 480)}
            {strip("near", NEAR, land.near, 700)}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, top: PT, width: TW, height: ST, background: INKS.bone }} />
      <svg width={TW} height={TH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {!rest &&
          went.flatMap((stops, a) => stops.map((s, n) => ({ s, a, i: a * STOPS + n }))).map(({ s, a, i }) =>
            s.kind === LAST_STOP ? (
              <image key={i} href={art.picture(waitingAt(a + 1).art) ?? ""} x={along(i) - C * 0.62} y={PT + 14 * k} width={C * 1.24} height={42 * k} preserveAspectRatio="xMidYMax meet" />
            ) : (
              <g key={i} transform={`translate(${n1(along(i))} ${n1(PT + 57 * k)})`}>
                <StopSign kind={s.kind} foes={foesOf(s)} u={0.43 * k} />
              </g>
            ),
          )}
        {Array.from({ length: ACTS * STOPS }, (_, i) => (rest || i >= passed ? <circle key={i} cx={along(i)} cy={row} r={6 * k} fill="none" stroke="var(--game-ink-plum-light)" strokeWidth={Math.max(1.2, 2.2 * k)} /> : null))}
        <path d={`M0 ${PT}H${TW}${NAMES.slice(1).map((_, a) => `M${(a + 1) * STOPS * C} 0V${TH}`).join("")}`} stroke={DEEP} strokeWidth={Math.max(1.6, 3 * k)} strokeDasharray={line} fill="none" />
        {!rest && <path d={Array.from({ length: Math.max(0, passed) }, (_, i) => hoof(along(i), row, 20 * k)).join("")} fill="none" stroke={DEEP} strokeWidth={Math.max(1.2, 2.2 * k)} />}
      </svg>
      {NAMES.map((name, a) => {
        const right = nameAt(a, rest);
        return right === null ? null : (
          <span key={name} data-cut="" className="display" style={{ position: "absolute", right, top: 9 * k, fontSize: l.px.act, lineHeight: 1, whiteSpace: "nowrap" }}>
            {name}
          </span>
        );
      })}
    </>
  );
  /** A piece of it, its corners and the ends of its lines of holes bitten out, and the prints punched through. */
  const piece = (rest: boolean): ReactNode => {
    const edge = rest ? [[0, 0], ...tear, [0, TH]] : [...tear, [TW, TH], [TW, 0]];
    const [corner, bite] = [12 * k, 10 * k];
    const fold = (a: number): number => a * STOPS * C;
    const bitten = rest ? [[0, 0, corner], [0, TH, corner], [0, PT, bite]] : [[TW, 0, corner], [TW, TH, corner], [TW, PT, bite]];
    for (let a = 1; a < ACTS; a++) if (rest === fold(a) < torn) bitten.push([fold(a), 0, bite], [fold(a), TH, bite]);
    const bites = bitten.map(([a, b, r]) => `M${n1(a! - r!)} ${n1(b!)}a${n1(r!)} ${n1(r!)} 0 1 0 ${n1(2 * r!)} 0a${n1(r!)} ${n1(r!)} 0 1 0 ${n1(-2 * r!)} 0Z`).join("");
    const holes = rest ? "" : Array.from({ length: Math.max(0, passed) }, (_, i) => hoof(along(i), row, 20 * k)).join("");
    const mask = `<svg xmlns='http://www.w3.org/2000/svg' width='${n1(TW)}' height='${n1(TH)}'><mask id='m'><rect width='100%' height='100%' fill='black'/><path d='M${edge.map(([a, b]) => `${n1(a!)} ${n1(b!)}`).join("L")}Z' fill='white'/><path d='${bites}${holes}' fill='black'/></mask><rect width='100%' height='100%' mask='url(#m)'/></svg>`;
    const url = `url("data:image/svg+xml,${encodeURIComponent(mask)}")`;
    const o = Math.max(1.8, 3.5 * k);
    return (
      <div style={{ position: "absolute", inset: 0, filter: [[o, 0], [-o, 0], [0, o], [0, -o]].map(([a, b]) => `drop-shadow(${a}px ${b}px 0 ${INKS.plumDeep})`).join(" ") }}>
        <div style={{ position: "absolute", inset: 0, WebkitMaskImage: url, maskImage: url }}>
          {body(rest)}
          {rest && <span style={{ position: "absolute", inset: 0, background: `color-mix(in srgb, ${INKS.plumDeep} 34%, transparent)` }} />}
        </div>
      </div>
    );
  };
  const box: CSSProperties = { position: "absolute", left: x, top: y, width: TW, height: TH };
  return (
    <div role="img" aria-label={props.says} data-region="run-ticket" data-punched={Math.max(0, passed)} style={{ position: "absolute", inset: 0, pointerEvents: "none", ...props.comes("ticket") }}>
      {torn > C * 0.5 && (
        <div aria-hidden="true" style={{ ...box, left: x - 20 * k, top: y + (phone ? 24 : 34) * k, transformOrigin: `${n1(torn)}px 100%`, rotate: "-3deg", ...props.comes("rest") }}>
          {piece(true)}
        </div>
      )}
      <div aria-hidden="true" style={box}>
        {piece(false)}
      </div>
    </div>
  );
}

/** A fresh ticket with two lines on it, as large as its button (`size`): what it is for, and under the line of holes what it plays. */
export function FreshTicket(props: { readonly size: Size; readonly label: string; readonly on: string; readonly px: { readonly again: number; readonly on: number }; readonly phone: boolean }) {
  const { w, h } = props.size;
  const k = h / 160;
  const seam = h * 0.6;
  const edge = ticketPath(w, h, 13 * k, 11 * k, seam);
  const apart = props.phone ? 5 : 9 * k;
  const holes = Math.floor((w - 40 * k) / apart);
  const lined = (top: number, px: number): CSSProperties => ({ position: "absolute", left: 0, right: 0, top: top * h, fontSize: px, lineHeight: 1.3, textAlign: "center", whiteSpace: "nowrap" });
  return (
    <>
      <svg aria-hidden="true" width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <path d={edge} transform={`translate(0 ${6 * k})`} fill={DEEP} stroke={DEEP} strokeWidth={9 * k} strokeLinejoin="round" />
        <path d={edge} fill="none" stroke={DEEP} strokeWidth={9 * k} strokeLinejoin="round" />
        <path data-fresh="" d={edge} />
        <path d={edge} fill="none" stroke={INKS.white} strokeWidth={Math.max(1.5, 2.5 * k)} transform={`translate(${w * 0.012} ${h * 0.03}) scale(.976 .94)`} />
        <path d={`M${(w - (holes - 1) * apart) / 2} ${seam}h${(holes - 1) * apart + 0.1}`} stroke={DEEP} strokeWidth={Math.max(2.4, 4.4 * k)} strokeLinecap="round" strokeDasharray={`0 ${apart}`} fill="none" />
      </svg>
      <span style={lined(0.09, props.px.again)}>{props.label}</span>
      <span style={lined(0.63, props.px.on)}>{props.on}</span>
    </>
  );
}
