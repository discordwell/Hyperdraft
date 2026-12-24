// Odds: he lays his way, stop by stop, and reads off what it brings. For every part and person the chance to have seen it
// and to have been able to take it, after each stop; and what the way costs, in days, in lights and in harder shots.

import type { ReactNode } from "react";
import { Fragment, useDeferredValue, useMemo, useState } from "react";
import { SIEGE, harderAt } from "../../rules/siege.ts";
import type { Rank } from "../../rules/types.ts";
import type { Chance as Odds, Made, Means, Route, Step } from "../../wiki/odds.ts";
import { groupsOf, howMany, lockedIn, reckon, roll, turnsOf } from "../../wiki/odds.ts";
import { ACTS, STOPS, entryAt, groupName, rests } from "../../wiki/pages.ts";
import { STOP_NAMES, book, endOf, nameOf } from "../../wiki/source.ts";
import { CHECKED, USUAL } from "../../wiki/usual.ts";
import type { Water } from "../../wiki/waters.ts";
import { lying, standing, trip } from "../../wiki/waters.ts";
import { ODDS_SAY, percent } from "../../wiki/words.ts";
import { Craft } from "../craft.tsx";
import { Chance, Picture, Say, To, bare, useWaters } from "./bits.tsx";
import { Shut } from "./stops.tsx";

const { numbers } = book;
const KINDS = STOPS.filter((k): k is Made => k !== "boss");
const most = (k: Made): number => numbers.stops[k] + (numbers.extra.includes(k) ? Math.min(1, numbers.more) : 0);
const rankOf = (k: Made): Rank | null => (k === "fight" || k === "hard" ? k : null);
const usual: Route = USUAL.map((a) => a.stops.flatMap((kind): Step[] => (kind === "boss" ? [] : [{ kind }])));
const empty: Route = usual.map(() => []);

// ---------------------------------------------------------------------------
// What he laid out, kept while other pages are open and when he comes back.

type Laid = { readonly way: Route; readonly pins: readonly string[]; readonly means: Means };
const FIRST: Laid = { way: usual, pins: [], means: { held: 1, containers: numbers.start.containers } };
const KEPT = "look-viviston-wiki-way";
/** What was kept, as far as the game still has it. */
function read(): Laid {
  try {
    const x = JSON.parse(localStorage.getItem(KEPT) ?? "null") as Laid | null;
    if (x === null || x.way.length !== usual.length) return FIRST;
    const way = x.way.map((steps, i) => steps.filter((s) => KINDS.includes(s.kind)).map((s): Step => ({ kind: s.kind, ...(s.group !== undefined && book.groups[s.group]?.act === i + 1 ? { group: s.group } : {}), ...(s.grow === undefined ? {} : { grow: s.grow }) })));
    return { way, pins: x.pins.filter((id) => id in book.cards || id in book.people), means: { held: x.means.held, containers: x.means.containers } };
  } catch { return FIRST; }
}
let kept: Laid | null = null;

// ---------------------------------------------------------------------------
// Days.

/** Charts a way is measured on, and how much of the quickest and the slowest is left out. */
const ON = 40, OUT = 0.1;
type Spent = { readonly days: readonly number[]; readonly extra: number };
function spent(waters: readonly Water[], steps: readonly Step[]): Spent {
  const trips = waters.slice(0, ON).map((w) => trip(w, steps)), still = steps.reduce((n, s) => n + (s.kind === "quiet" ? lying(s.grow ?? 1) : 0), 0);
  return { days: trips.map((t) => t.days + still), extra: trips.filter((t) => t.extra > 0).length / Math.max(1, trips.length) };
}
const at = (sorted: readonly number[], share: number): number => sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(share * (sorted.length - 1))))] ?? 0;
const useSpent = (waters: readonly Water[] | null, steps: readonly Step[]): Spent | null => {
  const ready = waters !== null;
  return useMemo(() => (waters === null ? null : spent(waters, steps)), [ready, steps]);
};

// ---------------------------------------------------------------------------

/** People a ship holds: their odds would tell which. */
const LOCKED: ReadonlySet<string> = new Set(Object.keys(book.groups).flatMap((g) => lockedIn(book, g) ?? []));
const pageOf = (id: string): string => `${id in book.cards ? "c" : "r"}:${id}`;
type As = keyof typeof ODDS_SAY.as;
type Spot = { readonly act: number; readonly i: number };

