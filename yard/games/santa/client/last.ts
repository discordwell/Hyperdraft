// The last fight as the page reads it (content/krampus.ts): what he has with him, who has given a present back, what the clock still gives; and
// where the windows of everybody who got one stand in the dark world behind Santa Claude, for the page that presses them (last.tsx) and for the
// room their light runs through (lastroof.tsx).

import type { GameState, Observation } from "../../../packages/core/src/index.ts";
import type { Point } from "../../../packages/shell/src/game.ts";
import { linksAhead, clockAhead, eachHits, fightOf } from "../content/limit.ts";
import { game } from "../content/index.ts";
import { DEVELOPERS } from "../content/developers.ts";
import type { Placed } from "./stand.ts";

/** A thing in his basket: a piece of the limit, one of your cards, the light of somebody he walked past. */
export type Thing = { readonly limit: number } | { readonly card: number } | { readonly light: string };
export type Last = {
  /** What he has with him: one of the three, or two after five nights won. */
  readonly has: readonly ("list" | "basket" | "chain")[];
  /** The cards on his list, those struck off it, and how many of these since the last reset. */
  readonly names: readonly number[]; readonly struck: readonly number[]; readonly paid: number;
  /** What is in the basket, the next to fall out last, and how many fell out this turn. */
  readonly things: readonly Thing[]; readonly out: number;
  /** Links on it, and those he still adds before the next reset. */
  readonly links: number; readonly more: number;
  /** How much harder each name, thing or link makes his blow on the dry turn: of the one it counts, the first he has with him. */
  readonly hits: number;
  /** Who has given it back, by id, whether somebody has this turn, and what the next three resets by the clock give. */
  readonly back: readonly string[]; readonly called: boolean; readonly gives: readonly [number, number, number];
};

const NOTHING = { names: [], struck: [], paid: 0, things: [], out: 0, links: 0, more: 0, hits: 0 } as const;
/** What the engine adds to an observation of the last fight; nothing in any other. */
export function lastOf(state: GameState): { readonly last?: Last } {
  const s = fightOf(state), gives = clockAhead(state);
  return s?.last === undefined || gives === null ? {} : { last: { ...NOTHING, ...(s.also as Partial<Last> | undefined), ...(s.last as Partial<Last>), more: linksAhead(state), hits: eachHits(game, state, s.last.way), has: [s.last, s.also].flatMap((x) => (x === undefined ? [] : [x.way])), back: s.back ?? [], called: state.screen.screen === "encounter" && s.called === state.screen.enc.turn, gives } };
}
/** The last fight of what is shown, and who got a present tonight. */
export const lastIn = (o: Observation | null): (Last & { readonly gave: readonly string[] }) | null => { const x = o as (Observation & { readonly last?: Last; readonly gave?: readonly string[] }) | null; return x?.last === undefined ? null : { ...x.last, gave: x.gave ?? [] }; };
/** Who gave one back in the step between two observations, by their place among those who got one; null for a present out of the sack. */
export function gaveBack(before: Observation | null | undefined, after: Observation | null | undefined): number | null {
  const was = lastIn(before ?? null), is = lastIn(after ?? null), who = is?.back.find((id) => was?.back.includes(id) === false);
  return who === undefined ? null : is!.gave.indexOf(who);
}

export const isLastRoom = (backdrop: string): boolean => backdrop.startsWith("bg/krampus_");
export const nameOf = (id: string): string => DEVELOPERS.find((d) => d.id === id)?.name ?? "Somebody";

// ---- the windows --------------------------------------------------------------------------------------------------------

/** One house with its window: its left and top on the page, and how large the square it stands in is. */
export type Lit = Point & { readonly c: number };
/** Between him and the sack at the left and what Krampus has with him at the right; over the heads of the reindeer. */
type World = { readonly left: number; readonly right: number; readonly top: number; readonly foot: number; readonly hero: Placed; readonly sack: { readonly x: number; readonly foot: number; readonly w: number }; readonly phone: boolean };

const cells = (w: World, c: number): Lit[] => {
  const out: Lit[] = [], h = w.hero, sackTop = w.sack.foot - w.sack.w * 0.92, step = c * (w.phone ? 0.93 : 0.96);
  // Every other row stands half a house further on, as roofs do. Nobody's window is behind him or behind the sack.
  for (let y = w.top, r = 0; y + c <= w.foot; y += step, r++)
    for (const [from, to] of [[w.left, h.left - 2], [h.left + h.width + (w.phone ? 0 : 16), w.right]] as const)
      for (let x = from + (r % 2 === 1 && to - from > c * 3.4 ? c * 0.42 : 0); x + c <= to; x += c * 1.04) if (x > h.left || y + c <= sackTop) out.push({ x, y, c });
  return out;
};
/** Where the windows of the `n` who got one stand: spread over the whole world, the same all fight; smaller where there are many. */
export function windowsOf(n: number, w: World): readonly Lit[] {
  let c = w.phone ? 46 : 62, all = cells(w, c);
  while (all.length < n && c > 30) all = cells(w, --c);
  // By the golden section, so that few stand far apart and no two of many in one place.
  const left = [...all], out: Lit[] = [];
  for (let i = 0; i < n && left.length > 0; i++) out.push(left.splice(Math.floor(((i * 0.618 + 0.31) % 1) * left.length), 1)[0]!);
  return out;
}
/** The pane in a house of the square `c`: its middle, and its size. */
export const PANE = { x: 0.5, y: 0.66, w: 0.4, h: 0.38 } as const;

// ---- told to the room ---------------------------------------------------------------------------------------------------

/** Where each light burns on the page, and who stands on the ridge behind, by id. */
export type Roof = { readonly lights: readonly Point[]; readonly deer: readonly string[] };
let roof: Roof = { lights: [], deer: [] };
const heard = new Set<() => void>();
export function setRoof(r: Roof): void {
  if (JSON.stringify(r) === JSON.stringify(roof)) return;
  roof = r;
  for (const f of heard) f();
}
export const roofNow = (): Roof => roof;
export const onRoof = (f: () => void): (() => void) => (heard.add(f), () => void heard.delete(f));
