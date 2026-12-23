// The map is the building: thirteen floors to an act, cut so that every gallery and every flight of the stair is seen from outside,
// the city far below, the lift's shaft at its side with the car stuck in it. The stops are doors on the galleries (the shell's
// `RunMap` draws their signs and takes the presses); everything else here is ground. `plan` is pure.

import type { MapFacts } from "../../../packages/shell/src/game.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { TO_AN_ACT, floorOf } from "../content/says.ts";
import type { Left } from "./parts.tsx";
import { INK } from "./skin.tsx";

type MapStopFacts = MapFacts["stops"][number];

type At = { readonly x: number; readonly y: number };
export type Plan = { readonly w: number; readonly h: number; readonly left: number; readonly right: number; readonly tall: number; readonly top: number; readonly at: (id: string) => At; readonly y: (row: number) => number };

/** Where the building stands in the page, and every stop on it. */
export function plan(map: MapFacts, w: number, h: number): Plan {
  const rows = Math.max(...map.stops.map((s) => s.row ?? 0)) + 1;
  const [left, right] = [Math.round(w * 0.2), Math.round(w * 0.74)];
  const [top, foot] = [34, 46];
  const tall = (h - top - foot) / rows;
  const y = (row: number): number => h - foot - row * tall;
  const wide = right - left;
  const inRow = new Map<number, MapStopFacts[]>();
  for (const s of map.stops) inRow.set(s.row ?? 0, [...(inRow.get(s.row ?? 0) ?? []), s].sort((a, b) => (a.col ?? 0) - (b.col ?? 0)));
  const at = new Map<string, At>();
  // Every other floor is set over by a little, so that a flight of stairs leans and is seen to climb.
  for (const [row, here] of inRow) here.forEach((s, i) => at.set(s.id, { x: left + wide * ((i + 1) / (here.length + 1)) + (row % 2 === 0 ? -1 : 1) * wide * (here.length === 1 ? 0 : 0.035), y: y(row) - tall * 0.44 }));
  return { w, h, left, right, tall, top, y, at: (id) => at.get(id) ?? { x: 0, y: 0 } };
}

/** The same small choice every time for one floor and place: its door's colour, its washing. */
const pickOf = (n: number, of: number): number => (((n * 2654435761) >>> 0) >>> 7) % of;
const DOORS = [INK.leaf, INK.tile, INK.rust, INK.ochre, INK.plum] as const;

/** A flight of the stair from one gallery up to the next: its steps. */
function flight(a: At, b: At, tall: number): string {
  const [from, to] = [{ x: a.x, y: a.y + tall * 0.44 }, { x: b.x, y: b.y + tall * 0.44 }];
  const n = 9;
  let steps = `M${from.x.toFixed(1)} ${from.y.toFixed(1)}`;
  for (let i = 1; i <= n; i++) steps += `V${(from.y + ((to.y - from.y) * i) / n).toFixed(1)}H${(from.x + ((to.x - from.x) * i) / n).toFixed(1)}`;
  return steps;
}