const StopPic = ({ step, size }: { readonly step: Step | { readonly kind: "boss" }; readonly size: number }) => {
  const lead = "group" in step && step.group !== undefined ? book.groups[step.group]?.foes[0] : undefined;
  return lead === undefined ? <Picture e={entryAt(`t:${step.kind}`)!} size={size} /> : <Craft id={lead} w={size * 1.25} />;
};
const Steps = ({ n, least, top, set }: { readonly n: number; readonly least: number; readonly top: number; readonly set: (n: number) => void }) => (
  <span className="hb-step"><button type="button" disabled={n <= least} aria-label={ODDS_SAY.less} onClick={() => set(n - 1)}>−</button><b>{n}</b><button type="button" disabled={n >= top} aria-label={ODDS_SAY.more} onClick={() => set(n + 1)}>+</button></span>
);

/** The stop he pressed, or the one he adds: what it is, who stands there, and where in the act it comes. */
function Editor({ way, spot, set, go, waters }: { readonly way: Route; readonly spot: Spot; readonly set: (way: Route) => void; readonly go: (spot: Spot | null) => void; readonly waters: readonly Water[] }) {
  const steps = way[spot.act] ?? [], step = steps[spot.i], act = ACTS[spot.act] ?? "", rank = step === undefined ? null : rankOf(step.kind);
  const put = (to: readonly Step[]): void => set(way.map((s, i) => (i === spot.act ? to : s)));
  const change = (to: Step): void => put(step === undefined ? [...steps, to] : steps.map((s, i) => (i === spot.i ? to : s)));
  const move = (by: number): void => { const to = [...steps], [x] = to.splice(spot.i, 1); if (x !== undefined) to.splice(spot.i + by, 0, x); put(to); go({ ...spot, i: spot.i + by }); };
  const taken = steps.flatMap((s, i) => (s.group === undefined || i === spot.i ? [] : [s.group]));
  return (
    <div className="hb-edit">
      <h3>{step === undefined ? ODDS_SAY.next(act) : ODDS_SAY.stop(spot.i + 1, act)}</h3>
      <span className="hb-kinds">{KINDS.map((k) => {
        const full = step?.kind !== k && steps.filter((s) => s.kind === k).length >= most(k);
        return <button key={k} type="button" aria-pressed={step?.kind === k} disabled={full} title={full ? ODDS_SAY.full : undefined} onClick={() => { if (step?.kind !== k) change({ kind: k }); }}><StopPic step={{ kind: k }} size={34} />{STOP_NAMES[k]}</button>;
      })}</span>
      {step !== undefined && rank !== null && <select aria-label={ODDS_SAY.who} value={step.group ?? ""} onChange={(e) => change({ kind: step.kind, ...(e.currentTarget.value === "" ? {} : { group: e.currentTarget.value }) })}><option value="">{ODDS_SAY.any}</option>{groupsOf(book, spot.act + 1, rank).filter((g) => !taken.includes(g)).map((g) => <option key={g} value={g}>{groupName(g)}</option>)}</select>}
      {step?.group !== undefined && rank !== null && waters.length >= ON && <small>{ODDS_SAY.there(standing(waters, rank, step.group).share, act)}</small>}
      {step?.kind === "quiet" && <label>{ODDS_SAY.grown}<Steps n={step.grow ?? 1} least={0} top={4} set={(grow) => change({ kind: "quiet", grow })} /></label>}
      {step !== undefined && <span className="hb-views">
        <button type="button" disabled={spot.i === 0} onClick={() => move(-1)}>{ODDS_SAY.earlier}</button><button type="button" disabled={spot.i >= steps.length - 1} onClick={() => move(1)}>{ODDS_SAY.later}</button>
        <button type="button" onClick={() => { put(steps.filter((_, i) => i !== spot.i)); go(null); }}>{ODDS_SAY.out}</button>
      </span>}
      <span className="hb-views"><button type="button" onClick={() => go(null)}>{ODDS_SAY.whole}</button></span>
    </div>
  );
}

