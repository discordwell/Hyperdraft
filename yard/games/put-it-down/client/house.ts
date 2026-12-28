// Where the house of the map stands in its page, and every stop and flight of stairs in it (building.tsx draws it). Pure.

import type { MapFacts } from "../../../packages/shell/src/game.ts";

export type Stop = MapFacts["stops"][number];
export type At = { readonly x: number; readonly y: number };
type Box = { readonly w: number; readonly h: number };

/** Where the house stands in the page, and every stop on it. `left` to `right`: the galleries; what is left of `side` is sky. */
export type Plan = Box & {
  /** The floor under the first of the act, where the two begin it: 0 where that is the street, of which only a strip is seen. */
  readonly under: 0 | 1;
  readonly side: number; readonly left: number; readonly right: number; readonly tall: number;
  readonly sign: Box; readonly y: (row: number) => number; readonly x: (id: string) => number; readonly at: (id: string) => At;
};

/** How high a floor is on a phone, where a stop is as large as a finger: the house is higher than the page then. How wide the strip beside it is. */
export const PHONE_FLOOR = 52, KEY_W = 128;
/** The house on a phone, whole. */
export const phoneHigh = (map: MapFacts, act: number): number => Math.round((Math.max(...map.stops.map(rowOf)) + 1 + PEEK + underOf(act)) * PHONE_FLOOR + 12);
const underOf = (act: number): 0 | 1 => (act > 1 ? 1 : 0);

/** The floor over the last one, as far as it is seen. */
const PEEK = 0.42;
/** How long the two climb from one stop to the next, in ms at Normal. */
export const CLIMBS_MS = 560;
export const rowOf = (s: Stop): number => s.row ?? 0;

/** The house in a page of this size. The drawer in a fight is `narrow`: the house alone, and nothing beside it. `phone`: a page as wide as a phone's, along which the house is slid; what its signs say stands in a strip at its right (`KEY_W`). */
export function plan(map: MapFacts, act: number, w: number, h: number, phone = false): Plan {
  const rows = Math.max(...map.stops.map(rowOf)) + 1;
  const narrow = w < 700;
  const under = underOf(act), foot = narrow || under > 0 ? 12 : 30;
  const tall = (h - foot) / (rows + PEEK + under);
  const side = narrow ? 0 : Math.round(w * (phone ? 0.14 : 0.215));
  const left = side + (narrow ? 38 : phone ? 54 : 76);
  const right = narrow ? w - 8 : Math.min(w - (phone ? KEY_W + 14 : 236), Math.round(left + tall * 14.5));
  // A finger is 44 px, also where the page is drawn a tenth smaller than it is laid out.
  const high = Math.min(tall - 3, Math.max(50, Math.round(tall * 0.82)));
  const sign = { w: Math.round(high * (narrow ? 1.02 : 1.16)), h: high };
  const xs = placed(map, narrow ? left + sign.w * 0.6 : left + tall * 2.1, narrow ? right - sign.w * 0.6 : right - tall * 2.1, tall);
  const y = (row: number): number => h - foot - (row + under) * tall;
  const x = (id: string): number => xs.get(id) ?? 0;
  return { w, h, under, side, left, right, tall, sign, y, x, at: (id) => ({ x: x(id), y: y(rowOf(map.stops.find((s) => s.id === id)!)) - sign.h / 2 }) };
}

