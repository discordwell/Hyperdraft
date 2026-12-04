// A cue is one moment of a replay that the stage, the UI and audio react to
// (SPEC §3.1, §8). The timeline turns a step's player events, a nested
// EventBlock[], into a flat list of timed cues, depth first, in log order.
//
// Each area writes its reaction to every kind in a mapped table
// (`EventCueTable`, `BlockCueTable`, `BeatCueTable`, `MarkCueTable`), so a new
// event or block kind in core/src/events.ts, or a new mark, fails to compile
// until every area has written its cue (SPEC §8.5, §16).

import type { BlockKind, CardUid, EnemyUid, GameEvent, GameEventKind, View } from "@yard/core";

/** A beat the client adds around the core's events: the intro card of a new run (§3.3), an act card (§7.2), Rest (§7.6). */
export type BeatKind = "intro" | "actCard" | "rest";

/** Who acts in an enemy turn's block (§8.3): an enemy's uid, the Scene, or nobody outside one. */
export type Actor = EnemyUid | "scene" | null;

export type EventCue = {
  readonly t: "event";
  readonly event: GameEvent;
  /** The blocks around the event, outermost first. */
  readonly within: readonly BlockKind[];
  readonly actor: Actor;
};

export type BlockCue = {
  readonly t: "block";
  readonly block: BlockKind;
  readonly label: string;
  readonly edge: "start" | "end";
  /** The blocks around this one, outermost first. */
  readonly within: readonly BlockKind[];
  readonly actor: Actor;
};

export type BeatCue = { readonly t: "beat"; readonly beat: BeatKind; readonly edge: "start" | "end" };

/**
 * A moment of the bill (rules 166-170) that core's events do not name, which the session reads from a step's events
 * and the observations either side of it (session/marks.ts): a card of the turn's draw came up Blurred (after its
 * `cardMoved` into the hand), the turn started Reeling (at its `turnStart` block's end), a played Attack card missed
 * (after its `cardMoved` to `resolving`).
 */
export type Mark =
  | { readonly mark: "blurred"; readonly card: CardUid }
  | { readonly mark: "reeling" }
  | { readonly mark: "missed"; readonly card: CardUid; readonly target: EnemyUid | null };
export type MarkKind = Mark["mark"];
export type MarkOf<K extends MarkKind> = Extract<Mark, { readonly mark: K }>;
export type MarkCue = { readonly t: "mark"; readonly mark: Mark; readonly within: readonly BlockKind[] };

export type Cue = EventCue | BlockCue | BeatCue | MarkCue;

/** A cue placed on the replay's clock, in ms at the current speed, with the presented View once it has landed. */
export type TimedCue = { readonly cue: Cue; readonly at: number; readonly dur: number; readonly seq: number; readonly view: View };

/** A cue as listeners receive it. `snap`: the replay was skipped to its end or runs at Instant, so show the end state with no motion or sound. */
export type Delivered = TimedCue & { readonly snap: boolean; readonly replay: number };

export type EventOf<K extends GameEventKind> = Extract<GameEvent, { readonly e: K }>;

/** An area's reaction to each event kind; `null` (or the area's own "silent") means none, written out, never left out. */
export type EventCueTable<R> = { readonly [K in GameEventKind]: ((e: EventOf<K>, d: Delivered) => R) | null };
export type BlockCueTable<R> = { readonly [B in BlockKind]: ((c: BlockCue, d: Delivered) => R) | null };
export type BeatCueTable<R> = { readonly [B in BeatKind]: ((c: BeatCue, d: Delivered) => R) | null };
export type MarkCueTable<R> = { readonly [K in MarkKind]: ((m: MarkOf<K>, d: Delivered) => R) | null };

/** Calls the table's entry for an event cue. One cast, here, instead of in every area. */
export function runEventCue<R>(table: EventCueTable<R>, d: Delivered): R | null {
  if (d.cue.t !== "event") return null;
  const fn = table[d.cue.event.e] as ((e: GameEvent, d: Delivered) => R) | null;
  return fn === null ? null : fn(d.cue.event, d);
}

export function runBlockCue<R>(table: BlockCueTable<R>, d: Delivered): R | null {
  if (d.cue.t !== "block") return null;
  const fn = table[d.cue.block];
  return fn === null ? null : fn(d.cue, d);
}

export function runMarkCue<R>(table: MarkCueTable<R>, d: Delivered): R | null {
  if (d.cue.t !== "mark") return null;
  const fn = table[d.cue.mark.mark] as ((m: Mark, d: Delivered) => R) | null;
  return fn === null ? null : fn(d.cue.mark, d);
}

export function runBeatCue<R>(table: BeatCueTable<R>, d: Delivered): R | null {
  if (d.cue.t !== "beat") return null;
  const fn = table[d.cue.beat];
  return fn === null ? null : fn(d.cue, d);
}
