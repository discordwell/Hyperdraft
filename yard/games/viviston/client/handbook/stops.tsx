// Stops: what each kind gives, how many an act has, how far from the way in they stand; a chart to look at; and every
// signal with its choices.

import { useMemo, useState } from "react";
import type { Chart, StopKind } from "../../rules/types.ts";
import { SHAPE } from "../../rules/chart.ts";
import { ACTS, STOPS, entryAt, linesOf } from "../../wiki/pages.ts";
import type { Stop } from "../../wiki/pages.ts";
import { ACT_NAMES, STOP_NAMES, book, nameOf, taleOf, tongue } from "../../wiki/source.ts";
import { sample, standing } from "../../wiki/waters.ts";
import { STOPS_SAY } from "../../wiki/words.ts";
import { FoeShape, Mark } from "../marks.tsx";
import { CHARTS, Far, Picture, Say, To, stopMark, useWaters } from "./bits.tsx";

const { numbers, signals, groups } = book;
const COUNT = (k: Stop): string => {
  if (k === "boss") return STOPS_SAY.many(1, 1);
  const n = numbers.stops[k];
  return STOPS_SAY.many(n, n + (numbers.extra.includes(k) ? Math.min(1, numbers.more) : 0));
};
const drawn = (kind: StopKind, group: string | null, size: number) => (group === null ? <Mark name={kind === "gate" ? "gate" : stopMark(kind)} size={size} /> : null);

