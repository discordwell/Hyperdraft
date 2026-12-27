// The city plan: one act's map, drawn as the plan of its city (plans.ts) in cells: water, blocks of houses, and the
// streets. Every street drawn is a way and every way a street, so nothing else on it is a line. The stops are the
// shell's own (RunMap.tsx), stood where the plan says.

import { useMemo } from "react";
import type { ActionKey, MapFacts } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { usePointedStop, waysBy } from "../../../packages/shell/src/ui/map-ways.ts";
import { RunMap } from "../../../packages/shell/src/ui/RunMap.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { BUS, WAY } from "../content/words.ts";
import type { GroundFacts, Looks } from "./figure/index.tsx";
import { Ground, Him } from "./figure/index.tsx";
import type { Plan } from "./plans.ts";
import { PLANS, onPlan } from "./plans.ts";

type Pt = readonly [x: number, y: number];
const CELL = 10;
/** Steps a street is drawn in, and where along it it changes lanes. */
const STEPS = 20, TURNS = [0.3, 0.7] as const;

type Laid = { readonly at: (id: string) => Pt; readonly ways: readonly { readonly from: string; readonly to: string; readonly line: readonly Pt[] }[]; readonly water: string; readonly ground: GroundFacts };

/** A picture as low as a phone's has no room for a ring gone round: its road runs over the top of the city there. */
const LOW = 400, OVER_THE_TOP = [0.72, 0.5, 0.4, 0.4, 0.5, 0.72];

function lay(from: Plan, map: MapFacts, w: number, h: number, act: number, mown: readonly string[]): Laid {
  const plan = from.way === "ring" && h < LOW ? { ...from, way: OVER_THE_TOP } : from;
  const last = Math.max(...map.stops.map((s) => s.row ?? 0));
  const inRow = (row: number): number => map.stops.filter((s) => s.row === row).length;
  const place = new Map(map.stops.map((s) => [s.id, [(s.row ?? 0) / last, (s.col ?? 0) - (inRow(s.row ?? 0) - 1) / 2] as Pt]));
  // The lowest stop has its words under it: where they would leave the plan, all of it is drawn up a little.
  const lowest = Math.max(...[...place.values()].map(([u, v]) => onPlan(plan, u, v)[1])) * h, up = Math.min(1, (h - (h < LOW ? 46 : 84)) / lowest);
  const px = ([u, v]: Pt): Pt => (([x, y]) => [x * w, y * h * up] as const)(onPlan(plan, u, v));
  const ways = map.paths.map(([from, to]) => {
    const [[u0, v0], [u1, v1]] = [place.get(from)!, place.get(to)!];
    const line = Array.from({ length: STEPS + 1 }, (_, i): Pt => {
      const t = i / STEPS, over = Math.max(0, Math.min(1, (t - TURNS[0]) / (TURNS[1] - TURNS[0])));
      return px([u0 + (u1 - u0) * t, v0 + (v1 - v0) * over]);
    });
    return { from, to, line };
  });
  const [wide, high] = [Math.ceil(w / CELL), Math.ceil(h / CELL)];
  // No house stands on a street or under a stop.
  const kept = new Uint8Array(wide * high);
  const keep = ([x, y]: Pt, r: number): void => {
    for (let cy = Math.max(0, Math.floor((y - r) / CELL)); cy <= Math.min(high - 1, Math.floor((y + r) / CELL)); cy++)
      for (let cx = Math.max(0, Math.floor((x - r) / CELL)); cx <= Math.min(wide - 1, Math.floor((x + r) / CELL)); cx++) kept[cy * wide + cx] = 1;
  };
  for (const { line } of ways) for (const p of line) keep(p, 20);
  for (const s of map.stops) keep(px(place.get(s.id)!), 40);
  /** The cells one after another in a row as one bar. */
  const bars = (is: (cx: number, cy: number) => boolean): string => {
    let d = "";
    for (let cy = 0; cy < high; cy++) for (let cx = 0; cx < wide; cx++) {
      if (!is(cx, cy)) continue;
      const from = cx;
      while (cx + 1 < wide && is(cx + 1, cy)) cx++;
      d += `M${from * CELL} ${cy * CELL}h${(cx + 1 - from) * CELL}v${CELL}h-${(cx + 1 - from) * CELL}Z`;
    }
    return d;
  };
  const wet = (cx: number, cy: number): boolean => plan.wet(((cx + 0.5) * CELL) / w, ((cy + 0.5) * CELL) / h);
  const at = (id: string): Pt => px(place.get(id) ?? [0, 0]);
  return {
    at, ways, water: bars(wet),
    ground: { wide, high, block: plan.block, act, lawn: h < LOW ? [4, 3.5] : [8, 7], wet, kept: (cx, cy) => kept[cy * wide + cx] === 1, mown: mown.map((id) => (([x, y]) => [x / CELL, y / CELL] as const)(at(id))) },
  };
}

