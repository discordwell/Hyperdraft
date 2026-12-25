// How long each enemy steps out of the row to strike Augie (director.ts `stepOut`), and how long Augie needs to dash to
// the enemy his play strikes first (director.ts `dash`), told by the stage to the store, which times an enemy act and a
// play by them (timeline.ts `Replay.step`, `Replay.dash`); and where his hand is, which a played card goes into. Only the stage knows where its figures stand and how far their
// paintings reach. One pair per store; none while no stage draws (motion off, the DOM fallback, a test without a
// stage), and then no act or play grows.

export type Chest = { readonly x: number; readonly y: number; readonly w: number; /** How tall he is. */ readonly h: number; readonly side: 1 | -1 };

/** The wall behind somebody at some height: from his back on, `room` px of it, the way `away` from him. */
export type Wall = { readonly from: number; readonly room: number; readonly away: 1 | -1 };

/** Where a foe is on his way: px from where his place is, whether he is still on his way in, and how much of his light is left once he is beaten (1 to 0). `runs`: he runs out of the fight. */
export type Foot = { readonly off: number; readonly comes: boolean; readonly light: number; readonly runs?: true };

export type Walks = { readonly ms: number; readonly lands: readonly number[] };

export type StageReach = {
  readonly step: (uid: number, on?: number) => number;
  readonly dash: (uid: number, after?: number) => number;
  /** Augie's leading hand as he is drawn now, in the screen's px, or null while he is not. */
  readonly hand: () => { readonly x: number; readonly y: number } | null;
  /** The chest of Augie or of a foe where he stands now, how wide he is, and the way he looks, in the screen's px; null for one who is not there. */
  readonly chest: (who: "augie" | number) => Chest | null;
  /** The wall behind somebody between two heights, in the screen's px (director.ts `wall`), or null while he is not drawn. */
  readonly wall: (who: "augie" | number, top: number, foot: number) => Wall | null;
  /** The small of Augie's back as he is drawn now, in the screen's px: where the hand is that does not strike. */
  readonly hip: () => { readonly x: number; readonly y: number } | null;
  /** Augie's face in the pose he rests in, in the screen's px, or null while he is not drawn: not where a blow of his takes him, so what keeps off it does not hop with him. */
  readonly face: () => { readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null;
  /** Where the blow that has just fallen on somebody landed, in the screen's px, or null while none is drawn. */
  readonly struck: (who: "augie" | number) => { readonly x: number; readonly y: number } | null;
  /** Augie on his way over the floor: how much longer it takes him, and when each of his feet comes down, in ms from now; null while he stands. */
  readonly walks: () => Walks | null;
  /** What is still to be heard of his steps on his way out of the room, each told once: in how many ms, and how much less than a step of his, in dB. */
  readonly leaves: () => readonly { readonly ms: number; readonly less: number }[];
  /** How far Augie still is from where he is to stand, on his way there from his last place in the room: his bar goes along (encounter/Along.tsx). */
  readonly strolls: () => number;
  /** A foe who stands in the room unseen comes in from its edge now (a boss, as his light comes). */
  readonly enters: (uid: number) => void;
  /** Where a foe is on his way now, or null for one who is not on the stage: his bar and his chips go with him (encounter/Along.tsx). Of Augie only as he goes out of the room for good: null while he is in it. */
  readonly foot: (who: "augie" | number) => Foot | null;
};

/** A thing told of a store, and whoever listens for it. */
type Told<T> = { readonly get: () => T; readonly set: (next: T) => void; readonly heard: (fn: () => void) => () => void };

function toldOf<T>(first: T): (store: object) => Told<T> {
  const all = new WeakMap<object, Told<T>>();
  return (store) => {
    const had = all.get(store);
    if (had !== undefined) return had;
    let now = first;
    const listeners = new Set<() => void>();
    const told: Told<T> = {
      get: () => now,
      set: (next) => {
        if (next === now) return;
        now = next;
        for (const fn of listeners) fn();
      },
      heard: (fn) => {
        listeners.add(fn);
        return () => listeners.delete(fn);
      },
    };
    all.set(store, told);
    return told;
  };
}

/** Whether the stage of a store has drawn its people: whoever lies over it on the way in waits for it. */
export const stageStands = toldOf(false);

/**
 * His way into a case he walks into (run/GoThere.tsx): `outside` its picture, with nothing of his on the table yet, until the
 * stage has drawn the place; then he `comes`, and the table is laid under his walk (encounter/fx/fx.ts). Null: he is there.
 */
export const wayIn = toldOf<"outside" | "comes" | null>(null);

type Reach = { readonly get: () => StageReach | null; readonly set: (fns: StageReach | null) => void };

const reaches = new WeakMap<object, Reach>();

/** The step-out and dash times of the stage drawing for `store`. */
export function stageReach(store: object): Reach {
  let r = reaches.get(store);
  if (r !== undefined) return r;
  let fns: StageReach | null = null;
  r = { get: () => fns, set: (next) => void (fns = next) };
  reaches.set(store, r);
  return r;
}