/** One chart as the game draws them: what stands where, and the days between. */
function ChartOf({ chart }: { readonly chart: Chart }) {
  const H = 420, W = H * SHAPE, pad = 34;
  const at = new Map(chart.stops.map((s) => [s.id, [pad + s.x * (W - 2 * pad), pad + s.y * (H - 2 * pad)] as const]));
  const lanes = chart.stops.flatMap((s) => s.lanes.filter((l) => s.id < l.to).map((l) => ({ key: `${s.id} ${l.to}`, a: at.get(s.id) as readonly [number, number], b: at.get(l.to) as readonly [number, number], days: l.days })));
  return (
    <div className="hb-chart" style={{ aspectRatio: SHAPE }}>
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">{lanes.map(({ key, a, b, days }) => (
        <g key={key}>
          <path d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`} />
          {Array.from({ length: days }, (_, i) => { const t = 0.5 + (i - (days - 1) / 2) * (11 / Math.hypot(b[0] - a[0], b[1] - a[1])); return <circle key={i} cx={a[0] + (b[0] - a[0]) * t} cy={a[1] + (b[1] - a[1]) * t} r={3.1} />; })}
        </g>
      ))}</svg>
      {chart.stops.map((s) => {
        const [x, y] = at.get(s.id) as readonly [number, number];
        const place = { left: `${(100 * x) / W}%`, top: `${(100 * y) / H}%` };
        if (s.kind === "gate") return <span key={s.id} className="hb-at" style={place}>{drawn(s.kind, null, 26)}</span>;
        const foe = groups[s.group ?? ""]?.foes[0];
        return <To key={s.id} to={foe !== undefined && s.kind !== "fight" ? `e:${foe}` : `t:${s.kind}`} className="hb-at" style={place}>{foe === undefined ? drawn(s.kind, null, 26) : <span data-kind={s.kind}>{(groups[s.group ?? ""]?.foes ?? []).map((f, i) => <FoeShape key={i} id={f} w={s.kind === "boss" ? 74 : s.kind === "hard" ? 58 : 34} />)}</span>}</To>;
      })}
    </div>
  );
}

function Sample() {
  const [n, setN] = useState(0);
  const [act, setAct] = useState(1);
  const { chart } = useMemo(() => sample(book, act, 900 + n), [act, n]);
  return (
    <section className="hb-sample">
      <header><h2>{STOPS_SAY.sample}</h2><span className="hb-views">{ACTS.map((a, i) => <button key={a} type="button" aria-pressed={act === i + 1} onClick={() => setAct(i + 1)}>{a}</button>)}</span><button type="button" className="hb-press" onClick={() => setN(n + 1)}>{STOPS_SAY.another}</button></header>
      <div>
        <ChartOf chart={chart} />
        <div className="hb-legend">{STOPS.map((k) => <To key={k} to={`t:${k}`}><Picture e={entryAt.get(`t:${k}`)!} size={44} /><span><b>{STOP_NAMES[k]}</b><small>{COUNT(k)}</small></span></To>)}<p>{STOPS_SAY.reads}</p></div>
      </div>
    </section>
  );
}

const ALL_ACTS = ACTS.map((_, i) => i + 1);
function FarOf({ kind }: { readonly kind: Stop }) {
  const waters = useWaters(ALL_ACTS).flat();
  return waters.length < 24 ? <figure className="hb-far"><figcaption>{STOPS_SAY.drawing}</figcaption></figure> : <Far days={standing(waters, kind).days} label={STOPS_SAY.far} />;
}

export function StopsShelf() {
  return (
    <>
      <Sample />
      <div className="hb-stops">{STOPS.map((k) => (
        <section key={k}>
          <header><To to={`t:${k}`} quiet className="hb-stop-head"><Picture e={entryAt.get(`t:${k}`)!} size={62} /><span><b>{STOP_NAMES[k]}</b><small>{COUNT(k)}</small></span></To></header>
          <ul>{linesOf[k].map((l) => <li key={l}><Say text={l} own={`t:${k}`} /></li>)}</ul>
          <FarOf kind={k} />
        </section>
      ))}</div>
      <small className="hb-made">{STOPS_SAY.made(CHARTS * ACTS.length)}</small>
      <Signals />
    </>
  );
}

const openSignals = Object.keys(signals).filter((s) => signals[s]?.after === undefined);
const laterSignals = Object.keys(signals).filter((s) => signals[s]?.after !== undefined);
const Signals = () => (
  <section className="hb-signals">
    <h2>{STOPS_SAY.signals}</h2>
    <div>{openSignals.map((s) => <SignalLine key={s} id={s} />)}</div>
    {laterSignals.length > 0 && <Shut says={STOPS_SAY.shut.after}><div>{laterSignals.map((s) => <SignalLine key={s} id={s} />)}</div></Shut>}
  </section>
);
/** What gives something away stands behind a press that says what kind of thing it is. */
export const Shut = ({ says, children }: { readonly says: string; readonly children: React.ReactNode }) => <details className="hb-shut"><summary>{says}</summary>{children}</details>;

function Choices({ id }: { readonly id: string }) {
  const tale = taleOf(id);
  return (
    <ul className="hb-choices">{(signals[id]?.choices ?? []).map((c) => {
      const [price, gain] = [tongue.words(c.price), tongue.words(c.gain)], later = tale.later[c.id];
      return (
        <li key={c.id}>
          <b>{tale.choices[c.id]}</b>
          <dl><dt>{STOPS_SAY.costs}</dt><dd>{price === "" ? STOPS_SAY.nothing : <Say text={price} own={`u:${id}`} />}</dd><dt>{STOPS_SAY.gets}</dt><dd>{gain === "" ? STOPS_SAY.nothing : <Say text={gain} own={`u:${id}`} />}</dd></dl>
          {later !== undefined && <Shut says={STOPS_SAY.shut.later}><p><Say text={later} /></p></Shut>}
        </li>
      );
    })}</ul>
  );
}
const where = (id: string): string => { const acts = signals[id]?.acts; return acts === undefined ? STOPS_SAY.anywhere : STOPS_SAY.acts(acts.map((a) => ACT_NAMES[a - 1] ?? "")); };
const SignalLine = ({ id }: { readonly id: string }) => <article><To to={`u:${id}`} quiet className="hb-signal"><b>{nameOf(id)}</b><small>{where(id)}</small></To><Choices id={id} /></article>;

export function SignalPage({ id }: { readonly id: string }) {
  const tale = taleOf(id), after = signals[id]?.after;
  const page = (
    <article className="hb-page" data-kind="signal">
      <header><h1>{nameOf(id)}</h1><p>{after === undefined ? where(id) : STOPS_SAY.afterwards}</p></header>
      {tale.says !== "" && <blockquote>{tale.says}</blockquote>}
      <Choices id={id} />
    </article>
  );
  return after === undefined ? page : <Shut says={STOPS_SAY.shut.after}>{page}</Shut>;
}

export function StopPage({ kind }: { readonly kind: Stop }) {
  return (
    <article className="hb-page" data-kind="stop">
      <header className="hb-stop-page"><Picture e={entryAt.get(`t:${kind}`)!} size={120} /><div><h1>{STOP_NAMES[kind]}</h1><p>{COUNT(kind)}</p></div></header>
      <div className="hb-two">
        <ul className="hb-lines">{linesOf[kind].map((l) => <li key={l}><Say text={l} own={`t:${kind}`} /></li>)}</ul>
        <section><FarOf kind={kind} /><small className="hb-made">{STOPS_SAY.made(CHARTS * ACTS.length)}</small></section>
      </div>
      {kind === "graveyard" && <section><h2>{STOPS_SAY.lies}</h2><ul className="hb-salvage">{Object.entries(book.salvage).map(([id, x]) => <li key={id}><b>{nameOf(id)}</b><span><Say text={tongue.words(x.does)} /></span><small>{STOPS_SAY.wants(x.hands)}</small></li>)}</ul></section>}
      {kind === "signal" && <Signals />}
    </article>
  );
}