const d = (line: readonly Pt[]): string => `M${line.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`;

/**
 * What tells one kind of stop from another at a glance: a sign of its own shape, large, on a ground of its own. Whoever
 * is raided has a square ground, as a house has; where nobody is raided it is round.
 */
const GROUNDS: Readonly<Record<string, { readonly ground: string; readonly ink: string; readonly round?: true; readonly scale?: number }>> = {
  fight: { ground: "var(--game-slate)", ink: "var(--paper)" }, hard: { ground: "var(--game-plum)", ink: "var(--paper)", scale: 1.12 }, boss: { ground: "var(--ink)", ink: "var(--paper)", scale: 1.3 },
  shop: { ground: "var(--game-amber)", ink: "var(--ink)", round: true }, rest: { ground: "var(--game-moss)", ink: "var(--paper)", round: true }, unknown: { ground: "var(--paper)", ink: "var(--ink)", round: true },
};

/** The night bus, parked beside the stop it waits at. */
function Bus(props: { readonly x: number; readonly y: number; readonly size: number; readonly dim: boolean }) {
  const tip = useTip({ title: WAY.seam, line: BUS }, { focusable: false });
  return <span {...tip} role="img" aria-label={`${WAY.seam}. ${BUS}`} style={{ position: "absolute", left: props.x, top: props.y, background: "var(--paper)", color: "var(--ink)", border: "2px solid var(--ink)", borderRadius: 4, padding: 2, display: "grid", opacity: props.dim ? 0.35 : 1 }}><Glyph name="bus" size={props.size} /></span>;
}

