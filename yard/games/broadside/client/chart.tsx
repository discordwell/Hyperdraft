// The chart of an act, seen whole: it is sailed from left to right, every stop is its picture, and pointing at one
// lights the ways there.

import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import { STOP_NAMES } from "../content/names.ts";
import { CHART_WORDS } from "../content/words.ts";
import type { Observation, SeenStop } from "../rules/observe.ts";
import type { StopKind } from "../rules/types.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useThing } from "../../../packages/shell/src/ui/Tip.tsx";
import { groupName } from "./engine.ts";
import { Picture, marksOf } from "./pictures.tsx";
import { STOP_INK, ink } from "./theme.ts";

type At = { readonly x: number; readonly y: number };

/**
 * Where each stop stands. Its row says how far along. A row starts spread over the height, then each stop is drawn
 * toward the ones it is joined to, as far as its neighbours leave room, so that the ways run level.
 */
function placesOf(stops: readonly SeenStop[], w: number, h: number, bossW: number, size: number): ReadonlyMap<string, At> {
  const large = h > 500;
  const left = large ? 56 : 34;
  const rows = [...new Set(stops.filter((s) => s.kind !== "boss").map((s) => s.row))].map((row) => stops.filter((s) => s.row === row).sort((a, b) => a.col - b.col));
  const step = (w - bossW - left) / rows.length;
  const y = new Map(rows.flatMap((row) => row.map((s, i) => [s.id, ((i + 0.5) / row.length) * h] as const)));
  y.set("boss", h / 2);
  const joined = new Map(stops.map((s) => [s.id, [...s.next, ...stops.filter((o) => o.next.includes(s.id)).map((o) => o.id)]]));
  const apart = Math.min(h / 4, size * (large ? 2.1 : 1.5));
  const [top, bottom] = [size * 0.95, h - size * 0.62];
  for (let round = 0; round < 24; round++) {
    for (const row of rows) {
      const want = row.map((s) => {
        const ends = joined.get(s.id) ?? [];
        const pull = ends.reduce((sum, id) => sum + (y.get(id) ?? 0), 0) / Math.max(1, ends.length);
        return (y.get(s.id) ?? 0) * 0.55 + pull * 0.45;
      });
      // Two that stand too near push each other apart, and none is pushed off the chart.
      for (let push = 0; push < 12; push++) {
        for (let i = 1; i < want.length; i++) {
          const near = apart - ((want[i] ?? 0) - (want[i - 1] ?? 0));
          if (near > 0) [want[i - 1], want[i]] = [(want[i - 1] ?? 0) - near / 2, (want[i] ?? 0) + near / 2];
        }
        want.forEach((at, i) => (want[i] = Math.min(bottom - (want.length - 1 - i) * apart, Math.max(top + i * apart, at))));
      }
      row.forEach((s, i) => y.set(s.id, want[i] ?? 0));
    }
  }
  return new Map(stops.map((s) => {
    const lean = ((s.row * 7 + s.col * 5) % 5) / 4 - 0.5;
    return [s.id, s.kind === "boss" ? { x: w - bossW / 2, y: h / 2 } : { x: left + (s.row + 0.5) * step + lean * step * 0.2, y: y.get(s.id) ?? 0 }];
  }));
}

/** The stops that can be come to from these, themselves included. */
function onFrom(stops: readonly SeenStop[], from: readonly string[]): Set<string> {
  const out = new Set(from);
  for (const s of stops) if (out.has(s.id)) for (const n of s.next) out.add(n);
  return out;
}

function saysOf(stop: SeenStop): string {
  const { pays } = stop;
  const list = pays === null ? [] : [CHART_WORDS.gold(pays.gold[0], pays.gold[1]), CHART_WORDS.cards(pays.cards), ...(pays.artifact ? [CHART_WORDS.artifact] : [])];
  const far = stop.been === "passed" ? ` ${CHART_WORDS.far}` : "";
  return `${CHART_WORDS.kinds[stop.kind]}${list.length > 0 ? ` ${CHART_WORDS.pays(list)}` : ""}${far}`;
}

/** The ground each kind's picture stands on: a kind is told by its shape as well as its colour. */
const GROUND: Readonly<Record<StopKind, ReactNode>> = {
  fight: <circle cx={32} cy={32} r={28} />,
  hard: <path d="M32 0L40 9L52 6L54 18L64 24L58 34L64 45L53 49L50 61L38 57L28 64L21 55L9 56L9 44L0 36L7 27L3 15L15 13L21 2Z" />,
  shop: <path d="M6 8H58V56H6Z" />,
  dock: <path d="M4 14H60V38C60 52 46 60 32 62C18 60 4 52 4 38Z" />,
  unknown: <circle cx={32} cy={32} r={28} strokeDasharray="7 6" />,
  find: <path d="M32 0L64 32L32 64L0 32Z" />,
  boss: <circle cx={32} cy={32} r={31} />,
};

