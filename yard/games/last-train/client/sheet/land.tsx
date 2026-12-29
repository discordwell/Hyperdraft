// The country under the act's chart (sheet/Sheet.tsx): flat shapes with no line round them, so nothing on the land can be
// taken for a stop. The land falls away at the end of the line, and who waits there stands on its edge against the sky.
// One water (a creek, a slag channel, a canyon) crosses it where only tracks go, and marks stand only where no track or
// stop is.
//
// It is reckoned along the line, from the sheet's right edge (x 0) to its left, and set on the sheet by one turn of the
// whole (`Land`). It is drawn once for an act at a size: nothing on it changes as she goes.

import type { ReactNode } from "react";
import { memo, useId } from "react";
import type { LandId } from "../lands.ts";
import { landOnRow } from "../lands.ts";
import { INK } from "../skin.tsx";
import { Line, mix, n1, n2, pathOf } from "./draw.tsx";
import type { LandInks } from "./skin.ts";
import { LIT, MESA, STEAM, landInks } from "./skin.ts";
import type { Laid, Place, Pt } from "./layout.ts";
import { YARD, clamp, numbers, way } from "./layout.ts";

type Skyline = (x: number) => number;
/** What the land is drawn round, along the line: every stop, points on every way, and the ways. */
type Round = { readonly laid: Laid; readonly k: number; readonly land: LandInks; readonly r: () => number; readonly end: Place; readonly row10: number; readonly stops: readonly Place[]; readonly dots: readonly Pt[]; readonly ways: readonly (readonly Pt[])[] };

const Path = (props: { readonly d: string; readonly fill: string; readonly o?: number }) => <path d={props.d} fill={props.fill} opacity={props.o} />;
const Cloud = (props: { readonly x: number; readonly y: number; readonly w: number; readonly ink: string }) => (
  <path transform={`translate(${n1(props.x)} ${n1(props.y)}) scale(${n2(props.w / 100)})`} d="M-50 0Q-46 -9 -34 -8Q-28 -20 -12 -16Q0 -26 14 -15Q28 -18 32 -8Q46 -9 50 0Z" fill={props.ink} />
);
const Tree = (props: { readonly x: number; readonly y: number; readonly s: number; readonly ink: string }) => (
  <path transform={`translate(${n1(props.x)} ${n1(props.y)}) scale(${n2(props.s)})`} d="M0 0V-22M0 -12L-12 -24L-13 -34M-7 -19L-18 -21M0 -20L10 -32L9 -42M5 -26L17 -29M0 -22L-3 -36" stroke={props.ink} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
);

type LandProps = { readonly laid: Laid; readonly act: number; readonly own: readonly (readonly [string, string])[]; readonly seed: number };

/** The land under each chart, for as long as its lay-out is kept (Sheet.tsx `laidFor`): it takes longer to reckon than all that lies on it, and the chart is called up over any page. */
const drawn = new WeakMap<Laid, ReactNode>();

export const Land = memo(function Land(props: LandProps) {
  const id = useId();
  if (!drawn.has(props.laid)) drawn.set(props.laid, landOf(props, id));
  return drawn.get(props.laid);
});

function landOf(props: LandProps, id: string): ReactNode {
  const { laid, act } = props;
  const { w: W, u, phone } = laid;
  const turned = (p: Place): Place => ({ x: W - p.x, y: p.y });
  const at = (id: string): Place => laid.at[id]!;
  const from = (a: Place, b: Place): readonly Pt[] => way(a, b, u).map(([x, y]) => [W - x, y]);
  const first = props.own[0]?.[0];
  const ways = [...(first === undefined ? [] : [from(at(YARD), at(first))]), ...props.own.map(([a, b]) => from(at(a), at(b)))];
  const stops = Object.entries(laid.at).flatMap(([id, p]) => (id === YARD ? [] : [turned(p)]));
  const round: Round = { laid, k: phone ? 0.52 : W / 1696, land: landInks(act), r: numbers(props.seed), end: turned(at(laid.end)), row10: W - laid.rows.at(-2)!, stops, ways, dots: ways.flatMap((w) => w.filter((_, i) => i % 3 === 0)) };
  return (
    <g transform={`translate(${n1(W)} 0) scale(-1 1)`} data-land={act}>
      {country(act, round, id)}
    </g>
  );
}

