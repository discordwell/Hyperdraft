// A cue is one moment of a replay that the stage, the UI and audio react to
// (SPEC §3.1, §8). The timeline turns a step's player events, a nested
// EventBlock[], into a flat list of timed cues, depth first, in log order.
//
// Each area writes its reaction to every kind in a mapped table
// (`EventCueTable`, `BlockCueTable`, `BeatCueTable`), so a new event or block
// kind in core/src/events.ts fails to compile until every area has written
// its cue (SPEC §8.5, §16).

import type { BlockKind, EnemyUid, GameEvent, GameEventKind, View } from "@yard/core";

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

export type Cue = EventCue | BlockCue | BeatCue;

/** A cue placed on the replay's clock, in ms at the current speed, with the presented View once it has landed. */
export type TimedCue = { readonly cue: Cue; readonly at: number; readonly dur: number; readonly seq: number; readonly view: View };

/** A cue as listeners receive it. `snap`: the replay was skipped to its end or runs at Instant, so show the end state with no motion or sound. */
export type Delivered = TimedCue & { readonly snap: boolean; readonly replay: number };

export type EventOf<K extends GameEventKind> = Extract<GameEvent, { readonly e: K }>;

/** An area's reaction to each event kind; `null` (or the area's own "silent") means none, written out, never left out. */
export type EventCueTable<R> = { readonly [K in GameEventKind]: ((e: EventOf<K>, d: Delivered) => R) | null };
export type BlockCueTable<R> = { readonly [B in BlockKind]: ((c: BlockCue, d: Delivered) => R) | null };
export type BeatCueTable<R> = { readonly [B in BeatKind]: ((c: BeatCue, d: Delivered) => R) | null };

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

export function runBeatCue<R>(table: BeatCueTable<R>, d: Delivered): R | null {
  if (d.cue.t !== "beat") return null;
  const fn = table[d.cue.beat];
  return fn === null ? null : fn(d.cue, d);
}