/** How high the words are under the whole house, in px. */
export const FOR = { desk: 44, phone: 50 } as const;
/** Where there is room for the small picture of the whole house (building.tsx `WholeHouse`): over what the signs say; on a phone in the sky at the left, over where the two begin. Under it stands whom the piano is for. Null where there is none. */
export const houseIn = (p: Plan, phone: { readonly h: number } | null): { readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null => {
  if (p.side === 0) return null;
  const at = phone === null ? { x: p.right + 26, y: 16, w: Math.min(190, p.w - p.right - 52), h: p.y(8) - 16 - 24 - FOR.desk } : { x: 9, y: 9, w: p.side - 18, h: Math.min(236, phone.h - 100) - FOR.phone };
  return at.h < 120 || at.w < 80 ? null : at;
};


const PLACED = new Map<string, ReadonlyMap<string, number>>();
/**
 * How far from the left each stop stands: so that a flight of stairs leans like one, passes over no other stop of its floor, and those of a floor keep
 * apart. Neighbours are moved along their floor together or alone to where their flights ask them to be, until none moves any more.
 */
function placed(map: MapFacts, from: number, to: number, tall: number): ReadonlyMap<string, number> {
  const known = `${from} ${to} ${tall} ${map.paths.map((p) => p.join(">")).join(" ")}`;
  const before = PLACED.get(known);
  if (before !== undefined) return before;
  const rows: string[][] = [];
  for (const s of [...map.stops].sort((a, b) => (a.col ?? 0) - (b.col ?? 0))) (rows[rowOf(s)] ??= []).push(s.id);
  const rowAt = new Map(rows.flatMap((row, r) => row.map((id) => [id, r] as const)));
  const ways = rows.map((_, r) => map.paths.filter(([a]) => rowAt.get(a) === r));
  const most = Math.max(...rows.map((r) => r.length));
  const wide = (to - from) / Math.max(1, most - 1);
  const [apart, least] = [Math.min(tall * 3.4, wide * 0.86), Math.min(tall * 1.9, wide * 0.8)];
  const lean = Math.min(tall * 1.8, apart * 0.6);
  const x = new Map(rows.flatMap((r, n) => r.map((id, i) => [id, (from + to) / 2 + (i - (r.length - 1) / 2) * apart + (n % 2 === 0 ? -1 : 1) * Math.min(lean * 0.3, wide * 0.14)] as const)));
  const at = (id: string): number => x.get(id)!;
  /** What is wrong with a floor and the flights up from it. */
  const wrong = (r: number): number => {
    const row = rows[r];
    if (row === undefined) return 0;
    let n = 0;
    row.forEach((id, i) => {
      n += 0.02 * ((at(id) - (from + to) / 2) / tall) ** 2;
      if (i > 0) n += 0.6 * Math.max(0, (apart - at(id) + at(row[i - 1]!)) / tall) ** 2;
    });
    for (const [a, b] of ways[r]!) {
      const [xa, d] = [at(a), at(b) - at(a)], far = Math.abs(d) / lean;
      n += far < 1 ? 5 * (1 - far) ** 2 : (far - 1) ** 2;
      for (const c of row) if (c !== a && (at(c) - xa) * d > 0) n += 30 * Math.max(0, (Math.abs(d) - Math.abs(at(c) - xa)) / tall + 0.6) ** 2;
    }
    return n;
  };
  const fits = (row: readonly string[]): boolean => row.every((id, i) => at(id) >= from - 0.01 && at(id) <= to + 0.01 && (i === 0 || at(id) - at(row[i - 1]!) >= least - 0.01));
  for (let n = 0, moved = true; moved && n < 80; n++) {
    moved = false;
    rows.forEach((row, r) => {
      const all = (): number => wrong(r - 1) + wrong(r);
      let now = all();
      for (let i = 0; i < row.length; i++) for (let j = i; j < row.length; j++) for (const by of [4, 2, 1, 0.5, 0.2]) for (const d of [-by * tall, by * tall]) {
        const some = row.slice(i, j + 1);
        for (const id of some) x.set(id, at(id) + d);
        const then = fits(row) ? all() : Infinity;
        if (then < now - 1e-6) [now, moved] = [then, true];
        else for (const id of some) x.set(id, at(id) - d);
      }
    });
  }
  PLACED.set(known, x);
  return x;
}

/** What a flight of stairs is to whoever stands on the map now. */
export type Way = "open" | "taken" | "ahead" | "shut" | "on";
export function wayOf(map: MapFacts, a: Stop, b: Stop): Way {
  if (a.id === map.at && (map.next ?? []).includes(b.id)) return "open";
  if (a.been === "taken" && b.been === "taken") return "taken";
  return a.been === "passed" || b.been === "passed" || a.been === "taken" || b.been === "taken" ? "shut" : "ahead";
}
