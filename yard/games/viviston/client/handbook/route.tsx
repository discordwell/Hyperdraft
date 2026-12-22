// Days and lights: she sets how many stops of each kind she means to make in every act, and sees how many days that
// takes, how many quarters of the city are still lit after each act, and where the siege tightens on the way.

import { useMemo, useState } from "react";
import { SIEGE, harderAt } from "../../rules/siege.ts";
import type { Made, Step } from "../../wiki/odds.ts";
import { ACTS, STOPS, entryAt } from "../../wiki/pages.ts";
import { STOP_NAMES, book } from "../../wiki/source.ts";
import { USUAL } from "../../wiki/usual.ts";
import { lying, trip } from "../../wiki/waters.ts";
import type { Water } from "../../wiki/waters.ts";
import { ODDS_SAY } from "../../wiki/words.ts";
import { Picture, Say, To, useWaters } from "./bits.tsx";

const { numbers } = book;
const KINDS = STOPS.filter((k): k is Made => k !== "boss");
type Plan = readonly Readonly<Record<Made, number>>[];
const count = (stops: readonly string[]): Readonly<Record<Made, number>> => Object.fromEntries(KINDS.map((k) => [k, stops.filter((s) => s === k).length])) as Record<Made, number>;
const usual: Plan = USUAL.map((a) => count(a.stops));
const most = (k: Made): number => numbers.stops[k] + (numbers.extra.includes(k) ? Math.min(1, numbers.more) : 0);
let kept: Plan = usual;

/** Charts a way is measured on, and how much of the quickest and the slowest is left out. */
const ON = 40, OUT = 0.1;
type Spent = { readonly days: readonly number[]; readonly extra: number };
function spent(waters: readonly Water[], stops: Readonly<Record<Made, number>>): Spent {
  const steps = KINDS.flatMap((kind) => Array.from({ length: stops[kind] }, (): Step => ({ kind })));
  const trips = waters.slice(0, ON).map((w) => trip(w, steps));
  return { days: trips.map((t) => t.days + stops.quiet * lying(1)), extra: trips.filter((t) => t.extra > 0).length / Math.max(1, trips.length) };
}
const at = (sorted: readonly number[], share: number): number => sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(share * (sorted.length - 1))))] ?? 0;

export function RouteShelf() {
  const [plan, setPlan] = useState(kept);
  const set = (p: Plan): void => { kept = p; setPlan(p); };
  const waters = useWaters(ACTS.map((_, i) => i + 1));
  const ready = waters.every((w) => w.length >= ON);
  const acts = plan.map((stops, i) => useSpent(ready ? (waters[i] as readonly Water[]) : null, stops));
  // The first chart of each act makes the first run, the second the second, and so on.
  const { lights } = numbers.start;
  const left = plan.map((_, i) => {
    const runs = Array.from({ length: ON }, (_, r) => acts.slice(0, i + 1).reduce((sum, a, k) => sum + (a?.days[(r * (2 * k + 1)) % ON] ?? 0), 0)).sort((a, b) => a - b);
    return { slow: Math.max(0, lights - at(runs, 1 - OUT)), mid: Math.max(0, lights - at(runs, 0.5)), quick: Math.max(0, lights - at(runs, OUT)) };
  });
  const actOf = (lamp: number): number => left.findIndex((l) => lamp > l.mid);
  return (
    <div className="hb-route">
      <header><h2>{ODDS_SAY.title}</h2><p>{ODDS_SAY.hint}</p><span className="hb-views"><button type="button" aria-pressed={plan === usual} onClick={() => set(usual)}>{ODDS_SAY.usual}</button><button type="button" aria-pressed={false} onClick={() => set(plan.map(() => count([])))}>{ODDS_SAY.none}</button></span></header>
      <div className="hb-scroll"><table>
        <thead><tr><th />{KINDS.map((k) => <th key={k}><To to={`t:${k}`}><Picture e={entryAt.get(`t:${k}`)!} size={44} /><span>{STOP_NAMES[k]}</span></To></th>)}<th>{ODDS_SAY.days}</th><th>{ODDS_SAY.left}</th><th>{ODDS_SAY.harder}</th></tr></thead>
        <tbody>{plan.map((stops, i) => {
          const days = [...(acts[i]?.days ?? [])].sort((a, b) => a - b), l = left[i] as (typeof left)[number];
          return (
            <tr key={ACTS[i]} data-act={i + 1}>
              <th>{ACTS[i]}</th>
              {KINDS.map((k) => {
                const step = (by: number): void => set(plan.map((p, j) => (j === i ? { ...p, [k]: p[k] + by } : p)));
                return <td key={k}><span className="hb-step"><button type="button" disabled={stops[k] === 0} aria-label={ODDS_SAY.less(STOP_NAMES[k])} onClick={() => step(-1)}>−</button><b>{stops[k]}</b><button type="button" disabled={stops[k] >= most(k)} aria-label={ODDS_SAY.more(STOP_NAMES[k])} onClick={() => step(1)}>+</button></span></td>;
              })}
              {ready ? <><td><b>{ODDS_SAY.range(at(days, OUT), at(days, 1 - OUT))}</b></td><td><b>{ODDS_SAY.range(l.slow, l.quick)}</b></td><td>{ODDS_SAY.plus(harderAt(l.quick), harderAt(l.slow))}</td></> : <td colSpan={3}>{ODDS_SAY.drawing}</td>}
            </tr>
          );
        })}</tbody>
      </table></div>
      <figure className="hb-lamps">
        <figcaption>{ODDS_SAY.city}{ready && <b>{ODDS_SAY.range(left.at(-1)?.slow ?? 0, left.at(-1)?.quick ?? 0)}</b>}</figcaption>
        <div>{Array.from({ length: lights }, (_, i) => lights - i).map((lamp) => <i key={lamp} data-act={ready ? actOf(lamp) + 1 : 0} />)}</div>
        <div className="hb-marks">{SIEGE.map((s) => <span key={s.lights} style={{ left: `${(100 * (lights - s.lights)) / lights}%` }}>{ODDS_SAY.mark(s.lights, s.harder)}</span>)}</div>
        <ul>{ACTS.map((a, i) => <li key={a}><i data-act={i + 1} />{a}</li>)}<li><i data-act={0} />{ODDS_SAY.still}</li></ul>
      </figure>
      <p><Say text={ODDS_SAY.dark(numbers.dark)} /></p>
      {ready && <ul>{acts.map((a, i) => (a !== null && a.extra > 0.02 ? <li key={ACTS[i]}>{ODDS_SAY.extra(a.extra, ACTS[i] ?? "")}</li> : null))}</ul>}
      <small className="hb-made">{ODDS_SAY.made(ON)}</small>
    </div>
  );
}
const useSpent = (waters: readonly Water[] | null, stops: Readonly<Record<Made, number>>): Spent | null => {
  const ready = waters !== null;
  return useMemo(() => (waters === null ? null : spent(waters, stops)), [ready, stops]);
};
