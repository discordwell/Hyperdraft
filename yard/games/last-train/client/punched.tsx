// The run's own ticket (the page a lost run ends on, ended.tsx): the whole line on one strip, right to left as the chart
// runs, each act under its own land with a place for each of its stops. A hoof is punched at every stop she passed, the
// stop's sign over it as on the chart; the one she fell at stands in a red round, and the strip is torn just past it, the
// road she never rode folded up behind the tear. And the ticket of the next run, which is a button.

import type { CSSProperties, ReactNode } from "react";
import type { Size } from "../../../packages/shell/src/game.ts";
import type { lostLayout } from "./ends.ts";
import { STOPS } from "./ends.ts";
import { art } from "./art.tsx";
import type { Bosses } from "./chart.tsx";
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

/** How large the sign she fell at stands, to the others' one. */
const FELL = 1.4;

/** `went`: the stops she took in each act, the last of them the one she fell at. */
export function RunTicket(props: { readonly l: Lay; readonly went: readonly (readonly StopSeen[])[]; readonly bosses: Bosses; readonly says: string; readonly comes: (part: "ticket" | "rest") => CSSProperties }) {
  const { l, went } = props;
  const { col: C, lead, painted: PT, k, rest } = l;
  const { x, y, w: TW, h: TH } = l.ticket;
  const act = went.length;
  const passed = (act - 1) * STOPS + (went.at(-1)?.length ?? 0) - 1;
  const along = (i: number): number => TW - lead - (i + 0.5) * C;
  const row = TH - 22 * k;
  const o = Math.max(1.8, 3.5 * k);
  // The tear: the same ragged line down both pieces.
  const teeth = Math.max(8, Math.round(TH / 14));
  const tear = Array.from({ length: teeth + 1 }, (_, i): readonly [number, number] => {
    const r = Math.sin((i + 3) * 78.233) * 43758.5;
    return [(r - Math.floor(r) - 0.5) * 15 * k, (TH * i) / teeth];
  });
  const line = `${1.6 + 1.4 * k} ${3 + 2.5 * k}`;
  const [corner, bite] = [12 * k, 10 * k];
  /** An act's own land, `w` wide from `left`. */
  const land = (a: number, left: number, w: number): ReactNode => {
    const { far, near } = LANDS[a]!;
    const lk = 0.42 * k;
    const under = (of: string): string => `url("${art.picture(`land/${a}-${of}`) ?? ""}")`;
    const strip = (of: string, sw: number, h: number, from: number): ReactNode => <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: h * lk, background: `${under(of)} ${-from * lk}px 0 / ${sw * lk}px 100% repeat-x` }} />;
    return (
      <span key={a} style={{ position: "absolute", left, top: 0, width: w, height: PT, overflow: "hidden", background: `${under("sky")} 50% 20% / ${STOPS * 44 * k * 1.3}px ${PT * 1.5}px, ${INKS.plum}` }}>
        {strip("far", ...far, 480)}
        {strip("near", NEAR, near, 700)}
      </span>
    );
  };
  const name = (a: number, style: CSSProperties): ReactNode => (
    <span key={a} data-cut="" className="display" style={{ position: "absolute", lineHeight: 1, whiteSpace: "nowrap", ...style }}>
      {NAMES[a - 1]}
    </span>
  );
  const ring = (cx: number, key?: number): ReactNode => <circle key={key} cx={cx} cy={row} r={6 * k} fill="none" stroke="var(--game-ink-plum-light)" strokeWidth={Math.max(1.2, 2.2 * k)} />;
  /** Paper `w` wide, cut out along `edge`, with the round bites and the prints punched out of it. */
  const paper = (w: number, edge: readonly (readonly [number, number])[], bites: readonly (readonly [number, number, number])[], punched: string, on: ReactNode, style?: CSSProperties): ReactNode => {
    const m = 12 * k;
    const round = bites.map(([a, b, r]) => `M${n1(a - r)} ${n1(b)}a${n1(r)} ${n1(r)} 0 1 0 ${n1(2 * r)} 0a${n1(r)} ${n1(r)} 0 1 0 ${n1(-2 * r)} 0Z`).join("");
    const mask = `<svg xmlns='http://www.w3.org/2000/svg' width='${n1(w + 2 * m)}' height='${n1(TH)}' viewBox='${n1(-m)} 0 ${n1(w + 2 * m)} ${n1(TH)}'><mask id='m' maskUnits='userSpaceOnUse' x='${n1(-m)}' y='0' width='${n1(w + 2 * m)}' height='${n1(TH)}'><path d='M${edge.map(([a, b]) => `${n1(a)} ${n1(b)}`).join("L")}Z' fill='white'/><path d='${round}${punched}' fill='black'/></mask><rect x='${n1(-m)}' width='${n1(w + 2 * m)}' height='${n1(TH)}' mask='url(#m)'/></svg>`;
    const url = `url("data:image/svg+xml,${encodeURIComponent(mask)}")`;
    return (
      <div style={{ position: "absolute", left: -m, top: 0, width: w + 2 * m, height: TH, WebkitMaskImage: url, maskImage: url, ...style }}>
        <div style={{ position: "absolute", left: m, top: 0, width: w, height: TH }}>{on}</div>
      </div>
    );
  };
  const outline: CSSProperties = { filter: [[o, 0], [-o, 0], [0, o], [0, -o]].map(([a, b]) => `drop-shadow(${a}px ${b}px 0 ${INKS.plumDeep})`).join(" ") };
  const stub = <span style={{ position: "absolute", left: -12 * k, right: -12 * k, top: PT, height: TH - PT, background: INKS.bone }} />;
  const prints = Array.from({ length: Math.max(0, passed) }, (_, i) => hoof(along(i), row, 20 * k)).join("");
  /** The sign of a stop she took, `up` as large as the others. */
  const sign = (s: StopSeen, a: number, cx: number, foot: number, up: number): ReactNode =>
    s.kind === LAST_STOP ? (
      <image href={art.picture(waitingAt(a, props.bosses).art) ?? ""} x={cx - 27 * k * up} y={PT + foot * k - 42 * k * up} width={54 * k * up} height={42 * k * up} preserveAspectRatio="xMidYMax meet" />
    ) : (
      <g transform={`translate(${n1(cx)} ${n1(PT + foot * k)})`}>
        <StopSign kind={s.kind} foes={foesOf(s)} u={0.43 * k * up} />
      </g>
    );
  const folds = Array.from({ length: act - 1 }, (_, i) => TW - lead - (i + 1) * STOPS * C);
  const mine = (
    <>
      {went.map((_, i) => {
        const right = folds[i - 1] ?? TW;
        const left = folds[i] ?? -12 * k;
        return land(i + 1, left, right - left + 1);
      })}
      {stub}
      <svg width={TW} height={TH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <path d={`M${-12 * k} ${PT}H${TW}${folds.map((at) => `M${at} 0V${TH}`).join("")}`} stroke={DEEP} strokeWidth={Math.max(1.6, 3 * k)} strokeDasharray={line} fill="none" />
        {/* Where she fell: a red round, its sign the largest, and nothing punched. */}
        <circle data-fell="" cx={along(Math.max(0, passed))} cy={PT + 52 * k} r={30 * k} fill={INKS.raspberry} stroke={DEEP} strokeWidth={o} />
        {went.flatMap((stops, a) => stops.map((s, n) => ({ s, a: a + 1, i: a * STOPS + n }))).map(({ s, a, i }) => (
          <g key={i}>{i === passed ? sign(s, a, along(i), 68, s.kind === LAST_STOP ? 1.15 : FELL) : sign(s, a, along(i), 57, 1)}</g>
        ))}
        <path d={prints} fill="none" stroke={DEEP} strokeWidth={Math.max(1.2, 2.2 * k)} />
      </svg>
      {went.map((_, i) => (i === act - 1 && !l.named ? null : name(i + 1, { right: TW - (folds[i - 1] ?? TW) + 16 * k, top: 9 * k, fontSize: l.px.act })))}
    </>
  );
  /** One fold of the road she never rode: it leans away from the one before it, and every other lies in shade. */
  const folded = (a: number, i: number): ReactNode => {
    const w = rest.fold;
    const last = i === rest.folds.length - 1;
    const down = i % 2 === 0;
    const lean = Math.tan(Math.PI / 36) * w;
    return (
      <div key={a} style={{ position: "absolute", right: rest.flat + i * w - 0.5, top: 0, width: w + 1, height: TH, transformOrigin: "100% 0", transform: down ? "skewY(-5deg)" : `translateY(${n1(lean)}px) skewY(5deg)` }}>
        {paper(
          w + 1,
          [[0, 0], [w + 1, 0], [w + 1, TH], [0, TH]],
          last ? [[0, 0, corner], [0, TH, corner], [0, PT, bite]] : [],
          "",
          <>
            {land(a, 0, w + 1)}
            {stub}
            <svg width={w} height={TH} style={{ position: "absolute", left: 0, top: 0 }}>
              <path d={`M0 ${PT}H${w + 1}`} stroke={DEEP} strokeWidth={Math.max(1.6, 3 * k)} strokeDasharray={line} fill="none" />
              {Array.from({ length: Math.floor(w / (44 * k)) }, (_, n, of = Math.floor(w / (44 * k))) => ring(((n + 0.5) * w) / of, n))}
            </svg>
            <span style={{ position: "absolute", inset: 0, background: `color-mix(in srgb, ${INKS.plumDeep} ${down ? 48 : 34}%, transparent)` }} />
            {name(a, { left: 0, right: 0, textAlign: "center", top: (PT - rest.px) / 2, fontSize: rest.px })}
            <span style={{ position: "absolute", right: 0, top: 0, width: o, height: TH, background: INKS.plumDeep }} />
          </>,
        )}
      </div>
    );
  };
  const none = rest.folds.length === 0;
  const flat = rest.flat;
  const ahead = l.fell.stop < STOPS ? act : act + 1;
  return (
    <div role="img" aria-label={props.says} data-region="run-ticket" data-punched={Math.max(0, passed)} style={{ position: "absolute", inset: 0, pointerEvents: "none", ...props.comes("ticket") }}>
      {(!none || l.fell.stop < STOPS) && (
        <div aria-hidden="true" style={{ position: "absolute", left: x - flat - 20 * k, top: y + rest.drop, width: flat, height: TH, transformOrigin: "100% 100%", rotate: "-3deg", ...outline, ...props.comes("rest") }}>
          {paper(
            flat,
            [[none ? 0 : -1, 0], ...tear.map(([a, b]) => [flat + a, b] as const), [none ? 0 : -1, TH]],
            none ? [[0, 0, corner], [0, TH, corner], [0, PT, bite]] : [],
            "",
            <>
              {land(ahead, -12 * k, flat + 24 * k)}
              {stub}
              <svg width={flat} height={TH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
                <path d={`M0 ${PT}H${flat + 12 * k}`} stroke={DEEP} strokeWidth={Math.max(1.6, 3 * k)} strokeDasharray={line} fill="none" />
                {Array.from({ length: Math.floor(flat / (44 * k)) }, (_, n) => ring(flat - (n + 0.6) * 44 * k, n))}
              </svg>
              <span style={{ position: "absolute", left: -12 * k, right: -12 * k, top: 0, bottom: 0, background: `color-mix(in srgb, ${INKS.plumDeep} 34%, transparent)` }} />
            </>,
          )}
          {rest.folds.map(folded)}
        </div>
      )}
      <div aria-hidden="true" style={{ position: "absolute", left: x, top: y, width: TW, height: TH, ...outline }}>
        {paper(TW, [...tear, [TW, TH], [TW, 0]], [[TW, 0, corner], [TW, TH, corner], [TW, PT, bite], ...folds.flatMap((at) => [[at, 0, bite], [at, TH, bite]] as const)], prints, mine)}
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