/** The whole land. These are plain functions and no components: each draws the next numbers of the one row of them. */
function country(act: number, round: Round, id: string): ReactNode {
  const { laid, k, land, r, end, stops, dots } = round;
  const { w: W, h: H, u, phone, bossW } = laid;
  const sky = phone ? 22 : H * 0.1;
  const over = round.row10 + 44 * u;
  const foot = end.y - 12 * u;

  // The skyline: level over the first rows, then falling to the end of the line, and always over every stop and track.
  const N = 170;
  const raw = Array.from({ length: N + 1 }, (_, i) => {
    const x = (i / N) * W;
    if (x >= over) return foot;
    let y = sky + (foot - sky) * Math.pow(clamp((x - W * 0.5) / (over - W * 0.5), 0, 1), 1.7);
    for (const p of stops) if (p.x < over && Math.abs(p.x - x) < 56 * u) y = Math.min(y, p.y - 84 * u);
    for (const [px, py] of dots) if (px < over && Math.abs(px - x) < 26 * u) y = Math.min(y, py - 34 * u);
    return Math.max(sky, y);
  });
  const slope = 2.6;
  const eased = raw.map((_, i) => Math.min(...raw.map((y, j) => y + (Math.abs(i - j) * W * slope) / N)));
  const smooth = eased.map((_, i) => {
    let q = 0;
    let n = 0;
    for (let j = -4; j <= 4; j++) {
      q += eased[clamp(i + j, 0, N)]! * (5 - Math.abs(j));
      n += 5 - Math.abs(j);
    }
    return q / n;
  });
  const skyline: Skyline = (x) => {
    const f = clamp((x / W) * N, 0, N);
    const i = Math.min(N - 1, Math.floor(f));
    return smooth[i]! + (smooth[i + 1]! - smooth[i]!) * (f - i);
  };

  const far = horizon(act, round, skyline, sky, phone ? 140 : W * 0.225, act === 2 ? W * 0.56 : W - laid.rows.at(-3)!);
  const step = (H - sky) / 5;
  const ground = Array.from({ length: 5 }, (_, i) => {
    const a = r() * 7;
    const b = r() * 7;
    const amp = (i > 0 ? 24 : 3) * k;
    const n = act === 1 ? N : 60;
    let p = `M0 ${n1(H)}`;
    let last = 0;
    for (let j = 0; j <= n; j++) {
      const x = (j / n) * W;
      const t = x / (150 * k);
      let v = Math.sin(t * 0.55 + a) * 0.65 + Math.sin(t * 1.27 + b) * 0.35;
      if (act === 2) v = Math.round(v * 2.4) / 2.4;
      if (act === 3) v = Math.round(v * 2) / 2 + (r() - 0.5) * 0.24;
      const s0 = skyline(x);
      const y = i > 0 ? Math.max(sky + step * i + v * amp, s0 + (12 + i * 13) * k + v * 5 * k) : s0 + v * amp;
      // The works' ground is cut in steps.
      p += act === 2 && j > 0 && Math.abs(y - last) > 1 ? `L${n1(x - (W / n) * 0.5)} ${n1(last)}L${n1(x)} ${n1(y)}` : `L${n1(x)} ${n1(y)}`;
      last = y;
    }
    return <Path key={i} d={`${p}L${n1(W)} ${n1(H)}Z`} fill={land.ground[i]!} />;
  });

  const water = waterOn(act, round, skyline);

  // The marks: the large ones first, each clear of every way, stop, water and other mark, and of the act's name.
  const kept: Box[] = [];
  // What stands under a stop is what she will see out of the window there (../lands.ts): the row whose place along the line is nearest.
  const rows = laid.rows.map((x) => W - x);
  const marksAt = (x: number): Marks => {
    const row = rows.reduce((near, at, i) => (Math.abs(at - x) < Math.abs(rows[near]! - x) ? i : near), 0);
    return STRETCHES[landOnRow(act, row)] ?? MARKS[act] ?? MARKS[1]!;
  };
  const bigs = phone ? 6 : 11;
  const most = phone ? 20 : 36;
  const clear = ([x0, y0, x1, y1]: Box): boolean =>
    !dots.some(([x, y]) => x > x0 - 14 * u && x < x1 + 14 * u && y > y0 - 12 * u && y < y1 + 12 * u) &&
    !stops.some((p) => p.x + 40 * u > x0 && p.x - 40 * u < x1 && p.y + 10 * u > y0 && p.y - 68 * u < y1) &&
    !(x1 > W - bossW - 30 && y1 > end.y - bossW * 0.75 && y0 < end.y + 60 * u) &&
    !(phone ? x0 < 150 && y0 < 30 : x0 < W * 0.2 && y0 < H * 0.13);
  const wet = (b: Box): boolean => water.pts.some(([x, y, w]) => x + w > b[0] - 6 * k && x - w < b[2] + 6 * k && y > b[1] - 8 * k && y < b[3] + 8 * k);
  const set: ReactNode[] = [];
  for (let i = 0; i < 2600 && kept.length < most; i++) {
    const big = kept.length < bigs && i < 500;
    const x = r() * W;
    const marks = marksAt(x);
    const m = big ? marks.big[kept.length % marks.big.length]! : marks.small[Math.floor(r() * marks.small.length)]!;
    const y = sky + 30 * k + r() * (H - sky - 44 * k);
    const s = k * (big ? 1.2 : 0.9) * (0.8 + 0.35 * (y / H)) * (phone ? 1.1 : 1) * (0.85 + r() * 0.35);
    const flip = r() < 0.5 ? -1 : 1;
    const box: Box = [x - m.w * s, y - m.h * s, x + m.w * s, y + 8 * s];
    const gap = (big ? 60 : 24) * k;
    if (box[0] < 18 * k || box[2] > W - 18 * k || box[3] > H - 20 * k || box[1] < Math.max(skyline(box[0]), skyline(box[2])) + 10 * k) continue;
    if (kept.some((b) => box[0] < b[2] + gap && box[2] > b[0] - gap && box[1] < b[3] + gap * 0.5 && box[3] > b[1] - gap * 0.5) || !clear(box) || wet(box)) continue;
    kept.push(box);
    const g = land.ground[clamp(Math.floor((y - sky) / step), 0, 4)]!;
    set.push(
      <g key={i} transform={`translate(${n1(x)} ${n1(y)}) scale(${n2(flip * s)} ${n2(s)})`}>
        {m.draw(mix(g, land.mark, 0.5), mix(g, land.pale, 0.55), land)}
      </g>,
    );
  }
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={land.sky[0]} />
          <stop offset="1" stopColor={land.sky[1]} />
        </linearGradient>
      </defs>
      <rect width={n1(W)} height={n1(end.y + 10 * u)} fill={`url(#${id})`} />
      {heaven(act, round, sky)}
      {far}
      {ground}
      {water.drawn}
      {set}
    </>
  );
}

