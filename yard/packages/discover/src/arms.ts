// Arms: a build (and a shape, a pilot) on a gauntlet, cached, so every comparison is paired on the same fights.

import type { GameRef } from "@yard/sim";
import type { Measure } from "./lab.ts";
import { gauntletSize, values } from "./lab.ts";
import type { Pool } from "./pool.ts";
import { shapeKey } from "./shape.ts";
import type { Build, FightOut, Gauntlet, Mask, Pilot, Shape, Slot } from "./types.ts";
import { PLAIN } from "./types.ts";

/** An arm's differences from the lab's defaults: masks, another stress, pilot or gauntlet. */
export type ArmOptions = { readonly masks?: readonly Mask[]; readonly stress?: number; readonly hits?: number; readonly pilot?: Pilot; readonly gauntlet?: Gauntlet };

export function buildKey(b: Build): string {
  // A slot's tier, where one is named, keys it apart (tiers.ts); a deck naming none keys as it always did.
  const deck = b.deck.map(([c, u, t]) => `${c}${u ? "+" : ""}${t === undefined ? "" : `@${t}`}`).sort().join(" ");
  return `${deck} | ${[...b.relics].sort().join(" ")}`;
}

function gauntletKey(g: Gauntlet): string {
  return `${g.seedBase}:${g.shuffles}:${g.death}:${g.fights.map((f) => `${f.case}/${f.difficulty}/${f.hp}${f.turns === undefined ? "" : `/t${f.turns}`}`).join(",")}`;
}

/** One game, one default gauntlet and pilot, and a cache of every arm played. */
export class Lab {
  private readonly cache: Map<string, Promise<FightOut[]>>;
  readonly pool: Pool;
  readonly game: GameRef;
  readonly gauntlet: Gauntlet;
  pilot: Pilot;
  /** Every enemy's HP times this, and every hit on the player times `hits`, in every arm that does not say otherwise. */
  readonly stress: number;
  readonly hits: number;

  constructor(pool: Pool, game: GameRef, gauntlet: Gauntlet, pilot: Pilot, stress = 1, cache = new Map<string, Promise<FightOut[]>>(), hits = 1) {
    this.pool = pool;
    this.game = game;
    this.gauntlet = gauntlet;
    this.pilot = pilot;
    this.stress = stress;
    this.cache = cache;
    this.hits = hits;
  }

  /** The same lab with every enemy's HP times `stress` and every hit on the player times `hits`: the same fights, pilot and arms already played. */
  under(stress: number, hits = 1): Lab {
    return new Lab(this.pool, this.game, this.gauntlet, this.pilot, stress, this.cache, hits);
  }

  /** Every fight of the arm, row-major (fight 0's shuffles first). One job a fight, so an arm spreads over the workers. */
  outs(build: Build, o: ArmOptions = {}): Promise<FightOut[]> {
    const g = o.gauntlet ?? this.gauntlet;
    const hits = o.hits ?? this.hits;
    // `hits` is left out when it is 1, so a result kept on disk before hits could be scaled is still found.
    const shape: Shape = { masks: o.masks ?? PLAIN.masks, stress: o.stress ?? this.stress, ...(hits === 1 ? {} : { hits }) };
    const pilot = o.pilot ?? this.pilot;
    const key = `${buildKey(build)} # ${shapeKey(shape)} # ${JSON.stringify(pilot)} # ${gauntletKey(g)}`;
    let p = this.cache.get(key);
    if (p === undefined) {
      const rows = g.fights.map((_, i) => Array.from({ length: g.shuffles }, (_, k) => i * g.shuffles + k));
      p = this.pool.all("lab", rows.map((only) => ({ game: this.game, shape, pilot, build, gauntlet: g, only }))).then((parts) => parts.flat());
      this.cache.set(key, p);
    }
    return p;
  }

  /** The arm's fights read by a measure: by default their values (HP left, or minus the gauntlet's death). */
  async values(build: Build, o: ArmOptions = {}, m: Measure = "value"): Promise<number[]> {
    return values(await this.outs(build, o), o.gauntlet ?? this.gauntlet, m);
  }

  size(o: ArmOptions = {}): number {
    return gauntletSize(o.gauntlet ?? this.gauntlet);
  }
}

// ---------------------------------------------------------------------------
// Builds

export function add(b: Build, card: string, copies = 1, upgraded = false): Build {
  return { ...b, deck: [...b.deck, ...Array.from({ length: copies }, (): Slot => [card, upgraded])] };
}

/** `b` without one copy of `card` (an un-upgraded copy first). */
export function removeOne(b: Build, card: string): Build {
  let at = b.deck.findIndex(([c, u]) => c === card && !u);
  if (at < 0) at = b.deck.findIndex(([c]) => c === card);
  return at < 0 ? b : { ...b, deck: b.deck.filter((_, i) => i !== at) };
}

/** `b` with every copy of `card` upgraded or not. */
export function setUpgraded(b: Build, card: string, upgraded: boolean): Build {
  return { ...b, deck: b.deck.map(([c, u]): Slot => (c === card ? [c, upgraded] : [c, u])) };
}

/** `b` with one copy of `card` flipped to `upgraded`; unchanged if no copy can flip. */
export function flipOne(b: Build, card: string, upgraded: boolean): Build {
  const at = b.deck.findIndex(([c, u]) => c === card && u !== upgraded);
  return at < 0 ? b : { ...b, deck: b.deck.map((s, i): Slot => (i === at ? [s[0], upgraded] : s)) };
}

export function withRelic(b: Build, relic: string): Build {
  return b.relics.includes(relic) ? b : { ...b, relics: [...b.relics, relic] };
}

export function withoutRelic(b: Build, relic: string): Build {
  return { ...b, relics: b.relics.filter((r) => r !== relic) };
}

export function copies(b: Build, card: string): number {
  return b.deck.filter(([c]) => c === card).length;
}

export function distinct(b: Build): string[] {
  return [...new Set(b.deck.map(([c]) => c))];
}

export function upgrades(b: Build): number {
  return b.deck.filter(([, u]) => u).length;
}

export function describe(b: Build): string {
  const n = new Map<string, number>();
  for (const [c, u] of b.deck) n.set(`${c}${u ? "+" : ""}`, (n.get(`${c}${u ? "+" : ""}`) ?? 0) + 1);
  const deck = [...n].sort().map(([c, k]) => (k > 1 ? `${k}x ${c}` : c)).join(", ");
  return b.relics.length === 0 ? deck : `${deck}; relics: ${b.relics.join(", ")}`;
}

export function masksFor(cards: readonly string[], mode: Mask["mode"]): Mask[] {
  return cards.map((card) => ({ card, mode }));
}
