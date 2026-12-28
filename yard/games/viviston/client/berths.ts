// Where all that lies on the chart of an act lies, and she at each of its stops: reckoned without a page, so that a loop can ask it of every stop of many charts.

import type { SeenStop } from "../rules/observe.ts";
import type { StopKind } from "../rules/types.ts";
import { inked } from "../look/dress.ts";
import type { At, Laid } from "./orbit.ts";
import { ROOM } from "./orbit.ts";
import { kept, placeOf } from "./place.ts";
import { HULL, inkOf, moor } from "./ships.ts";
import { grow, twigs } from "./vessels.ts";

/** The stops as they are painted for the new look: how wide and high each is for a badge of 64. They lie on the way as they are, without a badge; one that has no picture keeps its drawn sign, as the ship at the end of an act does that is not the Harrow. */
export const PAINTED: Partial<Readonly<Record<StopKind, readonly [w: number, h: number]>>> = inked
  ? { graveyard: [112, 67.9], hard: [120, 45.5], lifeboat: [100, 69.1], port: [86, 101.5], quiet: [124, 54.3], signal: [64, 87.4] } // look/comic3d/fleet/cut_stops.py
  : { hard: [119, 37.1], port: [87, 67.9], quiet: [121.5, 51.4], lifeboat: [98, 66.6], graveyard: [124, 53.9], signal: [72, 76.3] };
/** A fight is told by how many ships wait there, all of one shape (`fleet` in node.tsx): so much room they have together. */
export const FLEET = [112, 66.9] as const;
/** How wide and high a stop is that is drawn `size` across. */
export const reach = (kind: StopKind, size: number): readonly [w: number, h: number] => { const [w, h] = kind === "fight" ? FLEET : (PAINTED[kind] ?? [64, 64]); return [(w * size) / 64, (h * size) / 64]; };


export type Size = { readonly w: number; readonly h: number };
/** How the page is shared out. `bar`: how high the bar is. */
export function layout({ w, h }: Size, phone: boolean, bar: number) {
  const strip = phone ? 0 : 214;
  const city = phone ? 46 : 84;
  // She can lie to the left of the first stop, where no way is.
  // The line under the bar has its own band: no stop and no way comes up into it.
  const [head, foot] = phone ? [44, 34] : [88, 46];
  return { phone, bar, strip, city, foot, x: phone ? 40 : 146, y: bar + head, w: w - (phone ? 40 + 60 + city * 2 : 146 + 70 + city * 2 + 26), h: h - bar - strip - head - foot };
}
export type Layout = ReturnType<typeof layout>;

/** How large the pictures of the ships are that stand at a stop, by how many they are. */
const shipsWide = (kind: SeenStop["kind"], n: number, phone: boolean): number => (kind === "hard" ? Math.min(112, 260 / n) : [0, 78, 64, 104][n] ?? 46) * (phone ? 0.56 : 1);
/** How large the badge of a stop is: a prison ship is no common fight, and is seen to be none. */
const badgeWide = (kind: SeenStop["kind"]): number => (kind === "boss" ? 70 : kind === "hard" ? 62 : kind === "fight" ? 54 : 48);
export const badgeSize = (kind: SeenStop["kind"], phone: boolean): number => badgeWide(kind) * (phone ? 0.64 : 1);
/** How wide the ship is that lies across the end of an act. It is its own stop, larger than any other ship there, in its own picture or the dark outline of its people, and named from the first step (asked for so, 2026-12-23). */
export const endWide = (phone: boolean): number => (phone ? 108 : 192);
/** Whether its own ships say what it is: a fight she can take now. */
export const isLight = (kind: SeenStop["kind"], ships: number): boolean => kind === "fight" && ships > 0;
/** How wide and high its mark is, where so many ships of its own lie round it. */
export const markOf = (kind: SeenStop["kind"], ships: number, phone: boolean): readonly [w: number, h: number] => { const size = badgeSize(kind, phone); return isLight(kind, ships) ? [size * 0.6, size * 0.6] : kind === "boss" ? [endWide(phone) * 0.94, endWide(phone) * 0.5] : reach(kind, size); };
/** How far it reaches from its middle, its rim with it; round a mere light there is as much room as round a badge. */
const badgeEdge = (kind: SeenStop["kind"], ships: number, phone: boolean): number => Math.max(badgeSize(kind, phone), markOf(kind, ships, phone)[0]) / 2 + (kind === "boss" || kind === "hard" ? 4 : 2);
/** Rank and the four before it are one file, and from afar its own eight slabs stand for all of them (asked for so, 2026-12-24). */
export const fromAfar = (foes: SeenStop["foes"]): SeenStop["foes"] => { const whole = foes.filter((f) => f.id === "knowYourStation"); return whole.length > 0 ? whole : foes; };
/** Which ships lie beside their stop on the chart, where it is told which they are (`TELLS` in rules/observe.ts): of those she can take now. Who ends the act is that stop itself. */
export const drawnOf = ({ foes, open, been, kind }: SeenStop): SeenStop["foes"] => (been || kind === "boss" || !open ? [] : fromAfar(foes));

