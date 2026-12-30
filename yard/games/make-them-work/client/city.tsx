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
import { PARTNER } from "../content/who.ts";
import { BUS, STOPS, WAY } from "../content/words.ts";
import type { GroundFacts, Looks } from "./figure/index.tsx";
import { Ground, Him } from "./figure/index.tsx";
import type { Plan, Room } from "./plans.ts";
import { PLANS, onPlan, roomy } from "./plans.ts";

type Pt = readonly [x: number, y: number];
const CELL = 10;
/** Steps a street is drawn in, and where along it it changes lanes. */
const STEPS = 20, TURNS = [0.3, 0.7] as const;
/** Where else it may: a road ran so close by an elevator it did not go to that one believed one could go there (a player at a desk, 2026-12-30). `CLEAR`: as near as a road comes to a stop that is not its own, in px. */
const ELSE: readonly (readonly [number, number])[] = [TURNS, [0.15, 0.5], [0.5, 0.85], [0.05, 0.3], [0.7, 0.95], [0.1, 0.9]], CLEAR = 34;

type Laid = { readonly at: (id: string) => Pt; readonly ways: readonly { readonly from: string; readonly to: string; readonly line: readonly Pt[] }[]; readonly ground: GroundFacts };

/** A picture as low as a phone's has no room for a ring gone round: its road runs over the top of the city there. */
const LOW = 400, OVER_THE_TOP = [0.72, 0.5, 0.4, 0.4, 0.5, 0.72];

let pen: CanvasRenderingContext2D | null = null;
/** How wide a stop's words are in the page's own letters, the hour bold: reckoned by eye they broke elsewhere than on the page, and a name lay on the next sign (a player by hand, 2026-12-28). */
function long(words: string, px: number): number {
  pen ??= document.createElement("canvas").getContext("2d")!;
  const face = getComputedStyle(document.body).fontFamily, [, hour = "", rest = ""] = /^(\d+:\d\d)?(.*)$/.exec(words)!;
  const of = (weight: string, part: string): number => ((pen!.font = `${weight} ${px}px ${face}`), pen!.measureText(part).width);
  return of("700", hour) + of("400", rest);
}
/** The lines they stand in: the page breaks them here and nowhere else. Each has 6 px of its ground on either side. */
function linesOf(words: string, wide: number, px: number): readonly string[] {
  const lines: string[] = [];
  for (const word of words.split(" ")) {
    const on = lines.length === 0 ? word : `${lines.at(-1)!} ${word}`;
    if (lines.length > 0 && long(on, px) + 12 <= wide) lines[lines.length - 1] = on; else lines.push(word);
  }
  return lines;
}
/** The room they take. */
const roomOf = (lines: readonly string[], px: number): readonly [w: number, h: number] => [Math.max(...lines.map((x) => long(x, px))) + 14, lines.length * px * 1.15 + 3];

