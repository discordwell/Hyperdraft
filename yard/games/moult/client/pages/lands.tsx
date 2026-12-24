// What the maps of the acts are made of. Hanger Wood is one great beech among others (wood.tsx, tree.tsx). Hasp is a town that climbs a hill: its roads are streets on
// the walls and flights of steps between them. The King is a lobster as large as a hill: his back is seen up to the palace
// on its skyline, and the roads are the cracks that run up his shell from one. All three grow from below and are
// read alike: a road gone is painted, one she may take now is pale and broad, those after it go back into the ground the
// farther up they are, one that is pointed at or marked is gold (green on the tree's gold), darker where it leads on from
// there, one out of reach is faint.

import { memo } from "react";
import { hashId } from "../../../../packages/shell/src/art/seed.ts";
import { Border } from "../book/Border.tsx";
import type { FieldOf } from "../book/Field.tsx";
import { Field } from "../book/Field.tsx";
import { MANNER } from "../book/manner.ts";
import { INK } from "../inks.ts";
import type { Point } from "./spots.ts";
import type { Bough } from "./tree.tsx";
import { Boughs, GREEN, Gone, ORDER, at, curve, f, grows, mix, seen } from "./tree.tsx";
import { Wood } from "./wood.tsx";

export type Rect = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
type Land = { readonly Roads: (props: { readonly roads: readonly Bough[]; readonly u: number; readonly w: number; readonly h: number; readonly lying: boolean }) => React.ReactNode; readonly Ground: (props: { readonly w: number; readonly h: number; readonly lying: boolean }) => React.ReactNode; readonly field: FieldOf };

const GOLD = MANNER.book.fillet.gold, DEEP = "#b97f22", STONE = "#b9ad90", JOINT = "#6d5e45";
const rolls = (seed: string): (() => number) => {
  let n = 0;
  return () => (hashId(`${seed}:${n++}`) % 1000) / 1000;
};
const line = (points: readonly Point[]): string => points.map((p, i) => `${i === 0 ? "M" : "L"}${f(p.x)} ${f(p.y)}`).join("");

// ---- Hasp ------------------------------------------------------------------------------------------------------------

/** From one stop to the next: along the wall, up a flight of steps, and along; straight up where the next is overhead. `by`: where between them the steps are. */
function street(a: Point, b: Point, by: number, u: number, wide: number): { readonly way: string; readonly steps: string } {
  const dx = b.x - a.x, tall = Math.abs(b.y - a.y), run = Math.min(Math.abs(dx), tall * 1.15), side = Math.sign(dx);
  const from = Math.abs(dx) < tall * 0.5 ? a : { x: a.x + (dx - side * run) * by, y: a.y }, to = Math.abs(dx) < tall * 0.5 ? b : { x: from.x + side * run, y: b.y };
  const long = Math.hypot(to.x - from.x, to.y - from.y), n = Math.round(long / (6.4 * u)), [px, py] = [(-(to.y - from.y) / long) * wide * 0.5, ((to.x - from.x) / long) * wide * 0.5];
  const steps = Array.from({ length: Math.max(0, n - 1) }, (_, i) => ({ x: from.x + ((to.x - from.x) * (i + 1)) / n, y: from.y + ((to.y - from.y) * (i + 1)) / n }));
  return { way: line([a, from, to, b]), steps: steps.map((p) => `M${f(p.x - px)} ${f(p.y - py)}L${f(p.x + px)} ${f(p.y + py)}`).join("") };
}

