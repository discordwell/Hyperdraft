// Probe U0-2 (player-agents paper, 2026-12-21): a hard fight priced by the route ahead. Enter a hard stop only if HP,
// less that act's 90th-percentile hard-fight loss, less the mean plain-fight loss times the plain fights on the
// cheapest way from the stop to the next rest, stays at `floor` or more. The losses are measured elsewhere and passed in.

import type { Game, MapStopView, MapView } from "@yard/core";

export type Role = "plain" | "hard" | "rest" | "other";

/** Per-act losses, index act - 1. */
export type Prices = { readonly floor: number; readonly q90: readonly number[]; readonly plain: readonly number[] };

export function roleOf(game: Game, kind: string): Role {
  const d = game.content.map?.kinds[kind]?.does;
  if (d === undefined) return "other";
  if (d.does === "fight") return d.tier === "elite" ? "hard" : "plain";
  if (d.does === "rest" || (d.does === "either" && d.of.includes("rest"))) return "rest";
  return "other";
}

export class Route {
  private readonly game: Game;
  private readonly out = new Map<string, string[]>();
  private readonly stops: ReadonlyMap<string, MapStopView>;
  private readonly memo = new Map<string, number>();
  constructor(game: Game, map: MapView) {
    this.game = game;
    this.stops = new Map(map.stops.map((s) => [s.id, s]));
    for (const [a, b] of map.paths) this.out.set(a, [...(this.out.get(a) ?? []), b]);
  }

  role(id: string): Role {
    const s = this.stops.get(id);
    return s === undefined ? "other" : roleOf(this.game, s.kind);
  }

  row(id: string): number {
    return this.stops.get(id)?.row ?? 0;
  }

  next(id: string): readonly string[] {
    return this.out.get(id) ?? [];
  }

  /** Fights on the cheapest way from `id` (itself counted) to a rest (counted 0) or the act's end. */
  fightsFrom(id: string): number {
    const known = this.memo.get(id);
    if (known !== undefined) return known;
    const r = this.role(id);
    const on = this.next(id);
    const v = r === "rest" ? 0 : (r === "plain" || r === "hard" ? 1 : 0) + (on.length === 0 ? 0 : Math.min(...on.map((n) => this.fightsFrom(n))));
    this.memo.set(id, v);
    return v;
  }

  /** Fights after `id` on the cheapest way to the next rest. */
  fightsAfter(id: string): number {
    const on = this.next(id);
    return on.length === 0 ? 0 : Math.min(...on.map((n) => this.fightsFrom(n)));
  }

  /** Whether some way from `id` (itself included) to the act's end passes no hard stop. */
  hardFree(id: string): boolean {
    if (this.role(id) === "hard") return false;
    const on = this.next(id);
    return on.length === 0 || on.some((n) => this.hardFree(n));
  }

  /** Whether a hard stop at `id`, entered with `hp`, keeps the route to the next rest at the floor. */
  affordable(id: string, hp: number, act: number, p: Prices): boolean {
    return hp - p.q90[act - 1]! - p.plain[act - 1]! * this.fightsAfter(id) >= p.floor;
  }

  /**
   * Rows from `from` to the nearest hard stop that passes at its door, the HP at each door forecast along the best way
   * there (a plain fight costs its mean, a rest heals `heal` up to `maxHp`); null when none passes. A way stops at the
   * first hard stop it meets.
   */
  nearestAffordable(from: string, hp: number, maxHp: number, heal: number, act: number, p: Prices): number | null {
    const atDoor = new Map<string, number>([[from, hp]]);
    const order = [from];
    // Every path goes to the next row, so this breadth-first order is row by row and a stop's best HP is final when
    // its turn comes.
    for (let i = 0; i < order.length; i++) {
      const id = order[i]!;
      const r = this.role(id);
      if (r === "hard") continue;
      const here = atDoor.get(id)!;
      const after = r === "plain" ? here - p.plain[act - 1]! : r === "rest" ? Math.min(maxHp, here + heal) : here;
      for (const n of this.next(id)) {
        const seen = atDoor.get(n);
        if (seen === undefined) order.push(n);
        if (seen === undefined || after > seen) atDoor.set(n, after);
      }
    }
    const passing = [...atDoor.entries()].filter(([id, h]) => this.role(id) === "hard" && this.affordable(id, h, act, p));
    return passing.length === 0 ? null : Math.min(...passing.map(([id]) => this.row(id) - this.row(from)));
  }
}

/** Whether the run took a hard stop this act and no rest since: the map's taken stops, by row. */
export function recovering(route: Route, map: MapView): boolean {
  const taken = map.stops.filter((s) => s.been === "taken").sort((a, b) => a.row - b.row);
  let hard = false;
  for (const s of taken) {
    const r = route.role(s.id);
    if (r === "hard") hard = true;
    if (r === "rest") hard = false;
  }
  return hard;
}
