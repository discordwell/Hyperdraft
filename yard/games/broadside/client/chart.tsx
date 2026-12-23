// The map of a road, seen whole from high above: you drive from left to right, every stop is a road sign, and pointing at
// one lights the ways there. The streets, your ship and the boss are drawn by the place behind it (place/map.js); what is
// here is where they run, and the signs.

import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import { STOP_NAMES } from "../content/names.ts";
import { CHART_WORDS } from "../content/words.ts";
import type { Observation, SeenStop } from "../../../packages/run/src/observe.ts";
import type { StopKind } from "../../../packages/run/src/types.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useThing } from "../../../packages/shell/src/ui/Tip.tsx";
import { groupName } from "./engine.ts";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { marksOf } from "./pictures.tsx";
import { Place, groundOf, roadOf } from "./place.tsx";
import { ink } from "./theme.ts";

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
  // What a fight pays is told once: exactly here, in a word where only its kind is known.
  const says = list.length === 0 ? CHART_WORDS.kinds[stop.kind] : `${stop.kind === "hard" ? `${CHART_WORDS.tougher} ` : ""}${CHART_WORDS.pays(list)}`;
  return `${says}${far}`;
}

type Ink = Parameters<typeof ink>[0];

/** Each kind's road sign: told by its shape and its colour as well as by its picture. */
const SIGN: Readonly<Record<Exclude<StopKind, "boss">, { readonly shape: ReactNode; readonly paint: Ink; readonly pic: Ink; readonly line: Ink; readonly at?: string }>> = {
  fight: { shape: <circle cx={32} cy={32} r={27} />, paint: "paper", pic: "ink", line: "coral" },
  hard: { shape: <path d="M32 3L61 32L32 61L3 32Z" strokeLinejoin="round" />, paint: "gold", pic: "ink", line: "ink", at: "translate(15 14) scale(0.71)" },
  shop: { shape: <rect x={6} y={6} width={52} height={52} rx={7} />, paint: "sky", pic: "white", line: "white" },
  dock: { shape: <path d="M32 4C38 9 48 9 55 6C62 20 62 34 56 45C51 54 40 57 32 61C24 57 13 54 8 45C2 34 2 20 9 6C16 9 26 9 32 4Z" />, paint: "mint", pic: "white", line: "white" },
  unknown: { shape: <circle cx={32} cy={32} r={27} />, paint: "pink", pic: "white", line: "white" },
  find: { shape: <rect x={3} y={9} width={58} height={46} rx={6} />, paint: "brown", pic: "white", line: "white", at: "translate(16 15) scale(0.67)" },
};

export function Sign({ kind, size }: { readonly kind: StopKind; readonly size: number }) {
  if (kind === "boss") return null;
  const { shape, paint, pic, line, at = "translate(15 15) scale(0.71)" } = SIGN[kind];
  const [out, inner, wide] = kind === "fight" ? [13, 9, 9] : [9, 5, 2.4];
  return (
    <svg className="bs-sign" viewBox="-2 -2 68 68" width={size} height={size} aria-hidden="true">
      <g fill={ink("ink")} stroke={ink("ink")} strokeWidth={out - 6}>{shape}</g>
      <g fill={ink(paint)}>{shape}</g>
      <g fill="none" stroke={ink(line)} strokeWidth={wide} transform={`translate(32 32) scale(${1 - inner / 58}) translate(-32 -32)`}>{shape}</g>
      <g transform={at} style={{ color: ink(pic), "--cut": ink(paint) } as React.CSSProperties}>{marksOf(kind)}</g>
    </svg>
  );
}

function Stop(props: { readonly stop: SeenStop; readonly at: At; readonly size: number; readonly here: boolean; readonly live: boolean; readonly lit: boolean; readonly boss: string; readonly onLook: (id: string | null) => void }) {
  const { stop, at, here } = props;
  const size = stop.kind === "boss" ? props.size * 2.4 : props.size;
  const name = stop.kind === "boss" ? groupName(props.boss) : STOP_NAMES[stop.kind];
  const tip = useThing(null, { title: name, line: saysOf(stop) });
  const look = {
    ...tip,
    onPointerEnter: (e: React.PointerEvent<HTMLElement>) => (props.onLook(stop.id), tip.onPointerEnter(e)),
    // A finger leaves as soon as it lifts: what it lit stays lit until it points at something else.
    onPointerLeave: (e: React.PointerEvent<HTMLElement>) => (e.pointerType !== "touch" && props.onLook(null), tip.onPointerLeave(e)),
  };
  const attrs = { "data-stop": stop.id, "data-kind": stop.kind, "data-been": stop.been, "data-here": String(here), "data-lit": String(props.lit) };
  const style = { left: at.x - size / 2, top: at.y - size / 2, width: size, height: size } as React.CSSProperties;
  const drawn = <Sign kind={stop.kind} size={size} />;
  return stop.open && props.live ? (
    <ActionButton actionKey={`sail:${stop.id}`} className="bs-stop" attrs={{ ...attrs, "data-open": "true" }} style={style} tip={look}>{drawn}</ActionButton>
  ) : (
    <span className="bs-stop" {...attrs} style={style} role="img" aria-label={name} {...look}>{drawn}</span>
  );
}