export function CityPlan(props: { readonly map: MapFacts; readonly city: string; readonly open: Readonly<Record<string, ActionKey>>; readonly w: number; readonly h: number; readonly him: Looks; readonly act: number; /** The stops with a lawn that is mown. */ readonly mown: readonly string[]; readonly signs: (id: string) => { readonly hour: string; readonly what: string; readonly bus: boolean } }) {
  const { map, w } = props, phone = useForm() === "phone";
  // The key to the signs stands under the plan where there is no room for a word at every stop.
  const h = props.h - (phone ? 30 : 0);
  const shape = `${map.stops.map((s) => `${s.id}:${s.kind}`).join()} ${map.paths.join()}`;
  const laid = useMemo(() => lay(PLANS[props.city]!, map, w, h, props.act, props.mown), [props.city, shape, w, h, props.act, props.mown.join()]);
  const [pointed, points] = usePointedStop(), by = pointed === null ? null : waysBy(map, pointed);
  const been = new Map(map.stops.map((s) => [s.id, s.been])), next = new Set(map.next ?? []);
  const look = (from: string, to: string): { readonly ink: string; readonly w: number; readonly dim: number; readonly dash?: string } => {
    const goes = by?.road(from, to) ?? null, taken = been.get(from) === "taken" && been.get(to) === "taken";
    if (goes === "there") return { ink: "var(--hot)", w: 13, dim: 1 };
    if (taken) return { ink: "var(--ink)", w: 9, dim: 1 };
    if (by !== null) return { ink: "var(--paper)", w: 9, dim: goes === "on" ? 1 : 0.25 };
    if (from === map.at && next.has(to)) return { ink: "var(--hot)", w: 11, dim: 1 };
    if (been.get(from) !== undefined || been.get(to) !== undefined) return { ink: "var(--paper)", w: 5, dim: 0.35 };
    return { ink: "var(--paper)", w: 9, dim: 1 };
  };
  // A stop with somebody in it goes by the name of the house; the kit then says what kind of stop it is, and who is there.
  const who = Object.fromEntries(map.stops.filter((s) => s.kind === "fight" || s.kind === "hard" || s.kind === "boss").map((s) => [s.id, { name: props.signs(s.id).what, head: () => null }]));
  const size = phone ? 38 : 66, him = phone ? 56 : 84, wide = Math.min(160, (w / (Math.max(...map.stops.map((s) => s.row ?? 0)) + 1)) * 0.98), here = map.at === null ? null : laid.at(map.at!);
  return (
    <div {...points} style={{ position: "relative", width: w, height: props.h }}>
      <Ground ground={laid.ground} cell={CELL} w={w} h={h} />
      <svg aria-hidden="true" width={w} height={h} style={{ position: "absolute", inset: 0 }} shapeRendering="crispEdges">
        <defs><clipPath id="wet"><path d={laid.water} /></clipPath></defs>
        {/* A street over water is a bridge: it has rails. */}
        <g clipPath="url(#wet)" fill="none" stroke="var(--ink)" strokeWidth={24}>{laid.ways.map((x) => <path key={`${x.from}>${x.to}`} d={d(x.line)} />)}</g>
      </svg>
      <svg aria-hidden="true" width={w} height={h} style={{ position: "absolute", inset: 0 }} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {laid.ways.map((x) => <path key={`${x.from}>${x.to}`} d={d(x.line)} stroke="var(--game-kerb)" strokeWidth={16} />)}
        {laid.ways.map((x) => ((l) => <path key={`${x.from}>${x.to}`} d={d(x.line)} stroke={l.ink} strokeWidth={l.w} opacity={l.dim} />)(look(x.from, x.to)))}
      </svg>
      <RunMap
        map={map} open={props.open} w={w} h={props.h} direction={WAY.runs} legend={phone} here="" who={who} style={{ position: "absolute", inset: 0 }}
        drawn={{
          at: (id) => (([x, y]) => ({ x, y }))(laid.at(id)), size, glyph: 0.66,
          look: (s, how) => ((of) => ({
            borderRadius: of.round ? "50%" : 5, background: of.ground, color: of.ink, transform: of.scale === undefined ? undefined : `scale(${of.scale})`,
            border: how.open ? `${phone ? 4 : 6}px solid var(--hot)` : `3px solid ${s.been === "taken" ? "var(--ink)" : "var(--paper)"}`, boxShadow: how.open ? "0 0 0 3px var(--paper)" : "0 0 0 2px var(--ink)",
            ...(s.been !== undefined && s.id !== map.at ? { filter: "grayscale(1) brightness(.62)" } : {}),
            opacity: s.been !== undefined ? 1 : by !== null && s.id !== pointed && s.id !== map.at && !by.there.has(s.id) && !by.on.has(s.id) ? 0.35 : 1,
          }))(GROUNDS[s.kind] ?? GROUNDS["fight"]!),
        }}
      />
      {map.stops.filter((s) => !phone || !map.stops.some((o) => o.row === s.row && laid.at(o.id)[1] > laid.at(s.id)[1])).map((s) => (([x, y], sign) => (
        <span key={s.id} aria-hidden="true" style={{ position: "absolute", left: Math.max(2, Math.min(w - wide - 2, x - wide / 2)), width: wide, top: y + size / 2 + (s.kind === "boss" ? size * 0.15 : 0) + 7, textAlign: "center", fontSize: phone ? 13 : 16, lineHeight: 1.15, pointerEvents: "none", opacity: s.been === "passed" && !phone ? 0.35 : 1 }}>
          <span style={{ background: "var(--game-kerb)", color: "var(--paper)", padding: "1px 6px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}><b>{sign.hour}</b>{!phone && ` ${sign.what}`}</span>
        </span>
      ))(laid.at(s.id), props.signs(s.id)))}
      {map.stops.filter((s) => props.signs(s.id).bus).map((s) => (([x, y]) => <Bus key={s.id} x={x + size / 2 + 2} y={y - 19} size={phone ? 20 : 32} dim={s.been === "passed"} />)(laid.at(s.id)))}
      {here !== null && <Him {...props.him} sign={false} h={him} dot={phone ? 1 : 1.5} style={{ position: "absolute", left: Math.max(0, here[0] - size / 2 - him * 0.52), top: here[1] + size / 2 - him, pointerEvents: "none" }} />}
    </div>
  );
}