/** From how near one sees the city: a handful of lights, then the branches they hang on, then every window. */
export type Nearness = "far" | "middle" | "near";
/** The city of an act on the map: the middle of its picture, how wide that is, and the middle of its number. */
export type CityHangs = At & { readonly near: Nearness; readonly w: number; readonly number: At };
/** It comes nearer from act to act (asked for so, 2026-12-24). In the first two it hangs in the lower right corner, under the planet, where no stop and no way ever lies; a phone has no room under the planet of the first, so there it is left of that one's lower edge. On a phone it is too small in the second for more than its forty lights. In the third it stands behind the last stops. */
export function cityAt(act: number | undefined, { w, h }: Size, l: Layout): CityHangs {
  if (act === 3) return l.phone ? { near: "near", x: w - 262, y: 206, w: 500, number: { x: w - 30, y: h - 20 } } : { near: "near", x: w * 0.68, y: l.y + l.h * 0.52, w: w * 0.6, number: { x: w - 122, y: h - l.strip - 26 } };
  if (act === 2) return l.phone ? { near: "far", x: w - 66, y: h - 66, w: 120, number: { x: w - 66, y: h - 14 } } : { near: "middle", x: w - 204, y: h - 180, w: 360, number: { x: w - 204, y: h - 56 } };
  return l.phone ? { near: "far", x: w - 118, y: h - 53, w: 89, number: { x: w - 118, y: h - 16 } } : { near: "far", x: w - 132, y: h - 187, w: 197, number: { x: w - 132, y: h - 109 } };
}
/** So far before the city on her side, in its own widths, whoever lies before it reaches (`look/city/before.ts`). */
export const AHEAD = 0.14;
/** What of it nothing is to lie over: its number, and the city itself while it does not stand behind all the rest. */
export const cityRects = (act: number | undefined, size: Size, l: Layout): readonly Rect[] => { const { near, x, y, w, number } = cityAt(act, size, l); return [...(near === "near" ? [] : [{ x: x - w * AHEAD * 0.5, y, w: w * (0.5 + AHEAD * 0.5), h: w * 0.287 }]), { ...number, w: l.phone ? 26 : 42, h: l.phone ? 9 : 15 }]; };
/** How wide the face is of somebody who has come back and stands at a stop: known at arm's length, also on a phone (asked for so, 2026-12-24). */
export const faceWide = (phone: boolean): number => (phone ? 27 : 42);
/** Where those faces lie: each close beside its stop, on no other stop, on no number of a way or of the city, and off the ways as far as that goes. Before a fight they stand over it, for its ships come under it. They lie still all through the act. */
function facesOf(stops: readonly SeenStop[], spots: ReadonlyMap<string, At>, ways: readonly Laid[], city: readonly Rect[], size: Size, l: Layout): ReadonlyMap<string, At> {
  const wide = faceWide(l.phone), r = wide / 2 + 2, ink = inkOf(ways, l.phone ? 0.6 : 1), out = new Map<string, At>();
  const halfOf = (s: SeenStop): readonly [w: number, h: number] => { const edge = badgeSize(s.kind, l.phone) / 2, [w, h] = markOf(s.kind, 0, l.phone); return [Math.max(edge, w / 2), Math.max(edge, h / 2)]; };
  /** How far a face reaches into a box. */
  const into = (c: At, at: At, [w, h]: readonly [number, number]): number => r - Math.hypot(Math.max(0, Math.abs(c.x - at.x) - w), Math.max(0, Math.abs(c.y - at.y) - h));
  for (const s of stops) {
    const at = spots.get(s.id); if (s.returns === null || s.been || at === undefined) continue;
    const half = halfOf(s), best = s.kind === "fight" || s.kind === "hard" ? -Math.PI / 4 : Math.PI / 4;
    let least = Infinity, lies: At = at;
    for (let k = 0; k < 32; k++) {
      const turn = (k / 32) * 2 * Math.PI, put = (d: number): At => ({ x: at.x + Math.cos(turn) * d, y: at.y + Math.sin(turn) * d });
      let d = r; while (into(put(d), at, half) > 0) d += 1;
      for (let step = 0; step < 6; step++) {
        const c = put(d + step * 4), others = stops.filter((x) => x.id !== s.id).map((x) => [spots.get(x.id) ?? { x: 0, y: 0 }, halfOf(x)] as const);
        const cost = step * 5 + 8 * (1 - Math.cos(turn - best)) + ink.filter((p) => Math.hypot(p.x - c.x, p.y - c.y) < r + 3).length * 12
          + others.filter(([p, h]) => into(c, p, h) > -4).length * 900 + others.filter(([p, h]) => into(c, p, h) > into(c, at, half)).length * 300
          + city.filter((q) => into(c, q, [q.w, q.h]) > -4).length * 900 + [...out.values()].filter((p) => Math.hypot(p.x - c.x, p.y - c.y) < wide + 6).length * 900
          + (c.x - r < 6 || c.x + r > size.w - 6 || c.y - r < l.bar + (l.phone || c.x > 700 ? 6 : 62) || c.y + r > size.h - (l.phone ? 6 : l.strip + 4) ? 900 : 0);
        if (cost < least) [least, lies] = [cost, c];
      }
    }
    out.set(s.id, lies);
  }
  return out;
}
/** The stops, the ways between them, the ships beside them, and what lies behind: the same from the act's first day to its last, but for the ships. */
export function charted(act: number, stops: readonly SeenStop[], size: Size, l: Layout) {
  const city = cityRects(act, size, l);
  const place = placeOf(act, l);
  const spots = new Map(stops.map((s) => [s.id, { x: l.x + s.x * l.w, y: l.y + s.y * l.h }]));
  const between = stops.flatMap((s) => s.lanes.filter((x) => s.id < x.to).map((x) => ({ a: s.id, b: x.to, days: x.days })));
  const ways = grow(spots, between, ROOM[l.phone ? "phone" : "desk"]);
  const faces = facesOf(stops, spots, ways, city, size, l), wide = faceWide(l.phone) / 2 + 2;
  const edged = stops.map((s) => ({ id: s.id, at: spots.get(s.id) ?? { x: 0, y: 0 }, edge: badgeEdge(s.kind, drawnOf(s).length, l.phone) }));
  const moored = moor(stops.flatMap((s, i) => { const n = drawnOf(s).length, e = edged[i]; return n === 0 || e === undefined ? [] : [{ ...e, n, wide: shipsWide(s.kind, n, l.phone) }]; }), {
    stops: edged, ways, scale: l.phone ? 0.6 : 1, page: { x0: 8, x1: size.w - 8, y0: l.bar + 10, y1: size.h - (l.phone ? 6 : l.strip + 4) },
    not: [...[...faces.values()].map(({ x, y }) => ({ x0: x - wide, x1: x + wide, y0: y - wide, y1: y + wide })), ...city.map(({ x, y, w, h }) => ({ x0: x - w - 12, x1: x + w + 12, y0: y - h - 8, y1: y + h + 8 })), ...(l.phone ? [] : [{ x0: 40, x1: 700, y0: 0, y1: l.bar + 58 }])],
  });
  // No moon stands among the ships or behind the city, and none behind Undo or in the bearing circle.
  const drawn = [...(l.phone ? [] : city.flatMap(({ x, y, w, h }) => [-1, -0.5, 0, 0.5, 1].flatMap((a) => [-0.6, 0, 0.6].map((b) => ({ x: x + a * w, y: y + b * h }))))), ...[16, 40, 64].map((x) => ({ x, y: size.h - (l.phone ? 24 : 110) })), ...(l.phone ? [] : [-0.06, 0, 0.06]).flatMap((x) => [-0.06, 0, 0.06].map((y) => ({ x: size.w * 0.07 + x * size.h, y: size.h * (0.78 + y) }))), ...ways.flatMap((x) => x.fall.points), ...spots.values(), ...faces.values(), ...[...moored.values()].flatMap(({ wide, at }) => at.flatMap((c) => [-0.4, 0, 0.4].map((x) => ({ x: c.x + x * wide, y: c.y }))))];
  return { place: kept(place, drawn, l.phone ? 14 : 24), spots, ways, moored, faces, fine: twigs(ways, [...spots.values()], [...moored.values()].flatMap((m) => m.at), l.phone ? 0.6 : 1) };
}