/** Those he follows: a row each, a column for every stop, with the stops of the way over them. */
function Followed({ pins, odds, way, upto, drop }: { readonly pins: readonly string[]; readonly odds: ReadonlyMap<string, Odds>; readonly way: Route; readonly upto: number; readonly drop: (id: string) => void }) {
  const turns = turnsOf(way), last = turns.length - 1;
  const begins = (k: number): true | undefined => (k > 0 && turns[k]?.act !== turns[k - 1]?.act ? true : undefined);
  const steps: readonly Step[] = way.flatMap((s) => [...s, { kind: "boss" } as unknown as Step]);
  return (
    <div className="hb-scroll"><table className="hb-rise">
      <thead><tr><th />{turns.slice(0, last).map((_, k) => <th key={k} data-begins={begins(k)} data-on={k === upto || undefined}><StopPic step={steps[k] as Step} size={26} /></th>)}</tr></thead>
      {pins.map((id) => {
        const c = odds.get(id), of = (as: As, k: number): number => c?.[as][k] ?? 0, cells = turns.slice(0, last);
        return (
          <tbody key={id}>
            <tr><th rowSpan={3}><span><button type="button" className="hb-ring" aria-pressed="true" aria-label={ODDS_SAY.follow} onClick={() => drop(id)} /><To to={pageOf(id)}><Picture e={entryAt(pageOf(id))!} size={46} /><b>{nameOf(id)}</b></To></span></th>
              {cells.map((_, k) => <td key={k} data-begins={begins(k)} data-past={k > upto || undefined} aria-hidden="true"><i><i style={{ height: `${100 * of("seen", k)}%` }} /><i style={{ height: `${100 * of("able", k)}%` }} /></i></td>)}</tr>
            {(["seen", "able"] as const).map((as) => <tr key={as} data-as={as} aria-label={ODDS_SAY.as[as]}>{cells.map((_, k) => <td key={k} data-begins={begins(k)} data-past={k > upto || undefined}>{percent(of(as, k)).replace("%", "")}</td>)}</tr>)}
          </tbody>
        );
      })}
    </table></div>
  );
}

/** Rolled runs behind "all of these" and "how many of these". */
const ROLLS = 3000;