function lay(from: Plan, map: MapFacts, w: number, h: number, act: number, mown: readonly string[], room: (s: MapFacts["stops"][number], lowest: boolean) => Room["box"]): Laid {
  const plan = from.way === "ring" && h < LOW ? { ...from, way: OVER_THE_TOP } : from;
  const last = Math.max(...map.stops.map((s) => s.row ?? 0));
  const inRow = (row: number): number => map.stops.filter((s) => s.row === row).length;
  const place = new Map(map.stops.map((s) => [s.id, [(s.row ?? 0) / last, (s.col ?? 0) - (inRow(s.row ?? 0) - 1) / 2] as Pt]));
  const raw = ([u, v]: Pt): Pt => (([x, y]) => [x * w, y * h] as const)(onPlan(plan, u, v));
  const stood = map.stops.map((s) => raw(place.get(s.id)!)), lowest = map.stops.map((s, i) => !map.stops.some((o, j) => o.row === s.row && stood[j]![1] > stood[i]![1]));
  const moved = roomy(map.stops.map((s, i) => ({ at: stood[i]!, box: room(s, lowest[i]!) })), w, h, h < LOW ? 4 : 8);
  const spot = new Map(map.stops.map((s, i) => [s.id, moved[i]!])), aside = new Map(map.stops.map((s, i) => [s.id, [moved[i]![0] - stood[i]![0], moved[i]![1] - stood[i]![1]] as Pt]));
  const ways = map.paths.map(([from, to]) => {
    const [[u0, v0], [u1, v1]] = [place.get(from)!, place.get(to)!], [[ax, ay], [bx, by]] = [aside.get(from)!, aside.get(to)!];
    const road = ([leaves, comes]: readonly [number, number]): readonly Pt[] => Array.from({ length: STEPS + 1 }, (_, i): Pt => {
      const t = i / STEPS, over = Math.max(0, Math.min(1, (t - leaves) / (comes - leaves)));
      // Where a stop has moved aside, its streets come along.
      const [x, y] = raw([u0 + (u1 - u0) * t, v0 + (v1 - v0) * over]);
      return [x + ax + (bx - ax) * over, y + ay + (by - ay) * over];
    });
    const others = map.stops.filter((s) => s.id !== from && s.id !== to).map((s) => spot.get(s.id)!), near = (line: readonly Pt[]): number => Math.min(...line.flatMap(([x, y]) => others.map(([a, b]) => Math.hypot(x - a, y - b))));
    const roads = ELSE.map(road), line = roads.find((x) => near(x) >= CLEAR) ?? roads.reduce((a, b) => (near(b) > near(a) ? b : a));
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
  for (const s of map.stops) keep(spot.get(s.id)!, 40);
  const at = (id: string): Pt => spot.get(id) ?? [0, 0];
  // Every stop stands on land as far as its lawn goes. Regression (a player by hand, 2026-12-30): Pittsburgh's rivers ran under two of them and cut their lawns into strips.
  const lawn = h < LOW ? ([4, 3.5] as const) : ([8, 7] as const), stand = map.stops.map((s) => at(s.id));
  const wet = (cx: number, cy: number): boolean => plan.wet(((cx + 0.5) * CELL) / w, ((cy + 0.5) * CELL) / h) && !stand.some(([x, y]) => ((cx + 0.5 - x / CELL) / lawn[0]) ** 4 + ((cy + 0.5 - y / CELL) / lawn[1]) ** 4 < 1.1);
  return {
    at, ways,
    ground: { wide, high, block: plan.block, act, ...(plan.staked === true ? { staked: true as const } : {}), lawn, wet, kept: (cx, cy) => kept[cy * wide + cx] === 1, mown: mown.map((id) => (([x, y]) => [x / CELL, y / CELL] as const)(at(id))) },
  };
}

const d = (line: readonly Pt[]): string => `M${line.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`;

/**
 * What tells one kind of stop from another at a glance: a sign of its own shape, large, on a ground of its own. Whoever
 * is raided has a square ground, as a house has; where nobody is raided it is round.
 */
export const GROUNDS: Readonly<Record<string, { readonly ground: string; readonly ink: string; readonly round?: true; readonly scale?: number }>> = {
  fight: { ground: "var(--game-slate)", ink: "var(--paper)" }, hard: { ground: "var(--game-plum)", ink: "var(--paper)", scale: 1.12 }, boss: { ground: "var(--ink)", ink: "var(--paper)", scale: 1.3 },
  shop: { ground: "var(--game-amber)", ink: "var(--ink)", round: true }, rest: { ground: "var(--game-moss)", ink: "var(--paper)", round: true }, unknown: { ground: "var(--paper)", ink: "var(--ink)", round: true }, ride: { ground: "var(--paper)", ink: "var(--ink)", round: true },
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
  const size = phone ? 38 : 66, him = phone ? 56 : 84, wide = Math.min(160, (w / (Math.max(...map.stops.map((s) => s.row ?? 0)) + 1)) * 0.98);
  const px = phone ? 13 : 16, told = (id: string): string => ((sign) => `${sign.hour}${phone ? "" : ` ${sign.what}${sign.bus ? `, with ${PARTNER}` : ""}`}`)(props.signs(id));
  const laid = useMemo(() => lay(PLANS[props.city]!, map, w, h, props.act, props.mown, (s, lowest) => {
    const half = (size / 2) * (GROUNDS[s.kind]?.scale ?? 1) + 3, [ww, wh] = phone && !lowest ? [0, 0] : roomOf(linesOf(told(s.id), wide, px), px);
    return [Math.max(half, ww / 2), half, Math.max(half, ww / 2, props.signs(s.id).bus ? size / 2 + (phone ? 28 : 40) : 0), wh === 0 ? half : size / 2 + (s.kind === "boss" ? size * 0.15 : 0) + 7 + wh];
  }), [props.city, shape, w, h, props.act, props.mown.join()]);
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
  // Of a random encounter it says its name and that it is one, and nothing else (the owner, 2026-12-29).
  const who = Object.fromEntries(map.stops.filter((s) => !["shop", "rest"].includes(s.kind)).map((s) => [s.id, { name: props.signs(s.id).what, head: () => null, ...(s.kind === "unknown" || s.kind === "ride" ? { line: STOPS[s.kind].says } : {}) }]));
  const here = map.at === null ? null : laid.at(map.at!);
  return (
    <div {...points} style={{ position: "relative", width: w, height: props.h }}>
      <Ground ground={laid.ground} city={props.city} cell={CELL} w={w} h={h} />
      <svg aria-hidden="true" width={w} height={h} style={{ position: "absolute", inset: 0 }} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {laid.ways.map((x) => <path key={`${x.from}>${x.to}`} d={d(x.line)} stroke="var(--game-kerb)" strokeWidth={16} />)}
        {laid.ways.map((x) => ((l) => <path key={`${x.from}>${x.to}`} d={d(x.line)} stroke={l.ink} strokeWidth={l.w} opacity={l.dim} />)(look(x.from, x.to)))}
      </svg>
      <RunMap
        // On a phone the key to the signs is one line.
        map={phone ? { ...map, kinds: { ...map.kinds, hard: "Apartment" } } : map} open={props.open} w={w} h={props.h} direction={WAY.runs} legend={phone} here="" who={who} style={{ position: "absolute", inset: 0 }}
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
        <span key={s.id} aria-hidden="true" style={{ position: "absolute", left: x - wide / 2, width: wide, top: y + size / 2 + (s.kind === "boss" ? size * 0.15 : 0) + 7, display: "grid", justifyItems: "center", textAlign: "center", whiteSpace: "nowrap", fontSize: px, lineHeight: 1.15, pointerEvents: "none", opacity: s.been === "passed" && !phone ? 0.35 : 1 }}>
          {linesOf(told(s.id), wide, px).map((line, i) => <span key={i} style={{ background: "var(--game-kerb)", color: "var(--paper)", padding: "0 6px" }}>{i === 0 ? <><b>{sign.hour}</b>{line.slice(sign.hour.length)}</> : line}</span>)}
        </span>
      ))(laid.at(s.id), props.signs(s.id)))}
      {/* The ways out of here are chosen between, so the note of one stands clear of the others. */}
      {map.stops.filter((s) => next.has(s.id)).map((s) => (([x, y]) => <span key={s.id} aria-hidden="true" data-tip-clear="others" style={{ position: "absolute", left: x - size * 0.6, top: y - size * 0.6, width: size * 1.2, height: size * 1.2 + (phone ? 20 : 46), pointerEvents: "none" }} />)(laid.at(s.id)))}
      {map.stops.filter((s) => props.signs(s.id).bus).map((s) => (([x, y]) => <Bus key={s.id} x={x + size / 2 + 2} y={y - 19} size={phone ? 20 : 32} dim={s.been === "passed"} />)(laid.at(s.id)))}
      {here !== null && <Him {...props.him} sign={false} h={him} dot={phone ? 1 : 1.5} style={{ position: "absolute", left: Math.max(0, here[0] - size / 2 - him * 0.52), top: here[1] + size / 2 - him, pointerEvents: "none" }} />}
    </div>
  );
}