/** What stands in the sky at the end of the line: a small moon, the moon behind the works, the first light over the rim. */
function heaven(act: number, round: Round, sky: number): ReactNode {
  const { end, k, land } = round;
  const w = round.laid.bossW;
  const x = end.x;
  const ring = (rx: number, ry: number, ink: string, o: number) => <ellipse key={rx} cx={n1(x)} cy={n1(end.y - (act === 2 ? w * 0.3 : 0))} rx={n1(rx * w)} ry={n1(ry * w)} fill={ink} opacity={o} />;
  if (act === 1) {
    const q = Math.max(9, 30 * k);
    const y = n1(Math.max(sky * 0.85, end.y - w, round.laid.rim + q * 1.4));
    const mx = n1(x + w * 0.27);
    const cloud = mix(land.sky[0], land.sky[1], 0.5);
    const clouds = [
      { x: x - w * 0.42, y: end.y - w * 0.86, w: w * 0.6 },
      { x: x + w * 0.2, y: end.y - w * 0.66, w: w * 0.75 },
      { x: x - w * 0.3, y: end.y - w * 0.6, w: w * 0.35 },
    ];
    return (
      <>
        <circle cx={mx} cy={y} r={n1(q * 1.7)} fill={INK.lime} opacity={0.16} />
        <circle cx={mx} cy={y} r={n1(q)} fill={INK.lime} />
        {/* In a short sky none stands over the moon: a cloud's flat foot would cut it in two. */}
        {clouds.map((c) => (Math.abs(c.x - mx) < c.w / 2 + q * 1.2 && c.y > y - q * 1.2 && c.y - c.w * 0.26 < y + q * 1.2 ? null : <Cloud key={c.w} {...c} ink={cloud} />))}
      </>
    );
  }
  if (act === 2)
    return (
      <>
        {[ring(0.72, 0.72, INK.lime, 0.13), ring(0.6, 0.6, INK.lime, 0.2), ring(0.48, 0.48, INK.lime, 1)]}
        <Cloud x={x - w * 0.35} y={end.y - w * 0.94} w={w * 0.6} ink={mix(land.sky[1], LIT, 0.35)} />
        <Cloud x={x + w * 0.25} y={end.y - w * 1.1} w={w * 0.45} ink={land.sky[1]} />
      </>
    );
  return [ring(1.75, 1.3, INK.lemon, 0.1), ring(1.35, 0.98, INK.lemon, 0.14), ring(1.02, 0.7, INK.lemon, 0.24), ring(0.78, 0.46, INK.lemon, 0.55), ring(0.58, 0.26, INK.white, 1)];
}

/** What stands on the skyline: gallows and dead trees, works, mesas. */
function horizon(act: number, round: Round, skyline: Skyline, sky: number, from: number, to: number): ReactNode {
  const { k, r, land } = round;
  const ink = act === 3 ? mix(MESA, land.sky[0], 0.3) : mix(land.sky[0], land.mark, 0.3);
  const steam = mix(STEAM, land.sky[0], 0.45);
  const out: ReactNode[] = [];
  for (let x = act === 3 ? 10 * k : from; x < to; ) {
    const w = (60 + r() * 90) * k;
    const h = (0.4 + r() * 0.4) * sky;
    const y = Math.max(skyline(x), skyline(x + w * 0.7)) + 8 * k;
    const p = (dx: number, dy: number): string => `${n1(x + dx)} ${n1(y + dy)}`;
    if (act === 1) {
      const top = skyline(x) - h;
      out.push(
        r() < 0.72 ? (
          <path key={x} d={`M${n1(x)} ${n1(skyline(x) + 6 * k)}V${n1(top)}M${n1(x + w * 0.7)} ${n1(y)}V${n1(top)}M${n1(x - 8 * k)} ${n1(top)}H${n1(x + w * 0.7 + 8 * k)}`} stroke={ink} strokeWidth={n1(6 * k)} fill="none" />
        ) : (
          <Tree key={x} x={x + w / 3} y={y} s={h / 38} ink={ink} />
        ),
      );
    } else if (act === 2)
      out.push(
        <Path key={`${x}s`} d={`M${p(6 * k, -h * 1.2)}q${n1(-4 * k)} ${n1(-14 * k)} ${n1(14 * k)} ${n1(-16 * k)}q${n1(24 * k)} ${n1(-4 * k)} ${n1(52 * k)} ${n1(-2 * k)}q${n1(-34 * k)} ${n1(4 * k)} ${n1(-48 * k)} ${n1(18 * k)}Z`} fill={steam} />,
        <Path key={x} d={`M${p(0, 0)}L${p(5 * k, -h * 1.2)}H${n1(x + 17 * k)}L${p(22 * k, 0)}ZM${p(20 * k, 0)}V${n1(y - h * 0.45)}l${n1(20 * k)} ${n1(-12 * k)}v${n1(12 * k)}l${n1(20 * k)} ${n1(-12 * k)}V${n1(y)}Z`} fill={ink} />,
      );
    else out.push(<Path key={x} d={`M${p(-24 * k, 10 * k)}L${p(0, -h)}H${n1(x + w * 0.7)}L${p(w, 10 * k)}Z`} fill={ink} />);
    x += w + (act === 3 ? -6 : act === 2 ? 26 : 40) * k;
  }
  return out;
}