/** One gallery: its slab, the two bands of paint, its doors and what hangs over the rail. */
function Gallery(props: { readonly p: Plan; readonly row: number; readonly floor: number }) {
  const { p, row, floor } = props;
  const y = p.y(row);
  const wide = p.right - p.left;
  // Fewer in the drawer's narrow house, where what hangs beside the last door would hang in the air.
  const many = Math.max(2, Math.min(7, Math.floor(wide / 100)));
  const doors = Array.from({ length: many }, (_, i) => p.left + (wide * (i + 0.5)) / many);
  return (
    <g>
      <rect x={p.left} y={y - p.tall} width={wide} height={p.tall} fill={INK.wall} />
      <rect x={p.left} y={y - p.tall * 0.42} width={wide} height={p.tall * 0.42} fill={row % 2 === 0 ? INK.band : INK.band2} />
      {doors.map((x, i) => {
        const pick = pickOf(floor * 16 + i, 9);
        return (
          <g key={i}>
            <rect x={x - 11} y={y - p.tall * 0.72} width={22} height={p.tall * 0.72} fill={DOORS[pick % DOORS.length]} opacity={0.75} />
            {pick > 5 && <path d={`M${x + 22} ${y - p.tall * 0.5}h34v14h-8v-6h-8v9h-9v-7h-9Z`} fill={pick % 2 === 0 ? INK.ivory : INK.rust} opacity={0.8} />}
            {pick < 2 && <path d={`M${x + 28} ${y - 4}h14l-2 -10h-10Z M${x + 35} ${y - 14}q-14 -8 -10 -20q8 4 10 14q2 -12 11 -15q1 14 -11 21`} fill={INK.leaf} />}
          </g>
        );
      })}
      <rect x={p.left - 10} y={y - 3} width={wide + 20} height={6} fill={INK.slab} />
      <text x={p.left - 26} y={y - p.tall * 0.24} textAnchor="end" fontSize={Math.min(30, p.tall * 0.5)} className="display" fill={INK.ivory}>{floor}</text>
    </g>
  );
}

/** The building behind the stops. `spent`: how much of the morning is gone, from 0 to 1, which is how far the shade has come down its face. */
export function Building(props: { readonly map: MapFacts; readonly act: number; readonly w: number; readonly h: number; readonly spent: number }) {
  const { map, act, w, h } = props;
  const p = plan(map, w, h);
  const rows = Math.max(...map.stops.map((s) => s.row ?? 0)) + 1;
  const byId = new Map(map.stops.map((s) => [s.id, s]));
  const here = map.at === null || map.at === undefined ? null : (byId.get(map.at) ?? null);
  const shaft = p.right + 34;
  // The car hangs two floors over them, and waits at the top for the last.
  const car = Math.min(rows - 1, (here?.row ?? 0) + 2);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="pid-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={INK.sky} /><stop offset="1" stopColor={INK.haze} /></linearGradient>
      </defs>
      <rect width={w} height={h} fill="url(#pid-sky)" />
      <path d={city(w, h)} fill={INK.far} opacity={0.75} />
      {Array.from({ length: rows }, (_, row) => <Gallery key={row} p={p} row={row} floor={floorOf(act, row)} />)}
      <rect x={p.left - 10} y={p.y(rows) - 8} width={p.right - p.left + 20} height={8} fill={INK.slab} />
      <rect x={shaft} y={p.y(rows) - 8} width={62} height={rows * p.tall + 8} fill={INK.shade} />
      <path d={`M${shaft + 31} ${p.y(rows)}V${p.y(car) - p.tall * 0.86}`} stroke={INK.ivory} strokeWidth={2} />
      <rect x={shaft + 8} y={p.y(car) - p.tall * 0.86} width={46} height={p.tall * 0.8} rx={3} fill={INK.ochre} />
      <path d={`M${shaft + 31} ${p.y(car) - p.tall * 0.8}v${p.tall * 0.68}`} stroke={INK.lacquer} strokeWidth={3} />
      {map.paths.map(([a, b]) => {
        const f = flight(p.at(a), p.at(b), p.tall);
        const walked = byId.get(a)?.been === "taken" && byId.get(b)?.been === "taken";
        const behind = byId.get(a)?.been === "passed" || byId.get(b)?.been === "passed" || (byId.get(b)?.been === "taken" && !walked);
        const open = a === map.at && (map.next ?? []).includes(b);
        return (
          <g key={`${a}>${b}`} opacity={behind ? 0.3 : 1} fill="none" strokeLinejoin="round">
            <path d={f} stroke={INK.lacquer} strokeWidth={open ? 11 : 8} opacity={0.35} transform="translate(0 3)" />
            <path d={f} stroke={walked ? INK.rust : open ? INK.ochre : INK.ivory} strokeWidth={open ? 8 : 5} />
          </g>
        );
      })}
      {/* What is gone of the morning: the shade comes down the front of the building. */}
      {props.spent > 0 && <rect x={p.left - 10} y={p.y(rows) - 8} width={p.right - p.left + 20} height={(rows * p.tall + 8) * Math.min(1, props.spent)} fill={INK.shade} opacity={0.3} />}
      {here !== null && <Carried x={p.at(here.id).x} y={p.y(here.row ?? 0) - 3} />}
    </svg>
  );
}

