// How long each enemy steps out of the row to strike Augie (director.ts `stepOut`), told by the stage to the store, which
// times an enemy act by it (timeline.ts `Replay.step`). Only the stage knows where its figures stand and how far their
// paintings reach. One function per store; none while no stage draws (motion off, the DOM fallback, a test without a
// stage), and then no act grows.

type Reach = { readonly get: () => ((uid: number) => number) | null; readonly set: (fn: ((uid: number) => number) | null) => void };

const reaches = new WeakMap<object, Reach>();

/** The step-out times of the stage drawing for `store`. */
export function stageReach(store: object): Reach {
  let r = reaches.get(store);
  if (r !== undefined) return r;
  let fn: ((uid: number) => number) | null = null;
  r = { get: () => fn, set: (next) => void (fn = next) };
  reaches.set(store, r);
  return r;
}
