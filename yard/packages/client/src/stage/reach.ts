// How long each enemy steps out of the row to strike Augie (director.ts `stepOut`), and how long Augie needs to dash to
// the enemy his play strikes first (director.ts `dash`), told by the stage to the store, which times an enemy act and a
// play by them (timeline.ts `Replay.step`, `Replay.dash`). Only the stage knows where its figures stand and how far their
// paintings reach. One pair per store; none while no stage draws (motion off, the DOM fallback, a test without a
// stage), and then no act or play grows.

export type StageReach = { readonly step: (uid: number) => number; readonly dash: (uid: number) => number };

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