const Streets: Land["Roads"] = ({ roads, u, w, h }) => {
  const wide = ({ as, quiet }: Bough): number => (as === "been" || as === "next" ? 15 : as === "off" ? 8 : as === "ahead" ? 11 - 3.5 * quiet : 11) * u;
  return (
    <svg className="m-tree" width={w} height={h} fill="none" strokeLinejoin="miter" aria-hidden="true">
      {ORDER.map((as) => {
        const drawn = roads.filter((b) => b.as === as).map((b) => ({ b, id: b.id, in: grows(b.up), ...street(b.from, b.to, b.by ?? 0.5, u, wide(b)) }));
        if (as === "gone") return <g key={as} data-as={as}>{drawn.map((x) => <Gone key={x.id} b={x.b} d={x.way} clear={24 * u} u={u} />)}</g>;
        return (
          <g key={as} data-as={as}>
            {drawn.map((x) => <path key={x.id} {...x.in} d={x.way} stroke={seen(INK.iron, 2, x.b)} strokeWidth={wide(x.b) + 3.2 * u} />)}
            {drawn.map((x) => <path key={x.id} {...x.in} data-path={x.id} d={x.way} stroke={as === "lit" ? GOLD : as === "on" ? DEEP : as === "been" ? STONE : seen(INK.flake, 2, x.b)} strokeWidth={wide(x.b)} />)}
            {drawn.map((x) => <g key={x.id} style={x.in.style}><path d={x.steps} stroke={as === "been" ? JOINT : seen(INK.iron, 2, x.b)} strokeWidth={1.3 * u} /></g>)}
            {as === "been" && drawn.map((x) => <path key={x.id} {...x.in} d={x.way} stroke={GREEN} strokeWidth={wide(x.b) * 0.5} />)}
          </g>
        );
      })}
    </svg>
  );
};

type Paint = { readonly wall: string; readonly roof: string; readonly open: string; readonly line: string };
/** A house front from its left foot: a gable, a tower with its cap, a long hall or a dome, with its windows and a door. */
function House(props: { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly kind: number; readonly paint: Paint; readonly door: boolean }) {
  const { x, y, w, h, kind, paint, door } = props, up = y - h, mid = x + w / 2;
  const arch = (cx: number, foot: number, aw: number, ah: number): string => `M${f(cx - aw / 2)} ${f(foot)}V${f(foot - ah + aw / 2)}A${f(aw / 2)} ${f(aw / 2)} 0 0 1 ${f(cx + aw / 2)} ${f(foot - ah + aw / 2)}V${f(foot)}Z`;
  const roof = kind === 0 ? `M${f(x - 4)} ${f(up)}L${f(mid)} ${f(up - w * 0.62)}L${f(x + w + 4)} ${f(up)}Z`
    : kind === 1 ? `M${f(x - 5)} ${f(up)}L${f(mid)} ${f(up - w * 1.15)}L${f(x + w + 5)} ${f(up)}Z`
    : kind === 2 ? `M${f(x - 4)} ${f(up)}L${f(x + 9)} ${f(up - 22)}H${f(x + w - 9)}L${f(x + w + 4)} ${f(up)}Z`
    : `M${f(x)} ${f(up)}C${f(x)} ${f(up - w * 0.62)} ${f(x + w)} ${f(up - w * 0.62)} ${f(x + w)} ${f(up)}Z`;
  const across = Math.max(1, Math.round(w / 27)), rows = h > 74 ? 2 : 1;
  const windows = Array.from({ length: rows }, (_, r) => Array.from({ length: across }, (_, i) => arch(x + (w * (i + 0.5)) / across, up + 27 + r * 32, 8.5, 16)).join("")).join("");
  return (
    <g stroke={paint.line} strokeWidth={1.7} strokeLinejoin="round">
      <path d={`M${f(x)} ${f(y)}V${f(up)}H${f(x + w)}V${f(y)}`} fill={paint.wall} />
      <path d={roof} fill={paint.roof} />
      {kind === 1 && <path d={`M${f(mid)} ${f(up - w * 1.15)}v-11`} />}
      <path d={windows} fill={paint.open} strokeWidth={1.1} />
      {door && <path d={arch(mid, y, 17, 30)} fill={paint.open} strokeWidth={1.3} />}
    </g>
  );
}