export type Rect = { readonly x: number; readonly y: number; /** Half as wide and as high as it is. */ readonly w: number; readonly h: number };
/** What is not to lie under her: every stop as it is painted, the ones she can take now as they are pressed, the ships beside them, and the face of whoever has come back to one. The stop she is at is none of them. */
export function solidsOf(at: string, stops: readonly SeenStop[], { spots, moored, faces }: Pick<ReturnType<typeof charted>, "spots" | "moored" | "faces">, phone: boolean): readonly Rect[] {
  return stops.flatMap((s) => {
    const p = spots.get(s.id), face = faces.get(s.id), ships = s.been ? undefined : moored.get(s.id); if (p === undefined) return [];
    const [w, h] = s.been ? [19, 19] : markOf(s.kind, drawnOf(s).length, phone), least = s.open && !s.been ? (phone ? 44 : 60) : 0;
    return [...(s.id === at ? [] : [{ ...p, w: Math.max(w, least) / 2, h: Math.max(h, least) / 2 }]), ...(face === undefined ? [] : [{ ...face, w: faceWide(phone) / 2 + 2, h: faceWide(phone) / 2 + 2 }]), ...(ships?.at ?? []).map((c) => ({ ...c, w: (ships!.wide * HULL.w) / 2, h: (ships!.wide * HULL.h) / 2 }))];
  });
}
/** Half of her on the chart, for her length: she is a little shorter and lower than this ellipse. */
export const HERS = [0.56, 0.18] as const;
export const covers = (c: At, w: number, { x, y, w: a, h: b }: Rect): boolean => (Math.max(0, Math.abs(x - c.x) - a) / (w * HERS[0])) ** 2 + (Math.max(0, Math.abs(y - c.y) - b) / (w * HERS[1])) ** 2 < 1;

