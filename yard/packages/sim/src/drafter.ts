// Drafters (yard/notes/delve-why/WHY.md ask 5's player): who takes a card at a reward. The selective drafter takes a
// card only when a measured table says the card lifts the deck it has; the random drafter takes or skips at random.
// With take-none and take-the-first-offer they answer "does taking cards pay".
//
// The table is written by the census (the dud census, WHY.md ask 3, builder B's), read here. Its shape is below.

import { readFileSync } from "node:fs";
import type { Action, ActionKey, Difficulty, Game, Observation } from "@yard/core";
import { contentHash } from "@yard/core";
import { mix, unit } from "./model.ts";

/** What taking one card does to one deck, in the table's unit, paired by seed. */
export type CardLift = {
  /** (the deck and the card) less the deck: what taking it does. Its 95% interval. */
  readonly lift: number;
  readonly lo: number;
  readonly hi: number;
  /** (the deck and the card) less (the deck and a dead card in its place): what the card does in the place it takes. */
  readonly pay?: number;
  /** Pairs read. */
  readonly n: number;
};

/** The lifts read against one deck. */
export type LiftContext = {
  /** The deck the lifts were read against: card ids, one entry a copy, as the run holds them at a reward. */
  readonly deck: readonly string[];
  /** By card id: each card a reward can offer that was read. A card not here is not taken. */
  readonly cards: Readonly<Record<string, CardLift>>;
};

/** The census's table. A drafter reads the context whose deck is nearest its own (fewest copies apart). */
export type LiftTable = {
  /** The measure that wrote it. */
  readonly tool: string;
  readonly game: string;
  /** The content it read (core `contentHash`): a table read on other content is refused. */
  readonly contentHash: string;
  readonly difficulty: Difficulty;
  /** Who played the arms, in words. */
  readonly player: string;
  /** The lifts' unit: "points of runs won", "HP a fight". */
  readonly unit: string;
  readonly contexts: readonly LiftContext[];
};

// ---------------------------------------------------------------------------
// The drafters

/**
 * Who takes a card at a reward, over any player's run policy: "none" skips every card; "first" takes the first offered
 * (the offer's order is the game's roll); "random" takes one card offered at random with chance `take`, else skips;
 * "lift" takes the offered card whose measured lift on the deck it has is highest, when its interval is above 0, else
 * skips. A module's acts between fights listed on the same screen come first, as the run policy takes them.
 */
export type DraftSpec =
  | { readonly kind: "none" }
  | { readonly kind: "first" }
  | { readonly kind: "random"; readonly take: number; readonly salt: number }
  | { readonly kind: "lift"; readonly table: string; readonly anyContent?: boolean };

/** A drafter with its table read. */
export type Drafter = { readonly spec: DraftSpec; readonly table: LiftTable | null };

const tables = new Map<string, LiftTable>();

/** The lift table at `path`, read once a thread and checked for its shape. */
export function loadLiftTable(path: string): LiftTable {
  let t = tables.get(path);
  if (t === undefined) {
    const j = JSON.parse(readFileSync(path, "utf8")) as LiftTable;
    if (typeof j.game !== "string" || typeof j.contentHash !== "string" || !Array.isArray(j.contexts)) throw new Error(`${path} is not a lift table (sim drafter.ts LiftTable)`);
    tables.set(path, (t = j));
  }
  return t;
}

/** The drafter a spec makes on a game: a lift table must have been read on the game's own content, unless told otherwise. */
export function makeDrafter(game: Game, spec: DraftSpec): Drafter {
  if (spec.kind !== "lift") return { spec, table: null };
  const table = loadLiftTable(spec.table);
  const hash = contentHash(game.content);
  if (spec.anyContent !== true && table.contentHash !== hash)
    throw new Error(`the lift table ${spec.table} was read on content ${table.contentHash}, and this game's is ${hash}: read the census again, or draft with anyContent`);
  return { spec, table };
}

/** Copies apart: how many cards one deck holds that the other does not, each copy counted. */
function apart(a: readonly string[], b: readonly string[]): number {
  const n = new Map<string, number>();
  for (const c of a) n.set(c, (n.get(c) ?? 0) + 1);
  for (const c of b) n.set(c, (n.get(c) ?? 0) - 1);
  let d = 0;
  for (const v of n.values()) d += Math.abs(v);
  return d;
}

/** The table's context whose deck is nearest `deck`, the first of equals, or null for a table with none. */
export function nearestContext(table: LiftTable, deck: readonly string[]): LiftContext | null {
  let best: { readonly c: LiftContext; readonly d: number } | null = null;
  for (const c of table.contexts) {
    const d = apart(c.deck, deck);
    if (best === null || d < best.d) best = { c, d };
  }
  return best?.c ?? null;
}

/**
 * The drafter's answer on a card reward: the key of the card it takes, or the skip. Null when the screen is no card
 * reward, or when the run policy's first choice there is not about the card (a module's act between fights).
 */
export function draftKey(d: Drafter, obs: Observation, first: ActionKey, key: number): ActionKey | null {
  if (obs.screen.view !== "reward" || obs.screen.choice.choice !== "card") return null;
  if (!first.startsWith("takeCard:") && first !== "skipCard") return null;
  const offered = obs.legal.filter((l) => l.action.t === "takeCard");
  const skip = obs.legal.find((l) => l.action.t === "skipCard")?.key ?? null;
  if (skip === null) return first;
  if (offered.length === 0) return skip;
  const s = d.spec;
  switch (s.kind) {
    case "none":
      return skip;
    case "first":
      return offered[0]!.key;
    case "random": {
      if (unit(mix(key, s.salt)) >= s.take) return skip;
      return offered[Math.floor(unit(mix(key, s.salt, 7)) * offered.length)]!.key;
    }
    case "lift": {
      const ctx = nearestContext(d.table!, obs.run.deck.map((c) => c.card));
      let best: { readonly key: ActionKey; readonly lift: number } | null = null;
      for (const o of offered) {
        const card = (o.action as Extract<Action, { t: "takeCard" }>).card;
        const l = ctx?.cards[card];
        if (l === undefined || !(l.lo > 0)) continue;
        if (best === null || l.lift > best.lift) best = { key: o.key, lift: l.lift };
      }
      return best?.key ?? skip;
    }
  }
}