/** Where the water enters at the skyline and leaves at the sheet's foot, along the line, by act. */
const COURSE: Readonly<Record<number, readonly [number, number]>> = { 1: [0.27, 0.2], 2: [0.52, 0.3], 3: [0.4, 0.62] };

/**
 * The water that crosses the land from the skyline to the sheet's foot: a creek, a slag channel, a canyon with the moon's
 * light in it. It finds its own way round this act's stops, crossing as few tracks as it can and never running along one,
 * and is narrow far off and wide near by. Where a track crosses it there is a bridge.
 */
function waterOn(act: number, round: Round, skyline: Skyline): { readonly drawn: ReactNode; readonly pts: readonly (readonly [number, number, number])[] } {
  const { laid, k, land, r, stops, dots, ways } = round;
  const { w: W, h: H, u, phone } = laid;
  const c = phone ? 6 : 12 * k;
  const [a, b] = COURSE[act] ?? COURSE[1]!;
  const from = a * W;
  const to = b * W;
  const y0 = skyline(from) + 2 * k;
  const nx = Math.floor(W / c);
  const ny = Math.floor((H - y0) / c) + 1;

  // What each square of the land costs to cross: a stop most, a track a little, and going far out of its way.
  const cost = new Float64Array(nx * ny);
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const aim = from + (to - from) * (j / ny) + Math.sin(j * 0.21) * 60 * k;
      cost[j * nx + i] = (Math.abs(i * c - aim) * 0.005) / k + (y0 + j * c < skyline(i * c) - 2 ? 50 : 0);
    }
  /** Each square within `rx`, `ry` of a place. */
  const round1 = (x: number, y: number, rx: number, ry: number, fn: (at: number, dx: number, dy: number) => void): void => {
    for (let j = Math.max(0, Math.ceil((y - ry - y0) / c)); j < ny && y0 + j * c < y + ry; j++)
      for (let i = Math.max(0, Math.ceil((x - rx) / c)); i < nx && i * c < x + rx; i++) fn(j * nx + i, Math.abs(i * c - x), Math.abs(y0 + j * c - y));
  };
  for (const p of stops)
    round1(p.x, p.y - 26 * u, 62 * u, 66 * u, (n, dx, dy) => {
      cost[n]! += 30 * (2 - dx / (62 * u) - dy / (66 * u));
    });
  const tracked = new Uint8Array(nx * ny);
  for (const [x, y] of dots)
    round1(x, y, 24 * u, 24 * u, (n, dx, dy) => {
      if (tracked[n] === 0 && Math.hypot(dx, dy) < 24 * u) {
        tracked[n] = 1;
        cost[n]! += 4;
      }
    });

  // The cheapest way down, a row of squares at a time.
  const best = new Float64Array(nx * ny);
  const back = new Int16Array(nx * ny);
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      let m = j === 0 ? (Math.abs(i * c - from) * 0.05) / k : Infinity;
      let by = i;
      if (j > 0)
        for (let q = Math.max(0, i - 2); q <= Math.min(nx - 1, i + 2); q++) {
          const v = best[(j - 1) * nx + q]! + Math.abs(q - i) * 0.12;
          if (v < m) {
            m = v;
            by = q;
          }
        }
      best[j * nx + i] = m + cost[j * nx + i]!;
      back[j * nx + i] = by;
    }
  let i = 0;
  for (let q = 1; q < nx; q++) if (best[(ny - 1) * nx + q]! < best[(ny - 1) * nx + i]!) i = q;
  let pts: Pt[] = [];
  for (let j = ny - 1; j >= 0; j--) {
    pts.unshift([i * c, y0 + j * c]);
    i = back[j * nx + i]!;
  }
  pts.push([pts.at(-1)![0], H + 4]);
  for (let q = 0; q < (act === 1 ? 5 : act === 2 ? 1 : 2); q++) pts = pts.map((p, n) => (n > 0 && n < pts.length - 1 ? [(pts[n - 1]![0] + 2 * p[0] + pts[n + 1]![0]) / 4, p[1]] : p));

  const wide = (y: number): number => (act === 3 ? 13 : 7) * u * (0.35 + 1.1 * ((y - y0) / (H - y0)));
  const band = (f: number, dx = 0, dy = 0): string => {
    const side = (on: 1 | -1): Pt[] => pts.map(([x, y]): Pt => [x + on * wide(y) * f * (act === 3 ? 0.75 + r() * 0.5 : 1) + dx * u, y + dy * u]);
    return `${pathOf([...side(-1), ...side(1).reverse()])}Z`;
  };
  const ground = land.ground[2]!;
  const bank = mix(ground, land.mark, 0.55);
  const drawn: ReactNode[] =
    act === 3
      ? [<Path key="a" d={band(1.35)} fill={mix(ground, land.mark, 0.85)} />, <Path key="b" d={band(0.8, 2, 5)} fill={mix(INK.lime, ground, 0.42)} />, <Path key="c" d={band(0.3, 3, 6)} fill={mix(INK.lime, ground, 0.12)} />]
      : act === 2
        ? [<Path key="a" d={band(1.7)} fill={bank} />, <Path key="b" d={band(1)} fill={mix(INK.brim, ground, 0.35)} />, <Path key="c" d={band(0.42)} fill={mix(INK.white, INK.brim, 0.4)} />]
        : [<Path key="a" d={band(1.5)} fill={bank} />, <Path key="b" d={band(1.05)} fill={mix(INK.brim, ground, 0.5)} />];
  // The last act's last stretch, from the canyon to him, is a low trestle with the moon's light under it.
  if (act === 3) {
    const x0 = round.row10 + 34 * u;
    const y = round.end.y;
    drawn.push(<Path key="light" d={`M${n1(x0)} ${n1(y)}H${n1(W)}V${n1(y + 13 * u)}H${n1(x0 + 14 * u)}Z`} fill={mix(INK.lime, ground, 0.25)} />);
    let legs = "";
    for (let x = x0 + 10 * u; x < W; x += 21 * u) legs += `M${n1(x)} ${n1(y)}v${n1(13 * u)}M${n1(x)} ${n1(y + 13 * u)}l${n1(21 * u)} ${n1(-9 * u)}`;
    drawn.push(<path key="legs" d={legs} stroke={land.mark} strokeWidth={n1(3 * u)} fill="none" />);
  }
  // The bridges.
  const bridge = mix(ground, land.mark, 0.75);
  for (const [n, w] of ways.entries()) {
    const on = w.map((p) => pts.some(([x, y]) => Math.abs(y - p[1]) < c && Math.abs(x - p[0]) < wide(y) * 1.5 + 5 * u));
    const first = on.indexOf(true);
    if (first < 0 || !w.some((p) => pts.some(([x, y]) => Math.abs(y - p[1]) < c && Math.abs(x - p[0]) < c * 0.7))) continue;
    const seg = w.slice(Math.max(0, first - 1), on.lastIndexOf(true) + 2);
    if (act === 3) drawn.push(<path key={`p${n}`} d={seg.filter((_, q) => q % 2 === 0).map((p) => `M${n1(p[0])} ${n1(p[1])}v${n1(26 * u)}m${n1(-5 * u)} 0h${n1(10 * u)}`).join("")} stroke={bridge} strokeWidth={n1(3 * u)} fill="none" />);
    drawn.push(<Line key={`b${n}`} pts={seg} ink={bridge} w={22 * u} />);
  }
  return { drawn, pts: pts.map(([x, y]) => [x, y, wide(y) * 1.6]) };
}