/** Where she lies at a stop, and how long she is drawn there. */
export type Lying = At & { readonly w: number };
/** Whether the straight line from one place to another goes over this. */
const crosses = (a: At, b: At, { x, y, w, h }: Rect): boolean => {
  let [from, to] = [0, 1];
  for (const [o, d, mid, half] of [[a.x, b.x - a.x, x, w], [a.y, b.y - a.y, y, h]] as const) {
    if (d === 0) { if (Math.abs(o - mid) > half) return false; continue; }
    const [p, q] = [(mid - half - o) / d, (mid + half - o) / d]; from = Math.max(from, Math.min(p, q)); to = Math.min(to, Math.max(p, q));
  }
  return from < to;
};
/** How long the line to her is, to where it meets her side: she is an ellipse for this. */
export const lineOf = (at: At, her: At, w: number): number => { const [dx, dy] = [her.x - at.x, her.y - at.y]; return Math.max(0, Math.hypot(dx, dy) * (1 - 1 / Math.max(1, Math.hypot(dx / (w * 0.44), dy / (w * 0.1))))); };
/** Close beside it, on whichever side she covers no stop, none of the ships beside one, and least of the ways, least of all one she can take now (`dear`), and rather above or under the way than ahead on it (asked for so, 2026-12-23). Where there is no such place close by she is drawn smaller rather than further off, and the line to her crosses no stop and no ship (asked for so, 2026-12-24). `y0`: how far up she can lie with her stern at `left`; `under`: so far she may go under the card of a stop that is pointed at, where all else is worse. */
export function berth(at: At, solids: readonly Rect[], ways: readonly { readonly points: readonly At[]; readonly dear: boolean }[], long: number, ground: { readonly x0: number; readonly x1: number; readonly y0: (left: number) => number; readonly y1: number; readonly under: number }): Lying {
  let best: Lying = { x: at.x, y: at.y - long * 0.32, w: long }, least = Infinity;
  for (const small of [1, 0.86, 0.74]) {
    const w = long * small, [a, b] = [w * 0.52, w * 0.18], off = w * 0.14, less = (1 - small) * 220;
    if (least <= less) break;
    for (const far of [1, 1.15, 1.3, 1.65, 2, 2.5, 3, 3.4]) for (let k = 0; k < 48; k++) {
      const turn = (k / 48) * 2 * Math.PI, c = { x: at.x + Math.cos(turn) * (a + off) * far, y: at.y + Math.sin(turn) * (b + off) * far };
      const over = (p: At, more: number): boolean => ((p.x - c.x) / (a + more)) ** 2 + ((p.y - c.y) / (b + more)) ** 2 < 1;
      const out = c.x - a < ground.x0 || c.x + a > ground.x1 || c.y - b < ground.y0(c.x - a) || c.y + b > ground.y1 + ground.under, low = Math.max(0, c.y + b - ground.y1);
      const line = lineOf(at, c, w) / long; let cost = less + (out ? 900 : 0) + low * 1.5 + line * 160 + Math.max(0, line - 0.7) * 500 + Math.max(0, c.x - at.x) * 0.8; if (cost >= least) continue;
      cost += solids.filter((r) => covers(c, w, r) || crosses(at, c, r)).length * 900; if (cost >= least) continue;
      cost += ways.reduce((sum, { points, dear }) => sum + points.filter((p) => over(p, 8)).length * (dear ? 16 : 5), 0);
      if (cost < least) [best, least] = [{ ...c, w }, cost];
    }
  }
  return best;
}
/** How large the letters are in which the ship at the end of the act is named, in pixels. */
export const endLetters = (phone: boolean): number => (phone ? 14 : 20);
/** Where that name stands, all through the act, so that a deck can be built towards it (asked for so, 2026-12-23): under its sign, else over it or beside it, where it covers no stop, no ship, nothing of `city`, not her where she lies now (it gives way to her: asked for so, 2026-12-24), and least of the ways, as near its ship as that goes. `long`: of how many letters it is. */
export function nameAt(end: SeenStop, long: number, stops: readonly SeenStop[], { spots, moored, ways, faces, place }: Pick<ReturnType<typeof charted>, "spots" | "moored" | "ways" | "faces" | "place">, city: readonly Rect[], size: Size, l: Layout, her: Lying | null): Rect {
  const at = spots.get(end.id) ?? { x: 0, y: 0 }, mark = markOf("boss", drawnOf(end).length, l.phone), px = endLetters(l.phone), [w, h] = [long * px * 0.28 + 4, px * 0.62], [mw, mh] = [mark[0] / 2 + 8, mark[1] / 2 + 5];
  const solids: readonly Rect[] = [...solidsOf(end.id, stops, { spots, moored, faces }, l.phone), { ...at, w: mark[0] / 2, h: mark[1] / 2 }, ...city, ...(her === null ? [] : [{ x: her.x, y: her.y, w: her.w * HERS[0], h: her.w * HERS[1] }])], within = (x: number): number => Math.min(size.w - 8 - w, Math.max(8 + w, x));
  return { ...beside(at, [w, h], [mw, mh], within, solids, ways, (y) => y - h < l.bar + 6 || y + h > size.h - 8, 1, /* half on Corrigan and half beside it the name of The Winch was hard to read (a player, 2026-12-28) */ (c) => { const { focus } = place.view, far = [-1, 0, 1].flatMap((a) => [-1, 1].map((b) => Math.hypot(c.x + a * w - focus.x, c.y + b * h - focus.y))); return Math.min(...far) < place.globe + 6 && Math.max(...far) > place.globe - 6; }), w, h };
}
/** The best place for words round something: under it or over it, whichever comes first (`first`: 1 under, -1 over; `on`: what they had better not lie on), else at its side; where they cover nothing solid, and least of the ways, and near it. */
function beside(at: At, [w, h]: readonly [number, number], [mw, mh]: readonly [number, number], within: (x: number) => number, solids: readonly Rect[], ways: readonly Laid[], out: (y: number) => boolean, first: 1 | -1, on: (c: At) => boolean = () => false): At {
  let best: At = { x: within(at.x), y: at.y + first * (mh + h) }, least = Infinity;
  const round = (far: number): readonly (readonly [x: number, y: number, more: number])[] => [...[0, 0.18, -0.18, 0.35, -0.35, 0.52, -0.52, 0.7, -0.7].flatMap((off) => [[at.x + off * 2 * mw, at.y + first * (mh + h + far), Math.abs(off) * 2] as const, [at.x + off * 2 * mw, at.y - first * (mh + h + far), 1 + Math.abs(off) * 2] as const]), ...[0, -1, 1].flatMap((up) => [-1, 1].map((side) => [at.x + side * (mw + w + far), at.y + up * (mh + 6), 2 + Math.abs(up) * 1.5] as const))];
  for (const far of [0, 14, 30, 48, 70, 95, 120]) for (const [x, y, more] of round(far)) {
    const c = { x: within(x), y }, meets = (r: Rect): boolean => Math.abs(r.x - c.x) < r.w + w && Math.abs(r.y - c.y) < r.h + h;
    const cost = more + far * 0.2 + (out(y) ? 900 : 0) + (on(c) ? 30 : 0) + solids.filter(meets).length * 400 + ways.reduce((n, q) => n + q.fall.points.filter((p) => meets({ ...p, w: 4, h: 4 })).length * 3, 0);
    if (cost < least) [best, least] = [c, cost];
  }
  return best;
}
/** How broad the sign with the name of a stop and the days to it is; the last ship is only told the days. */
export const signWide = (name: string, days: number): number => (name === "" ? 42 : 54 + 8 * name.length) + (days > 9 ? 20 : 10);
/** Where the name of a stop that is pointed at stands, and the days to it: over it, else round it, on no other stop, no ship, no face, not on her nor on the name of the last ship, on which it lay (a player, 2026-12-28). `wide`: how broad it is; `helped`: at quiet water stands the face of whoever does something there. */
export function signAt(stop: SeenStop, wide: number, stops: readonly SeenStop[], { spots, moored, ways, faces }: Pick<ReturnType<typeof charted>, "spots" | "moored" | "ways" | "faces">, ends: Rect | null, helped: boolean, size: Size, l: Layout, her: Lying): Rect {
  const at = spots.get(stop.id) ?? { x: 0, y: 0 }, mark = markOf(stop.kind, drawnOf(stop).length, l.phone), [w, h] = [wide / 2 + 3, SIGN_HIGH / 2 + 2], solids = [...solidsOf(stop.id, stops, { spots, moored, faces }, l.phone), ...(ends === null ? [] : [ends]), { x: her.x, y: her.y, w: her.w * HERS[0], h: her.w * HERS[1] },
    /* somebody's word, at a stop she was told of (chart.tsx) */ ...stops.filter((s) => s.told != null && s.told.of !== "boss" && !s.been).map((s) => { const p = spots.get(s.id) ?? at, m = markOf(s.kind, drawnOf(s).length, l.phone); return { x: p.x - 0.44 * m[0], y: p.y - 0.46 * m[1], w: HEARD / 2 + 1, h: HEARD / 2 }; }),
    ...(helped ? stops.filter((s) => s.kind === "quiet" && !s.been).map((s) => { const p = spots.get(s.id) ?? at, m = markOf("quiet", 0, l.phone), half = 0.4 * faceWide(l.phone) + 2; return { x: p.x + 0.42 * m[0], y: p.y + 0.42 * m[1], w: half, h: half }; }) : [])];
  return { ...beside(at, [w, h], [mark[0] / 2 + 4, mark[1] / 2 + 4], (x) => Math.min(size.w - 14 - w, Math.max(14 + w, x)), solids, ways, (y) => y - h < l.bar + 4 || y + h > size.h - TOLD_LOW, -1), w, h };
}
/** The balloon at a stop she was told of. */
export const HEARD = 28;
/** How high that sign is, and so far up from the foot of the page the lowest card of a stop reaches. */
const SIGN_HIGH = 42, TOLD_LOW = 150;
/** How long she is on the chart. */
export const herLong = (phone: boolean): number => (phone ? 112 : 224);
/** Where she can lie at all. `feed`: something is asked at the upper left of a phone; `behind`: something stands beside the name of the act. */
export const groundOf = (size: Size, l: Layout, feed: boolean, behind: boolean) => ({ x0: 4, x1: size.w - l.city * 2.3 - 20, y0: (left: number): number => l.bar + (l.phone ? (feed && left < 150 ? 44 : 18) : left > 420 && !behind ? 14 : 74), y1: size.h - (l.phone ? l.foot : l.strip), under: l.phone ? 0 : 60 });