/** A grand piano with its lid up, seen from the side of its keys, and the thing that stands on it now. In a box of 60 by 40. */
export const Grand = (props: { readonly w: number }) => (
  <svg aria-hidden="true" width={props.w} height={(props.w * 40) / 60} viewBox="0 0 60 40" style={{ display: "block", overflow: "visible" }}>
    <g stroke={INK.ivory} strokeWidth={1.6} strokeLinejoin="round" paintOrder="stroke">
      <path d="M8 17L49 1q5 4 3 16Z" fill={INK.lacquer} />
      <path d="M4 17h52v9H4Z" fill={INK.lacquer} />
      <path d="M8 26h5l-1 13H9ZM47 26h5l-1 13h-3ZM29 26h3l-0.5 13h-2Z" fill={INK.lacquer} />
    </g>
    <path d="M6 21.5h48" stroke={INK.ivory} strokeWidth={3} strokeDasharray="2.4 0.7" />
    <path d="M36 16L40 5" stroke={INK.brass} strokeWidth={1.4} />
  </svg>
);

/** How clear the last piano that stayed here stands, and the two before it. */
const CLEAR = [1, 0.62, 0.4] as const;
/**
 * The pianos of the last few runs, each on the floor where it was put down for good, and pointed at it says which run that was. They stand
 * at the ends of a gallery, where no stop and no flight of the stair is.
 */
export function Stayed(props: { readonly left: readonly Left[]; readonly map: MapFacts; readonly act: number; readonly w: number; readonly h: number }) {
  const p = plan(props.map, props.w, props.h);
  const wide = Math.max(38, Math.min(56, (p.right - p.left) * 0.13));
  return props.left.map((one, i) => {
    const row = one.floor - floorOf(props.act, 0);
    if (row < 0 || row >= TO_AN_ACT) return null;
    const beside = props.left.slice(0, i).filter((x) => x.floor === one.floor).length;
    const x = [p.left + 4, p.right - wide - 4, p.left + 4 + wide * 0.5][beside]!;
    return <One key={one.run} says={one.says} x={x} y={p.y(row) - 3} w={wide} clear={CLEAR[i] ?? 0.4} />;
  });
}
function One(props: { readonly says: string; readonly x: number; readonly y: number; readonly w: number; readonly clear: number }) {
  const tip = useTip({ title: props.says, line: "" });
  return <span {...tip} role="img" aria-label={props.says} data-stayed="" style={{ position: "absolute", left: props.x, top: props.y - (props.w * 40) / 60, opacity: props.clear }}><Grand w={props.w} /></span>;
}

/** The two of them and the piano, as small as they are on so large a house. */
const Carried = ({ x, y }: At) => (
  <g transform={`translate(${x + 30} ${y})`}>
    <path d="M-2 -14q2 -14 22 -13q14 1 22 6v7Z" fill={INK.lacquer} />
    <path d="M4 -14v6M36 -14v6" stroke={INK.lacquer} strokeWidth={3} />
    <path d="M-14 0v-16h8v16ZM46 0v-26h8v26Z" fill={INK.rust} />
    <circle cx={-10} cy={-21} r={4.5} fill={INK.skin} /><circle cx={50} cy={-31} r={4.5} fill={INK.skin} />
  </g>
);

/** The roofs far below, from one side to the other. */
function city(w: number, h: number): string {
  let d = `M0 ${h}`;
  for (let i = 0, x = 0; x < w; i++) {
    const wide = 26 + pickOf(i + 3, 5) * 12;
    d += `V${h - 14 - pickOf(i * 7 + 1, 9) * 7}h${wide}`;
    x += wide;
  }
  return `${d}V${h}Z`;
}