const BLUE = "#23355c", NIGHT = "#1a2746";
/** Hasp up its hill, one row of houses behind the other, paler blue the farther off; and before it the town's wall, with the gate she comes in by. */
const Town: Land["Ground"] = ({ w, h, lying }) => {
  const roll = rolls("hasp"), levels = lying ? 4 : 5, wall = lying ? 0 : 66;
  return (
    <>
      {Array.from({ length: levels }, (_, i) => {
        const near = i / (levels - 1), foot = lying ? h * (0.4 + 0.22 * i) : h * (0.4 + 0.135 * i), half = w * (lying ? 0.62 : 0.27 + 0.1 * i), houses = [];
        const paint: Paint = { wall: mix(BLUE, "#8891a8", 0.22 + 0.3 * near), roof: mix(BLUE, "#56607e", 0.25 + 0.4 * near), open: mix(BLUE, NIGHT, 0.4 + 0.6 * near), line: mix(BLUE, INK.iron, 0.45 + 0.4 * near) };
        for (let x = w / 2 - half; x < w / 2 + half;) {
          const kind = [0, 2, 0, 1, 2, 3, 0, 1][Math.floor(roll() * 8)]!, wide = kind === 1 ? 34 + roll() * 12 : kind === 2 ? 74 + roll() * 40 : 46 + roll() * 26;
          houses.push(<House key={x} x={x} y={foot} w={wide} h={(kind === 1 ? 96 : 58) + roll() * 34} kind={kind} paint={paint} door={roll() < 0.6} />);
          x += wide + (roll() < 0.3 ? 9 : 0);
        }
        return <g key={i}>{houses}<path d={`M${f(w / 2 - half - 60)} ${f(h)}V${f(foot)}H${f(w / 2 + half + 60)}V${f(h)}Z`} fill={paint.wall} stroke={paint.line} strokeWidth={1.7} /></g>;
      })}
      {!lying && <Wall w={w} h={h} top={h - wall} />}
    </>
  );
};

function Wall(props: { readonly w: number; readonly h: number; readonly top: number }) {
  const { w, h, top } = props, mid = w / 2, merlons = Array.from({ length: Math.ceil(w / 34) }, (_, i) => `M${i * 34 + 4} ${top}v-13h18v13`).join("");
  const courses = [18, 36, 54].map((y, r) => `M0 ${top + y}H${w}${Array.from({ length: Math.ceil(w / 46) }, (_, i) => `M${i * 46 + (r % 2) * 23} ${top + y - 18}v18`).join("")}`).join("");
  return (
    <g stroke={INK.iron} strokeWidth={2} strokeLinejoin="round">
      <path d={merlons} fill={STONE} />
      <path d={`M-4 ${top}H${w + 4}V${h + 4}H-4Z`} fill={STONE} />
      <path d={courses} stroke={JOINT} strokeWidth={1.1} fill="none" />
      <path d={`M${mid - 44} ${h}V${top + 24}A44 40 0 0 1 ${mid + 44} ${top + 24}V${h}Z`} fill="#8f8468" />
      <path d={`M${mid - 31} ${h}V${top + 27}A31 29 0 0 1 ${mid + 31} ${top + 27}V${h}Z`} fill={NIGHT} />
    </g>
  );
}

// ---- the King --------------------------------------------------------------------------------------------------------

/** A crack along the way a bough would grow: it goes from side to side in short straight pieces, and is whole at both ends. */
function crack(b: Bough, lying: boolean, u: number): string {
  const on = curve(b.from, b.to, lying), roll = rolls(b.id), long = Math.hypot(b.to.x - b.from.x, b.to.y - b.from.y), n = Math.max(3, Math.round(long / (13 * u)));
  return line(Array.from({ length: n + 1 }, (_, i) => {
    const t = Math.min(1, Math.max(0, (i + (i === 0 || i === n ? 0 : (roll() - 0.5) * 0.8)) / n)), p = at(on, t), turn = (p.turn * Math.PI) / 180, off = i === 0 || i === n ? 0 : (roll() - 0.5) * 11 * u;
    return { x: p.x - Math.sin(turn) * off, y: p.y + Math.cos(turn) * off };
  }));
}