function Stop(props: { readonly stop: SeenStop; readonly at: At; readonly size: number; readonly here: boolean; readonly live: boolean; readonly boss: string; readonly onLook: (id: string | null) => void }) {
  const { stop, at, here } = props;
  const size = stop.kind === "boss" ? props.size * 1.9 : props.size;
  const name = stop.kind === "boss" ? groupName(props.boss) : STOP_NAMES[stop.kind];
  const tip = useThing(null, { title: name, line: saysOf(stop) });
  const look = {
    ...tip,
    onPointerEnter: (e: React.PointerEvent<HTMLElement>) => (props.onLook(stop.id), tip.onPointerEnter(e)),
    onPointerLeave: (e: React.PointerEvent<HTMLElement>) => (props.onLook(null), tip.onPointerLeave(e)),
  };
  const open = stop.open && props.live;
  const drawn = (
    <svg viewBox="-3 -3 70 70" width={size} height={size} aria-hidden="true">
      <g className="bs-stop-ground">{GROUND[stop.kind]}</g>
      <g className="bs-stop-pic" transform={stop.kind === "find" ? "translate(17 16) scale(0.63)" : "translate(13 13) scale(0.79)"}>{marksOf(stop.kind)}</g>
    </svg>
  );
  const attrs = { "data-stop": stop.id, "data-kind": stop.kind, "data-been": stop.been, "data-here": String(here) };
  const style = { left: at.x - size / 2, top: at.y - size / 2, width: size, height: size, "--tone": ink(STOP_INK[stop.kind]) } as React.CSSProperties;
  return open ? (
    <ActionButton actionKey={`sail:${stop.id}`} className="bs-stop" attrs={{ ...attrs, "data-open": "true" }} style={style} tip={look}>{drawn}</ActionButton>
  ) : (
    <span className="bs-stop" {...attrs} style={style} role="img" aria-label={name} {...look}>{drawn}</span>
  );
}

export function Chart(props: { readonly obs: Observation; readonly w: number; readonly h: number; /** Stops can be sailed to from here. */ readonly live: boolean }) {
  const { obs, w, h } = props;
  const { stops, at: here, boss } = obs.chart;
  const [look, onLook] = useState<string | null>(null);
  const large = h > 500;
  const bossW = large ? 230 : 128;
  const size = large ? Math.min(80, (w - bossW) / 14) : 46;
  const spots = useMemo(() => placesOf(stops, w, h, bossW, size), [stops, w, h, bossW, size]);
  const spot = (id: string): At => spots.get(id) ?? { x: 0, y: 0 };
  const start: At = { x: large ? 24 : 16, y: h / 2 };
  const from = here === null ? stops.filter((s) => s.row === 0).map((s) => s.id) : [here];
  const reach = onFrom(stops, from);
  /** The stops on some way from here to the one pointed at. */
  const lit = look !== null && reach.has(look) ? new Set(stops.filter((s) => reach.has(s.id) && onFrom(stops, [s.id]).has(look)).map((s) => s.id)) : null;
  const taken = stops.filter((s) => s.been === "taken").sort((a, b) => a.row - b.row).map((s) => s.id);
  const way = (a: At, b: At): string => `M${a.x} ${a.y}C${a.x + (b.x - a.x) * 0.5} ${a.y} ${b.x - (b.x - a.x) * 0.5} ${b.y} ${b.x} ${b.y}`;
  const legs = [
    ...stops.filter((s) => s.row === 0).map((s) => ({ key: `>${s.id}`, a: start, b: spot(s.id), state: taken[0] === s.id ? "taken" : here !== null ? "passed" : lit?.has(s.id) === true ? "lit" : "ahead" })),
    ...stops.flatMap((s) => s.next.map((n) => {
      const i = taken.indexOf(s.id);
      const state = i >= 0 && taken[i + 1] === n ? "taken" : !reach.has(s.id) ? "passed" : lit?.has(s.id) === true && lit.has(n) ? "lit" : "ahead";
      return { key: `${s.id}>${n}`, a: spot(s.id), b: spot(n), state };
    })),
  ];
  const ship = here === null ? start : { x: spot(here).x, y: spot(here).y - size * 0.72 };
  const bossAt = spots.get("boss");
  return (
    <div className="bs-chart" data-large={large} style={{ width: w, height: h }}>
      <svg width={w} height={h} aria-hidden="true">
        {["passed", "ahead", "taken", "lit"].flatMap((state) => legs.filter((l) => l.state === state).map((l) => <path key={l.key} d={way(l.a, l.b)} data-state={state} />))}
        <circle cx={start.x} cy={start.y} r={large ? 9 : 6} className="bs-start" />
      </svg>
      {stops.map((s) => <Stop key={s.id} stop={s} at={spot(s.id)} size={size} here={s.id === here} live={props.live} boss={boss} onLook={onLook} />)}
      {bossAt !== undefined && <span className="bs-boss-name" style={{ left: w - bossW, width: bossW, top: bossAt.y + size * 1.02 }}>{groupName(boss)}</span>}
      <svg className="bs-ship" viewBox="0 0 60 30" width={large ? 56 : 36} height={large ? 28 : 18} style={{ left: ship.x, top: ship.y }} aria-hidden="true">
        <path d="M4 8H36C48 8 57 15 57 15C57 15 48 22 36 22H4C1 18 1 12 4 8Z" fill="currentColor" />
        <path d="M14 12H24V18H14ZM30 13H36V17H30Z" fill="var(--game-abyss)" />
      </svg>
    </div>
  );
}

const KINDS: readonly StopKind[] = ["fight", "hard", "unknown", "shop", "dock", "find"];

/** Which picture is which, for a page with room for it. */
export function Legend() {
  return (
    <ul className="bs-legend">
      {KINDS.map((kind) => <Key key={kind} kind={kind} />)}
    </ul>
  );
}

function Key({ kind }: { readonly kind: StopKind }) {
  const tip = useThing(null, { title: STOP_NAMES[kind], line: CHART_WORDS.kinds[kind] });
  return <li {...tip} style={{ color: ink(STOP_INK[kind]) }}><Picture name={kind} size={24} /><span>{STOP_NAMES[kind]}</span></li>;
}