// ---- the marks on the land ---------------------------------------------------------------------------------------

type Box = readonly [number, number, number, number];
/** A mark standing at (0,0): half its width, its height, and its shapes in a dark ink and a pale one of the ground it stands on. */
type LandMark = { readonly w: number; readonly h: number; readonly draw: (dark: string, pale: string, land: LandInks) => ReactNode };

const GRASS: LandMark = { w: 12, h: 9, draw: (a) => <path d="M-9 0L-12 -8M-3 0L-3 -11M4 0L8 -9" stroke={a} strokeWidth={3} strokeLinecap="round" /> };
/** A stone in the sun's last light: its body and its lit faces. */
const stone = (w: number, h: number, body: string, lit: string): LandMark => ({
  w,
  h,
  draw: (a, _b, land) => (
    <>
      <Path d={body} fill={mix(land.field, a, 0.4)} />
      <Path d={lit} fill={mix(land.field, LIT, 0.22)} />
    </>
  ),
});

type Marks = { readonly big: readonly LandMark[]; readonly small: readonly LandMark[] };

/** The marks of the stretches past an act's first. */
const STRETCHES: Partial<Readonly<Record<LandId, Marks>>> = {
  // Old trees hung with moss, each in its pool.
  bottoms: {
    big: [
      {
        w: 46,
        h: 62,
        draw: (a, b) => (
          <>
            <ellipse cx={2} cy={1} rx={44} ry={8} fill={mix(INK.brim, a, 0.55)} opacity={0.7} />
            <Path d="M-13 2Q-5 -8 -6 -26Q-10 -40 -3 -52L3 -50Q0 -38 5 -26Q5 -9 14 2Z" fill={a} />
            <path d="M-6 -36L-20 -44L-32 -42M2 -34L17 -45L32 -43M-6 -24L-19 -28M4 -22L20 -27" stroke={a} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M-31 -42V-27M-24 -43V-21M-17 -42V-31M30 -43V-24M23 -44V-30M16 -43V-20M-18 -28V-16M19 -27V-13" stroke={b} strokeWidth={3.5} fill="none" strokeLinecap="round" />
          </>
        ),
      },
    ],
    small: [
      { w: 11, h: 24, draw: (a) => <path d="M-7 0L-9 -17M0 0V-22M7 0L10 -16" stroke={a} strokeWidth={3} strokeLinecap="round" /> },
      { w: 26, h: 6, draw: (a) => <ellipse cx={0} cy={0} rx={24} ry={5} fill={mix(INK.brim, a, 0.5)} opacity={0.7} /> },
      GRASS,
    ],
  },
  // Houses from behind: each a tall board for a front and a low shed.
  backs: {
    big: [
      {
        w: 46,
        h: 58,
        draw: (a, b) => (
          <>
            <Path d="M-43 2V-40H-32V-50H-14V-40H-3V2ZM5 2V-46H43V2Z" fill={a} />
            <Path d="M-46 -40H0V-36H-46ZM2 -50H46V-45H2Z" fill={b} />
            <Path d="M-40 2V-15L-23 -24L-6 -15V2ZM9 2V-18L24 -27L39 -18V2Z" fill={mix(a, b, 0.5)} />
            <Path d="M-31 -12H-24V-4H-31ZM-19 -12H-12V-4H-19ZM20 -14H28V-5H20Z" fill={INK.lemon} o={0.85} />
          </>
        ),
      },
      {
        w: 40,
        h: 62,
        draw: (a, b) => (
          <>
            <Path d="M-37 2V-34H-6V2ZM-2 2V-48H9V-58H26V-48H37V2Z" fill={a} />
            <Path d="M-40 -38H-4V-33H-40ZM-4 -48H8V-44H-4ZM27 -48H40V-44H27ZM8 -61H27V-56H8Z" fill={b} />
            <Path d="M-34 2V-13L-21 -20L-9 -13V2ZM3 2V-19L18 -29L33 -19V2Z" fill={mix(a, b, 0.5)} />
            <Path d="M9 -15H16V-6H9ZM21 -15H28V-6H21Z" fill={INK.lemon} o={0.85} />
          </>
        ),
      },
    ],
    small: [
      { w: 9, h: 28, draw: (a, b) => <><Path d="M-8 0V-21L0 -27L8 -21V0Z" fill={a} /><Path d="M-2 -12H3V0H-2Z" fill={b} /></> },
      { w: 15, h: 13, draw: (a, b) => <><Path d="M-13 0V-11H-3V0Z" fill={b} o={0.7} /><Path d="M0 0Q-2 -6 0 -12H9Q11 -6 9 0Z" fill={a} /></> },
      GRASS,
    ],
  },
  // A felled wood: trunks stacked lengthwise between two posts, and stumps.
  stumps: {
    big: [
      {
        w: 46,
        h: 46,
        draw: (a, b) => (
          <>
            {([[-38, -7, 80], [-30, -20, 66], [-20, -33, 46]] as const).map(([x, y, long]) => (
              <g key={y}>
                <path d={`M${x} ${y - 5}H${x + long}A3 5 0 0 1 ${x + long} ${y + 5}H${x}Z`} fill={a} />
                <path d={`M${x + 8} ${y - 1.5}H${x + long * 0.45}M${x + long * 0.6} ${y + 1.5}H${x + long - 6}`} stroke={b} strokeWidth={1.6} strokeLinecap="round" />
                <ellipse cx={x} cy={y} rx={5} ry={6} fill={b} />
                <ellipse cx={x} cy={y} rx={2} ry={2.6} fill={a} />
              </g>
            ))}
          </>
        ),
      },
    ],
    small: [
      { w: 17, h: 17, draw: (a, b) => <><Path d="M-16 1Q-10 -3 -9 -12H9Q10 -3 16 1Z" fill={a} /><ellipse cx={0} cy={-12} rx={9} ry={3.4} fill={b} /></> },
      { w: 12, h: 11, draw: (a, b) => <><Path d="M-11 1Q-7 -2 -6 -8H6Q7 -2 11 1Z" fill={a} /><ellipse cx={0} cy={-8} rx={6} ry={2.4} fill={b} /></> },
      GRASS,
    ],
  },
  // The same company house, over and over.
  commute: {
    big: [
      {
        w: 58,
        h: 34,
        draw: (a, b) => (
          <>
            {[-39, 0, 39].map((x) => (
              <g key={x} transform={`translate(${x} 0)`}>
                <Path d="M-15 2V-16L0 -29L15 -16V2ZM6 -24V-32H11V-18Z" fill={a} />
                <Path d="M-4 -13H4V-4H-4Z" fill={INK.lemon} o={0.75} />
                <path d="M-18 -14L0 -30L18 -14" stroke={b} strokeWidth={3} fill="none" strokeLinejoin="round" />
              </g>
            ))}
          </>
        ),
      },
    ],
    small: [
      { w: 14, h: 5, draw: (a) => <path d="M-14 0H14M-6 -6H20" stroke={a} strokeWidth={3.5} strokeLinecap="round" /> },
      { w: 12, h: 12, draw: (a) => <Path d="M-13 0Q-13 -3 -7 -3V-9Q0 -14 7 -9V-3Q13 -3 13 0Z" fill={a} /> },
    ],
  },
  // The works themselves, their furnaces lit.
  mill: {
    big: [
      {
        w: 46,
        h: 78,
        draw: (a, b) => (
          <>
            <Path d="M-40 4L-35 -50H-23L-18 4ZM-20 4V-20L-4 -32V-20L12 -32V-20L28 -32V-20L38 -26V4Z" fill={a} />
            <Path d="M-8 4V-6A7 7 0 0 1 6 -6V4ZM14 4V-6A7 7 0 0 1 28 -6V4Z" fill={mix(INK.lemon, a, 0.2)} />
            <Path d="M-30 -54Q-38 -66 -24 -70Q-14 -78 -2 -70Q12 -70 10 -62Q-6 -66 -14 -58Q-22 -56 -30 -54Z" fill={b} />
          </>
        ),
      },
      {
        w: 32,
        h: 50,
        draw: (a, _b) => (
          <>
            <path d="M-26 4V-46H26V4" stroke={a} strokeWidth={6} fill="none" />
            <Path d="M-14 -34H12L7 -16H-9Z" fill={a} />
            <Path d="M-13 -30L-17 2H-12L-9 -28Z" fill={mix(INK.lemon, a, 0.2)} />
          </>
        ),
      },
    ],
    small: [
      { w: 14, h: 5, draw: (a) => <path d="M-14 0H14M-6 -6H20" stroke={a} strokeWidth={3.5} strokeLinecap="round" /> },
      { w: 17, h: 14, draw: (a, b) => <><Path d="M-16 0H-2V-7H-16ZM1 0H15V-7H1ZM-8 -8H7V-14H-8Z" fill={a} /><path d="M-15 -6H-3M2 -6H14M-7 -13H6" stroke={b} strokeWidth={2} /></> },
    ],
  },
  // All the luggage there ever was.
  baggage: {
    big: [
      {
        w: 48,
        h: 52,
        draw: (a, b) => (
          <>
            <Path d="M-46 2V-13H-18V2ZM12 2V-15H44V2ZM-32 -15V-29H-4V-15ZM-2 -17V-33H26V-17ZM-16 -34V-46H12V-34Z" fill={a} />
            <Path d="M-16 2V-13H10V2ZM28 -17V-27H40V-17Z" fill={mix(a, b, 0.5)} />
            <path d="M-38 -12V1M-26 -12V1M20 -14V1M36 -14V1M-24 -28V-16M-12 -28V-16M6 -32V-18M18 -32V-18M-8 -45V-35M4 -45V-35M-5 -46V-50H1V-46" stroke={b} strokeWidth={2.4} fill="none" />
          </>
        ),
      },
    ],
    small: [
      { w: 13, h: 15, draw: (a, b) => <><Path d="M-12 0V-11H12V0Z" fill={a} /><path d="M-4 -11V-15H4V-11M-7 -10V-1M7 -10V-1" stroke={b} strokeWidth={2.4} fill="none" /></> },
      { w: 11, h: 11, draw: (a, b) => <><Path d="M-9 0V-8H9V0Z" fill={mix(a, b, 0.5)} /><Path d="M-11 -8V-12H11V-8Z" fill={a} /></> },
    ],
  },
  // The moon's own ground: craters.
  moonback: {
    big: [{ w: 48, h: 22, draw: (a, b) => <><ellipse cx={0} cy={-9} rx={47} ry={15} fill={b} opacity={0.75} /><ellipse cx={3} cy={-7} rx={37} ry={10} fill={a} opacity={0.75} /></> }],
    small: [
      { w: 20, h: 10, draw: (a, b) => <><ellipse cx={0} cy={-4} rx={19} ry={6.5} fill={b} opacity={0.75} /><ellipse cx={1} cy={-3} rx={14} ry={4} fill={a} opacity={0.75} /></> },
      { w: 9, h: 5, draw: (a) => <ellipse cx={0} cy={-2} rx={8} ry={3} fill={a} opacity={0.7} /> },
    ],
  },
  // Frozen over: firs under snow, and the one who waits there.
  frozen: {
    big: [
      {
        w: 24,
        h: 60,
        draw: (a) => (
          <>
            <Path d="M-23 0L0 -28L23 0ZM-18 -16L0 -42L18 -16ZM-12 -32L0 -58L12 -32Z" fill={a} />
            <Path d="M-13 -12L0 -28L13 -12L5 -15L0 -10L-6 -15ZM-10 -28L0 -42L10 -28L3 -31L-3 -26ZM-7 -43L0 -58L7 -43L0 -46Z" fill={INK.white} o={0.85} />
          </>
        ),
      },
      {
        w: 24,
        h: 52,
        draw: (a) => (
          <>
            <Path d="M-15 1Q-22 -20 0 -20Q22 -20 15 1ZM-10 -18Q-14 -34 0 -34Q14 -34 10 -18Z" fill={INK.white} o={0.85} />
            <Path d="M-22 -33Q0 -38 22 -33Q12 -36 10 -46Q0 -42 -10 -46Q-12 -36 -22 -33Z" fill={a} />
          </>
        ),
      },
    ],
    small: [
      { w: 22, h: 9, draw: () => <Path d="M-21 0Q-14 -9 0 -8Q15 -9 21 0Z" fill={INK.white} o={0.6} /> },
      { w: 12, h: 30, draw: (a) => <><Path d="M-11 0L0 -28L11 0Z" fill={a} /><Path d="M-6 -13L0 -28L6 -13L0 -16Z" fill={INK.white} o={0.85} /></> },
    ],
  },
  // What still stands of the trestle, alight.
  trestle: {
    big: [
      {
        w: 34,
        h: 64,
        draw: (a, _b) => (
          <>
            <Path d="M-20 -44Q-22 -54 -13 -64Q-12 -56 -6 -58Q-6 -66 2 -72Q3 -62 9 -60Q14 -64 14 -70Q24 -56 19 -44Z" fill={INK.lemon} o={0.9} />
            <path d="M-26 2L-13 -44M26 2L13 -44M-19 -44H19M-16 -28H16M-21 -12H21M-17 -27L20 -13M17 -27L-20 -13" stroke={a} strokeWidth={5} fill="none" strokeLinecap="round" />
          </>
        ),
      },
    ],
    small: [
      { w: 12, h: 16, draw: (a) => <><Path d="M-9 -4Q-8 -12 -1 -17Q0 -10 5 -11Q10 -7 8 -4Z" fill={INK.lemon} o={0.9} /><path d="M-11 0L11 -4M-10 -4L10 0" stroke={a} strokeWidth={4} strokeLinecap="round" /></> },
      { w: 15, h: 7, draw: (a) => <path d="M-14 0L-4 -3L2 0L14 -5" stroke={a} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" /> },
    ],
  },
};

/** The marks of the land each act's line begins in. */
const MARKS: Readonly<Record<number, Marks>> = {
  // Fenced fields, dead trees, gates, grass and humps.
  1: {
    big: [
      {
        w: 62,
        h: 34,
        draw: (a, b) => (
          <>
            <ellipse cx={0} cy={-6} rx={60} ry={17} fill={b} opacity={0.5} />
            <path d="M-56 -4V-22M-34 6V-14M-6 10V-10M24 8V-12M52 -2V-20M-60 -17L-34 -9L-6 -5L24 -7L56 -15M-60 -10L-34 -2L-6 2L24 0L56 -8" stroke={a} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </>
        ),
      },
    ],
    small: [
      { w: 20, h: 44, draw: (a) => <Tree x={0} y={0} s={1.25} ink={a} /> },
      { w: 27, h: 50, draw: (a) => <path d="M-20 0V-46M20 0V-46M-27 -46H27M-20 -34L-9 -46M20 -34L9 -46" stroke={a} strokeWidth={5} fill="none" strokeLinecap="round" /> },
      GRASS,
      { w: 20, h: 14, draw: (_a, b) => <Path d="M-18 0Q-16 -12 0 -12Q16 -12 18 0Z" fill={b} o={0.55} /> },
    ],
  },
  // Works, slag heaps, cranes, sleepers.
  2: {
    big: [
      {
        w: 46,
        h: 78,
        draw: (a, b) => (
          <>
            <Path d="M-40 4L-35 -50H-23L-18 4ZM-20 4V-20L-4 -32V-20L12 -32V-20L28 -32V-20L38 -26V4Z" fill={a} />
            <Path d="M-8 4V-6A7 7 0 0 1 6 -6V4ZM14 4V-6A7 7 0 0 1 28 -6V4Z" fill={mix(INK.brim, a, 0.3)} />
            <Path d="M-30 -54Q-38 -66 -24 -70Q-14 -78 -2 -70Q12 -70 10 -62Q-6 -66 -14 -58Q-22 -56 -30 -54Z" fill={b} />
          </>
        ),
      },
      {
        w: 62,
        h: 40,
        draw: (a, b) => (
          <>
            <Path d="M-62 4L-20 -36L2 -30L20 -12L30 -16L62 4Z" fill={a} />
            <Path d="M-20 -36L2 -30L-14 4H-62Z" fill={b} o={0.4} />
          </>
        ),
      },
      {
        w: 30,
        h: 50,
        draw: (a) => (
          <>
            <path d="M-14 4V-46H26M-14 -30L4 -46M22 -46V-28" stroke={a} strokeWidth={5} fill="none" />
            <Path d="M15 -28H29V-16H15Z" fill={a} />
          </>
        ),
      },
    ],
    small: [{ w: 14, h: 5, draw: (a) => <path d="M-14 0H14M-6 -6H20" stroke={a} strokeWidth={3.5} strokeLinecap="round" /> }],
  },
  // Mesas, boulders, spires.
  3: {
    big: [
      stone(62, 44, "M-62 4L-46 -30L-34 -36H6L16 -30L24 -18H44L62 4Z", "M-46 -30L-34 -36H6L16 -30L-2 -26H-30ZM24 -18H44L50 -12H28Z"),
      stone(30, 22, "M-30 4L-24 -12L-10 -20L8 -17L22 -8L30 4Z", "M-24 -12L-10 -20L8 -17L-4 -11Z"),
      stone(18, 50, "M-18 4L-11 -40L-2 -48L8 -34L18 4Z", "M-11 -40L-2 -48L0 -20L-8 4H-18Z"),
    ],
    small: [GRASS],
  },
};