const DARK = "#2b1d15";
const Cracks: Land["Roads"] = ({ roads, u, w, h, lying }) => {
  /** From the outside in, each line narrower than the one it lies on. */
  const lines: Readonly<Record<Exclude<Bough["as"], "gone">, readonly (readonly [string, number])[]>> = { off: [[INK.iron, 5]], ahead: [[INK.iron, 9], [INK.flake, 5.4]], next: [[INK.iron, 13], [INK.flake, 8.6]], lit: [[INK.iron, 11], [GOLD, 7]], on: [[INK.iron, 12], [DEEP, 8]], been: [[INK.iron, 17], [GOLD, 14], [DARK, 9]] };
  return (
    <svg className="m-tree" width={w} height={h} fill="none" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      {ORDER.map((as) => {
        const drawn = roads.filter((b) => b.as === as).map((b) => ({ b, id: b.id, in: grows(b.up), d: crack(b, lying, u) }));
        if (as === "gone") return <g key={as} data-as={as}>{drawn.map((x) => <Gone key={x.id} b={x.b} d={x.d} clear={24 * u} u={u} />)}</g>;
        return <g key={as} data-as={as}>{lines[as].map(([ink, wide], i) => drawn.map((x) => <path key={`${x.id}${i}`} {...x.in} {...(i === 0 ? { "data-path": x.id } : {})} d={x.d} stroke={seen(ink, 3, x.b)} strokeWidth={wide * (as === "ahead" ? 1 - 0.3 * x.b.quiet : 1) * u} />))}</g>;
      })}
    </svg>
  );
};

const SHELL = ["#46579b", "#4c5da3"] as const, TIDE = "#7988b8", PALACE: Paint = { wall: "#cdbd98", roof: "#7b86a4", open: "#4a3b2c", line: INK.iron };
/** A barnacle about a place of its own, and a ring to moor by about 0. */
const BARNACLE = (x: number, y: number, r: number) => (
  <g key={`${x}`} transform={`translate(${x} ${y}) scale(${r})`} stroke={INK.iron} strokeWidth={1.8 / r} strokeLinejoin="round">
    <path d="M-20 14C-18 2 -12 -9 -8 -11H8C12 -9 18 2 20 14C10 19 -10 19 -20 14Z" fill="#d9caa6" />
    <path d="M-11 15L-5 -5M0 17V-4M11 15L5 -5" fill="none" stroke={JOINT} strokeWidth={1.3 / r} />
    <ellipse cx={0} cy={-10} rx={8} ry={4.2} fill="#4a3b2c" />
  </g>
);
const MOOR = <g strokeLinejoin="round"><circle cy={13} r={13} fill="none" stroke={INK.iron} strokeWidth={8} /><circle cy={13} r={13} fill="none" stroke="#85796b" strokeWidth={4.6} /><path d="M-13 -12H13V4H-13Z" fill="#b08d4a" stroke={INK.iron} strokeWidth={2} /><path d="M-5 -4H5" stroke={INK.iron} strokeWidth={1.6} /></g>;
/** What grows and what is let into his back, by its place on it: where no stop ever stands. */
const ON_HIM = [[0.042, 0.5, 3], [0.957, 0.47, 1], [0.045, 0.79, 1], [0.955, 0.75, 3], [0.16, 0.93, 0], [0.8, 0.94, 0], [0.33, 0.94, 2], [0.66, 0.93, 2]] as const;

