// Stops: what each kind gives, how many an act has, how far from the way in they stand; a chart to look at; and every
// signal with its choices.

import { Fragment, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { Chart, Rank, StopKind } from "../../rules/types.ts";
import { SHAPE } from "../../rules/chart.ts";
import { SHOWN, onWrecks, poolOf, rarities, showsOf } from "../../wiki/odds.ts";
import { ACTS, STOPS, entryAt, holdsBack, linesOf } from "../../wiki/pages.ts";
import type { Stop } from "../../wiki/pages.ts";
import { fromOf, outcomesOf, rootOf, signalWhere } from "../../wiki/signals.ts";
import { STOP_NAMES, besideLast, book, endOf, nameOf, signalName, taleOf, tongue } from "../../wiki/source.ts";
import { type Water, beside, sample, standing } from "../../wiki/waters.ts";
import { FOLLOWS_SAY, PARTS_SAY, PRESS, SHIPS_SAY, STOPS_SAY, oneIn, percents } from "../../wiki/words.ts";
import { Craft } from "../craft.tsx";
import { Grain } from "../card.tsx";
import { Mark } from "../marks.tsx";
import { CHARTS, Chance, Crew, Far, Picture, Say, To, stopMark, useWaters } from "./bits.tsx";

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
        const foe = groups[s.group ?? ""]?.foes[0], secret = foe !== undefined && holdsBack(foe) === "all";
        return <To key={s.id} to={foe !== undefined && s.kind !== "fight" ? `e:${foe}` : `t:${s.kind}`} className="hb-at" style={place}>{foe === undefined ? drawn(s.kind, null, 26) : secret ? <Mark name="gate" size={40} /> : <span data-kind={s.kind}>{(groups[s.group ?? ""]?.foes ?? []).filter((f) => !besideLast(f)).map((f, i) => <Craft key={i} id={f} w={s.kind === "boss" ? 74 : s.kind === "hard" ? 58 : 34} />)}</span>}</To>;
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
/** Fewer charts than this say too little. */
const ENOUGH = 24;
const RANKS: readonly string[] = ["fight", "hard", "boss"] satisfies readonly Rank[];
const fought = (k: Stop): k is Rank => RANKS.includes(k);

/** The share of common, uncommon and rare ones among the parts a kind of stop shows in an act; null where it shows none. A fight's are those of whoever stands on the charts. */
function sharesAt(kind: Stop, act: number, waters: readonly Water[]): readonly number[] | null {
  const { port, graveyard, rules } = book.numbers;
  const n = fought(kind)
    ? kind === "boss" && act === book.numbers.acts ? [] : waters.flatMap((w) => w.chart.stops.filter((s) => s.kind === kind).map((s) => onWrecks(book, s.group ?? ""))).reduce<readonly number[]>((x, y) => SHOWN.map((_, i) => (x[i] ?? 0) + (y[i] ?? 0)), [])
    : kind === "port" ? rarities(book, [poolOf(book, "port", act)], port.deals.part)
    : kind === "quiet" ? rarities(book, [poolOf(book, "quiet")], rules.grown)
    : kind === "graveyard" ? rarities(book, [poolOf(book, "graveyard", act)], graveyard.parts)
    : [];
  const all = n.reduce((x, y) => x + y, 0);
  return all === 0 ? null : n.map((x) => x / all);
}
function Shares({ kind }: { readonly kind: Stop }) {
  const waters = useWaters(ALL_ACTS);
  if (fought(kind) && waters.some((w) => w.length < ENOUGH / 2)) return null;
  const rows = ALL_ACTS.flatMap((a) => { const x = sharesAt(kind, a, waters[a - 1] ?? []); return x === null ? [] : [{ name: ACTS[a - 1] ?? "", says: percents(x) }]; });
  const same = rows.length === ACTS.length && rows.every((r) => r.says.join() === rows[0]?.says.join());
  if (rows.length === 0) return null;
  return (
    <table className="hb-shares">
      <caption>{STOPS_SAY.shares}</caption>
      <thead><tr><th />{SHOWN.map((r) => <th key={r} scope="col"><Grain rarity={r} />{PARTS_SAY.rarity[r]}</th>)}</tr></thead>
      <tbody>{(same ? [{ name: STOPS_SAY.everyAct, says: rows[0]?.says ?? [] }] : rows).map((r) => <tr key={r.name}><th scope="row">{r.name}</th>{r.says.map((x, i) => <td key={SHOWN[i]}>{x}</td>)}</tr>)}</tbody>
    </table>
  );
}

/** What else stands a single lane from a stop of this kind. An act has one way out, so that one is never beside itself. */
function Beside({ kind }: { readonly kind: Stop }) {
  const waters = useWaters(ALL_ACTS).flat();
  if (waters.length < ENOUGH) return null;
  const by = beside(waters, kind);
  return (
    <section>
      <h2>{STOPS_SAY.beside(STOPS_SAY.one[kind])}</h2>
      <ul className="hb-beside">{STOPS.filter((k) => k !== "boss" || kind !== "boss").map((k) => [k, by.get(k) ?? 0] as const).sort((a, b) => b[1] - a[1]).map(([k, p]) => <li key={k}><To to={`t:${k}`} className="hb-from-stop"><Mark name={stopMark(k)} size={24} /><b>{STOP_NAMES[k]}</b></To><Chance p={p} /></li>)}</ul>
      <small className="hb-made">{STOPS_SAY.besideSay(waters.length, STOPS_SAY.each[kind])}</small>
    </section>
  );
}

/** Who stands at the fights of this rank, act by act, and on how many charts. */
function Who({ rank }: { readonly rank: Rank }) {
  const waters = useWaters(ALL_ACTS);
  return (
    <section className="hb-who">
      <h2>{STOPS_SAY.who}</h2>
      {ACTS.map((act, i) => { const all = <ul>{Object.keys(groups).filter((g) => groups[g]?.act === i + 1 && groups[g]?.rank === rank).map((g) => {
          const on = waters[i] ?? [];
          return <li key={g}><Crew group={g} w={rank === "fight" ? 74 : 116} /><small>{on.length < ENOUGH / 2 ? STOPS_SAY.drawing : SHIPS_SAY.often(oneIn(standing(on, rank, g).share), act)}{groups[g]?.soft === true && ` ${SHIPS_SAY.soft}`}</small></li>;
        })}</ul>;
        return <Fragment key={act}><h3>{act}</h3>{i + 1 < ACTS.length ? all : <Shut keep what={rank === "boss" ? SHIPS_SAY.holdsLast(endOf(i + 1)) : SHIPS_SAY.shipsOf(act)}>{all}</Shut>}</Fragment>;
      })}
    </section>
  );
}
function FarOf({ kind }: { readonly kind: Stop }) {
  const waters = useWaters(ALL_ACTS).flat();
  return waters.length < ENOUGH ? <figure className="hb-far"><figcaption>{STOPS_SAY.drawing}</figcaption></figure> : <Far days={standing(waters, kind).days} label={STOPS_SAY.far} />;
}

export function StopsShelf() {
  return (
    <>
      <Sample />
      <div className="hb-stops">{STOPS.map((k) => (
        <section key={k}>
          <header><To to={`t:${k}`} quiet className="hb-stop-head"><Picture e={entryAt.get(`t:${k}`)!} size={62} /><span><b>{STOP_NAMES[k]}</b><small>{COUNT(k)}</small></span></To></header>
          <ul>{linesOf[k].map((l) => <li key={l}><Say text={l} own={`t:${k}`} /></li>)}</ul>
          <Shares kind={k} />
          <FarOf kind={k} />
        </section>
      ))}</div>
      <small className="hb-made">{STOPS_SAY.made(CHARTS * ACTS.length)}</small>
      <Signals />
    </>
  );
}

const openSignals = Object.keys(signals).filter((id) => rootOf(id) === id);
const pressed = new Set<string>();
/**
 * What gives something away stands behind a button that says what it will show, and once open, that it hides it again.
 * Until then it is not on the page at all, so that the browser's own search does not find it either.
 * `keep`: once pressed it stays open, on every page that has it; a name, where more than one shows the like.
 */
export function Shut({ what, keep = false, children }: { readonly what: string; readonly keep?: boolean | string; readonly children: ReactNode }) {
  const name = keep === true ? what : keep;
  const [open, setOpen] = useState(name !== false && pressed.has(name));
  const press = (): void => { setOpen(!open); if (name !== false) { if (open) pressed.delete(name); else pressed.add(name); } };
  return (
    <div className="hb-shut">
      <button type="button" aria-expanded={open} onClick={press}><svg viewBox="0 0 12 12" width={12} height={12} aria-hidden="true"><path d="M2.5 1L10.5 6L2.5 11Z" fill="currentColor" /></svg>{open ? PRESS.hide(what) : PRESS.show(what)}</button>
      {open && children}
    </div>
  );
}

const Notes = ({ of, own }: { readonly of: readonly string[]; readonly own: string }) => <>{of.map((m) => <small key={m}><Say text={m} own={own} /></small>)}</>;
/** Every choice, what it costs and gives, and under it the signal that follows, with its own choices. */
function Choices({ id }: { readonly id: string }) {
  return (
    <ul className="hb-choices">{outcomesOf(id).map(({ id: choice, label, price, dear, gain, more, said, follows }) => (
      <li key={choice}>
        <b>{label}</b>
        <dl>
          <dt>{STOPS_SAY.costs}</dt><dd>{price === "" ? STOPS_SAY.nothing : <Say text={price} own={`u:${id}`} />}<Notes of={dear} own={`u:${id}`} /></dd>
          <dt>{STOPS_SAY.gets}</dt><dd>{gain === "" ? follows.length > 0 ? STOPS_SAY.nothingYet : STOPS_SAY.nothing : <Say text={gain} own={`u:${id}`} />}<Notes of={more} own={`u:${id}`} />{said !== null && <q>{said}</q>}</dd>
          {follows.map((f) => <Fragment key={f.signal}><dt>{STOPS_SAY.follows}</dt><dd>{FOLLOWS_SAY.when(f.ifFirst)}: <To to={`u:${f.signal}`} quiet className="hb-word">{signalName(f.signal)}</To></dd></Fragment>)}
        </dl>
        {follows.map((f) => <div key={f.signal} className="hb-follows"><Story id={f.signal} /></div>)}
      </li>
    ))}</ul>
  );
}
const Story = ({ id }: { readonly id: string }) => { const { says } = taleOf(id); return <>{says !== "" && <blockquote>{says}</blockquote>}<Choices id={id} /></>; };
/** One press for all there is to say about a signal. What follows from one is open with it, on its own page too. */
const Whole = ({ id }: { readonly id: string }) => {
  const from = fromOf(id);
  return <Shut keep={rootOf(id)} what={STOPS_SAY.shut.signal}>{from !== null && <p><Say text={FOLLOWS_SAY.from(signalName(from.signal), from.orHome)} own={`u:${id}`} /></p>}<Story id={id} /></Shut>;
};

function Signals() {
  const [turns, setTurns] = useState(0), all = openSignals.every((id) => pressed.has(id));
  const every = (): void => { for (const id of openSignals) if (all) pressed.delete(id); else pressed.add(id); setTurns(turns + 1); };
  return (
    <section className="hb-signals">
      <header><h2>{STOPS_SAY.signals}</h2><button type="button" className="hb-press" onClick={every}>{all ? STOPS_SAY.everything.hide : STOPS_SAY.everything.show}</button></header>
      <div key={turns}>{openSignals.map((id) => <article key={id}><To to={`u:${id}`} quiet className="hb-signal"><b>{signalName(id)}</b><small>{signalWhere(id)}</small></To><Whole id={id} /></article>)}</div>
    </section>
  );
}

export function SignalPage({ id }: { readonly id: string }) {
  return (
    <article className="hb-page" data-kind="signal">
      <header><h1>{signalName(id)}</h1><p>{signalWhere(id)}</p></header>
      <Whole id={id} />
    </article>
  );
}

export function StopPage({ kind }: { readonly kind: Stop }) {
  return (
    <article className="hb-page" data-kind="stop">
      <header className="hb-stop-page"><Picture e={entryAt.get(`t:${kind}`)!} size={120} /><div><h1>{STOP_NAMES[kind]}</h1><p>{COUNT(kind)}</p></div></header>
      <div className="hb-two">
        <ul className="hb-lines">{linesOf[kind].map((l) => <li key={l}><Say text={l} own={`t:${kind}`} /></li>)}</ul>
        <section><Shares kind={kind} /><FarOf kind={kind} /><small className="hb-made">{STOPS_SAY.made(CHARTS * ACTS.length)}</small></section>
      </div>
      {fought(kind) && <Who rank={kind} />}
      <Beside kind={kind} />
      {kind === "graveyard" && <section><h2>{STOPS_SAY.lies}</h2><ul className="hb-salvage">{Object.entries(book.salvage).map(([id, x]) => <li key={id}><b>{nameOf(id)}</b><span><Say text={tongue.words(x.does)} /></span><small>{STOPS_SAY.wants(x.hands)}</small></li>)}</ul></section>}
      {kind === "signal" && <Signals />}
    </article>
  );
}