export function RouteShelf() {
  const [laid, setLaid] = useState(() => (kept ??= read()));
  const keep = (more: Partial<Laid>): void => { kept = { ...laid, ...more }; setLaid(kept); try { localStorage.setItem(KEPT, JSON.stringify(kept)); } catch { /* A page without a store keeps it while it is open. */ } };
  const { way, pins, means } = laid;
  const [spot, setSpot] = useState<Spot | null>(null);
  const [kind, setKind] = useState<"part" | "person">("part");
  const [as, setAs] = useState<As>("seen");
  const setWay = (to: Route): void => keep({ way: to });
  const pin = (id: string): void => keep({ pins: pins.includes(id) ? pins.filter((p) => p !== id) : [...pins, id] });

  const waters = useWaters(ACTS.map((_, i) => i + 1));
  const ready = waters.every((w) => w.length >= ON);
  const acts = way.map((steps, i) => useSpent(ready ? (waters[i] as readonly Water[]) : null, steps));
  // The first chart of each act makes the first run, the second the second, and so on.
  const { lights } = numbers.start;
  const left = way.map((_, i) => {
    const runs = Array.from({ length: ON }, (_, r) => acts.slice(0, i + 1).reduce((sum, a, k) => sum + (a?.days[(r * (2 * k + 1)) % ON] ?? 0), 0)).sort((a, b) => a - b);
    return { slow: Math.max(0, lights - at(runs, 1 - OUT)), mid: Math.max(0, lights - at(runs, 0.5)), quick: Math.max(0, lights - at(runs, OUT)) };
  });
  const actOf = (lamp: number): number => left.findIndex((l) => lamp > l.mid);

  const [slowWay, slowMeans, slowPins] = [useDeferredValue(way), useDeferredValue(means), useDeferredValue(pins)];
  const odds = useMemo(() => reckon(book, slowWay, slowMeans), [slowWay, slowMeans]);
  const end = turnsOf(slowWay).length - 1;
  const picked = spot !== null && spot.i < (way[spot.act]?.length ?? 0) ? spot : null;
  const upto = picked === null ? end - 1 : Math.min(end, slowWay.slice(0, picked.act).reduce((n, s) => n + s.length + 1, 0) + picked.i);
  const then = ODDS_SAY.upto(picked === null ? null : ODDS_SAY.stop(picked.i + 1, ACTS[picked.act] ?? ""));
  const together = useMemo(() => (slowPins.length < 2 ? null : roll(book, slowWay, slowMeans, ROLLS)), [slowWay, slowMeans, slowPins.length < 2]);
  const many = together === null ? null : howMany(together, slowPins, as === "able", upto);

  const chance = (id: string): number => odds.get(id)?.[as][upto] ?? 0;
  const all = [...odds.keys()].filter((id) => entryAt(pageOf(id))?.later === false && !rests(id) && (kind === "part") === (id in book.cards)).sort((a, b) => chance(b) - chance(a) || nameOf(a).localeCompare(nameOf(b)));
  const open = all.filter((id) => !LOCKED.has(id)), locked = all.filter((id) => LOCKED.has(id));
  const row = (id: string): ReactNode => <li key={id}><button type="button" className="hb-ring" aria-pressed={pins.includes(id)} aria-label={`${ODDS_SAY.follow}: ${nameOf(id)}`} onClick={() => pin(id)} /><To to={pageOf(id)}><Picture e={entryAt(pageOf(id))!} size={40} /><b>{nameOf(id)}</b></To><Chance p={chance(id)} /></li>;
  const none = open.filter((id) => chance(id) <= 0);

  return (
    <div className="hb-route">
      <header><h2>{ODDS_SAY.title}</h2><p>{ODDS_SAY.hint}</p><span className="hb-views"><button type="button" aria-pressed={way === usual} onClick={() => { setSpot(null); setWay(usual); }}>{ODDS_SAY.usual}</button><button type="button" onClick={() => { setSpot({ act: 0, i: 0 }); setWay(empty); }}>{ODDS_SAY.none}</button></span></header>
      <div className="hb-way">{way.map((steps, i) => {
        const days = [...(acts[i]?.days ?? [])].sort((a, b) => a - b), l = left[i] as (typeof left)[number], name = ACTS[i] ?? "";
        const on = (k: number): boolean => spot?.act === i && spot.i === k;
        return (
          <section key={name} data-act={i + 1}>
            <h3>{name}</h3>
            <ol>
              {steps.map((s, k) => <li key={k}><button type="button" aria-pressed={on(k)} aria-label={`${ODDS_SAY.stop(k + 1, name)}: ${STOP_NAMES[s.kind]}`} title={s.group === undefined ? STOP_NAMES[s.kind] : groupName(s.group)} onClick={() => setSpot(on(k) ? null : { act: i, i: k })}><StopPic step={s} size={38} /><small>{k + 1}</small></button></li>)}
              <li><button type="button" className="hb-more" aria-pressed={on(steps.length)} aria-label={ODDS_SAY.add(name)} title={ODDS_SAY.add(name)} onClick={() => setSpot(on(steps.length) ? null : { act: i, i: steps.length })}>+</button></li>
              <li className="hb-way-out" title={endOf(i + 1)}><StopPic step={{ kind: "boss" }} size={46} /></li>
            </ol>
            <dl>{ready ? <>
              <div><dt>{ODDS_SAY.days}</dt><dd>{ODDS_SAY.range(at(days, OUT), at(days, 1 - OUT))}</dd></div><div><dt>{ODDS_SAY.left}</dt><dd>{ODDS_SAY.range(l.slow, l.quick)}</dd></div><div><dt>{ODDS_SAY.harder}</dt><dd>{ODDS_SAY.plus(harderAt(l.quick), harderAt(l.slow))}</dd></div>
            </> : <div><dt>{ODDS_SAY.drawing}</dt></div>}</dl>
            {steps[0]?.kind === "hard" && <p>{ODDS_SAY.hardFirst}</p>}
            {i === ACTS.length - 1 && <p>{ODDS_SAY.relit(numbers.relights)}</p>}
          </section>
        );
      })}</div>
      {spot !== null && <Editor way={way} spot={spot} set={setWay} go={setSpot} waters={waters[spot.act] ?? []} />}

      <section className="hb-follow">
        <header><h2>{ODDS_SAY.followed}</h2>{pins.length > 0 && <ul className="hb-key"><li data-as="seen"><i />{ODDS_SAY.as.seen}</li><li data-as="able"><i />{ODDS_SAY.as.able}</li></ul>}</header>
        {pins.length === 0 ? <p>{ODDS_SAY.nobody}</p> : <Followed pins={pins} odds={odds} way={slowWay} upto={upto} drop={pin} />}
        {many !== null && <dl className="hb-many"><dt>{then}, {ODDS_SAY.as[as].toLowerCase()}</dt>{([[ODDS_SAY.all(slowPins.length), many.at(-1) ?? 0], [ODDS_SAY.some, 1 - (many[0] ?? 0)], ...many.slice(0, -1).map((p, n) => [ODDS_SAY.many(n), p] as const)] as const).map(([name, p]) => <div key={name}><dt>{name}</dt><dd><Chance p={p} /></dd></div>)}</dl>}
      </section>

      <section className="hb-brings">
        <header><h2>{ODDS_SAY.shows}</h2><p>{then}</p></header>
        <div className="hb-sift">
          <fieldset aria-label={ODDS_SAY.shows}>{(["part", "person"] as const).map((k) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>{ODDS_SAY.kinds[k]}</button>)}</fieldset>
          <fieldset aria-label={ODDS_SAY.means}>{(["seen", "able"] as const).map((k) => <button key={k} type="button" aria-pressed={as === k} onClick={() => setAs(k)}>{ODDS_SAY.as[k]}</button>)}</fieldset>
          <label>{ODDS_SAY.held}<select value={means.held} onChange={(e) => keep({ means: { ...means, held: Number(e.currentTarget.value) } })}>{ODDS_SAY.holds.map(([x, name]) => <option key={x} value={x}>{name}</option>)}</select></label>
          <label>{ODDS_SAY.pays}<Steps n={means.containers} least={0} top={numbers.start.racks} set={(containers) => keep({ means: { ...means, containers } })} /></label>
          <small>{ODDS_SAY.means}</small>
        </div>
        <ul>{open.filter((id) => chance(id) > 0).map(row)}</ul>
        {none.length > 0 && <p className="hb-never">{ODDS_SAY.never} {none.map((id, i) => <Fragment key={id}>{i > 0 && ", "}<To to={pageOf(id)} className="hb-word">{nameOf(id)}</To></Fragment>)}.</p>}
        {locked.length > 0 && <Shut what={ODDS_SAY.locked}><ul>{locked.map(row)}</ul></Shut>}
        <small className="hb-made">{ODDS_SAY.sums(CHECKED.runs, CHECKED.points)} {ODDS_SAY.follows}</small>
      </section>

      <figure className="hb-lamps">
        <figcaption>{ODDS_SAY.city}{ready && <b>{ODDS_SAY.range(left.at(-1)?.slow ?? 0, left.at(-1)?.quick ?? 0)}</b>}</figcaption>
        <div>{Array.from({ length: lights }, (_, i) => lights - i).map((lamp) => <i key={lamp} data-act={ready ? actOf(lamp) + 1 : 0} />)}</div>
        <div className="hb-marks">{SIEGE.map((s) => <span key={s.lights} style={{ left: `${(100 * (lights - s.lights)) / lights}%` }}>{ODDS_SAY.mark(s.lights, s.harder)}</span>)}</div>
        <ul>{ACTS.map((a, i) => <li key={a}><i data-act={i + 1} />{a}</li>)}<li><i data-act={0} />{ODDS_SAY.still}</li><li>{ODDS_SAY.adds(SIEGE[0]?.harder ?? 1)}</li></ul>
      </figure>
      <p><Say text={ODDS_SAY.dark(numbers.dark, numbers.relights)} /></p>
      {ready && <ul>{acts.map((a, i) => (a !== null && a.extra > 0.02 ? <li key={ACTS[i]}>{ODDS_SAY.extra(a.extra, ACTS[i] ?? "")}</li> : null))}</ul>}
      <small className="hb-made">{ODDS_SAY.made(ON)}</small>
    </div>
  );
}