/** His back: plate over plate, each edge gold, the shell worn pale along it; the palace on the skyline; and the great crack that all the roads run out of. */
const Back: Land["Ground"] = ({ w, h, lying }) => {
  const plates = lying ? 6 : 5, first = lying ? -0.1 : 0.235, step = lying ? 0.22 : 0.165, falls = lying ? 0.13 : 0.15;
  const edge = (i: number, x: number): number => h * (first + step * i) + h * falls * ((2 * x) / w - 1) ** 2 * (1 + i * 0.12);
  const arc = (i: number): string => line(Array.from({ length: 41 }, (_, k) => ({ x: (w * k) / 40, y: edge(i, (w * k) / 40) })));
  const roll = rolls("king");
  /** The pale along the edge below: its upper line in and out, as a coast is. */
  const tide = (i: number): string => {
    let deep = 12 + roll() * 16, x = 0, d = `M-9 ${f(edge(i, 0) - deep)}`;
    while (x < w + 12) {
      const on = roll();
      x += on < 0.2 ? -2 - on * 14 : 3 + on * 8;
      deep = Math.max(3, Math.min(46, deep + (roll() - 0.5) * 15));
      d += `L${f(x)} ${f(edge(i, x) - deep)}`;
    }
    return `${d}V${f(edge(i, w) + 40)}L${w} ${f(edge(i, w))}${Array.from({ length: 41 }, (_, k) => `L${f((w * (40 - k)) / 40)} ${f(edge(i, (w * (40 - k)) / 40))}`).join("")}Z`;
  };
  /** The pits in his shell. */
  const pits = Array.from({ length: 150 }, () => { const x = roll() * w, y = h * (0.26 + roll() * 0.74); return `M${f(x)} ${f(y)}h.01`; }).join("");
  const palace = (from: number, to: number) => {
    const houses = [];
    for (let x = w * from; x < w * to;) {
      const kind = [1, 2, 0, 2, 3, 1, 2][houses.length % 7]!, wide = kind === 1 ? 28 : kind === 2 ? 66 + roll() * 26 : 44 + roll() * 12;
      houses.push(<House key={x} x={x} y={edge(0, x + wide / 2) + 14} w={wide} h={(kind === 1 ? 84 : kind === 2 ? 38 : 58) + roll() * 14} kind={kind} paint={PALACE} door={kind === 0} />);
      x += wide;
    }
    return houses;
  };
  return (
    <>
      {!lying && palace(0.05, 0.36)}
      {!lying && palace(0.64, 0.95)}
      {Array.from({ length: plates }, (_, i) => (
        <g key={i}>
          <path d={`${arc(i)}V${h}H0Z`} fill={SHELL[i % 2]} />
          <path d={tide(i + 1)} fill={TIDE} />
          <path d={arc(i)} fill="none" stroke={INK.iron} strokeWidth={7} /><path d={arc(i)} fill="none" stroke={GOLD} strokeWidth={2.8} transform="translate(0 1.6)" />
        </g>
      ))}
      <path d={pits} stroke="#34447f" strokeWidth={3.2} strokeLinecap="round" />
      {!lying && ON_HIM.map(([x, y, is]) => (
        <g key={x} transform={`translate(${f(w * x)} ${f(h * y)})`}>{is === 1 ? MOOR : [BARNACLE(0, 0, is === 3 ? 0.9 : 1.15), ...(is === 3 ? [] : [BARNACLE(-30, 8, 0.8)]), ...(is === 0 ? [BARNACLE(27, 10, 0.62)] : [])]}</g>
      ))}
      {!lying && <g transform={`translate(${f(w / 2)} ${f(h)})`} strokeLinejoin="round"><path d={TRUNK} fill={GOLD} stroke={INK.iron} strokeWidth={9} /><path d={TRUNK} fill={DARK} stroke={GOLD} strokeWidth={4} /></g>}
    </>
  );
};
/** The great crack, from the lower edge up to where it parts. */
const TRUNK = "M-25 6L-17 -12L-21 -24L-9 -40L-12 -52L-3 -72L4 -74L8 -56L5 -44L17 -28L13 -14L24 6Z";

// ---- the three of them -------------------------------------------------------------------------------------------------

export const LANDS: Readonly<Record<number, Land>> = { 1: { Roads: Boughs, Ground: Wood, field: "gold" }, 2: { Roads: Streets, Ground: Town, field: "blue" }, 3: { Roads: Cracks, Ground: Back, field: "dark" } };

/** The ground of an act's map in its painted border. `u`: how large it is drawn. */
export const Ground = memo(function Ground(props: { readonly act: number; readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly u: number; readonly lying: boolean }) {
  const { act, x, y, w, h, u, lying } = props, land = LANDS[act]!, k = lying ? 0.42 : u, edge = lying ? 0.45 : 0.8 * Math.max(u, 0.7);
  return (
    <div className="b-miniature m-ground" aria-hidden="true" style={{ left: x, top: y, width: w, height: h, ["--in" as string]: `${24 * edge - 1}px` }}>
      <Field of={land.field} quiet />
      <svg className={act === 1 ? undefined : "m-heaves"} viewBox={`0 0 ${f(w / k)} ${f(h / k)}`} style={{ position: "absolute", inset: 0, width: w, height: h }}><land.Ground w={w / k} h={h / k} lying={lying} /></svg>
      <Border k={edge} of={land.field} />
    </div>
  );
});