/** A way between two stops: it leaves each of them along the road. */
function way(a: At, b: At, n = 14): At[] {
  const m = (a.x + b.x) / 2;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    return { x: u * u * u * a.x + 3 * u * u * t * m + 3 * u * t * t * m + t * t * t * b.x, y: (u * u * u + 3 * u * u * t) * a.y + (3 * u * t * t + t * t * t) * b.y };
  });
}

export function Chart(props: { readonly obs: Observation; readonly box: DesignBox; /** Where on the page it may lay its stops, and how far down the page its own parent begins. */ readonly room: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; readonly under: number; /** Stops can be driven to from here. */ readonly live: boolean }) {
  const { obs, box, room, live } = props;
  const { w, h } = room;
  const { stops, at: here, boss } = obs.chart;
  const [look, onLook] = useState<string | null>(null);
  const large = h > 500;
  const bossW = large ? 230 : 128;
  const size = large ? 64 : 46;
  const spots = useMemo(() => placesOf(stops, w, h, bossW, size), [stops, w, h, bossW, size]);
  const spot = (id: string): At => spots.get(id) ?? { x: 0, y: 0 };
  const start: At = { x: large ? 14 : 10, y: h / 2 };
  const from = here === null ? stops.filter((s) => s.row === 0).map((s) => s.id) : [here];
  const reach = onFrom(stops, from);
  /** The stops on some way from here to the one pointed at. */
  const lit = look !== null && look !== here && reach.has(look) ? new Set(stops.filter((s) => reach.has(s.id) && onFrom(stops, [s.id]).has(look)).map((s) => s.id)) : null;
  const taken = stops.filter((s) => s.been === "taken").sort((a, b) => a.row - b.row).map((s) => s.id);
  const bossAt = spots.get("boss") ?? start;
  const ground = (p: At): [number, number] => {
    const [x, z] = groundOf(box, "map", { x: p.x + room.x, y: p.y + room.y });
    return [Math.round(x * 100) / 100, Math.round(z * 100) / 100];
  };
  type State = "ahead" | "passed" | "taken" | "lit";
  const leg = (a: At, b: At, s: State): { p: [number, number][]; s: State } => ({ p: way(a, b).map(ground), s });
  const legs = [
    leg({ x: start.x - w, y: start.y }, start, "taken"),
    ...stops.filter((s) => s.row === 0).map((s) => leg(start, spot(s.id), taken[0] === s.id ? "taken" : here !== null ? "passed" : lit?.has(s.id) === true ? "lit" : "ahead")),
    ...stops.flatMap((s) => s.next.map((n) => {
      const i = taken.indexOf(s.id);
      return leg(spot(s.id), spot(n), i >= 0 && taken[i + 1] === n ? "taken" : !reach.has(s.id) ? "passed" : lit?.has(s.id) === true && lit.has(n) ? "lit" : "ahead");
    })),
    leg(bossAt, { x: w * 2, y: bossAt.y }, "passed"),
  ];
  const last = here === null ? null : taken.length > 1 ? spot(taken[taken.length - 2] ?? "") : start;
  const data = {
    legs,
    stops: stops.filter((s) => s.open && s.kind !== "boss").map((s) => { const [x, z] = ground(spot(s.id)); return { x, z, s: "open" }; }),
    here: [...ground(here === null ? start : spot(here)), 0],
    from: last === null || here === null ? null : way(last, spot(here)).map(ground),
    boss: ground(bossAt),
    over: here === "boss",
  };
  return (
    <div className="bs-chart" data-large={large} data-plotting={lit !== null} style={{ left: room.x, top: room.y - props.under, width: w, height: h }}>
      <Place box={box} name="map" road={roadOf(obs.act)} data={data} over={!live && props.under === 0} />
      {stops.map((s) => <Stop key={s.id} stop={s} at={spot(s.id)} size={size} here={s.id === here} live={live} lit={lit?.has(s.id) === true} boss={boss} onLook={onLook} />)}
      <span className="bs-boss-name" style={{ left: bossAt.x, top: bossAt.y + (large ? 84 : 46) }}><b>{groupName(boss)}</b></span>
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
  return <li {...tip}><Sign kind={kind} size={32} /><span>{STOP_NAMES[kind]}</span></li>;
}
